<template>
  <CanonicalLink />
  <v-app style="background:#fff" :class="{ 'about-active': isBrandPage }">
    <!-- 로고 영역 (Brand 페이지에서는 숨김) -->
    <div v-if="!isBrandPage && !isAdminPage" class="logo-section">
      <router-link to="/" class="logo-link hvr-bob">
        <img src="./image/osakamarketLOGO2.png" alt="Velcro Cat" class="logo-cat" />
        <div class="logo-text">VELCROCAT</div>
        <div class="logo-sub">SEOUL</div>
      </router-link>
    </div>

    <!-- 관리자 버튼 (우측 상단 고정) -->
    <router-link v-if="authStore.isAdmin && !isAdminPage" to="/admin" class="admin-fab hvr-grow" @click="ensureAdminFlag">
      <v-icon size="16">mdi-shield-crown</v-icon>
      {{ t('common.admin') }}
    </router-link>

    <!-- 네비게이션 바 (Brand 페이지에서는 숨김) -->
    <nav v-if="!isBrandPage && !isAdminPage" class="sticky-nav" :class="{ 'menu-open': menuOpen }">
      <div class="nav-inner">
        <!-- 모바일 햄버거 버튼 (좌측) -->
        <button class="hamburger" :class="{ open: menuOpen }" @click="menuOpen = !menuOpen" :aria-label="t('common.menu')" :aria-expanded="menuOpen">
          <span></span>
          <span></span>
          <span></span>
        </button>

        <!-- PC 네비 -->
        <div class="nav-desktop">
          <router-link to="/products" class="nav-link hvr-underline-from-center">{{ t('nav.shop') }}</router-link>
          <!-- CATEGORY 드롭다운 -->
          <div class="nav-category" @mouseenter="catOpen = true" @click="catOpen = !catOpen" @mouseleave="catOpen = false; activeGender = null">
            <span class="nav-link hvr-underline-from-center" style="cursor:pointer">{{ t('nav.category') }}</span>
            <transition name="fade">
              <div v-if="catOpen" class="cat-dropdown">
                <!-- 왼쪽: MEN / WOMEN 세로 배치 -->
                <div class="cat-gender-list">
                  <div
                    v-for="g in genders"
                    :key="g.key"
                    class="cat-gender"
                    :class="{ active: activeGender === g.key }"
                    @mouseenter="activeGender = g.key"
                    @click="activeGender = g.key"
                  >
                    <span>{{ g.label }}</span>
                    <span class="cat-gender-arrow">▸</span>
                  </div>
                </div>
                <!-- 오른쪽: 서브카테고리 (hover 시에만) -->
                <transition name="cat-slide">
                  <div v-if="activeGender" class="cat-sub">
                    <router-link
                      v-for="cat in filteredCategories"
                      :key="cat.slug"
                      :to="`/products?gender=${activeGender}&category=${cat.slug}`"
                      class="cat-sub-link"
                      @click="catOpen = false"
                    >{{ lf(cat, 'name') }}</router-link>
                    <router-link
                      :to="`/products?gender=${activeGender}`"
                      class="cat-sub-link cat-sub-all"
                      @click="catOpen = false"
                    >{{ t('common.viewAll') }}</router-link>
                  </div>
                </transition>
              </div>
            </transition>
          </div>
          <router-link to="/contact" class="nav-link hvr-underline-from-center">{{ t('nav.contact') }}</router-link>
          <template v-if="authStore.isLoggedIn">
            <router-link to="/mypage" class="nav-link hvr-underline-from-center">{{ t('nav.myPage') }}</router-link>
            <a class="nav-link hvr-underline-from-center" @click="logout" style="cursor:pointer">{{ t('nav.signOut') }}</a>
          </template>
          <template v-else>
            <router-link to="/login" class="nav-link hvr-underline-from-center">{{ t('nav.signIn') }}</router-link>
            <router-link to="/register" class="nav-link hvr-underline-from-center">{{ t('nav.signUp') }}</router-link>
            <router-link to="/order-lookup" class="nav-link hvr-underline-from-center">{{ t('orderLookup.title') }}</router-link>
          </template>
        </div>

        <!-- 언어 전환 + 찜 + 카트 (항상 우측 고정 표시) -->
        <div class="nav-right-group">
          <LanguageSwitcher />

          <!-- 찜 목록 -->
          <div class="nav-wish" @mouseenter="wishOpen = true" @mouseleave="wishOpen = false">
            <button class="nav-wish-btn" @click="wishOpen = !wishOpen">
              <v-badge :content="wishlistStore.count" :model-value="wishlistStore.count > 0" color="black">
                <v-icon size="20" color="#111">mdi-star-outline</v-icon>
              </v-badge>
            </button>
            <!-- 찜 드롭다운 -->
            <div v-if="wishOpen" class="wish-dropdown">
              <div class="wish-header">
                <span>{{ t('wishlist.title') }}</span>
                <span class="wish-count">{{ t('wishlist.count', { count: wishlistStore.count }) }}</span>
              </div>
              <div v-if="wishlistStore.items.length === 0" class="wish-empty">
                {{ t('wishlist.empty') }}
              </div>
              <div v-else class="wish-list">
                <div v-for="item in wishlistStore.items" :key="item.id" class="wish-item">
                  <router-link :to="`/products/${item.id}`" class="wish-item-link" @click="wishOpen = false">
                    <img :src="item.image" :alt="lf(item, 'name')" class="wish-item-img" />
                    <div class="wish-item-info">
                      <p class="wish-item-name">{{ lf(item, 'name') }}</p>
                      <p class="wish-item-price">₩{{ Number(item.price).toLocaleString() }}</p>
                    </div>
                  </router-link>
                  <button class="wish-item-remove" @click="wishlistStore.remove(item.id)">
                    <v-icon size="14" color="#999">mdi-close</v-icon>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- 카트 -->
          <router-link to="/cart" class="nav-cart hvr-buzz-out">
            <v-badge :content="cartStore.itemCount" :model-value="cartStore.itemCount > 0" color="black">
              <v-icon size="20" color="#111">mdi-cart-outline</v-icon>
            </v-badge>
          </router-link>
        </div>
      </div>
    </nav>

    <!-- 모바일 사이드 드로어 오버레이 -->
    <transition name="fade">
      <div v-if="menuOpen" class="drawer-overlay" @click="menuOpen = false" />
    </transition>

    <!-- 모바일 사이드 드로어 -->
    <transition name="slide">
      <div v-if="menuOpen" class="drawer">
        <div class="drawer-header">
          <img src="./image/osakamarketLOGO5.png" alt="Velcro Cat" class="drawer-logo" />
        </div>
        <nav class="drawer-nav">
          <router-link to="/products" class="drawer-link" @click="menuOpen = false">{{ t('nav.shop') }}</router-link>
          <!-- 모바일 카테고리 -->
          <button class="drawer-link drawer-cat-toggle" @click="drawerCatOpen = !drawerCatOpen">
            {{ t('nav.category') }}
            <span class="drawer-arrow" :class="{ open: drawerCatOpen }">▸</span>
          </button>
          <div v-if="drawerCatOpen" class="drawer-cat-section">
            <div v-for="g in genders" :key="g.key" class="drawer-cat-group">
              <button class="drawer-cat-gender" @click="drawerGender = drawerGender === g.key ? null : g.key">
                {{ g.label }}
                <span class="drawer-arrow" :class="{ open: drawerGender === g.key }">▸</span>
              </button>
              <div v-if="drawerGender === g.key" class="drawer-cat-list">
                <router-link
                  v-for="cat in categories.filter(c => c.gender === g.key)"
                  :key="cat.slug"
                  :to="`/products?gender=${g.key}&category=${cat.slug}`"
                  class="drawer-cat-item"
                  @click="menuOpen = false"
                >{{ lf(cat, 'name') }}</router-link>
                <router-link
                  :to="`/products?gender=${g.key}`"
                  class="drawer-cat-item"
                  @click="menuOpen = false"
                  style="font-weight:600"
                >{{ t('common.viewAll') }}</router-link>
              </div>
            </div>
          </div>
          <router-link to="/contact" class="drawer-link" @click="menuOpen = false">{{ t('nav.contact') }}</router-link>
          <div class="drawer-divider" />
          <template v-if="authStore.isLoggedIn">
            <router-link to="/mypage" class="drawer-link" @click="menuOpen = false">{{ t('nav.myPage') }}</router-link>
            <a class="drawer-link" @click="logout" style="cursor:pointer">{{ t('nav.signOut') }}</a>
          </template>
          <template v-else>
            <router-link to="/login" class="drawer-link" @click="menuOpen = false">{{ t('nav.signIn') }}</router-link>
            <router-link to="/register" class="drawer-link" @click="menuOpen = false">{{ t('nav.signUp') }}</router-link>
            <router-link to="/order-lookup" class="drawer-link" @click="menuOpen = false">{{ t('orderLookup.title') }}</router-link>
          </template>
          <div class="drawer-divider" />
          <div class="drawer-lang">
            <LanguageSwitcher />
          </div>
        </nav>
      </div>
    </transition>

    <!-- 메인 콘텐츠 -->
    <v-main class="mobile-body-offset" style="background:#fff; padding-top:0 !important">
      <router-view v-slot="{ Component }">
        <!-- 상품 목록은 유지(keep-alive)해서 상세보기 갔다가 뒤로가도 다시 안 불러오고 스크롤 위치도 그대로 -->
        <keep-alive include="Products">
          <component :is="Component" />
        </keep-alive>
      </router-view>
    </v-main>

    <!-- 푸터 -->
    <footer v-if="!isBrandPage && !isAdminPage" class="site-footer">
      <div class="footer-inner">
        <!-- 상단: 4컬럼 -->
        <div class="footer-cols">
          <!-- 고객센터 -->
          <div class="footer-col">
            <h4>{{ t('footer.csTitle') }}</h4>
            <p class="footer-phone">{{ t('footer.csPhone') }}</p>
            <p class="footer-info">{{ t('footer.csHours') }}</p>
            <p class="footer-info">{{ t('footer.csLunch') }}</p>
            <p class="footer-info">{{ t('footer.csClosed') }}</p>
          </div>
          <!-- 회사정보 -->
          <div class="footer-col">
            <h4>{{ t('footer.companyTitle') }}</h4>
            <p class="footer-info">{{ t('footer.companyName') }}</p>
            <p class="footer-info">{{ t('footer.companyCeo') }}</p>
            <p class="footer-info">{{ t('footer.companyRegNo') }}</p>
            <p class="footer-info">{{ t('footer.companyBiz') }}</p>
            <p class="footer-info">{{ t('footer.companyAddress') }}</p>
            <p class="footer-info">{{ t('footer.companyEmail') }}</p>
            <p class="footer-info" style="margin-top:8px">{{ t('footer.companyJapanBranch') }}</p>
            <p class="footer-info">{{ t('footer.companyJapanAddress') }}</p>
          </div>
          <!-- 교환/반품 -->
          <div class="footer-col">
            <h4>{{ t('footer.returnTitle') }}</h4>
            <p class="footer-info">{{ t('footer.returnAddressLabel') }}</p>
            <p class="footer-info">{{ t('footer.returnAddress') }}</p>
            <p class="footer-info" style="margin-top:8px">{{ t('footer.returnPeriod') }}</p>
          </div>
          <!-- 상점 메뉴 -->
          <div class="footer-col">
            <h4>{{ t('footer.menuTitle') }}</h4>
            <router-link to="/" class="footer-menu-link">{{ t('footer.menuHome') }}</router-link>
            <router-link to="/" class="footer-menu-link">{{ t('footer.menuBrand') }}</router-link>
            <router-link to="/story" class="footer-menu-link">{{ t('footer.menuStory') }}</router-link>
            <router-link to="/products" class="footer-menu-link">{{ t('footer.menuProducts') }}</router-link>
            <router-link to="/contact" class="footer-menu-link">{{ t('footer.menuContact') }}</router-link>
            <router-link to="/order-lookup" class="footer-menu-link">{{ t('footer.menuOrderLookup') }}</router-link>
            <router-link to="/terms" class="footer-menu-link">{{ t('footer.menuTerms') }}</router-link>
            <router-link to="/privacy" class="footer-menu-link">{{ t('footer.menuPrivacy') }}</router-link>
            <router-link to="/refund" class="footer-menu-link">{{ t('footer.menuRefund') }}</router-link>
            <router-link to="/cookies" class="footer-menu-link">{{ t('footer.menuCookies') }}</router-link>
          </div>
        </div>
        <!-- 하단 -->
        <div class="footer-bottom">
          <div class="footer-bottom-brand">
            <img src="./image/osakamarketLOGO2.png" alt="Velcro Cat" class="footer-logo" />
            <span class="footer-brand-name">VELCRO CAT</span>
          </div>
          <p class="footer-copy">{{ t('footer.copyright') }}</p>
          <div class="footer-social">
            <a href="https://smartstore.naver.com/vcat" target="_blank" title="Naver SmartStore">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M16.273 12.845 7.376 0H0v24h7.727V11.155L16.624 24H24V0h-7.727v12.845z"/></svg>
            </a>
            <a href="https://www.instagram.com/" target="_blank" title="Instagram">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>
            </a>
            <a href="https://blog.naver.com/velcrocat_1" target="_blank" rel="noopener" title="Naver Blog" aria-label="Naver Blog">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2.5" y="2.5" width="19" height="19" rx="5"/><path d="M9 6.5v11"/><circle cx="12" cy="14.5" r="3"/></svg>
            </a>
            <a href="https://open.kakao.com/o/srBatVUi" target="_blank" rel="noopener" title="KakaoTalk" aria-label="KakaoTalk">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3C6.48 3 2 6.58 2 11c0 2.83 1.84 5.31 4.6 6.72L5.6 21.5l4.3-2.84c.68.11 1.38.16 2.1.16 5.52 0 10-3.58 10-8S17.52 3 12 3z"/></svg>
            </a>
          </div>
        </div>
      </div>
    </footer>

    <!-- 관리자 알림 (관리자 로그인 시에만) -->
    <AdminNotification v-if="authStore.isAdmin && isAdminPage" />

    <!-- 쿠키 동의 배너 -->
    <CookieConsent />
  </v-app>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useCartStore } from './stores/cart';
