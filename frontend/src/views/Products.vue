<template>
  <div class="products-page">

    <!-- 페이지 헤더 -->
    <div class="page-header">
      <h1 class="page-title">{{ pageTitle }}</h1>
    </div>

    <!-- 필터 바 -->
    <div class="filter-bar">
      <div class="filter-inner">
        <div class="filter-group">
          <select v-model="selectedGender" class="filter-select" @change="selectedCategory = null; fetchProducts()">
            <option :value="null">{{ t('products.allGenders') }}</option>
            <option value="men">MEN</option>
            <option value="women">WOMEN</option>
            <option value="unisex">{{ t('products.unisex') }}</option>
          </select>
          <select v-model="selectedCategory" class="filter-select" @change="fetchProducts()">
            <option :value="null">{{ t('products.allCategories') }}</option>
            <option v-for="cat in categoryItems" :key="cat.value" :value="cat.value">
              {{ cat.title }}
            </option>
          </select>
          <select v-model="sortBy" class="filter-select" @change="fetchProducts({ keep: true })">
            <option :value="null">{{ t('products.sortDefault') }}</option>
            <option value="price_asc">{{ t('products.sortPriceAsc') }}</option>
            <option value="price_desc">{{ t('products.sortPriceDesc') }}</option>
            <option value="rating">{{ t('products.sortRating') }}</option>
          </select>
        </div>
        <div class="search-wrap">
          <v-icon size="16" color="#999">mdi-magnify</v-icon>
          <!-- v-model은 한글 조합이 끝나야 값이 바뀌므로 input 이벤트에서 직접 읽는다 -->
          <input
            :value="searchQuery"
            type="search"
            enterkeyhint="search"
            :placeholder="t('products.searchPlaceholder')"
            :aria-label="t('products.searchPlaceholder')"
            class="search-input"
            @input="onSearchInput"
            @keydown.enter="$event.target.blur()"
          />
        </div>
      </div>
      <p class="result-count">{{ t('products.resultCount', { count: total }) }}</p>
    </div>

    <!-- 로딩 (300ms 이상 걸릴 때만 스켈레톤 표시) -->
    <div v-if="loading">
      <div v-if="showSkeleton" class="product-grid-wrap">
        <div class="product-grid">
          <ProductCardSkeleton v-for="n in 6" :key="n" />
        </div>
      </div>
    </div>

    <!-- 상품 그리드 -->
    <div v-else-if="products.length" class="product-grid-wrap">
      <TransitionGroup tag="div" name="grid" class="product-grid">
        <router-link
          v-for="(product, idx) in sortedProducts"
          :key="product.id"
          :to="`/products/${product.id}`"
          class="product-item reveal"
          :style="{ transitionDelay: moving ? '0s' : (idx % 6) * 0.08 + 's' }"
        >
          <div class="product-img-wrap">
            <img
              v-for="(img, si) in getImages(product)"
              :key="si"
              :src="img"
              :alt="lf(product, 'name')"
              class="product-img"
              :class="{ active: (slideIndex[product.id] || 0) === si }"
            />
            <button class="product-wish-btn" :class="{ active: wishlistStore.isWished(product.id) }" @click.prevent="toggleWish(product)">
              <v-icon size="18">{{ wishlistStore.isWished(product.id) ? 'mdi-star' : 'mdi-star-outline' }}</v-icon>
            </button>
            <span v-if="product.stock === 0" class="sold-out-badge">SOLD OUT</span>
            <!-- 색상 스와치 (hover 시 아래에서 위로 등장) -->
            <div v-if="getColors(product).length" class="swatch-row">
              <span
                v-for="(c, ci) in getColors(product)"
                :key="c.name"
                class="swatch"
                :style="{ background: c.hex, boxShadow: c.border ? 'inset 0 0 0 1px #ddd' : 'none', transitionDelay: (ci * 0.05) + 's' }"
                :title="colorName(c.name)"
              ></span>
            </div>
          </div>
          <div class="product-info">
            <p class="product-seller">{{ product.seller }}</p>
            <p class="product-name">{{ lf(product, 'name') }}</p>
            <p v-if="lf(product, 'description')" class="product-desc">{{ lf(product, 'description') }}</p>
            <div class="product-bottom">
              <span class="product-price"><SalePrice :price="product.price" :original="product.original_price" /></span>
            </div>
          </div>
        </router-link>
      </TransitionGroup>
    </div>

    <!-- 결과 없음 -->
    <div v-else class="empty-wrap">
      <v-icon size="48" color="#ccc">mdi-package-variant</v-icon>
      <p>{{ t('products.empty') }}</p>
    </div>

    <!-- 스낵바 -->
    <v-snackbar v-model="snackbar" color="#222" timeout="2000" location="bottom right">
      <v-icon start color="white">mdi-check-circle</v-icon>
      <span style="color:#fff">{{ snackMsg }}</span>
    </v-snackbar>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted, onActivated, onDeactivated, watch, nextTick } from 'vue';
import { useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import axios from 'axios';
import { useWishlistStore } from '../stores/wishlist';
import { useLocalized } from '../composables/useLocalized';
import SalePrice from '../components/SalePrice.vue';
import { useDelayedLoading } from '../composables/useDelayedLoading';
import ProductCardSkeleton from '../components/ProductCardSkeleton.vue';

const { t } = useI18n();
const { lf, colorName } = useLocalized();
const route = useRoute();
const wishlistStore = useWishlistStore();
const products = ref([]);
const total = ref(0);
const moving = ref(false); // 자리를 옮길 때는 등장용 시간차를 꺼야 모두 함께 움직인다
const loading = ref(true);
const { showSkeleton } = useDelayedLoading(loading);
const snackbar = ref(false);
const snackMsg = ref('');

const sortedProducts = computed(() => {
  const wished = products.value.filter(p => wishlistStore.isWished(p.id));
  const rest = products.value.filter(p => !wishlistStore.isWished(p.id));
  return [...wished, ...rest];
});

const slideIndex = reactive({});
const slideTimers = {};

function getImages(product) {
  if (product.images) {
    try {
      const arr = JSON.parse(product.images);
      if (arr.length) return arr;
    } catch { /* ignore */ }
  }
  return product.image ? [product.image] : [];
}

// 색상 스와치 (상품카드 hover 시 등장)
const COLOR_PALETTE = {
  '블랙': { hex: '#1a1a1a' },
  '화이트': { hex: '#ffffff', border: true },
  '아이보리': { hex: '#f5f0e1', border: true },
  '네이비': { hex: '#1b2845' },
  '그레이': { hex: '#a8a8a8' },
  '차콜그레이': { hex: '#36454f' },
  '베이지': { hex: '#d2b48c' }
};
function getColors(product) {
  try {
    const arr = JSON.parse(product.colors || '[]');
    return arr.map(name => ({ name, ...(COLOR_PALETTE[name] || { hex: '#ccc', border: true }) }));
  } catch { return []; }
}

function startAutoSlide(product) {
  const imgs = getImages(product);
  if (imgs.length < 2) return;
  // 상품마다 시작 오프셋을 랜덤하게 줘서 동시에 넘어가지 않도록
  const startDelay = Math.random() * 1500;
  setTimeout(() => {
    if (!slideTimers[product.id]) {
      slideTimers[product.id] = setInterval(() => {
        const current = slideIndex[product.id] || 0;
        slideIndex[product.id] = (current + 1) % imgs.length;
      }, 2200);
    }
  }, startDelay);
}

function stopAllSlides() {
  Object.values(slideTimers).forEach(t => clearInterval(t));
  Object.keys(slideTimers).forEach(k => delete slideTimers[k]);
}

function startAllSlides() {
  stopAllSlides();
  products.value.forEach(p => startAutoSlide(p));
}

onUnmounted(() => {
  clearTimeout(searchTimer);
  stopAllSlides();
});

// keep-alive로 유지되는 동안(상세보기 등 다른 페이지 보는 중)엔 슬라이드 타이머 꺼둠
onDeactivated(() => {
  stopAllSlides();
});
onActivated(() => {
  startAllSlides();
});
// 같은 카테고리가 성별마다 따로 등록돼 있어(tops · w-tops · u-tops) 앞글자를 떼고 하나로 묶는다
const baseSlug = slug => (slug || '').replace(/^[wu]-/, '');
const selectedCategory = ref(baseSlug(route.query.category) || null);
const selectedGender = ref(route.query.gender || null);
const sortBy = ref(null);
const searchQuery = ref(route.query.search || '');
const allCategories = ref([]);

// 현재 성별에 맞는 카테고리만 표시
const categoryItems = computed(() => {
  let cats = allCategories.value;
  if (selectedGender.value) {
    cats = cats.filter(c => c.gender === selectedGender.value);
  }
  const bySlug = new Map();
  for (const c of cats) {
    const value = baseSlug(c.slug);
    if (!bySlug.has(value)) bySlug.set(value, { title: lf(c, 'name'), value });
  }
  return [...bySlug.values()];
});

// 페이지 타이틀
const pageTitle = computed(() => {
  if (selectedGender.value === 'men') return 'MEN';
  if (selectedGender.value === 'women') return 'WOMEN';
  if (selectedGender.value === 'unisex') return t('products.unisex');
  return t('products.allProducts');
});

let searchTimer;
function onSearchInput(e) {
  searchQuery.value = e.target.value;
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => fetchProducts(), 250);
}

