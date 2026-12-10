// 검색 로봇용 본문 — JS를 실행하지 않는 크롤러도 페이지 내용을 읽을 수 있게
// index.html의 <div id="app"></div> 안에 제목·소개 문구·링크를 넣어 보낸다.
// Vue가 마운트되면 이 내용은 지워지고 실제 화면으로 바뀐다.
// 문구는 프론트 번역 파일(ko.js)과 화면 파일에서 그대로 읽어 화면 문구와 항상 같게 유지한다.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const db = require('../db');

const FRONT_SRC = path.join(__dirname, '..', '..', 'frontend', 'src');

// 파일이 바뀌었을 때만 다시 읽음 (프론트만 배포돼도 최신 문구 반영)
const cache = {};
function readCached(file, parse) {
  const full = path.join(FRONT_SRC, file);
  const mtime = fs.statSync(full).mtimeMs;
  if (cache[file]?.mtime !== mtime) cache[file] = { mtime, value: parse(fs.readFileSync(full, 'utf8')) };
  return cache[file].value;
}

function loadKo() {
  return readCached('locales/ko.js', (src) => {
    const sandbox = { module: { exports: {} } };
    vm.runInNewContext(src.replace(/^\s*export\s+default/m, 'module.exports ='), sandbox, { timeout: 1000 });
    return sandbox.module.exports;
  });
}