import { useAuthStore } from './stores/auth';
import { useRouter, useRoute } from 'vue-router';
import axios from 'axios';
import AdminNotification from './components/AdminNotification.vue';
import CookieConsent from './components/CookieConsent.vue';
import LanguageSwitcher from './components/LanguageSwitcher.vue';
import CanonicalLink from './components/CanonicalLink.vue';
import { useWishlistStore } from './stores/wishlist';
import { useLocalized } from './composables/useLocalized';
import { slideIn } from './utils/motion';

const { t } = useI18n();
const { lf } = useLocalized();
const route = useRoute();
const isBrandPage = computed(() => route.path === '/' || route.path === '/brand' || route.path === '/about');
const isAdminPage = computed(() => route.path.startsWith('/admin'));

// 장바구니 → 결제 → 완료는 넘어가는 방향대로 화면이 들어온다
const ORDER_FLOW = ['/cart', '/checkout', '/order-complete'];
watch(() => route.path, (to, from) => {
  const a = ORDER_FLOW.indexOf(from), b = ORDER_FLOW.indexOf(to);
  if (a >= 0 && b >= 0) slideIn(document.querySelector('.v-main > :first-child'), b > a);
}, { flush: 'post' });

const cartStore = useCartStore();
const authStore = useAuthStore();
const wishlistStore = useWishlistStore();
const wishOpen = ref(false);
const router = useRouter();
const menuOpen = ref(false);

