<template>
  <AdminSidebar />

  <v-main class="bg-grey-lighten-4 admin-page">
    <v-container class="admin-container">
      <header class="dash-head">
        <p class="dash-date">{{ todayLabel }}</p>
        <h1 class="dash-title">안녕하세요, {{ username }}님</h1>
      </header>

      <v-progress-circular v-if="loading" indeterminate color="grey-darken-3" class="d-block mx-auto my-12" />

      <template v-else>
        <!-- 핵심 지표 -->
        <section class="kpi-grid">
          <router-link to="/admin/orders" class="kpi-card kpi-revenue">
            <span class="kpi-label">총 매출</span>
            <span class="kpi-value">₩{{ fmt(stats.totalRevenue) }}</span>
            <span class="kpi-foot">결제 완료 주문 기준</span>
          </router-link>
          <router-link v-for="k in kpis" :key="k.to" :to="k.to" class="kpi-card">
            <span class="kpi-label">{{ k.label }}</span>
            <span class="kpi-value">{{ fmt(stats[k.key]) }}</span>
            <span class="kpi-foot">전체 보기<v-icon size="14">mdi-arrow-right</v-icon></span>
          </router-link>
        </section>

        <!-- 바로가기 -->
        <section class="shortcuts">
          <h2 class="section-label">바로가기</h2>
          <div class="shortcut-list">
            <router-link v-for="s in shortcuts" :key="s.to" :to="s.to" class="shortcut">
              <span class="shortcut-icon"><v-icon size="18" color="#333">{{ s.icon }}</v-icon></span>
              <span class="shortcut-text">
                <span class="shortcut-title">{{ s.title }}</span>
                <span class="shortcut-desc">{{ s.desc }}</span>
              </span>
              <v-icon size="16" class="shortcut-arrow">mdi-chevron-right</v-icon>
            </router-link>
          </div>
        </section>
      </template>
    </v-container>
  </v-main>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import axios from 'axios';
import AdminSidebar from '../../components/AdminSidebar.vue';
import { useAuthStore } from '../../stores/auth';

const authStore = useAuthStore();
const username = computed(() => authStore.user?.username || '관리자');
const todayLabel = new Date().toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'long' });

const kpis = [
  { key: 'totalOrders', label: '주문', to: '/admin/orders' },
  { key: 'totalUsers', label: '회원', to: '/admin/users' },
  { key: 'totalProducts', label: '상품', to: '/admin/products' },
  { key: 'totalInquiries', label: '문의', to: '/admin/inquiries' }
];
const shortcuts = [
  { icon: 'mdi-hanger', title: '상품 관리', desc: '새 상품 등록, 가격·재고 수정', to: '/admin/products' },
  { icon: 'mdi-ticket-percent-outline', title: '쿠폰 발급', desc: '할인 쿠폰 만들기와 발급 현황', to: '/admin/coupons' },
  { icon: 'mdi-bank-outline', title: '계좌 설정', desc: '무통장 입금 계좌 정보 관리', to: '/admin/bank-settings' }
];

const stats = ref({});
const loading = ref(true);

const fmt = (n) => Number(n || 0).toLocaleString('ko-KR');

onMounted(async () => {
  try {
    const res = await axios.get('/api/admin/stats');
    stats.value = res.data;
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.admin-page { min-height: 100vh; }
.admin-container {
  padding: 40px 24px;
  max-width: 1080px;
}

/* 헤더 */
.dash-head { margin-bottom: 32px; }
.dash-date {
  font-size: 13px;
  color: #8a8a8a;
  margin-bottom: 6px;
}
.dash-title {
  font-size: 24px;
  font-weight: 700;
  color: #111;
  letter-spacing: -0.4px;
}

/* 핵심 지표 */
.kpi-grid {
  display: grid;
  grid-template-columns: 1.5fr repeat(4, 1fr);
  gap: 12px;
  margin-bottom: 40px;
}
.kpi-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 20px 20px 18px;
  background: #fff;
  border: 1px solid #e8e8e8;
  border-radius: 10px;
  text-decoration: none;
  color: #111;
  transition: border-color 0.25s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}
.kpi-card:hover {
  border-color: #cfcfcf;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.05);
}
.kpi-label {
  font-size: 12px;
  font-weight: 600;
  color: #8a8a8a;
}
.kpi-value {
  font-size: 26px;
  font-weight: 700;
  letter-spacing: -0.5px;
  font-variant-numeric: tabular-nums;
  line-height: 1.1;
}
.kpi-revenue .kpi-value { font-size: 30px; }
.kpi-foot {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: auto;
  font-size: 12px;
  color: #a5a5a5;
  transition: color 0.2s;
}
.kpi-card:hover .kpi-foot { color: #111; }

/* 바로가기 */
.section-label {
  font-size: 13px;
  font-weight: 600;
  color: #8a8a8a;
  margin-bottom: 12px;
}
.shortcut-list {
  background: #fff;
  border: 1px solid #e8e8e8;
  border-radius: 10px;
  overflow: hidden;
}
.shortcut {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 20px;
  text-decoration: none;
  color: #111;
  transition: background 0.2s;
}
.shortcut + .shortcut { border-top: 1px solid #f0f0f0; }
.shortcut:hover { background: #fafafa; }
.shortcut-icon {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: #f4f4f4;
}
.shortcut-text {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.shortcut-title {
  font-size: 14px;
  font-weight: 600;
}
.shortcut-desc {
  font-size: 12px;
  color: #8a8a8a;
}
.shortcut-arrow {
  color: #c4c4c4 !important;
  transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), color 0.2s;
}
.shortcut:hover .shortcut-arrow {
  color: #111 !important;
  transform: translateX(3px);
}

/* 태블릿·모바일 */
@media (max-width: 900px) {
  .kpi-grid { grid-template-columns: repeat(2, 1fr); }
  .kpi-revenue { grid-column: 1 / -1; }
}
@media (max-width: 768px) {
  .admin-container { padding: 24px 16px; }
  .dash-title { font-size: 20px; }
  .kpi-value { font-size: 22px; }
  .kpi-revenue .kpi-value { font-size: 26px; }
}
</style>
