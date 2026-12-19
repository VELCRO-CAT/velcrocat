<template>
  <div class="detail-page">
    <div class="detail-wrap page-wrap">
      <v-btn variant="text" to="/products" prepend-icon="mdi-arrow-left" size="large" class="mb-2 px-0" style="color:#555">{{ t('detail.backToList') }}</v-btn>

      <ProductDetailSkeleton v-if="loading && showSkeleton" />

      <div v-else-if="loading"></div>

      <div v-else-if="product" class="product-main">
        <!-- 이미지 캐러셀 -->
        <div class="product-img-area">
          <img :src="allImages[currentImgIndex]" :alt="lf(product, 'name')" class="product-img" />
          <template v-if="allImages.length > 1">
            <button class="img-arrow img-arrow-left" @click="prevImage">‹</button>
            <button class="img-arrow img-arrow-right" @click="nextImage">›</button>
            <div class="img-dots">
              <span v-for="(img, i) in allImages" :key="i" class="img-dot" :class="{ active: currentImgIndex === i }" @click="currentImgIndex = i"></span>
            </div>
          </template>
        </div>

        <!-- 상품 정보 -->
        <div class="product-info">
          <p class="product-seller">{{ product.seller }}</p>
          <h1 class="product-name">{{ lf(product, 'name') }}</h1>

          <div class="product-price"><SalePrice :price="product.price" :original="product.original_price" /></div>

          <div class="divider" />

          <p class="product-desc">{{ lf(product, 'description') }}</p>

          <p v-if="product.stock > 0" class="product-stock">
            <v-icon size="15" color="#2a9d5c">mdi-check-circle</v-icon>
            {{ t('detail.inStock', { count: product.stock }) }}
          </p>
          <p v-else class="product-stock sold-out">
            <v-icon size="15" color="#e53e3e">mdi-close-circle</v-icon>
            {{ t('detail.outOfStock') }}
          </p>

          <!-- 수량 (재고 있을 때만) -->
          <template v-if="product.stock > 0">
            <!-- 컬러 선택 -->
            <div v-if="availableColors.length > 0" class="option-row">
              <p class="option-label">{{ t('detail.colorLabel') }} <span class="option-required">*</span></p>
              <div class="color-grid">
                <button
                  v-for="c in availableColors"
                  :key="c.name"
                  class="color-chip"
                  :class="{ selected: selectedColor === c.name }"
                  :title="colorName(c.name)"
                  @click="selectedColor = c.name"
                >
                  <span class="color-swatch" :style="{ background: c.hex, border: c.border ? '1px solid #ccc' : 'none' }"></span>
                  <span class="color-name">{{ colorName(c.name) }}</span>
                </button>
              </div>
            </div>

            <!-- 사이즈 선택 -->
            <div v-if="availableSizes.length > 0" class="option-row">
              <p class="option-label">{{ t('detail.sizeLabel') }} <span class="option-required">*</span></p>
              <div class="size-grid">
                <button
                  v-for="s in availableSizes"
                  :key="s"
                  class="size-chip"
                  :class="{ selected: selectedSize === s }"
                  @click="selectedSize = s"
                >{{ s }}</button>
              </div>
            </div>

            <div class="qty-row">
              <button class="qty-btn" @click="qty = Math.max(1, qty - 1)">−</button>
              <span class="qty-num">{{ qty }}</span>
              <button class="qty-btn" @click="qty = Math.min(product.stock, qty + 1)">+</button>
            </div>

            <!-- 총 금액 -->
            <div class="total-row">
              <span class="total-label">{{ t('detail.totalLabel') }}</span>
              <span class="total-price">
                ₩{{ shownTotal.toLocaleString() }}
                <span class="total-qty">({{ t('detail.qtyUnit', { count: qty }) }})</span>
              </span>
            </div>

            <!-- 찜 + 장바구니 + 바로 구매 -->
            <div class="action-row">
              <button class="wish-btn" :class="{ active: wishlistStore.isWished(product.id) }" @click="toggleWish">
                <v-icon size="20">{{ wishlistStore.isWished(product.id) ? 'mdi-heart' : 'mdi-heart-outline' }}</v-icon>
              </button>
              <button class="cart-btn hvr-sweep-to-right" @click="addToCart">
                <v-icon size="18" class="mr-2">mdi-cart-plus</v-icon>
                {{ t('detail.addToCartBtn') }}
              </button>
              <button class="buy-btn" @click="buyNow">
                {{ t('detail.buyNowBtn') }}
              </button>
            </div>
          </template>
          <template v-else>
            <div class="action-row">
              <button class="wish-btn" :class="{ active: wishlistStore.isWished(product.id) }" @click="toggleWish">
                <v-icon size="20">{{ wishlistStore.isWished(product.id) ? 'mdi-heart' : 'mdi-heart-outline' }}</v-icon>
              </button>
              <button class="cart-btn cart-btn-disabled" disabled style="flex:1">
                <v-icon size="18" class="mr-2">mdi-cart-off</v-icon>
                {{ t('detail.soldOutBtn') }}
              </button>
            </div>
          </template>
        </div>
      </div>

      <div v-else class="text-center py-6 text-grey">{{ t('detail.notFound') }}</div>
    </div>

    <!-- 상세 설명 섹션 -->
    <section v-if="product" class="detail-section">
      <div class="detail-inner">
        <!-- 탭 메뉴 -->
        <div class="detail-tabs" :class="{ 'on-guide': activeTab === 'guide' }">
          <button class="detail-tab" :class="{ active: activeTab === 'info' }" @click="activeTab = 'info'">{{ t('detail.tabInfo') }}</button>
          <button class="detail-tab" :class="{ active: activeTab === 'guide' }" @click="activeTab = 'guide'">{{ t('detail.tabGuide') }}</button>
        </div>

        <div class="detail-collapse">
          <!-- 상세정보 탭 -->
          <div v-if="activeTab === 'info'" class="detail-content">
            <!-- 브랜드 헤더 -->
            <div class="brand-header">
              <img src="../image/osakamarketLOGO2.png" alt="Velcro Cat" class="brand-header-logo" />
              <div class="brand-header-text">
                <p class="brand-header-name">VELCRO CAT</p>
                <p class="brand-header-sub">Comfortable & Minimal</p>
              </div>
              <p class="brand-header-tag" v-html="t('detail.brandTag')"></p>
            </div>

            <!-- 상품 설명 -->
            <div class="info-block">
              <h3 class="info-title">{{ lf(product, 'name') }}</h3>
              <p class="info-desc">{{ lf(product, 'description') }}</p>
            </div>

            <!-- 블로그식 상세 콘텐츠 -->
            <div v-if="detailBlocks.length > 0" class="info-blocks">
              <template v-for="(block, i) in detailBlocks" :key="i">
                <p v-if="block.type === 'text'" class="info-block-text">{{ block.content }}</p>
                <div v-else-if="block.type === 'image'" class="info-block-img">
                  <img :src="block.content" :alt="lf(product, 'name')" />
                </div>
              </template>
            </div>
            <!-- 이전 방식 호환 (detail_images) -->
            <div v-else-if="productImages.length > 0" class="info-images">
              <img v-for="(img, i) in productImages" :key="i" :src="img" :alt="lf(product, 'name')" class="info-image" />
            </div>

            <!-- 소재/관리 가이드 -->
            <div class="care-guide">
              <div class="care-title-row">
                <h4 class="care-title">{{ t('detail.careTitle') }}</h4>
                <span class="care-type-badge">{{ careLabel }}</span>
              </div>
              <div class="care-items">
                <div v-for="item in careItems" :key="item.icon" class="care-item">
                  <v-icon size="20" color="#555">{{ item.icon }}</v-icon>
                  <span>{{ item.label }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 배송/교환/반품 탭 -->
          <div v-if="activeTab === 'guide'" class="detail-content">
            <!-- 반품/교환 안내 박스 -->
            <div class="return-notice">
              <h4 class="return-notice-title">{{ t('detail.returnNoticeTitle') }}</h4>
              <p class="return-notice-desc">{{ t('detail.returnNoticeDesc') }}</p>
            </div>

            <div class="guide-section">
              <h4>{{ t('detail.shippingTitle') }}</h4>
              <table class="guide-table"><tbody>
                <tr>
                  <th>{{ t('detail.shippingCarrierLabel') }}</th>
                  <td>{{ t('detail.shippingCarrierValue') }}</td>
                </tr>
                <tr>
                  <th>{{ t('detail.returnFeeLabel') }}</th>
                  <td>{{ t('detail.returnFeeValue') }}</td>
                </tr>
                <tr>
                  <th>{{ t('detail.exchangeFeeLabel') }}</th>
                  <td>{{ t('detail.exchangeFeeValue') }}</td>
                </tr>
                <tr>
                  <th>{{ t('detail.returnAddrLabel') }}</th>
                  <td>{{ t('footer.returnAddress') }}</td>
                </tr>
              </tbody></table>
            </div>

            <div class="guide-section">
              <h4>{{ t('detail.periodTitle') }}</h4>
              <ul>
                <li v-html="t('detail.period1')"></li>
                <li v-html="t('detail.period2')"></li>
              </ul>
            </div>

            <div class="guide-section">
              <h4>{{ t('detail.noReturnTitle') }}</h4>
              <ul>
                <li>{{ t('detail.noReturn1') }}</li>
                <li>{{ t('detail.noReturn2') }}</li>
                <li>{{ t('detail.noReturn3') }}</li>
                <li>{{ t('detail.noReturn4') }}</li>
                <li>{{ t('detail.noReturn5') }}</li>
                <li>{{ t('detail.noReturn6') }}</li>
                <li>{{ t('detail.noReturn7') }}</li>
              </ul>
            </div>

            <div class="guide-section">
              <h4>{{ t('detail.sellerInfoTitle') }}</h4>
              <table class="guide-table"><tbody>
                <tr>
                  <th>{{ t('detail.sellerNameLabel') }}</th>
                  <td>{{ t('detail.sellerNameValue') }}</td>
                </tr>
                <tr>
                  <th>{{ t('detail.ceoLabel') }}</th>
                  <td>{{ t('detail.ceoValue') }}</td>
                </tr>
              </tbody></table>
            </div>

            <div class="guide-section guide-notice">
              <h4>{{ t('detail.noticeTitle') }}</h4>
              <ul class="notice-list">
                <li>{{ t('detail.notice1') }}</li>
                <li>{{ t('detail.notice2') }}</li>
                <li>{{ t('detail.notice3') }}</li>
              </ul>
            </div>
          </div>

        </div>
      </div>
    </section>

    <!-- 최근 본 상품 -->
    <section v-if="recentProducts.length > 1" class="related-section">
      <div class="related-inner">
        <h2 class="section-title">{{ t('detail.relatedRecent') }}</h2>
        <div class="related-grid">
          <router-link
            v-for="p in recentProducts.filter(p => p.id !== product?.id).slice(0, 6)"
            :key="p.id"
            :to="`/products/${p.id}`"
            class="related-item"
          >
            <div class="related-img-wrap">
              <img :src="p.image" :alt="lf(p, 'name')" class="related-img" />
            </div>
            <p class="related-name">{{ lf(p, 'name') }}</p>
            <p class="related-price"><SalePrice :price="p.price" :original="p.original_price" /></p>
          </router-link>
        </div>
      </div>
    </section>

    <!-- 같은 카테고리 상품 -->
    <section v-if="similarProducts.length" class="related-section">
      <div class="related-inner">
        <h2 class="section-title">{{ t('detail.relatedSimilar') }}</h2>
        <div class="related-grid">
          <router-link
            v-for="p in similarProducts"
            :key="p.id"
            :to="`/products/${p.id}`"
            class="related-item"
          >
            <div class="related-img-wrap">
              <img :src="p.image" :alt="lf(p, 'name')" class="related-img" />
            </div>
            <p class="related-name">{{ lf(p, 'name') }}</p>
            <p class="related-price"><SalePrice :price="p.price" :original="p.original_price" /></p>
          </router-link>
        </div>
      </div>
    </section>

    <v-snackbar v-model="snackbar" color="#222" timeout="2000" location="bottom right">
      <v-icon start color="white">mdi-check-circle</v-icon>
      <span style="color:#fff">{{ snackMsg }}</span>
    </v-snackbar>

    <!-- 장바구니 담기 확인 모달 -->
    <div v-if="addedModal" class="added-overlay" @click.self="addedModal = false">
      <div class="added-modal">
        <div class="added-header">
          <h3 class="added-title">{{ t('detail.addedModalTitle') }}</h3>
          <button class="added-close" @click="addedModal = false">
            <v-icon size="20">mdi-close</v-icon>
          </button>
        </div>
        <div v-if="addedSnapshot" class="added-item">
          <img :src="addedSnapshot.image" :alt="addedSnapshot.name" class="added-item-img" />
          <div class="added-item-info">
            <p class="added-item-name">{{ addedSnapshot.name }}</p>
            <p v-if="addedSnapshot.color || addedSnapshot.size" class="added-item-opt">
              <span v-if="addedSnapshot.color">{{ t('detail.colorLabel') }}: {{ colorName(addedSnapshot.color) }}</span>
              <span v-if="addedSnapshot.color && addedSnapshot.size"> / </span>
              <span v-if="addedSnapshot.size">{{ t('detail.sizeLabel') }}: {{ addedSnapshot.size }}</span>
            </p>
            <p class="added-item-qty">{{ t('detail.qtyUnit', { count: addedSnapshot.qty }) }}</p>
            <p class="added-item-price">₩{{ (addedSnapshot.price * addedSnapshot.qty).toLocaleString() }}</p>
          </div>
        </div>
        <div class="added-actions">
          <router-link to="/cart" class="added-btn" @click="addedModal = false">{{ t('detail.goToCartBtn') }}</router-link>
          <button class="added-btn added-btn-primary" @click="goToCheckoutFromModal">{{ t('detail.buyNowBtn') }}</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import axios from 'axios';
import { useCartStore } from '../stores/cart';
import { useWishlistStore } from '../stores/wishlist';
import { useLocalized } from '../composables/useLocalized';
import SalePrice from '../components/SalePrice.vue';
import { useCountUp } from '../composables/useCountUp';
import { useDelayedLoading } from '../composables/useDelayedLoading';
import ProductDetailSkeleton from '../components/ProductDetailSkeleton.vue';

const { t } = useI18n();
const { lf, colorName } = useLocalized();
const route = useRoute();
const router = useRouter();
const cartStore = useCartStore();
const wishlistStore = useWishlistStore();
const product = ref(null);
const loading = ref(true);
const { showSkeleton } = useDelayedLoading(loading);
const qty = ref(1);
const shownTotal = useCountUp(() => (product.value?.price || 0) * qty.value);
const snackbar = ref(false);
const snackMsg = ref('');
const activeTab = ref('info');
const similarProducts = ref([]);
const productImages = ref([]);
const detailBlocks = ref([]);
const recentProducts = ref([]);
const currentImgIndex = ref(0);
const selectedColor = ref('');
const selectedSize = ref('');

// 컬러 마스터 (이름 + hex). 흰색 계열은 테두리로 시인성 확보.
const COLOR_PALETTE = {
  '블랙':     { hex: '#1a1a1a' },
  '화이트':   { hex: '#ffffff', border: true },
  '아이보리': { hex: '#f5f0e1', border: true },
  '네이비':   { hex: '#1b2845' },
  '그레이':   { hex: '#a8a8a8' },
  '차콜그레이': { hex: '#36454f' },
  '베이지':   { hex: '#d2b48c' }
};

const availableColors = computed(() => {
  try {
    const arr = JSON.parse(product.value?.colors || '[]');
    return arr.map(name => ({ name, ...(COLOR_PALETTE[name] || { hex: '#ccc', border: true }) }));
  } catch { return []; }
});
const availableSizes = computed(() => {
  try { return JSON.parse(product.value?.sizes || '[]'); } catch { return []; }
});

const CARE_ICON_SETS = {
  hand: ['mdi-hand-wash', 'mdi-hand-back-right-off', 'mdi-autorenew', 'mdi-tumble-dryer-off'],
  wool: ['mdi-washing-machine', 'mdi-flask-outline', 'mdi-tshirt-crew-outline', 'mdi-tumble-dryer-off'],
  general: ['mdi-washing-machine', 'mdi-flask-off-outline', 'mdi-iron', 'mdi-tumble-dryer']
};
const careType = computed(() => CARE_ICON_SETS[product.value?.care_type] ? product.value.care_type : 'wool');
const careLabel = computed(() => t(`detail.careLabel${{ hand: 'Hand', wool: 'Wool', general: 'General' }[careType.value]}`));
const careItems = computed(() => {
  const prefix = { hand: 'careHand', wool: 'careWool', general: 'careGeneral' }[careType.value];
  return CARE_ICON_SETS[careType.value].map((icon, i) => ({ icon, label: t(`detail.${prefix}${i + 1}`) }));
});

const allImages = computed(() => {
  if (product.value?.images) {
    try {
      const arr = JSON.parse(product.value.images);
      if (arr.length) return arr;
    } catch { /* ignore */ }
  }
  return product.value?.image ? [product.value.image] : [];
});

function prevImage() {
  currentImgIndex.value = (currentImgIndex.value - 1 + allImages.value.length) % allImages.value.length;
}
function nextImage() {
  currentImgIndex.value = (currentImgIndex.value + 1) % allImages.value.length;
}

function saveRecent(p) {
  const key = 'osaka_recent';
  let ids = [];
  try { ids = JSON.parse(localStorage.getItem(key) || '[]'); } catch {}
  ids = ids.filter(id => id !== p.id);
  ids.unshift(p.id);
  if (ids.length > 10) ids = ids.slice(0, 10);
  localStorage.setItem(key, JSON.stringify(ids));
  loadRecent();
}

async function loadRecent() {
  try {
    const ids = JSON.parse(localStorage.getItem('osaka_recent') || '[]');
    if (ids.length === 0) { recentProducts.value = []; return; }
    // 서버에서 최신 상품 정보 가져오기
    const res = await axios.get('/api/products?limit=100');
    const serverProducts = res.data.products || res.data;
    const serverMap = {};
    serverProducts.forEach(p => { serverMap[p.id] = p; });
    // 존재하는 상품만 순서 유지하면서 최신 데이터로 구성
    const validIds = ids.filter(id => serverMap[id]);
    if (validIds.length !== ids.length) {
      localStorage.setItem('osaka_recent', JSON.stringify(validIds));
    }
    recentProducts.value = validIds.map(id => serverMap[id]);
  } catch {}
}

async function loadProduct(id) {
  loading.value = true;
  qty.value = 1;
  currentImgIndex.value = 0;
  selectedColor.value = '';
  selectedSize.value = '';
  try {
    const res = await axios.get(`/api/products/${id}`);
    product.value = res.data;
    activeTab.value = 'info';

    // 상품별 타이틀/설명 (검색엔진 노출용)
    const name = lf(res.data, 'name');
    document.title = `${name} | 벨크로캣(VELCROCAT)`;
    const descTag = document.querySelector('meta[name="description"]');
    if (descTag) descTag.setAttribute('content', lf(res.data, 'description') || name);
    // 블로그 블록 파싱
    try {
      detailBlocks.value = JSON.parse(res.data.detail_blocks || '[]');
    } catch { detailBlocks.value = []; }
    // 이전 방식 호환
    try {
      productImages.value = JSON.parse(res.data.detail_images || '[]');
    } catch { productImages.value = []; }
    saveRecent(res.data);

    // 같은 카테고리 상품 (자신 제외, 최대 6개)
    const catRes = await axios.get(`/api/products?category=${res.data.category}`);
    similarProducts.value = catRes.data.products.filter(p => p.id !== res.data.id).slice(0, 6);
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  loadRecent();
  loadProduct(route.params.id);
});

watch(() => route.params.id, (id) => {
  if (id) loadProduct(id);
});

function validateOptions() {
  if (availableColors.value.length > 0 && !selectedColor.value) {
    snackMsg.value = t('detail.selectColor');
    snackbar.value = true;
    return false;
  }
  if (availableSizes.value.length > 0 && !selectedSize.value) {
    snackMsg.value = t('detail.selectSize');
    snackbar.value = true;
    return false;
  }
  return true;
}

const addedModal = ref(false);
const addedSnapshot = ref(null);

function addToCart() {
  if (!validateOptions()) return;
  const opts = { color: selectedColor.value || null, size: selectedSize.value || null };
  for (let i = 0; i < qty.value; i++) cartStore.addItem(product.value, opts);
  addedSnapshot.value = {
    image: product.value.image,
    name: lf(product.value, 'name'),
    color: selectedColor.value || null,
    size: selectedSize.value || null,
    qty: qty.value,
    price: product.value.price
  };
  addedModal.value = true;
}

function goToCheckoutFromModal() {
  addedModal.value = false;
  router.push('/checkout');
}

function toggleWish() {
  wishlistStore.toggle(product.value);
  snackMsg.value = wishlistStore.isWished(product.value.id) ? t('products.addedToWish') : t('products.removedFromWish');
  snackbar.value = true;
}

function buyNow() {
  if (!validateOptions()) return;
  const opts = { color: selectedColor.value || null, size: selectedSize.value || null };
  for (let i = 0; i < qty.value; i++) cartStore.addItem(product.value, opts);
  router.push('/checkout');
}
</script>

<style scoped>
.detail-page { background: #fff; min-height: 80vh; }

.product-main {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  align-items: start;
}
@media (max-width: 768px) {
  .product-main { grid-template-columns: 1fr; gap: 24px; }
}

.product-img-area {
  position: relative;
  background: #f5f5f5;
  aspect-ratio: 1/1;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10%;
}
.product-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}
.img-arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 48px;
  height: 48px;
  background: rgba(255,255,255,0.85);
  border: 1px solid #ddd;
  border-radius: 50%;
  font-size: 24px;
  line-height: 1;
  color: #333;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s;
  z-index: 2;
}
.img-arrow:hover { background: #fff; }
.img-arrow-left { left: 8px; }
.img-arrow-right { right: 8px; }
.img-dots {
  position: absolute;
  bottom: 16px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 8px;
  z-index: 2;
}
.img-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: rgba(0,0,0,0.2);
  cursor: pointer;
  transition: background 0.2s;
}
.img-dot.active {
  background: #111;
}