// 카테고리 드롭다운
const catOpen = ref(false);
const activeGender = ref(null);
const categories = ref([]);
const genders = [
  { key: 'men', label: 'MEN' },
  { key: 'women', label: 'WOMEN' },
  { key: 'unisex', label: 'UNISEX' }
];
const filteredCategories = computed(() =>
  categories.value.filter(c => c.gender === activeGender.value)
);

// 모바일 드로어 카테고리
const drawerCatOpen = ref(false);
const drawerGender = ref(null);

onMounted(async () => {
  try {
    const res = await axios.get('/api/categories');
    categories.value = res.data;
  } catch { /* ignore */ }
});

function ensureAdminFlag() {
  sessionStorage.setItem('__osaka_admin', '1');
}

function logout() {
  authStore.logout();
  menuOpen.value = false;
  // 로그아웃 후 회사소개(홈)로 안 가고 상품 목록에 머무르게
  router.push('/products');
}
</script>

<style scoped>
/* 로고 섹션 */
.logo-section {
  background: #fff;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 24px 0 16px;
  border-bottom: 1px solid #e0e0e0;
}
.logo-link {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-decoration: none;
  color: #111;
}
.logo-cat {
  height: 100px;
  width: auto;
  object-fit: contain;
  display: block;
  margin-bottom: -10px;
}
.logo-text {
  font-family: 'Archivo Black', 'Noto Sans KR', 'Helvetica Neue', sans-serif;
  font-size: 56px;
  font-weight: 900;
  letter-spacing: 8px;
  line-height: 1;
  color: #111;
  margin-top: 0;
}
.logo-sub {
  font-family: 'Arial', 'Helvetica Neue', sans-serif;
  font-size: 18px;
  font-weight: 400;
  letter-spacing: 14px;
  color: #111;
  margin-top: -4px;
  padding-left: 16px;
}