const esc = (s) => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// 번역 문구 안의 <br>은 공백으로, 나머지 태그는 제거한 뒤 이스케이프
const text = (s) => esc(String(s ?? '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim());
const won = (n) => `₩${Number(n || 0).toLocaleString('ko-KR')}`;

const NAV = `<nav><a href="/">브랜드 소개</a> · <a href="/products">전체 상품</a> · <a href="/story">브랜드 스토리</a> · <a href="/contact">문의하기</a></nav>`;
const FOOTER_LINKS = `<p><a href="/terms">이용약관</a> · <a href="/privacy">개인정보처리방침</a> · <a href="/refund">환불정책</a> · <a href="/cookies">쿠키 정책</a></p>`;

function wrap(inner) {
  const ko = loadKo();
  // 손님 화면에서도 JS가 뜨기 전 잠깐 보일 수 있어 최소한의 모양만 입힘
  return `<div class="seo-fallback" style="max-width:760px;margin:48px auto;padding:0 20px;font-family:sans-serif;line-height:1.7;color:#333">${NAV}<main>${inner}</main><footer><p>${text(ko.about?.bizLine1)}</p><p>${text(ko.about?.bizLine2)}</p>${FOOTER_LINKS}</footer></div>`;
}

function productLinks(products) {
  if (!products.length) return '';
  return `<ul>${products.map((p) => `<li><a href="/products/${p.id}">${esc(p.name)}</a> ${won(p.price)}</li>`).join('')}</ul>`;
}

async function listProducts(limit) {
  const rows = await db('products').select('id', 'name', 'price').orderBy('id', 'desc');
  return limit ? rows.slice(0, limit) : rows;
}

// 홈(브랜드 소개) — About.vue의 섹션 순서대로
async function homeBody() {
  const a = loadKo().about || {};
  const aboutVue = readCached('views/About.vue', (s) => s);
  const featureTitles = (aboutVue.match(/const featureTitles = \[([^\]]*)\]/)?.[1] || '')
    .split(',').map((x) => x.trim().replace(/^'|'$/g, '')).filter(Boolean);
  const storeBlock = aboutVue.match(/const storeLocations = \[([\s\S]*?)\n\];/)?.[1] || '';
  const stores = [...storeBlock.matchAll(/name:\s*'([^']+)'/g)].map((m) => m[1]);
  const products = await listProducts(8);

  return wrap(`
<h1>벨크로캣(VELCROCAT)</h1>
<p>${text(a.heroDesc)}</p>
<section><h2>${text(a.storyTitle)}</h2><p>${text(a.storyDesc1)}</p><p>${text(a.storyDesc2)}</p></section>
<section><h2>OUR VALUES</h2><p>${[a.value1, a.value2, a.value3, a.value4].map(text).join(' ')}</p></section>
<section><h2>FEATURES</h2>${featureTitles.map((t, i) => `<h3>${esc(t)}</h3><p>${text(a[`feature${i + 1}`])}</p>`).join('')}</section>
<section><h2>${text(a.pickupTitle)}</h2><p>${text(a.pickupSub)}</p>${productLinks(products)}<p><a href="/products">${text(a.pickupMore)}</a></p></section>
${stores.length ? `<section><h2>${text(a.storeTitle)}</h2><p>${text(a.storeSub)}</p><ul>${stores.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></section>` : ''}
<section><h2>${text(a.ctaTitle)}</h2><p>${text(a.ctaDesc)}</p></section>`);
}

async function productsBody() {
  const products = await listProducts();
  return wrap(`
<h1>${text(loadKo().products?.allProducts || '전체 상품')}</h1>
<p>벨크로캣(VELCROCAT) 전체 상품 - 가디건, 니트, 풀오버 등 프리미엄 울 100% 의류를 만나보세요.</p>
${productLinks(products)}`);
}

// 브랜드 스토리 — 문구가 Story.vue 템플릿에 직접 쓰여 있어 거기서 제목·문단을 뽑아옴
function storyBody() {
  const vue = readCached('views/Story.vue', (s) => s);
  const tpl = vue.slice(0, vue.indexOf('<script'));
  const blocks = [...tpl.matchAll(/<(h1|h2|p)\b[^>]*>([\s\S]*?)<\/\1>/g)]
    .filter((m) => !m[2].includes('{{'))
    .map((m) => {
      const tag = m[1];
      const t = text(m[2]);
      return t ? `<${tag}>${t}</${tag}>` : '';
    })
    .join('\n');
  return wrap(`<h1>브랜드 스토리 | 벨크로캣(VELCROCAT)</h1>\n${blocks}`);
}

function contactBody() {
  const c = loadKo().contact || {};
  const types = [1, 2, 3, 4, 5, 6].map((i) => c[`type${i}`]).filter(Boolean);
  return wrap(`
<h1>${text(c.title)}</h1>
<p>${text(c.desc)}</p>
<h2>${text(c.typeLabel)}</h2>
<ul>${types.map((t) => `<li>${text(t)}</li>`).join('')}</ul>`);
}

// 약관류 — 번역 파일 섹션을 키 순서대로: pageTitle → h1, sNTitle → h2, Desc → p, Item → li
function policyBody(section) {
  const s = loadKo()[section] || {};
  let html = '';
  let inList = false;
  for (const [key, val] of Object.entries(s)) {
    if (typeof val !== 'string') continue;
    const isItem = /Item\d+$/.test(key);
    if (inList && !isItem) { html += '</ul>'; inList = false; }
    if (key === 'pageTitle') html += `<h1>${text(val)}</h1>`;
    else if (/Title$/.test(key)) html += `<h2>${text(val)}</h2>`;
    else if (isItem) { if (!inList) { html += '<ul>'; inList = true; } html += `<li>${text(val)}</li>`; }
    else html += `<p>${text(val)}</p>`;
  }
  if (inList) html += '</ul>';
  return wrap(html);
}

async function productBody(product) {
  return wrap(`
<h1>${esc(product.name)}</h1>
<p>${won(product.price)}${product.category ? ` · ${esc(product.category)}` : ''}</p>
${product.description ? `<p>${text(product.description)}</p>` : ''}
<p><a href="/products">전체 상품 보기</a></p>`);
}

const STATIC_BODIES = {
  '/': homeBody,
  '/products': productsBody,
  '/story': storyBody,
  '/contact': contactBody,
  '/terms': () => policyBody('terms'),
  '/privacy': () => policyBody('privacy'),
  '/refund': () => policyBody('refund'),
  '/cookies': () => policyBody('cookies')
};

async function getStaticBody(reqPath) {
  const fn = STATIC_BODIES[reqPath];
  return fn ? fn() : null;
}

// 빈 #app 자리에 본문을 끼움. 못 찾으면(템플릿 변경 등) 그대로 둠
function injectBody(html, body) {
  if (!body) return html;
  return html.replace(/<div id="app"><\/div>/, `<div id="app">${body}</div>`);
}

module.exports = { getStaticBody, productBody, injectBody };