.product-seller {
  font-size: 11px;
  color: #767676;
  letter-spacing: 1px;
  margin-bottom: 8px;
}
.product-name {
  font-size: 22px;
  font-weight: 800;
  color: #111;
  letter-spacing: -0.5px;
  margin-bottom: 16px;
  line-height: 1.3;
}
.product-price {
  font-size: 26px;
  font-weight: 900;
  color: #111;
  margin-bottom: 24px;
}
.divider {
  border-top: 1px solid #e8e8e8;
  margin-bottom: 24px;
}
.product-desc {
  font-size: 13px;
  color: #555;
  line-height: 1.9;
  margin-bottom: 16px;
}
.product-stock {
  font-size: 12px;
  color: #1a7a42;
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 24px;
}

/* 옵션 선택 (컬러/사이즈) */
.option-row { margin-bottom: 24px; }
.option-label {
  font-size: 13px;
  font-weight: 600;
  color: #333;
  margin: 0 0 8px;
  letter-spacing: -0.2px;
}
.option-required { color: #e53e3e; margin-left: 0; }

.color-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.color-chip {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 16px;
  background: #fff;
  border: 1.5px solid #e0e0e0;
  border-radius: 999px;
  cursor: pointer;
  transition: all 0.15s;
  font-size: 12.5px;
  color: #555;
  min-height: 48px;
}
.color-chip:hover { border-color: #999; }
.color-chip.selected {
  border-color: #111;
  background: #111;
  color: #fff;
  font-weight: 600;
}
.color-swatch {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  flex-shrink: 0;
}
.color-name { line-height: 1; }

.size-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.size-chip {
  min-width: 56px;
  padding: 0 16px;
  background: #fff;
  border: 1.5px solid #e0e0e0;
  border-radius: 6px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 600;
  color: #555;
  letter-spacing: 0.5px;
  transition: all 0.15s;
  min-height: 48px;
}
.size-chip:hover { border-color: #999; }
.size-chip.selected {
  border-color: #111;
  background: #111;
  color: #fff;
}

.qty-row {
  display: flex;
  align-items: center;
  gap: 0;
  border: 1px solid #ddd;
  width: fit-content;
  margin-bottom: 24px;
}
.qty-btn {
  width: 48px;
  height: 48px;
  background: #fff;
  border: none;
  font-size: 18px;
  cursor: pointer;
  color: #111;
  transition: background 0.15s;
}
.qty-btn:hover { background: #f5f5f5; }
.qty-num {
  width: 48px;
  text-align: center;
  font-size: 15px;
  font-weight: 700;
  color: #111;
  border-left: 1px solid #ddd;
  border-right: 1px solid #ddd;
  line-height: 48px;
}

/* 총 금액 */
.total-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 0;
  border-top: 1px solid #e8e8e8;
  border-bottom: 1px solid #e8e8e8;
  margin-bottom: 16px;
}
.total-label {
  font-size: 13px;
  color: #555;
  font-weight: 500;
}
.total-price {
  font-size: 22px;
  font-weight: 900;
  color: #111;
}
.total-qty {
  font-size: 12px;
  font-weight: 500;
  color: #767676;
  margin-left: 8px;
}

/* 버튼 그룹 */
.action-row {
  display: flex;
  gap: 8px;
}
.wish-btn {
  width: 52px;
  height: 52px;
  flex-shrink: 0;
  border: 1px solid #ddd;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #767676;
  transition: all 0.2s;
}
.wish-btn:hover {
  border-color: #111;
  color: #111;
}
.wish-btn.active {
  color: #e53e3e;
  border-color: #e53e3e;
}

.cart-btn {
  flex: 1;
  background: #fff;
  color: #111;
  border: 1px solid #111;
  padding: 0 16px;
  height: 52px;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 1px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s, color 0.2s;
}
.cart-btn:hover {
  background: #111;
  color: #fff;
}

.buy-btn {
  flex: 1.2;
  background: #fff;
  color: #111;
  border: 1px solid #111;
  padding: 0 16px;
  height: 52px;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 1px;
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
}
.buy-btn:hover {
  background: #111;
  color: #fff;
}

.cart-btn-disabled {
  background: #ccc;
  border-color: #ccc;
  color: #fff;
  cursor: not-allowed;
}
.cart-btn-disabled:hover {
  background: #ccc;
  color: #fff;
}
.sold-out {
  color: #e53e3e;
}

/* 관련 상품 섹션 */
.related-section {
  border-top: 1px solid #e8e8e8;
  padding: 24px 0;
}
.related-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
}
.section-title {
  font-size: 15px;
  font-weight: 800;
  color: #111;
  letter-spacing: -0.3px;
  margin-bottom: 24px;
}

.related-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 0;
  border-top: 1px solid #e8e8e8;
  border-left: 1px solid #e8e8e8;
}
@media (max-width: 768px) {
  .related-grid {
    display: flex;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    -webkit-overflow-scrolling: touch;
    gap: 0;
    border-top: 1px solid #e8e8e8;
    border-left: none;
  }
  .related-grid::-webkit-scrollbar { display: none; }
  .related-item {
    flex: 0 0 140px;
    max-width: 140px;
    scroll-snap-align: start;
    border-right: 1px solid #e8e8e8;
    border-bottom: 1px solid #e8e8e8;
    border-left: 1px solid #e8e8e8;
  }
  .related-img-wrap {
    padding: 8%;
  }
  .related-name { font-size: 10px; }
  .related-price { font-size: 11px; }
}

.related-item {
  text-decoration: none;
  color: #111;
  border-right: 1px solid #e8e8e8;
  border-bottom: 1px solid #e8e8e8;
  display: block;
  position: relative;
  z-index: 0;
  transition: box-shadow 0.25s ease;
}
.related-item:hover {
  box-shadow: 0 6px 24px rgba(0,0,0,0.12);
  z-index: 2;
}
.related-item:hover .related-img { transform: scale(1.04); }

.related-img-wrap {
  aspect-ratio: 1/1;
  overflow: hidden;
  background: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12%;
}
.related-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
  transition: transform 0.35s;
}
.related-name {
  font-size: 11px;
  font-weight: 500;
  color: #111;
  padding: 8px 8px 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.related-price {
  font-size: 12px;
  font-weight: 700;
  color: #111;
  padding: 0 8px 8px;
}

/* 상세 설명 섹션 */
.detail-section {
  border-top: 1px solid #e8e8e8;
}
.detail-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
}