/* 고정 네비게이션 바 */
.sticky-nav {
  position: sticky;
  top: 0;
  z-index: 100;
  background: #fff;
  border-bottom: 1px solid #e0e0e0;
}
.nav-inner {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  padding: 0 40px;
  padding-right: 160px; /* 언어·찜·카트 아이콘그룹 폭만큼 확보 */
}
.nav-link {
  display: inline-block;
  padding: 16px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 2px;
  color: #111;
  text-decoration: none;
  transition: opacity 0.2s;
}
.nav-link:hover { opacity: 0.45; }
.nav-link.router-link-active {
  text-decoration: underline;
  text-underline-offset: 4px;
}
.nav-link.hvr-underline-from-center::before {
  background: #111 !important;
}
/* PC 네비 */
.nav-desktop {
  display: flex;
  align-items: center;
}

/* 언어 전환 + 찜 + 카트 그룹 (우측 고정) */
.nav-right-group {
  position: absolute;
  right: 8px;
  display: flex;
  align-items: center;
  gap: 0;
}
.nav-wish {
  position: relative;
  display: flex;
  align-items: center;
}
.nav-wish-btn {
  background: none;
  border: none;
  cursor: pointer;
  color: #111;
  display: flex;
  align-items: center;
  transition: opacity 0.2s;
  width: 48px;
  height: 48px;
  justify-content: center;
}
.nav-wish-btn:hover { opacity: 0.5; }

