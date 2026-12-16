<template>
  <div class="about-page">

    <!-- MRU식 네비게이션 -->
    <nav class="brand-nav">
      <router-link to="/home" class="brand-nav-logo">
        <img src="../image/osakamarketLOGO2.png" alt="Velcro Cat" />
        <span class="brand-nav-name">VELCROCAT</span>
      </router-link>
      <div class="brand-nav-right">
        <div class="brand-nav-main">
          <router-link to="/home">HOME</router-link>
          <a href="#concept" @click.prevent="scrollTo('concept')">CONCEPT</a>
          <a href="#pickup" @click.prevent="scrollTo('pickup')">PICK UP</a>
          <router-link to="/story">STORY</router-link>
          <router-link to="/products">SHOP</router-link>
          <router-link to="/contact">CONTACT</router-link>
        </div>
        <div class="brand-nav-sub">
          <router-link to="/privacy" class="sub-link">{{ t('about.navPrivacy') }}</router-link>
          <router-link to="/terms" class="sub-link">{{ t('terms.pageTitle') }}</router-link>
          <a v-for="s in socialLinks" :key="s.label" :href="s.href" target="_blank" rel="noopener" class="sub-social" :title="s.label" :aria-label="s.label" v-html="s.icon"></a>
        </div>
        <div class="brand-nav-btns">
          <LanguageSwitcher class="brand-nav-lang" />
          <router-link to="/products" class="nav-btn nav-btn-gray">ONLINE SHOP</router-link>
        </div>
      </div>
      <!-- 모바일 햄버거 -->
      <button class="hamburger-btn" @click="mobileMenuOpen = !mobileMenuOpen" :class="{ open: mobileMenuOpen }">
        <span></span><span></span><span></span>
      </button>
    </nav>
    <!-- 모바일 메뉴 -->
    <div class="mobile-menu-overlay" :class="{ open: mobileMenuOpen }" @click="mobileMenuOpen = false"></div>
    <nav class="mobile-menu" :class="{ open: mobileMenuOpen }">
      <router-link to="/home" @click="mobileMenuOpen = false">HOME</router-link>
      <a href="#concept" @click.prevent="scrollTo('concept'); mobileMenuOpen = false">CONCEPT</a>
      <a href="#pickup" @click.prevent="scrollTo('pickup'); mobileMenuOpen = false">PICK UP</a>
      <router-link to="/story" @click="mobileMenuOpen = false">STORY</router-link>
      <router-link to="/products" @click="mobileMenuOpen = false">SHOP</router-link>
      <router-link to="/contact" @click="mobileMenuOpen = false">CONTACT</router-link>
      <router-link to="/products" class="mobile-menu-shop" @click="mobileMenuOpen = false">ONLINE SHOP</router-link>
      <LanguageSwitcher class="mobile-menu-lang" />
      <div class="mobile-menu-social">
        <a v-for="s in socialLinks" :key="s.label" :href="s.href" target="_blank" rel="noopener" :title="s.label" :aria-label="s.label" v-html="s.icon"></a>
      </div>
      <div class="mobile-menu-legal">
        <router-link to="/privacy" @click="mobileMenuOpen = false">{{ t('about.navPrivacy') }}</router-link>
        <router-link to="/terms" @click="mobileMenuOpen = false">{{ t('terms.pageTitle') }}</router-link>
      </div>
    </nav>

    <!-- 히어로 (배경 이미지 — 울 소재/니트) -->
    <section class="about-hero">
      <div class="hero-video-wrap">
        <img src="/hero-wool.jpg" alt="Wool knitwear" class="hero-video active" />
        <div class="hero-video-overlay"></div>
      </div>
      <div class="hero-content">
        <div class="hero-wordmark hero-reveal hero-reveal-2">
          <img src="/cat-icon-hero.png" alt="Velcro Cat" class="hero-cat-icon" />
          <div class="hero-wordmark-text">
            <span class="hero-wordmark-main">VELCRO</span>
            <span class="hero-wordmark-sub">CAT</span>
          </div>
        </div>
        <p class="hero-desc hero-reveal hero-reveal-3" v-html="t('about.heroDesc')"></p>
        <div class="hero-btns hero-reveal hero-reveal-4">
          <router-link to="/products" class="second-hero-btn">{{ t('about.shopBtn') }}</router-link>
          <router-link to="/contact" class="second-hero-btn btn-outline">{{ t('about.contactBtn') }}</router-link>
        </div>
      </div>
      <!-- 사운드 토글 (좌측 하단, 히어로 위에 떠 있음) -->
      <button
        class="hero-sound-btn"
        :class="{ muted: isMuted }"
        @click="toggleMute"
        :title="isMuted ? t('about.soundTurnOn') : t('about.soundTurnOff')"
        :aria-label="isMuted ? t('about.soundTurnOn') : t('about.soundTurnOff')"
      >
        <svg v-if="!isMuted" width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
          <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>
        </svg>
        <svg v-else width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
          <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.17v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/>
        </svg>
        <span class="hero-sound-label">{{ isMuted ? t('about.soundTurnOn') : t('about.soundTurnOff') }}</span>
      </button>
      <div class="hero-scroll-cue" aria-hidden="true">
        <span class="hero-scroll-cue-line"></span>
      </div>
    </section>

    <!-- 마키 텍스트 -->
    <div class="marquee-section">
      <div class="marquee-track">
        <span class="marquee-item" v-for="n in 2" :key="n">
          VELCROCAT <span class="dot"></span>
          PREMIUM WOOL 100% <span class="dot"></span>
          HIGH QUALITY <span class="dot"></span>
          COMFORTABLE <span class="dot"></span>
          MINIMAL <span class="dot"></span>
          EVERYDAY <span class="dot"></span>
        </span>
      </div>
    </div>

    <!-- 패럴랙스 로고 섹션 -->
    <div class="parallax-wrap">
      <!-- 로고 고정 배경 -->
      <div class="parallax-bg">
        <div class="parallax-logo-text">
          <img src="../image/osakamarketLOGO2.png" alt="Velcro Cat" class="parallax-cat" />
          <div class="parallax-velcro">VELCRO</div>
          <div class="parallax-cat-text">CAT</div>
        </div>
      </div>
      <!-- 스크롤 콘텐츠 -->
      <div class="parallax-content">
        <!-- 설명 블록들이 먼저 보임 -->
        <div class="parallax-card parallax-card-1">
          <h2 class="parallax-title" v-html="t('about.card1Title')"></h2>
          <p class="parallax-desc" v-html="t('about.card1Desc')"></p>
        </div>
        <div class="parallax-card parallax-card-2">
          <h2 class="parallax-title" v-html="t('about.card2Title')"></h2>
          <p class="parallax-desc" v-html="t('about.card2Desc')"></p>
        </div>
        <div class="parallax-card parallax-card-3">
          <h2 class="parallax-title" v-html="t('about.card3Title')"></h2>
          <p class="parallax-desc" v-html="t('about.card3Desc')"></p>
        </div>
        <!-- 마지막에 로고가 드러나는 빈 공간 -->
        <div class="parallax-spacer"></div>
      </div>
    </div>

    <!-- 브랜드 스토리 (CONCEPT) -->
    <section id="concept" class="section story" ref="storyRef">
      <div class="story-layout">
        <div class="story-visual">
          <img src="/story-osaka-cat.jpg" alt="Cat sitting in an Osaka alley" class="story-gif" loading="lazy" />
        </div>
        <div class="story-text">
          <h2 class="section-title" v-html="t('about.storyTitle')"></h2>
          <p class="story-desc">{{ t('about.storyDesc1') }}</p>
          <p class="story-desc">{{ t('about.storyDesc2') }}</p>
        </div>
      </div>
    </section>

    <!-- 브랜드 가치 -->
    <section class="section values">
      <p class="values-label">OUR VALUES</p>
      <h2 class="values-manifesto">
        <span
          v-for="(kw, i) in valueKeywords"
          :key="kw"
          class="values-phrase"
          :class="{ filled: valuesFilled > i }"
        >{{ t(`about.value${i + 1}`) }}</span>
      </h2>
    </section>

    <!-- 특징 섹션 -->
    <section class="section features">
      <div class="features-layout">
        <div class="features-visual">
          <img src="../image/osakamarketLOGO5.png" alt="Velcro Cat" class="features-gif" />
        </div>
        <div class="features-list">
          <div class="feature-item" v-for="(title, i) in featureTitles" :key="title">
            <span class="feature-num">0{{ i + 1 }}</span>
            <div class="feature-body">
              <h3>{{ title }}</h3>
              <p>{{ t(`about.feature${i + 1}`) }}</p>
            </div>
            <span class="feature-line" aria-hidden="true"></span>
          </div>
        </div>
      </div>
    </section>

    <!-- PICK UP 섹션 -->
    <section id="pickup" class="section pickup">
      <div class="pickup-header">
        <h2 class="section-title">{{ t('about.pickupTitle') }}</h2>
        <p class="pickup-sub">{{ t('about.pickupSub') }}</p>
      </div>
      <div class="pickup-grid">
        <router-link
          v-for="item in pickupItems"
          :key="item.id"
          :to="`/products/${item.id}`"
          class="pickup-card"
        >
          <div class="pickup-img-wrap">
            <img :src="item.image" :alt="lf(item, 'name')" />
          </div>
          <p class="pickup-name">{{ lf(item, 'name') }}</p>
          <p class="pickup-price"><SalePrice :price="item.price" :original="item.original_price" /></p>
        </router-link>
      </div>
      <div class="pickup-more">
        <router-link to="/products" class="btn-outline">{{ t('about.pickupMore') }}</router-link>
      </div>
    </section>

    <!-- 매장 입점 스냅샷 -->
    <section class="section instore">
      <div class="pickup-header">
        <h2 class="section-title">{{ t('about.storeTitle') }}</h2>
        <p class="pickup-sub">{{ t('about.storeSub') }}</p>
      </div>
      <div class="instore-location" v-for="loc in storeLocations" :key="loc.name">
        <div class="instore-location-header">
          <span class="instore-location-name">{{ loc.name }}</span>
        </div>
        <div class="instore-gallery">
          <div class="instore-col">
            <div class="instore-frame" v-for="img in loc.images.slice(0, 2)" :key="img.src">
              <img :src="img.src" :alt="img.alt" loading="lazy" />
            </div>
          </div>
          <div class="instore-col instore-col-offset">
            <div class="instore-frame" v-for="img in loc.images.slice(2, 4)" :key="img.src">
              <img :src="img.src" :alt="img.alt" loading="lazy" />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA (video3.gif 배경) -->
    <section class="second-hero">
      <video src="../image/video3.mp4" class="second-hero-bg" autoplay muted loop playsinline />
      <div class="second-hero-content">
        <h2 class="second-hero-title" v-html="t('about.ctaTitle')"></h2>
        <p class="second-hero-desc" v-html="t('about.ctaDesc')"></p>
        <div class="second-hero-actions">
          <router-link to="/products" class="second-hero-btn">{{ t('about.shopBtn') }}</router-link>
          <router-link to="/contact" class="second-hero-btn btn-outline">{{ t('about.contactBtn') }}</router-link>
        </div>
      </div>
    </section>

    <!-- 브랜드 푸터 -->
    <footer class="brand-footer">
      <div class="footer-inner">
        <div class="footer-logo">
          <img src="../image/osakamarketLOGO2.png" alt="Velcro Cat" />
          <span>VELCROCAT</span>
        </div>
        <div class="footer-nav">
          <router-link to="/home">HOME</router-link>
          <router-link to="/story">STORY</router-link>
          <router-link to="/products">SHOP</router-link>
          <router-link to="/contact">CONTACT</router-link>
          <router-link to="/">BRAND</router-link>
          <a href="https://smartstore.naver.com/vcat" target="_blank">NAVER STORE</a>
        </div>
        <div class="footer-biz">
          <p>{{ t('about.bizLine1') }}</p>
          <p>{{ t('about.bizLine2') }}</p>
          <p>{{ t('about.bizLine3') }}</p>
          <p>{{ t('footer.companyEmail') }}</p>
          <p>{{ t('footer.companyJapanBranch') }}</p>
          <p>{{ t('footer.companyJapanAddress') }}</p>
        </div>
        <p class="footer-copy">{{ t('footer.copyright') }}</p>
      </div>
    </footer>

  </div>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import axios from 'axios';