.detail-collapse {
  position: relative;
  margin-bottom: 24px;
}

/* 탭 메뉴 */
.detail-tabs {
  position: relative;
  display: flex;
  border-bottom: 1px solid #e0e0e0;
}
.detail-tab {
  flex: 1;
  padding: 16px 0;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 1px;
  color: #767676;
  background: none;
  border: none;
  cursor: pointer;
  text-align: center;
  transition: color 0.2s;
}
.detail-tab:hover { color: #555; }
.detail-tab.active { color: #111; }
/* 밑줄 하나가 선택한 탭으로 미끄러져 따라간다 */
.detail-tabs::after {
  content: '';
  position: absolute;
  left: 0;
  bottom: -1px;
  width: 50%;
  height: 2px;
  background: #111;
  transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}
.detail-tabs.on-guide::after { transform: translateX(100%); }
@media (prefers-reduced-motion: reduce) {
  .detail-tabs::after { transition: none; }
}

/* 상세 콘텐츠 */
.detail-content {
  padding: 24px 0;
}

/* 브랜드 헤더 */
.brand-header {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 24px;
  background: #fafafa;
  border: 1px solid #eee;
  margin-bottom: 24px;
}
.brand-header-logo {
  height: 48px;
  width: auto;
  object-fit: contain;
  flex-shrink: 0;
}
.brand-header-text { flex-shrink: 0; }
.brand-header-name {
  font-size: 16px;
  font-weight: 800;
  letter-spacing: 3px;
  color: #111;
  line-height: 1;
  margin-bottom: -1px;
}
.brand-header-sub {
  font-size: 11px;
  color: #767676;
  letter-spacing: 2px;
  margin-top: 0;
}
.brand-header-tag {
  flex: 1;
  text-align: center;
  font-size: 13px;
  color: #555;
  line-height: 1.6;
  letter-spacing: -0.2px;
  margin: 0;
  padding: 0 16px;
  border-left: 1px solid #e0e0e0;
}
@media (max-width: 600px) {
  .brand-header { flex-direction: column; align-items: flex-start; gap: 8px; }
  .brand-header-tag {
    border-left: none;
    border-top: 1px solid #e0e0e0;
    padding: 16px 0 0;
    width: 100%;
    text-align: left;
  }
}

/* 상품 설명 블록 */
.info-block {
  max-width: 700px;
  margin: 0 auto 24px;
}
.info-title {
  font-size: 20px;
  font-weight: 800;
  color: #111;
  letter-spacing: -0.3px;
  margin-bottom: 16px;
}
.info-desc {
  font-size: 14px;
  color: #555;
  line-height: 2;
  margin: 0;
}

/* 상품 이미지 나열 */
.info-images {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  margin-bottom: 24px;
}
.info-image {
  width: 100%;
  max-width: 700px;
  height: auto;
  display: block;
}

/* 블로그식 블록 */
.info-blocks {
  margin-bottom: 24px;
}
.info-block-text {
  font-size: 14px;
  color: #444;
  line-height: 2;
  max-width: 700px;
  margin: 0 auto 24px;
  white-space: pre-line;
}
.info-block-img {
  text-align: center;
  margin-bottom: 24px;
}
.info-block-img img {
  width: 100%;
  max-width: 700px;
  height: auto;
  display: inline-block;
}

/* 케어 가이드 */
.care-guide {
  background: #fafafa;
  border: 1px solid #eee;
  padding: 24px;
}
.care-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 24px;
}
.care-title {
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 3px;
  color: #111;
}
.care-type-badge {
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.5px;
  color: #555;
  border: 1px solid #ccc;
  border-radius: 3px;
  padding: 0 8px;
}
.care-items {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}
.care-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  color: #666;
  text-align: center;
  letter-spacing: 0.3px;
}