/* 찜 드롭다운 */
.wish-dropdown {
  position: absolute;
  top: 100%;
  right: -10px;
  width: 320px;
  max-width: calc(100vw - 24px);
  background: #fff;
  border: 1.5px solid #111;
  z-index: 150;
  max-height: 420px;
  display: flex;
  flex-direction: column;
}
.wish-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 16px;
  border-bottom: 1px solid #e8e8e8;
  font-size: 13px;
  font-weight: 800;
  color: #111;
}
.wish-count {
  font-size: 11px;
  font-weight: 600;
  color: #767676;
}
.wish-empty {
  padding: 24px 16px;
  text-align: center;
  font-size: 12px;
  color: #767676;
}
.wish-list {
  overflow-y: auto;
  max-height: 340px;
}
.wish-item {
  display: flex;
  align-items: center;
  border-bottom: 1px solid #f0f0f0;
  transition: background 0.15s;
}
.wish-item:hover { background: #fafafa; }
.wish-item:last-child { border-bottom: none; }
.wish-item-link {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  padding: 16px 16px;
  text-decoration: none;
  color: #111;
  min-width: 0;
}
.wish-item-img {
  width: 48px;
  height: 48px;
  object-fit: cover;
  border: 1px solid #e8e8e8;
  flex-shrink: 0;
}
.wish-item-info {
  flex: 1;
  min-width: 0;
}
.wish-item-name {
  font-size: 12px;
  font-weight: 600;
  color: #111;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-bottom: 0;
}
.wish-item-price {
  font-size: 12px;
  font-weight: 700;
  color: #111;
}
.wish-item-remove {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  flex-shrink: 0;
  transition: opacity 0.15s;
  width: 48px;
  height: 48px;
}
.wish-item-remove:hover { opacity: 0.5; }

.nav-cart {
  display: flex;
  align-items: center;
  color: #111;
  text-decoration: none;
  width: 48px;
  height: 48px;
  justify-content: center;
}
.nav-cart:hover { opacity: 0.5; }

/* CATEGORY 드롭다운 */
.nav-category {
  position: relative;
  display: inline-flex;
  align-items: center;
}
.cat-dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  display: flex;
  flex-direction: row;
  background: #fff;
  border: 1px solid #e0e0e0;
  box-shadow: 0 8px 32px rgba(0,0,0,0.1);
  z-index: 150;
}
/* 왼쪽 성별 목록 (세로, 고정 너비) */
.cat-gender-list {
  display: flex;
  flex-direction: column;
  border-right: 1px solid #eee;
  width: 130px;
  flex-shrink: 0;
}
.cat-gender {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 24px;
  cursor: pointer;
  white-space: nowrap;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 2px;
  color: #555;
  transition: background 0.15s, color 0.15s;
}
.cat-gender:hover,
.cat-gender.active {
  background: #111;
  color: #fff;
}
.cat-gender-arrow {
  font-size: 10px;
  margin-left: 8px;
  opacity: 0.5;
}
.cat-gender:hover .cat-gender-arrow,
.cat-gender.active .cat-gender-arrow {
  opacity: 1;
}
/* 오른쪽 서브카테고리 (고정 위치) */
.cat-sub {
  display: flex;
  flex-direction: column;
  width: 160px;
  flex-shrink: 0;
  max-height: 420px;
  overflow-y: auto;
  padding: 8px 0;
}
.cat-sub-link {
  display: block;
  padding: 8px 24px;
  font-size: 12px;
  color: #444;
  text-decoration: none;
  white-space: nowrap;
  transition: background 0.12s, color 0.12s, padding-left 0.15s;
  letter-spacing: 0.5px;
}
.cat-sub-link:hover {
  background: #f5f5f5;
  color: #111;
}
.cat-sub-all {
  font-weight: 700;
  border-top: 1px solid #eee;
  margin-top: 8px;
  padding-top: 16px;
  color: #111;
}
/* 서브카테고리 슬라이드 트랜지션 */
.cat-slide-enter-active { transition: opacity 0.2s, transform 0.2s; }
.cat-slide-leave-active { transition: opacity 0.15s; }
.cat-slide-enter-from { opacity: 0; transform: translateX(-8px); }
.cat-slide-leave-to { opacity: 0; }