let lastRequest = 0;
// keep: 정렬만 바꿀 때는 목록을 지우지 않고 상품이 새 자리로 움직이게 한다
async function fetchProducts({ keep = false } = {}) {
  clearTimeout(searchTimer);
  const request = ++lastRequest;
  if (!keep || !products.value.length) loading.value = true;
  const params = {};
  if (selectedGender.value) params.gender = selectedGender.value;
  if (sortBy.value) params.sort = sortBy.value;
  if (searchQuery.value.trim()) params.search = searchQuery.value.trim();
  const res = await axios.get('/api/products', { params });
  if (request !== lastRequest) return; // 늦게 도착한 이전 검색 결과는 버림
  moving.value = keep;
  const category = selectedCategory.value;
  products.value = category ? res.data.products.filter(p => baseSlug(p.category) === category) : res.data.products;
  total.value = products.value.length;
  loading.value = false;
  nextTick(() => {
    initReveal(keep);
    startAllSlides();
  });
}

function initReveal(keep) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.products-page .reveal').forEach(el => {
    if (!keep) el.classList.remove('visible');
    observer.observe(el);
  });
}

// URL 쿼리 파라미터 변경 시 자동 반영
watch(() => route.query, (q) => {
  selectedGender.value = q.gender || null;
  selectedCategory.value = baseSlug(q.category) || null;
  searchQuery.value = q.search || '';
  fetchProducts();
});

onMounted(async () => {
  const catRes = await axios.get('/api/categories');
  allCategories.value = catRes.data;
  await fetchProducts();
});

function toggleWish(product) {
  moving.value = true;
  wishlistStore.toggle(product);
  snackMsg.value = wishlistStore.isWished(product.id) ? t('products.addedToWish') : t('products.removedFromWish');
  snackbar.value = true;
}
</script>

<style scoped>
/* 여백은 8 · 16 · 24만 사용: 묶음 안 8, 묶음 사이 24 */
.products-page {
  --edge: 24px;
  /* 화면이 넓어도 제목·필터·상품이 모두 같은 왼쪽 줄에서 시작 */
  --gutter: max(var(--edge), calc((100% - 1200px) / 2 + var(--edge)));
  background: #fff;
  min-height: 80vh;
  padding-bottom: 24px;
}

/* 페이지 헤더 */
.page-header {
  padding: 24px var(--gutter);
  border-bottom: 1px solid #e0e0e0;
}
.page-title {
  font-size: 24px;
  font-weight: 800;
  color: #111;
  letter-spacing: -0.5px;
}

/* 필터 바 */
.filter-bar { padding: 24px var(--gutter) 8px; }
.filter-inner { display: flex; gap: 8px; }
.filter-group { display: flex; gap: 8px; }
.filter-select {
  border: 1px solid #ddd;
  height: 48px;
  min-width: 128px;
  padding: 0 16px;
  font-size: 13px;
  color: #333;
  background: #fff;
  cursor: pointer;
  outline: none;
  text-overflow: ellipsis;
}
.filter-select:focus { border-color: #111; }
.search-wrap {
  display: flex;
  align-items: center;
  border: 1px solid #ddd;
  height: 48px;
  padding: 0 16px;
  gap: 8px;
  flex: 1;
  min-width: 0;
}
.search-wrap:focus-within { border-color: #111; }
.search-input {
  border: none;
  outline: none;
  font-size: 16px; /* 16px보다 작으면 아이폰이 입력할 때 화면을 확대함 */
  color: #111;
  flex: 1;
  min-width: 0;
  height: 100%;
  background: transparent;
}
.result-count {
  font-size: 13px;
  color: #767676;
  margin-top: 24px;
}

/* 빈 상태 */
.empty-wrap {
  padding: 24px var(--gutter);
  color: #767676;
}
.empty-wrap p { margin-top: 8px; font-size: 14px; }

/* 상품 그리드 */
.product-grid-wrap { padding: 0 var(--gutter); }
.product-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  border-top: 1px solid #e0e0e0;
  border-left: 1px solid #e0e0e0;
}
@media (max-width: 640px) {
  .products-page { --edge: 16px; }
  .filter-inner { flex-direction: column; }
  .filter-group { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .filter-select { min-width: 0; padding: 0 8px; }
  .search-wrap { flex: none; }
  /* 카드는 화면 끝까지 채우고, 카드 안쪽 여백 16으로 위쪽 글자와 왼쪽 줄을 맞춤 */
  .product-grid-wrap { padding: 0; }
  .product-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); border-left: none; }
}