import bgMusic from '../image/music.mp3';
import LanguageSwitcher from '../components/LanguageSwitcher.vue';
import { useLocalized } from '../composables/useLocalized';
import SalePrice from '../components/SalePrice.vue';

const { t } = useI18n();
const { lf } = useLocalized();
const storyRef = ref(null);
const pickupItems = ref([]);
const storeLocations = [
  {
    name: '파주신세계 명품아울렛매장',
    images: [
      { src: '/store-entrance-wide.jpg', alt: 'Velcrocat store entrance with sweaters on display' },
      { src: '/store-gray-polo-rack.jpg', alt: 'Velcrocat gray polo on rack in store' },
      { src: '/store-paju-knit.jpg', alt: 'Velcrocat cream knit on display in store' },
      { src: '/store-paju-cardigan.jpg', alt: 'Velcrocat navy cardigan on display in store' }
    ]
  },
  {
    name: '광명롯데 명품아울렛매장',
    images: [
      { src: '/store-gwangmyeong-entrance.jpg', alt: 'Velcrocat store entrance in Gwangmyeong Lotte outlet' },
      { src: '/store-gwangmyeong-signage.jpg', alt: 'Velcrocat signage in Gwangmyeong Lotte outlet' },
      { src: '/store-gwangmyeong-rack.jpg', alt: 'Velcrocat rack display in Gwangmyeong Lotte outlet' },
      { src: '/store-polo-black.jpg', alt: 'Velcrocat black polo in store' }
    ]
  },
  {
    name: '울산롯데 명품아울렛매장',
    images: [
      { src: '/store-ulsan-entrance.jpg', alt: 'Velcrocat store entrance in Ulsan Lotte outlet' },
      { src: '/store-ulsan-rack.jpg', alt: 'Velcrocat rack display in Ulsan Lotte outlet' },
      { src: '/store-ulsan-tshirt.jpg', alt: 'Velcrocat t-shirt on display in Ulsan Lotte outlet' },
      { src: '/store-ulsan-polo.jpg', alt: 'Velcrocat polo on display in Ulsan Lotte outlet' }
    ]
  }
];
const bgAudio = ref(null);
const musicStarted = ref(false);
const mobileMenuOpen = ref(false);
const isMuted = ref(false);