/* 햄버거 버튼 */
.hamburger {
  display: none;
  flex-direction: column;
  justify-content: center;
  gap: 5px;
  background: none;
  border: none;
  cursor: pointer;
  height: 48px;
  padding: 0 16px;
  position: absolute;
  left: 0;
}
.hamburger span {
  display: block;
  width: 22px;
  height: 2px;
  background: #111;
  transition: transform 0.25s ease, opacity 0.25s ease;
}
/* 줄 세 개 → X */
.hamburger.open span:nth-child(1) { transform: translateY(7px) rotate(45deg); }
.hamburger.open span:nth-child(2) { opacity: 0; }
.hamburger.open span:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }

/* 드로어 오버레이 */
.drawer-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.4);
  z-index: 200;
}

/* 사이드 드로어 */
.drawer {
  position: fixed;
  top: 0;
  left: 0;
  width: 75vw;
  max-width: 300px;
  height: 100vh;
  overflow-y: auto;
  background: #fff;
  z-index: 201;
  display: flex;
  flex-direction: column;
  box-shadow: 4px 0 24px rgba(0,0,0,0.15);
}
.drawer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  border-bottom: 1px solid #e8e8e8;
}
.drawer-logo {
  height: 60px;
  width: auto;
  object-fit: contain;
}
.drawer-nav {
  display: flex;
  flex-direction: column;
  padding: 8px 0;
}
.drawer-link {
  display: block;
  padding: 16px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 2.5px;
  color: #111;
  text-decoration: none;
  transition: background 0.15s;
}
.drawer-link:hover { background: #f5f5f5; }
/* 모바일 카테고리 토글 */
.drawer-cat-toggle {
  background: none;
  border: none;
  text-align: left;
  width: 100%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.drawer-arrow {
  font-size: 10px;
  transition: transform 0.2s;
  color: #767676;
}
.drawer-arrow.open { transform: rotate(90deg); }
.drawer-cat-section {
  padding-left: 16px;
}
.drawer-cat-group { margin-bottom: 0; }
.drawer-cat-gender {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 16px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 2px;
  color: #333;
  background: none;
  border: none;
  cursor: pointer;
  text-align: left;
}
.drawer-cat-gender:hover { background: #f5f5f5; }
.drawer-cat-list {
  padding-left: 16px;
}
.drawer-cat-item {
  display: flex;
  padding: 0 16px;
  font-size: 11px;
  color: #555;
  text-decoration: none;
  letter-spacing: 0.5px;
  align-items: center;
  min-height: 48px;
}
.drawer-cat-item:hover { background: #f5f5f5; color: #111; }
.drawer-link.router-link-active { box-shadow: inset 3px 0 #111; }
.drawer-divider {
  height: 1px;
  background: #e8e8e8;
  margin: 8px 16px;
}
.drawer-lang {
  padding: 8px;
}

/* 트랜지션 애니메이션 */
.fade-enter-active, .fade-leave-active { transition: opacity 0.25s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

.slide-enter-active, .slide-leave-active { transition: transform 0.3s ease; }
.slide-enter-from, .slide-leave-to { transform: translateX(-100%); }
@media (prefers-reduced-motion: reduce) {
  .slide-enter-active, .slide-leave-active, .hamburger span { transition: none; }
}

/* 모바일 반응형 */
@media (max-width: 640px) {
  /* 로고 크기 줄이기 + 네비바 높이만큼 아래로 */
  .logo-section {
    padding-top: 64px;
  }
  .logo-cat {
    height: 50px;
    margin-bottom: 8px;
  }
  .logo-text {
    font-size: 30px;
    letter-spacing: 6px;
  }
  .logo-sub {
    font-size: 13px;
    letter-spacing: 12px;
    padding-left: 16px;
  }

  /* 네비바 최상단 고정 */
  .sticky-nav {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    z-index: 100;
  }
  /* 메뉴가 열려도 상단 줄은 남겨서 X를 누르면 바로 닫히게 */
  .sticky-nav.menu-open { z-index: 202; }
  .drawer { top: 48px; height: calc(100vh - 48px); height: calc(100dvh - 48px); }

  .nav-desktop { display: none; }
  .hamburger { display: flex; }
  .nav-inner { justify-content: center; min-height: 48px; }

  /* 네비바 높이만큼 콘텐츠 밀어내기 */
  .mobile-body-offset {
    padding-top: 48px;
  }
}

/* 관리자 버튼 */
.admin-fab {
  position: fixed;
  top: 60px;
  right: 20px;
  z-index: 999;
  background: #111;
  color: #fff;
  text-decoration: none;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1px;
  padding: 8px 16px;
  display: flex;
  align-items: center;
  gap: 8px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.18);
}

/* 푸터 */
.site-footer {
  background: #fff;
  padding: 24px;
  border-top: 1px solid #ddd;
}
.footer-inner {
  max-width: 1152px;
  margin: 0 auto;
}
.footer-cols {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
  padding-bottom: 24px;
  border-bottom: 1px solid #e0e0e0;
}
.footer-col h4 {
  font-size: 14px;
  font-weight: 800;
  color: #111;
  margin-bottom: 16px;
  letter-spacing: 0.5px;
}
.footer-phone {
  font-size: 22px;
  font-weight: 900;
  color: #111;
  margin-bottom: 8px;
  letter-spacing: -0.5px;
}
.footer-info {
  font-size: 12px;
  color: #666;
  line-height: 1.8;
  margin: 0;
}
.footer-menu-link {
  display: block;
  font-size: 12px;
  color: #555;
  text-decoration: none;
  line-height: 2.2;
  transition: color 0.15s;
}
.footer-menu-link:hover { color: #111; }
.footer-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 24px;
}
.footer-bottom-brand {
  display: flex;
  align-items: center;
  gap: 8px;
}
.footer-logo {
  height: 28px;
  width: auto;
  object-fit: contain;
}
.footer-brand-name {
  font-size: 13px;
  font-weight: 800;
  color: #111;
  letter-spacing: 3px;
  line-height: 28px;
}
.footer-copy {
  color: #767676;
  font-size: 13px;
  margin: 0;
}
.footer-social {
  display: flex;
  align-items: center;
  gap: 16px;
}
.footer-social a {
  color: #767676;
  transition: color 0.2s;
}
.footer-social a:hover { color: #111; }
@media (max-width: 768px) {
  .footer-cols {
    grid-template-columns: 1fr 1fr;
    gap: 24px;
  }
  .footer-bottom {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
}
@media (max-width: 640px) {
  .site-footer { padding: 24px 16px; }
}
@media (max-width: 480px) {
  .footer-cols {
    grid-template-columns: 1fr;
    gap: 24px;
  }
}
</style>

<style>
/* 쇼핑몰 화면 공통 폭: 화면마다 왼쪽 시작 줄이 같게. 여백은 8 · 16 · 24만 사용 */
.page-wrap.page-wrap {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
}
.page-wrap .v-btn.v-btn--size-large { height: 48px; }
@media (max-width: 640px) {
  .page-wrap.page-wrap { padding: 24px 16px; }
}
.nav-link.hvr-underline-from-center::before {
  background: #111 !important;
}
/* Brand 페이지: 외부 스크롤 숨김 (이중 스크롤 방지) */
/* Vuetify(ress.css)가 html에 overflow-y:scroll을 기본으로 깔아둬서
   .about-page 자체 스크롤과 겹쳐 스크롤바가 2개로 보이던 문제 */
html:has(.about-active) {
  overflow-y: hidden;
}
.about-active .v-application__wrap {
  overflow: hidden;
  height: 100vh;
}
@media (max-width: 640px) {
  .v-main.mobile-body-offset {
    padding-top: 48px !important;
  }
  /* 로고 영역이 이미 네비바 높이를 비워두므로 중복 여백 제거 */
  .logo-section ~ .v-main.mobile-body-offset {
    padding-top: 0 !important;
  }
}

</style>