/* 배송/교환/반품 가이드 */
.guide-section {
  margin-bottom: 24px;
}
.guide-section h4 {
  font-size: 15px;
  font-weight: 700;
  color: #111;
  margin-bottom: 16px;
  padding-bottom: 8px;
  border-bottom: 1px solid #e8e8e8;
}
.guide-section ul {
  list-style: none;
  padding: 0;
  margin: 0;
}
.guide-section li {
  font-size: 13px;
  color: #555;
  line-height: 2.2;
  padding-left: 16px;
  position: relative;
}
.guide-section li::before {
  content: '·';
  position: absolute;
  left: 0;
  color: #767676;
  font-weight: 700;
}

/* 반품/교환 안내 박스 */
.return-notice {
  background: #f9f9f9;
  border: 1px solid #e8e8e8;
  padding: 24px;
  margin-bottom: 24px;
}
.return-notice-title {
  font-size: 16px;
  font-weight: 800;
  color: #111;
  margin-bottom: 8px;
}
.return-notice-desc {
  font-size: 13px;
  color: #666;
  line-height: 1.8;
}

/* 가이드 테이블 */
.guide-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}
.guide-table th {
  background: #f9f9f9;
  border: 1px solid #e8e8e8;
  padding: 8px 16px;
  text-align: left;
  color: #333;
  font-weight: 600;
  white-space: nowrap;
  width: 140px;
}
.guide-table td {
  border: 1px solid #e8e8e8;
  padding: 8px 16px;
  color: #555;
  line-height: 1.6;
}