/* 스크롤 등장 애니메이션 */
.reveal {
  opacity: 0;
  transform: translateY(40px);
  transition: opacity 0.6s ease, transform 0.6s ease, box-shadow 0.25s ease;
}
.reveal.visible {
  opacity: 1;
  transform: translateY(0);
}

/* 정렬이 바뀌면 각 상품이 새 자리로 이동 */
.grid-move { transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1) 0s !important; }
@media (prefers-reduced-motion: reduce) {
  .grid-move { transition: none !important; }
}

.product-item {
  text-decoration: none;
  color: #111;
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px;
  border-right: 1px solid #e0e0e0;
  border-bottom: 1px solid #e0e0e0;
  position: relative;
  z-index: 0;
}
.product-item:hover {
  box-shadow: 0 8px 32px rgba(0,0,0,0.13);
  z-index: 2;
}
.product-img-wrap {
  position: relative;
  overflow: hidden;
  background: #fff;
  aspect-ratio: 1/1;
  display: flex;
  align-items: center;
  justify-content: center;
}
.product-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  transition: transform 0.4s;
}
.product-item:hover .product-img { transform: scale(1.04); }
/* 찜 버튼 (별) */
.product-wish-btn {
  position: absolute;
  top: 0;
  right: 0;
  background: none;
  border: none;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 4;
  color: #767676;
  opacity: 0;
  transition: opacity 0.2s, color 0.15s;
}
.product-item:hover .product-wish-btn { opacity: 1; }
@media (hover: none) { .product-wish-btn { opacity: 1; } } /* 터치 화면은 hover가 없어 항상 표시 */
.product-wish-btn.active {
  opacity: 1;
  color: #f59e0b;
}
.product-wish-btn:hover {
  color: #f59e0b;
}
.sold-out-badge {
  position: absolute;
  inset: 0;
  background: rgba(255,255,255,0.75);
  backdrop-filter: blur(2px);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 4px;
  color: #111;
  z-index: 3;
  pointer-events: none;
}
/* 이미지 슬라이드 (페이드 전환) */
.product-img {
  position: absolute;
  inset: 0;
  opacity: 0;
  transition: opacity 0.6s ease;
}
.product-img.active {
  opacity: 1;
}
.product-img:first-child {
  position: relative;
  top: auto;
  left: auto;
  width: 100%;
  height: 100%;
}

/* 색상 스와치 (hover 시 아래에서 위로 rise-up, staggered) */
.swatch-row {
  position: absolute;
  left: 8px;
  bottom: 8px;
  display: flex;
  gap: 8px;
  z-index: 4;
  pointer-events: none;
}
.swatch {
  width: 13px;
  height: 13px;
  display: block;
  opacity: 0;
  transform: translateY(10px);
  transition: opacity 0.3s ease, transform 0.3s ease;
}
.product-item:hover .swatch {
  opacity: 1;
  transform: translateY(0);
}

.product-info { display: flex; flex-direction: column; gap: 8px; flex: 1; }
.product-seller { font-size: 10px; color: #767676; letter-spacing: 0.5px; }
.product-name {
  font-size: 13px;
  font-weight: 600;
  color: #111;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}
.product-desc {
  font-size: 11px;
  color: #767676;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}
.product-bottom { margin-top: auto; display: flex; align-items: center; justify-content: space-between; }
.product-price { font-size: 13px; font-weight: 700; color: #111; }
.product-rating { font-size: 11px; color: #999; display: flex; align-items: center; gap: 2px; }
</style>