function toggleMute() {
  isMuted.value = !isMuted.value;
  // 자동재생 차단 우회용 document 핸들러가 남아있으면 제거 (이 클릭으로 새 Audio 생성 차단)
  if (tryStartMusicHandler) {
    document.removeEventListener('click', tryStartMusicHandler);
    document.removeEventListener('touchstart', tryStartMusicHandler);
    tryStartMusicHandler = null;
  }
  if (!bgAudio.value) return;
  bgAudio.value.muted = isMuted.value;
  // 음소거 해제 시 아직 재생 안 됐다면 이 클릭을 이용해 재생 시도
  if (!isMuted.value && !musicStarted.value) {
    bgAudio.value.play().then(() => { musicStarted.value = true; }).catch(() => {});
  }
}
let tryStartMusicHandler = null;

async function loadPickup() {
  try {
    const res = await axios.get('/api/products?limit=4');
    pickupItems.value = (res.data.products || res.data).slice(0, 4);
  } catch { /* ignore */ }
}

function scrollTo(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// 음악 시작 (사용자 인터랙션 후)
function startMusic() {
  if (musicStarted.value || !bgAudio.value) return;
  bgAudio.value.volume = 0.1;
  bgAudio.value.play().then(() => {
    musicStarted.value = true;
  }).catch(() => {});
}

// 스크롤에 따라 음악 볼륨 페이드
function updateMusicVolume(scrollTop) {
  if (!bgAudio.value || !musicStarted.value) return;
  const heroHeight = window.innerHeight;
  const ratio = Math.max(0, 1 - scrollTop / heroHeight);
  try { bgAudio.value.volume = Math.max(0, Math.min(1, ratio * 0.1)); } catch {}
}

// 스크롤 위치 가져오기 (iOS 호환)
function getScrollTop() {
  const page = document.querySelector('.about-page');
  if (page && page.scrollTop > 0) return page.scrollTop;
  if (window.scrollY > 0) return window.scrollY;
  if (window.pageYOffset > 0) return window.pageYOffset;
  if (document.documentElement.scrollTop > 0) return document.documentElement.scrollTop;
  return 0;
}

const socialLinks = [
  { label: 'Instagram', href: 'https://www.instagram.com/', icon: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>' },
  { label: 'Naver Blog', href: 'https://blog.naver.com/velcrocat_1', icon: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2.5" y="2.5" width="19" height="19" rx="5"/><path d="M9 6.5v11"/><circle cx="12" cy="14.5" r="3"/></svg>' },
  { label: 'KakaoTalk', href: 'https://open.kakao.com/o/srBatVUi', icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3C6.48 3 2 6.58 2 11c0 2.83 1.84 5.31 4.6 6.72L5.6 21.5l4.3-2.84c.68.11 1.38.16 2.1.16 5.52 0 10-3.58 10-8S17.52 3 12 3z"/></svg>' }
];
const valueKeywords = ['COMFORT', 'MINIMAL', 'MATERIAL', 'EVERYDAY'];
const featureTitles = ['Japan Quality', 'Unisex Fit', 'Season-less', 'Sustainable'];
const valuesFilled = ref(0);

// 가치 선언문: 문장 top이 화면 85% 지점에 닿으면 채우기 시작, bottom이 화면 중앙에 닿으면 전부 채움
function updateValuesFill() {
  const el = document.querySelector('.values-manifesto');
  if (!el) return;
  const r = el.getBoundingClientRect();
  const vh = window.innerHeight;
  const progress = (vh * 0.85 - r.top) / (vh * 0.35 + r.height);
  valuesFilled.value = Math.max(0, Math.min(valueKeywords.length, Math.ceil(progress * valueKeywords.length)));
}

// 스크롤 시 네비바 배경 + 글씨 색 전환
let lastScrollTop = 0;
function handleScroll() {
  const nav = document.querySelector('.brand-nav');
  const page = document.querySelector('.about-page');
  if (!nav || !page) return;
  const scrollTop = getScrollTop();
  updateMusicVolume(scrollTop);
  updateValuesFill();
  // 아래로 스크롤하면 숨기고, 위로 스크롤하거나 최상단이면 다시 보여줌
  if (scrollTop > lastScrollTop && scrollTop > 160) {
    nav.classList.add('nav-hidden');
  } else {
    nav.classList.remove('nav-hidden');
  }
  lastScrollTop = Math.max(0, scrollTop);
  const marquee = page.querySelector('.marquee-section');
  const parallax = page.querySelector('.parallax-wrap');
  const darkEnd = (marquee ? marquee.offsetTop + marquee.offsetHeight : window.innerHeight) +
                  (parallax ? parallax.offsetHeight : 0);
  if (scrollTop > darkEnd - 80) {
    // 흰 콘텐츠 영역: 흰 배경 + 로고만
    nav.style.background = '#fff';
    nav.style.backdropFilter = 'none';
    nav.classList.add('nav-light');
    nav.classList.add('nav-logo-only');
  } else if (scrollTop > 80) {
    // 마키+로고 영역: 반투명 검은 배경
    nav.style.background = 'rgba(0,0,0,0.4)';
    nav.style.backdropFilter = 'blur(6px)';
    nav.classList.remove('nav-light');
    nav.classList.remove('nav-logo-only');
  } else {
    // 히어로 최상단: 투명
    nav.style.background = 'transparent';
    nav.style.backdropFilter = 'none';
    nav.classList.remove('nav-light');
    nav.classList.remove('nav-logo-only');
  }
}

onMounted(() => {
  const page = document.querySelector('.about-page');
  if (page) page.addEventListener('scroll', handleScroll, { passive: true });
  window.addEventListener('scroll', handleScroll, { passive: true });
  // iOS: touchmove로도 스크롤 감지
  if (page) page.addEventListener('touchmove', handleScroll, { passive: true });
  window.addEventListener('touchmove', handleScroll, { passive: true });
  loadPickup();
  // 히어로 텍스트 순차 등장
  setTimeout(() => {
    document.querySelectorAll('.hero-reveal').forEach((el, i) => {
      setTimeout(() => el.classList.add('show'), 300 * (i + 1));
    });
  }, 200);
  // 배경 음악 설정 — 즉시 재생 시도, 실패 시 첫 인터랙션에서 재생
  bgAudio.value = new Audio(bgMusic);
  bgAudio.value.loop = true;
  bgAudio.value.volume = 0;
  bgAudio.value.play().then(() => {
    musicStarted.value = true;
    let vol = 0;
    const fadeIn = setInterval(() => {
      vol = Math.min(vol + 0.01, 0.1);
      if (bgAudio.value) bgAudio.value.volume = vol;
      if (vol >= 0.1) clearInterval(fadeIn);
    }, 100);
  }).catch(() => {
    // iOS: 자동재생 차단 시 첫 클릭/터치에서 새 Audio 생성 후 재생
    tryStartMusicHandler = () => {
      if (!bgAudio.value) return; // 이미 unmounted됨
      bgAudio.value = new Audio(bgMusic);
      bgAudio.value.loop = true;
      bgAudio.value.volume = 0.1;
      bgAudio.value.muted = isMuted.value; // 사용자가 이미 음소거 눌렀으면 존중
      bgAudio.value.play().then(() => {
        musicStarted.value = true;
      }).catch(() => {});
      document.removeEventListener('click', tryStartMusicHandler);
      document.removeEventListener('touchstart', tryStartMusicHandler);
      tryStartMusicHandler = null;
    };
    document.addEventListener('click', tryStartMusicHandler);
    document.addEventListener('touchstart', tryStartMusicHandler);
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

  document.querySelectorAll('.about-page .section, .about-page .feature-item, .about-page .instore-location').forEach(el => {
    observer.observe(el);
  });
});

onUnmounted(() => {
  const page = document.querySelector('.about-page');
  if (page) page.removeEventListener('scroll', handleScroll);
  if (page) page.removeEventListener('touchmove', handleScroll);
  window.removeEventListener('scroll', handleScroll);
  window.removeEventListener('touchmove', handleScroll);
  // 음악 정리
  if (bgAudio.value) {
    bgAudio.value.pause();
    bgAudio.value.src = '';
    bgAudio.value = null;
  }
  musicStarted.value = false;
  // 미실행 이벤트 핸들러 제거
  if (tryStartMusicHandler) {
    document.removeEventListener('click', tryStartMusicHandler);
    document.removeEventListener('touchstart', tryStartMusicHandler);
    tryStartMusicHandler = null;
  }
});
</script>

<style scoped>
/* MRU식 네비게이션 */
.brand-nav {
  position: fixed;
  top: 0; left: 0; right: 0;
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24px 48px;
  gap: 20px;
  background: transparent;
  backdrop-filter: none;
  transition: background 0.3s, transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
  white-space: nowrap;
  min-height: 52px;
  flex-wrap: nowrap;
  overflow: hidden;
}
.brand-nav.nav-hidden {
  transform: translateY(-100%);
}
/* 흰 배경 영역에서도 메뉴 항상 표시 */

/* 흰 배경일 때 검은 글씨 */
.brand-nav.nav-light .brand-nav-name { color: #111; }
.brand-nav.nav-light .brand-nav-main a { color: rgba(0,0,0,0.5); }
.brand-nav.nav-light .brand-nav-main a:hover,
.brand-nav.nav-light .brand-nav-main a.router-link-active { color: #111; }
.brand-nav.nav-light .brand-nav-sub { border-left-color: rgba(0,0,0,0.15); }
.brand-nav.nav-light .sub-link { color: rgba(0,0,0,0.4); }
.brand-nav.nav-light .sub-link:hover { color: #111; }
.brand-nav.nav-light .sub-social { color: rgba(0,0,0,0.4); }
.brand-nav.nav-light .sub-social:hover { color: #111; }
.brand-nav.nav-light .nav-btn { border-color: #111; color: #111; }
.brand-nav.nav-light .nav-btn:hover { background: #111; color: #fff; }

/* 흰 배경 영역: 흰 배경 + 검은 글씨 */

.brand-nav-logo {
  display: flex;
  align-items: center;
  gap: 5px;
  text-decoration: none;
  flex-shrink: 0;
  margin-left: 60px;
}
.brand-nav-logo img {
  height: 26px;
  width: auto;
  object-fit: contain;
}
.brand-nav-name {
  font-size: 15px;
  font-weight: 800;
  letter-spacing: 1px;
  color: #fff;
}
.brand-nav-right {
  display: flex;
  align-items: center;
  gap: 20px;
  flex-shrink: 0;
}
.brand-nav-main {
  display: flex;
  gap: 20px;
  flex-shrink: 0;
}
.brand-nav-main a {
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 2px;
  color: rgba(255,255,255,0.65);
  text-decoration: none;
  transition: color 0.2s;
  text-transform: uppercase;
}
.brand-nav-main a:hover,
.brand-nav-main a.router-link-active { color: #fff; }
.brand-nav-sub {
  display: flex;
  align-items: center;
  gap: 10px;
  border-left: 1px solid rgba(255,255,255,0.15);
  padding-left: 16px;
}
.sub-link {
  font-size: 13px;
  color: rgba(255,255,255,0.4);
  text-decoration: none;
  transition: color 0.2s;
}
.sub-link:hover { color: #fff; }
.sub-social {
  color: rgba(255,255,255,0.4);
  transition: color 0.2s;
  display: flex;
  align-items: center;
}
.sub-social:hover { color: #fff; }
.brand-nav-btns {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 4px;
}
.brand-nav-btns :deep(.lang-switcher-btn) { color: #fff; }
.brand-nav.nav-light .brand-nav-btns :deep(.lang-switcher-btn) { color: #111; }

/* 히어로 영상 위에 떠 있는 사운드 토글 */
.hero-sound-btn {
  position: absolute;
  bottom: 36px;
  left: 36px;
  z-index: 10;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 22px 14px 18px;
  background: rgba(0,0,0,0.45);
  border: 1.5px solid rgba(255,255,255,0.5);
  border-radius: 999px;
  color: #fff;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 1.5px;
  cursor: pointer;
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  transition: transform 0.2s, background 0.2s, color 0.2s, border-color 0.2s;
}
.hero-sound-btn:hover {
  background: #fff;
  color: #111;
  border-color: #fff;
  transform: translateY(-2px);
}
.hero-sound-btn.muted {
  background: rgba(0,0,0,0.6);
  color: rgba(255,255,255,0.7);
}
.hero-sound-btn.muted:hover {
  background: #fff;
  color: #111;
}
.hero-sound-label { line-height: 1; }

.hero-scroll-cue {
  position: absolute;
  bottom: 40px;
  left: 50%;
  transform: translateX(-50%);
  width: 1px;
  height: 56px;
  background: rgba(255,255,255,0.25);
  overflow: hidden;
  z-index: 5;
}
.hero-scroll-cue-line {
  position: absolute;
  top: -56px;
  left: 0;
  width: 100%;
  height: 56px;
  background: linear-gradient(to bottom, transparent, #fff, transparent);
  animation: heroScrollCue 2.2s cubic-bezier(0.16, 1, 0.3, 1) infinite;
}
@keyframes heroScrollCue {
  0% { top: -56px; }
  100% { top: 56px; }
}
@media (max-width: 600px) {
  .hero-scroll-cue { display: none; }
}
@media (max-width: 600px) {
  .hero-sound-btn {
    bottom: 24px;
    left: 20px;
    padding: 12px 18px 12px 14px;
    font-size: 13px;
    letter-spacing: 1px;
  }
  .hero-sound-btn svg { width: 24px; height: 24px; }
}

.nav-btn {
  display: inline-block;
  padding: 10px 24px;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 2px;
  text-decoration: none;
  border: 1px solid rgba(255,255,255,0.3);
  color: #fff;
  transition: all 0.2s;
}
.nav-btn:hover {
  background: #fff;
  color: #111;
}
.nav-btn-gray {
  background: rgba(255,255,255,0.1);
}

/* 공통 */
.about-page {
  background: #fff;
  color: #111;
  overflow-x: hidden;
  overflow-y: auto;
  height: 100vh;
}
.section {
  padding: 100px 24px;
  max-width: 1200px;
  margin: 0 auto;
  position: relative;
  z-index: 100;
  opacity: 0;
  transform: translateY(40px);
  transition: opacity 0.7s ease, transform 0.7s ease;
}
.section.visible {
  opacity: 1;
  transform: translateY(0);
}
.section-label {
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 4px;
  text-transform: uppercase;
  color: #767676;
  margin-bottom: 14px;
}
.section-title {
  font-size: 38px;
  font-weight: 800;
  line-height: 1.3;
  letter-spacing: -0.5px;
  color: #111;
  margin-bottom: 24px;
}

/* 히어로 */
.about-hero {
  position: relative;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  overflow: hidden;
  background: #0a0a0a;
}
.hero-video-wrap {
  position: absolute;
  inset: 0;
  z-index: 0;
}
.hero-video {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  transition: opacity 1.5s ease;
}
.hero-video.active {
  opacity: 1;
}
.hero-video-overlay {
  position: absolute;
  inset: 0;
  z-index: 1;
  background: rgba(0, 0, 0, 0.5);
}
.hero-content {
  position: relative;
  z-index: 2;
  padding: 0 24px;
}
/* 히어로 텍스트 순차 등장 */
.hero-reveal {
  opacity: 0;
  transform: translateY(36px);
  transition: opacity 0.8s ease, transform 0.8s ease;
}
.hero-reveal.show {
  opacity: 1;
  transform: translateY(0);
}
.hero-label {
  display: inline-block;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 5px;
  text-transform: uppercase;
  color: #888;
  border: 1px solid #333;
  padding: 8px 20px;
  margin-bottom: 32px;
}
.hero-title {
  font-size: 72px;
  font-weight: 900;
  letter-spacing: 8px;
  line-height: 1.1;
  color: #fff;
  margin-bottom: 24px;
}
.hero-title .accent {
  background: linear-gradient(135deg, #e0e0e0, #888);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
.hero-logo {
  height: 120px;
  width: auto;
  object-fit: contain;
  display: block;
  margin: 0 auto -10px;
}
.hero-wordmark {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin: 0 auto 16px;
}
.hero-cat-icon {
  height: 126px;
  width: auto;
  object-fit: contain;
  margin-bottom: 10px;
}
.hero-wordmark-text {
  display: flex;
  flex-direction: column;
  align-items: center;
  line-height: 1.05;
}
.hero-wordmark-main,
.hero-wordmark-sub {
  font-size: 51px;
  font-weight: 900;
  letter-spacing: 4px;
}
.hero-wordmark-main {
  color: #fff;
}
.hero-wordmark-sub {
  color: rgba(255, 255, 255, 0.55);
}
.hero-desc {
  font-size: 17px;
  color: #767676;
  line-height: 1.8;
  letter-spacing: 0.5px;
  max-width: 480px;
  margin: 0 auto;
}
.hero-btns {
  display: flex;
  gap: 12px;
  justify-content: center;
  margin-top: 32px;
}
.hero-reveal-4 {
  transition-delay: 1.2s;
}
/* 마키 텍스트 */
.marquee-section {
  background: #fff;
  padding: 28px 0;
  overflow: hidden;
  white-space: nowrap;
  border-top: 1px solid #eee;
  border-bottom: 1px solid #eee;
}
.marquee-track {
  display: inline-flex;
  animation: marquee 25s linear infinite;
}
.marquee-item {
  font-size: 22px;
  font-weight: 800;
  letter-spacing: 6px;
  color: #111;
  padding: 0 12px;
}
.dot {
  display: inline-block;
  width: 5px;
  height: 5px;
  background: #ccc;
  border-radius: 50%;
  vertical-align: middle;
  margin: 0 20px;
}
@keyframes marquee {
  0% { transform: translateX(0); }
  100% { transform: translateX(-50%); }
}

/* 패럴랙스 로고 섹션 */
.parallax-wrap {
  position: relative;
}
.parallax-bg {
  position: sticky;
  top: 0;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  z-index: 0;
}
.parallax-logo-text {
  display: flex;
  flex-direction: column;
  align-items: center;
  user-select: none;
  pointer-events: none;
}
.parallax-cat {
  height: 130px;
  width: auto;
  object-fit: contain;
  margin-bottom: -6px;
}
.parallax-velcro {
  font-size: 80px;
  font-weight: 900;
  color: #111;
  letter-spacing: 6px;
  line-height: 1;
}
.parallax-cat-text {
  font-size: 68px;
  font-weight: 900;
  color: #111;
  letter-spacing: 8px;
  line-height: 1;
  margin-top: -2px;
}

.parallax-logo-group {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0;
  user-select: none;
  pointer-events: none;
}
.parallax-logo-top {
  height: 55vh;
  max-height: 420px;
  width: auto;
  object-fit: contain;
}
.parallax-logo-bottom {
  height: 22vh;
  max-height: 180px;
  width: auto;
  object-fit: contain;
  margin-top: 4px;
}
.parallax-logo {
  height: 80vh;
  max-height: 600px;
  width: auto;
  object-fit: contain;
  user-select: none;
  pointer-events: none;
}
.parallax-content {
  position: relative;
  z-index: 100;
}
.parallax-spacer {
  height: 100vh;
}
.parallax-card {
  max-width: 100%;
  margin: 0;
  padding: 80px 32px;
  text-align: center;
  background: rgba(255,255,255,0.95);
}
.parallax-card-1 {
  background: rgba(255,255,255,0.97);
}
.parallax-card-2 {
  background: rgba(255,255,255,0.85);
  backdrop-filter: blur(2px);
}
.parallax-card-3 {
  background: rgba(255,255,255,0.6);
  backdrop-filter: blur(2px);
}
.parallax-label {
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 5px;
  color: #767676;
  text-transform: uppercase;
  margin-bottom: 20px;
}
.parallax-title {
  font-size: 42px;
  font-weight: 800;
  line-height: 1.3;
  color: #111;
  margin-bottom: 24px;
}
.parallax-desc {
  font-size: 16px;
  line-height: 2;
  color: #333;
}

/* 브랜드 스토리 */
.story-layout {
  display: flex;
  gap: 80px;
  align-items: center;
}
.story-visual {
  flex-shrink: 0;
  width: 460px;
  height: 560px;
  background: #fff;
  overflow: hidden;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  clip-path: inset(0 0 100% 0);
  transition: clip-path 1.1s cubic-bezier(0.16, 1, 0.3, 1);
}
.story.visible .story-visual {
  clip-path: inset(0 0 0% 0);
}
.story-gif {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: scale(1.15);
  transition: transform 1.3s cubic-bezier(0.16, 1, 0.3, 1);
}
.story.visible .story-gif {
  transform: scale(1);
}
.story-text { flex: 1; }
.story-desc {
  font-size: 16px;
  line-height: 2;
  color: #555;
  margin-bottom: 16px;
  letter-spacing: 0.3px;
}

/* 브랜드 가치 */
.values { padding-top: 160px; padding-bottom: 160px; text-align: center; }
.values-label {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 5px;
  color: #aaa;
  margin-bottom: 48px;
}
.values-manifesto {
  font-size: 34px;
  font-weight: 500;
  line-height: 1.9;
  letter-spacing: -0.3px;
  word-break: keep-all;
}
.values-phrase {
  display: block;
  color: #d4d4d4;
  transition: color 0.9s cubic-bezier(0.16, 1, 0.3, 1);
}
.values-phrase.filled { color: #111; }

/* 특징 */
.features-layout {
  display: flex;
  gap: 64px;
  align-items: flex-start;
}
.features-visual {
  flex-shrink: 0;
  width: 420px;
  height: 540px;
  background: #fff;
  overflow: hidden;
  position: sticky;
  top: 80px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  clip-path: inset(0 0 100% 0);
  transition: clip-path 1.1s cubic-bezier(0.16, 1, 0.3, 1);
}
.features.visible .features-visual {
  clip-path: inset(0 0 0% 0);
}
.features-gif {
  width: 100%;
  height: 100%;
  object-fit: contain;
  position: absolute;
  top: 0;
  left: 0;
  transform: scale(1.15);
  transition: transform 1.3s cubic-bezier(0.16, 1, 0.3, 1);
}
.features.visible .features-gif {
  transform: scale(1);
}
.features-list { flex: 1; }
.feature-item {
  position: relative;
  display: flex;
  gap: 28px;
  padding: 32px 0;
  cursor: default;
}
.feature-num {
  flex-shrink: 0;
  min-width: 22px;
  padding-top: 5px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 2px;
  color: #c4c4c4;
  opacity: 0;
  transition: opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1), color 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}
.feature-body {
  transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}
.feature-item h3,
.feature-item p {
  opacity: 0;
  transform: translateY(18px);
  transition: opacity 0.9s cubic-bezier(0.16, 1, 0.3, 1), transform 0.9s cubic-bezier(0.16, 1, 0.3, 1), color 0.4s;
}
.feature-item h3 {
  font-size: 18px;
  font-weight: 700;
  margin-bottom: 10px;
  letter-spacing: 1px;
}
.feature-item p {
  font-size: 15px;
  line-height: 1.9;
  color: #707070;
  transition-delay: 0.12s;
}
/* 구분선이 왼쪽에서 오른쪽으로 그려짐 */
.feature-line {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 1px;
  background: #e6e6e6;
  transform: scaleX(0);
  transform-origin: left center;
  transition: transform 1.2s cubic-bezier(0.16, 1, 0.3, 1) 0.2s;
}
.feature-item.visible .feature-num { opacity: 1; }
.feature-item.visible h3,
.feature-item.visible p { opacity: 1; transform: translateY(0); }
.feature-item.visible .feature-line { transform: scaleX(1); }
.feature-item:hover .feature-num { color: #111; }
.feature-item:hover .feature-body { transform: translateX(8px); }
.feature-item:hover p { color: #333; }

/* CTA */
/* 세컨드 히어로 (video3.gif) */
.second-hero {
  position: relative;
  width: 100%;
  height: 90vh;
  min-height: 500px;
  overflow: hidden;
  margin-bottom: 0;
  z-index: 100;
  background: #fff;
}
.second-hero + .brand-footer {
  margin-top: 120px;
}
.second-hero-bg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.second-hero-content {
  position: relative;
  z-index: 2;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 0 24px;
}
.second-hero-title {
  font-size: 52px;
  font-weight: 300;
  color: #fff;
  line-height: 1.2;
  margin-bottom: 20px;
  letter-spacing: 2px;
}
.second-hero-desc {
  font-size: 15px;
  line-height: 1.8;
  color: rgba(255,255,255,0.8);
  margin-bottom: 36px;
}
.second-hero-btn {
  display: inline-block;
  padding: 14px 40px;
  border: 1px solid #fff;
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 3px;
  text-decoration: none;
  transition: all 0.3s;
}
.second-hero-btn:hover {
  background: #fff;
  color: #111;
}
.second-hero-actions {
  display: flex;
  gap: 16px;
  justify-content: center;
  flex-wrap: wrap;
}
.second-hero-btn.btn-outline {
  background: transparent;
  border: 1px solid rgba(255,255,255,0.5);
  color: #fff;
}
.second-hero-btn.btn-outline:hover {
  border-color: #fff;
  background: rgba(255,255,255,0.1);
  color: #fff;
}
@media (max-width: 768px) {
  /* 모바일: 영상이 섹션을 꽉 채우게(cover) — contain이면 가운데 띠만 남고 흰 글씨가 흰 배경에 묻힘 */
  .second-hero { height: 78svh; min-height: 520px; max-height: 720px; background: #111; }
  .second-hero-bg { object-fit: cover; }
  .second-hero::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 1;
    background: linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.25) 50%, rgba(0,0,0,0.5) 100%);
    pointer-events: none;
  }
  .second-hero-title { font-size: 28px; margin-bottom: 14px; }
  .second-hero-desc { font-size: 13px; margin-bottom: 28px; }
  .second-hero-actions { flex-direction: column; align-items: center; gap: 10px; }
  .second-hero-actions .second-hero-btn { width: 200px; padding: 14px 0; font-size: 13px; letter-spacing: 2px; text-align: center; }
}


/* PICK UP */
.pickup { max-width: 1200px; }
.pickup-header {
  text-align: center;
  margin-bottom: 48px;
}
.pickup-sub {
  font-size: 13px;
  color: #767676;
  margin-top: 8px;
}
.pickup-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}
.pickup-card {
  text-decoration: none;
  color: #111;
  transition: transform 0.3s;
}
.pickup-card:hover { transform: translateY(-4px); }
.pickup-img-wrap {
  aspect-ratio: 1/1;
  overflow: hidden;
  background: #f5f5f5;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12%;
}
.pickup-img-wrap img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  transition: transform 0.4s;
}
.pickup-card:hover .pickup-img-wrap img { transform: scale(1.04); }
.pickup-name {
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 4px;
  line-height: 1.4;
}
.pickup-price {
  font-size: 13px;
  font-weight: 700;
}
.pickup-more {
  text-align: center;
  margin-top: 40px;
}
.btn-outline {
  display: inline-block;
  padding: 14px 40px;
  border: 1px solid #111;
  color: #111;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 2px;
  text-decoration: none;
  transition: background 0.2s, color 0.2s;
}
.btn-outline:hover { background: #111; color: #fff; }

/* 매장 입점 스냅샷 */
.instore { max-width: 1440px; }
.instore-location {
  margin-bottom: 72px;
  opacity: 0;
  transform: translateY(36px);
  transition: opacity 0.9s cubic-bezier(0.16, 1, 0.3, 1), transform 0.9s cubic-bezier(0.16, 1, 0.3, 1);
}
.instore-location.visible { opacity: 1; transform: translateY(0); }
.instore-location:last-child { margin-bottom: 0; }
.instore-location-header { text-align: center; margin-bottom: 28px; }
.instore-location-name {
  display: inline-block;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 3px;
  text-transform: uppercase;
  color: #111;
}

/* 갤러리 월: 2열 액자형 스태거드 배치 */
.instore-gallery {
  display: flex;
  gap: 28px;
  align-items: flex-start;
}
.instore-col {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 24px;
}
.instore-col-offset { margin-top: 48px; }
.instore-frame {
  background: #fff;
  padding: 10px;
  border: 1px solid #ebebeb;
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.07);
  opacity: 0;
  transform: translateY(28px);
  transition: opacity 0.7s cubic-bezier(0.16, 1, 0.3, 1), transform 0.45s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.45s cubic-bezier(0.16, 1, 0.3, 1);
}
.instore-location.visible .instore-frame { opacity: 1; transform: translateY(0); }
.instore-col .instore-frame:nth-child(1) { transition-delay: 0.1s; }
.instore-col .instore-frame:nth-child(2) { transition-delay: 0.2s; }
.instore-col-offset .instore-frame:nth-child(1) { transition-delay: 0.2s; }
.instore-col-offset .instore-frame:nth-child(2) { transition-delay: 0.3s; }
.instore-location.visible .instore-frame:hover { transform: translateY(-6px); box-shadow: 0 18px 30px rgba(0, 0, 0, 0.16); transition-delay: 0s; }
.instore-frame img {
  display: block;
  width: 100%;
  aspect-ratio: 4/3;
  object-fit: cover;
}

/* 브랜드 푸터 */
.brand-footer {
  background: #111;
  padding: 48px 32px 32px;
  margin-top: 0;
  position: relative;
  z-index: 100;
}
.footer-inner {
  max-width: 1200px;
  margin: 0 auto;
  text-align: center;
}
.footer-logo {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}
.footer-logo img { height: 80px; }
.footer-logo span {
  font-size: 18px;
  font-weight: 800;
  color: #fff;
  letter-spacing: 5px;
}
.footer-nav {
  display: flex;
  gap: 24px;
  justify-content: center;
  margin-bottom: 16px;
}
.footer-nav a {
  font-size: 13px;
  color: #aaa;
  text-decoration: none;
  letter-spacing: 1px;
  transition: color 0.2s;
}
.footer-nav a:hover { color: #fff; }
.footer-sub {
  display: flex;
  gap: 12px;
  justify-content: center;
  margin-bottom: 20px;
}
.footer-biz {
  text-align: center;
  margin-bottom: 20px;
}
.footer-biz p {
  font-size: 13px;
  color: #999;
  line-height: 1.9;
  margin: 0;
}
.footer-copy {
  font-size: 13px;
  color: #888;
}

/* 모바일 반응형 */
@media (max-width: 768px) {
  .parallax-logo { height: 50vh; }
  .parallax-title { font-size: 28px; }
  .parallax-desc { font-size: 16px; }
  .parallax-card { padding: 60px 20px; }
  .parallax-spacer { height: 80vh; }
  .brand-nav {
    padding: 14px 20px;
    flex-wrap: nowrap;
  }
  .brand-nav-logo {
    margin-left: 0;
    gap: 6px;
  }
  .brand-nav-logo img { height: 22px; }
  .brand-nav-name { font-size: 13px; letter-spacing: 1px; }
  .pickup-grid { grid-template-columns: repeat(2, 1fr); }
  .instore-location { margin-bottom: 48px; }
  .instore-gallery { gap: 16px; }
  .instore-col { gap: 16px; }
  .instore-col-offset { margin-top: 0; }
  .hero-title {
    font-size: 42px;
    letter-spacing: 4px;
  }
  .hero-cat-icon {
    height: 90px;
    margin-bottom: 8px;
  }
  .hero-wordmark-main,
  .hero-wordmark-sub {
    font-size: 34px;
    letter-spacing: 2px;
  }
  .story-layout {
    flex-direction: column;
    gap: 40px;
  }
  .story-visual {
    width: 100%;
    height: auto;
    aspect-ratio: 4/3;
  }
  .story-gif {
    object-fit: cover;
  }
  .story-desc { font-size: 16px; }
  .section { padding: 60px 16px; }
  .values { padding-top: 96px; padding-bottom: 96px; }
  .values-label { margin-bottom: 28px; }
  .values-manifesto { font-size: 21px; line-height: 1.9; }
  .features-layout {
    flex-direction: column;
    gap: 40px;
  }
  .features-visual {
    width: 100%;
    height: auto;
    aspect-ratio: 4/3;
    position: static !important;
  }
  .features-gif {
    position: relative !important;
  }
  .feature-item h3 { font-size: 16px; }
  .feature-item p { font-size: 13px; }
  .feature-item { padding: 24px 0; gap: 16px; }
  .section-title {
    font-size: 26px;
  }
  .hero-btns {
    flex-direction: column;
    align-items: center;
    gap: 10px;
    margin-top: 24px;
    margin-bottom: 140px;
  }
  .hero-btns .second-hero-btn {
    padding: 14px 36px;
    font-size: 14px;
    letter-spacing: 2px;
    width: 200px;
    text-align: center;
  }
}
/* 햄버거 버튼 */
.hamburger-btn {
  display: none;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 5px;
  width: 36px;
  height: 36px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  margin-left: auto;
  z-index: 1001;
}
.hamburger-btn span {
  display: block;
  width: 22px;
  height: 2px;
  background: #fff;
  border-radius: 2px;
  transition: all 0.3s ease;
}
.brand-nav.nav-light .hamburger-btn span {
  background: #111;
}
.hamburger-btn.open span:nth-child(1) {
  transform: rotate(45deg) translate(5px, 5px);
}
.hamburger-btn.open span:nth-child(2) {
  opacity: 0;
}
.hamburger-btn.open span:nth-child(3) {
  transform: rotate(-45deg) translate(5px, -5px);
}

/* 모바일 메뉴 오버레이 */
.mobile-menu-overlay {
  display: none;
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.5);
  z-index: 999;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.3s ease;
}
.mobile-menu-overlay.open {
  opacity: 1;
  pointer-events: auto;
}

/* 모바일 슬라이드 메뉴 */
.mobile-menu {
  display: none;
  position: fixed;
  top: 0;
  right: -280px;
  width: 280px;
  height: 100vh;
  background: #fff;
  z-index: 1000;
  flex-direction: column;
  padding: 80px 32px 40px;
  gap: 0;
  transition: right 0.35s ease;
  box-shadow: -4px 0 20px rgba(0,0,0,0.1);
}
.mobile-menu.open {
  right: 0;
}
.mobile-menu a {
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 2px;
  color: #111;
  text-decoration: none;
  padding: 16px 0;
  border-bottom: 1px solid #eee;
  transition: color 0.2s;
}
.mobile-menu a:hover {
  color: #888;
}
.mobile-menu-shop {
  margin-top: 24px;
  text-align: center;
  background: #fff;
  color: #111 !important;
  padding: 14px 0 !important;
  border: 1px solid #111 !important;
  border-radius: 4px;
  font-size: 13px !important;
  letter-spacing: 3px !important;
}

.mobile-menu-social {
  display: flex;
  justify-content: center;
  gap: 22px;
  margin-top: 28px;
}
.mobile-menu .mobile-menu-social a {
  display: flex;
  padding: 0;
  border: none;
  color: #555;
}
.mobile-menu-social :deep(svg) { width: 20px; height: 20px; }
.mobile-menu-legal {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-top: 20px;
}
.mobile-menu .mobile-menu-legal a {
  padding: 0;
  border: none;
  font-size: 12px;
  font-weight: 400;
  letter-spacing: 0;
  color: #999;
}

/* 메뉴 항목이 한 줄에 다 안 들어가는 폭부터 햄버거 메뉴로 전환 */
@media (max-width: 1300px) {
  .brand-nav-right { display: none; }
  .hamburger-btn { display: flex; }
  .mobile-menu-overlay { display: block; }
  .mobile-menu { display: flex; }
}
</style>