/* 주의사항 */
.guide-notice {
  background: #fafafa;
  border: 1px solid #e8e8e8;
  padding: 24px;
  margin-top: 16px;
}
.guide-notice h4 {
  border-bottom: none;
  padding-bottom: 0;
  margin-bottom: 8px;
}
.notice-list li {
  font-size: 12px;
  color: #707070;
  line-height: 2;
}

/* 장바구니 담기 확인 모달 */
.added-overlay {
  position: fixed;
  inset: 0;
  z-index: 2000;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}
.added-modal {
  background: #fff;
  width: 400px;
  max-width: 100%;
  border-radius: 4px;
}
.added-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 8px 8px 24px;
}
.added-title {
  font-size: 16px;
  font-weight: 700;
  color: #111;
  margin: 0;
}
.added-close {
  background: none;
  border: none;
  cursor: pointer;
  color: #666;
  display: flex;
  width: 48px;
  height: 48px;
  align-items: center;
  justify-content: center;
}
.added-close:hover { color: #111; }
.added-item {
  display: flex;
  gap: 8px;
  padding: 0 24px 24px;
  border-bottom: 1px solid #eee;
}
.added-item-img {
  width: 72px;
  height: 72px;
  flex: 0 0 72px;
  object-fit: cover;
  background: #f5f5f5;
  border: 1px solid #eee;
}
.added-item-info { flex: 1; min-width: 0; }
.added-item-name {
  font-size: 13.5px;
  font-weight: 500;
  color: #111;
  margin: 0 0 8px;
  line-height: 1.4;
}
.added-item-opt {
  font-size: 12px;
  color: #767676;
  margin: 0 0 8px;
}
.added-item-qty {
  font-size: 12px;
  color: #767676;
  margin: 0 0 8px;
}
.added-item-price {
  font-size: 14px;
  font-weight: 700;
  color: #111;
  margin: 0;
}
.added-actions {
  display: flex;
  gap: 8px;
  padding: 24px;
}
.added-btn {
  flex: 1;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #111;
  background: #fff;
  color: #111;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.3px;
  text-decoration: none;
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
}
.added-btn:hover { background: #f5f5f5; }
.added-btn-primary:hover { background: #111; color: #fff; }

/* 모바일에서는 작은 팝업 대신 화면을 꽉 채우는 풀스크린 시트로, 버튼은 하단에 고정 */
@media (max-width: 600px) {
  .added-overlay { padding: 0; }
  .added-modal {
    width: 100%;
    height: 100%;
    max-height: 100%;
    border-radius: 0;
    display: flex;
    flex-direction: column;
  }
  .added-actions { margin-top: auto; }
}

@media (max-width: 640px) {
  .related-inner,
  .detail-inner { padding: 0 16px; }
}
@media (max-width: 768px) {
  .guide-table th {
    width: 100px;
    font-size: 12px;
    padding: 8px;
  }
  .guide-table td {
    font-size: 12px;
    padding: 8px;
  }
  .return-notice,
  .guide-notice,
  .care-guide {
    padding: 16px;
  }
  .care-items {
    grid-template-columns: repeat(2, 1fr);
  }
  .brand-header {
    padding: 16px;
  }
}
</style>
