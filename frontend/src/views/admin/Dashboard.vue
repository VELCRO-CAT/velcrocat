<template>
  <AdminSidebar />

  <v-main class="bg-grey-lighten-4 admin-page">
    <v-container class="admin-container">
      <header class="dash-head">
        <div>
          <p class="dash-date">{{ todayLabel }}</p>
          <h1 class="dash-title">안녕하세요, {{ username }}님</h1>
        </div>
        <span class="dash-range">최근 30일 기준</span>
      </header>

      <v-progress-circular v-if="loading" indeterminate color="grey-darken-3" class="d-block mx-auto my-12" />
      <p v-else-if="error" class="dash-error">대시보드 데이터를 불러오지 못했습니다. 잠시 후 새로고침해 주세요.</p>

      <template v-else>
        <!-- 오늘 처리할 일 -->
        <section class="todo-grid">
          <router-link v-for="t in todos" :key="t.label" :to="t.to" class="todo" :class="[`tone-${t.tone}`, { empty: !t.count }]">
            <span class="todo-icon"><v-icon size="18">{{ t.icon }}</v-icon></span>
            <span class="todo-text">
              <span class="todo-label">{{ t.label }}</span>
              <span class="todo-count">{{ t.count ? `${t.count}건` : '없음' }}</span>
            </span>
            <v-icon size="16" class="todo-arrow">mdi-chevron-right</v-icon>
          </router-link>
        </section>

        <!-- 핵심 지표 -->
        <section class="kpi-grid">
          <router-link v-for="k in kpis" :key="k.label" :to="k.to" class="card kpi-card">
            <span class="kpi-label">{{ k.label }}</span>
            <span class="kpi-value">{{ k.value }}</span>
            <span class="kpi-foot">
              <span v-if="k.delta" class="kpi-delta" :class="k.delta.dir">
                <v-icon size="14">{{ k.delta.dir === 'up' ? 'mdi-arrow-up' : k.delta.dir === 'down' ? 'mdi-arrow-down' : 'mdi-minus' }}</v-icon>{{ k.delta.text }}
              </span>
              <span class="kpi-sub">{{ k.sub }}</span>
            </span>
          </router-link>
        </section>

        <!-- 매출 추이 + 배송 현황 -->
        <section class="row-2">
          <div class="card">
            <div class="card-head">
              <div>
                <h2 class="card-title">일별 매출</h2>
                <p class="card-sub">결제 완료 주문 기준 · 최근 30일</p>
              </div>
              <div class="seg-toggle" role="group" aria-label="보기 방식">
                <button :class="{ on: !showTable }" @click="showTable = false">차트</button>
                <button :class="{ on: showTable }" @click="showTable = true">표</button>
              </div>
            </div>
            <RevenueChart v-if="!showTable" :data="data.daily" />
            <div v-else class="table-scroll">
              <table class="data-table">
                <thead><tr><th>날짜</th><th class="num">주문</th><th class="num">매출</th></tr></thead>
                <tbody>
                  <tr v-for="d in [...data.daily].reverse()" :key="d.date">
                    <td>{{ d.date }}</td><td class="num">{{ d.orders }}건</td><td class="num">₩{{ fmt(d.revenue) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="card">
            <div class="card-head">
              <div>
                <h2 class="card-title">배송 현황</h2>
                <p class="card-sub">결제 완료 주문 전체</p>
              </div>
            </div>
            <DonutChart :items="shippingItems" caption="결제 완료" />
          </div>
        </section>

        <!-- 최근 주문 + 인기 상품 -->
        <section class="row-2">
          <div class="card">
            <div class="card-head">
              <h2 class="card-title">최근 주문</h2>
              <router-link to="/admin/orders" class="card-link">전체 보기<v-icon size="14">mdi-arrow-right</v-icon></router-link>
            </div>
            <p v-if="!data.recentOrders.length" class="empty-note">아직 주문이 없습니다.</p>
            <div v-else class="table-scroll">
              <table class="data-table">
                <thead><tr><th class="col-no">주문번호</th><th>고객</th><th>상태</th><th class="num">금액</th><th class="num">일시</th></tr></thead>
                <tbody>
                  <tr v-for="o in data.recentOrders" :key="o.order_no">
                    <td class="mono col-no">{{ o.order_no }}</td>
                    <td>{{ o.user_name || '비회원' }}</td>
                    <td>
                      <span class="status" :class="stateKey(o)">
                        <v-icon size="12">{{ statusIcon[stateKey(o)] }}</v-icon>{{ statusText(o) }}
                      </span>
                    </td>
                    <td class="num">₩{{ fmt(o.total) }}</td>
                    <td class="num muted">{{ shortDate(o.created_at) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="card">
            <div class="card-head">
              <div>
                <h2 class="card-title">인기 상품</h2>
                <p class="card-sub">판매 수량 · 최근 30일</p>
              </div>
            </div>
            <p v-if="!data.topProducts.length" class="empty-note">최근 30일 판매된 상품이 없습니다.</p>
            <ol v-else class="top-list">
              <li v-for="(p, i) in data.topProducts" :key="p.name">
                <div class="top-row">
                  <span class="top-rank">{{ i + 1 }}</span>
                  <span class="top-name">{{ p.name }}</span>
                  <span class="top-qty">{{ p.qty }}개</span>
                </div>
                <div class="top-track"><div class="top-bar" :style="{ width: (p.qty / data.topProducts[0].qty) * 100 + '%' }"></div></div>
              </li>
            </ol>
          </div>
        </section>

        <!-- 방문자 + 유입 경로 -->
        <section class="row-2">
          <div class="card">
            <div class="card-head">
              <div>
                <h2 class="card-title">방문자</h2>
                <p class="card-sub">하루 1명 기준 · 최근 30일</p>
              </div>
              <div class="seg-toggle" role="group" aria-label="보기 방식">
                <button :class="{ on: !showVisitTable }" @click="showVisitTable = false">차트</button>
                <button :class="{ on: showVisitTable }" @click="showVisitTable = true">표</button>
              </div>
            </div>
            <div class="visit-stats">
              <div class="visit-stat">
                <span class="visit-label">오늘</span>
                <span class="visit-value">{{ fmt(visitors.today) }}<small>명</small></span>
              </div>
              <div class="visit-stat">
                <span class="visit-label">최근 30일</span>
                <span class="visit-value">
                  {{ fmt(visitors.period) }}<small>명</small>
                  <span v-if="visitDelta" class="kpi-delta" :class="visitDelta.dir">
                    <v-icon size="14">{{ visitDelta.dir === 'up' ? 'mdi-arrow-up' : visitDelta.dir === 'down' ? 'mdi-arrow-down' : 'mdi-minus' }}</v-icon>{{ visitDelta.text }}
                  </span>
                </span>
              </div>
              <div class="visit-stat">
                <span class="visit-label">구매 전환율</span>
                <span class="visit-value">{{ conversion }}</span>
              </div>
            </div>
            <p v-if="!visitors.period" class="empty-note visit-empty">방문 기록은 집계를 시작한 날부터 쌓입니다.</p>
            <RevenueChart
              v-else-if="!showVisitTable"
              :data="data.daily"
              value-key="visitors"
              label="방문자"
              :money="false"
              unit="명"
              sub-key=""
            />
            <div v-else class="table-scroll">
              <table class="data-table">
                <thead><tr><th>날짜</th><th class="num">방문자</th><th class="num">주문</th></tr></thead>
                <tbody>
                  <tr v-for="d in [...data.daily].reverse()" :key="d.date">
                    <td>{{ d.date }}</td><td class="num">{{ d.visitors }}명</td><td class="num">{{ d.orders }}건</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="card">
            <div class="card-head">
              <div>
                <h2 class="card-title">유입 경로</h2>
                <p class="card-sub">SNS는 인스타·스레드, 직접은 검색 포함 · 최근 30일</p>
              </div>
            </div>
            <DonutChart :items="sourceItems" caption="방문자" unit="명" />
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
import RevenueChart from '../../components/admin/RevenueChart.vue';
import DonutChart from '../../components/admin/DonutChart.vue';
import { useAuthStore } from '../../stores/auth';

const authStore = useAuthStore();
const username = computed(() => authStore.user?.username || '관리자');
const todayLabel = new Date().toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'long' });

const data = ref(null);
const loading = ref(true);
const error = ref(false);
const showTable = ref(false);

const fmt = (n) => Number(n || 0).toLocaleString('ko-KR');

// 직전 30일 대비 증감 — 직전 기간이 0이면 비교 불가로 표시
function delta(cur, prev) {
  if (!prev) return cur ? { dir: 'flat', text: '신규' } : null;
  const pct = Math.round(((cur - prev) / prev) * 100);
  return { dir: pct > 0 ? 'up' : pct < 0 ? 'down' : 'flat', text: `${Math.abs(pct)}%` };
}

const kpis = computed(() => {
  const p = data.value.period;
  const t = data.value.totals;
  return [
    { label: '매출', value: `₩${fmt(p.revenue)}`, delta: delta(p.revenue, p.revenuePrev), sub: `누적 ₩${fmt(t.revenue)}`, to: '/admin/orders' },
    { label: '주문', value: `${fmt(p.orders)}건`, delta: delta(p.orders, p.ordersPrev), sub: '취소 제외', to: '/admin/orders' },
    { label: '신규 회원', value: `${fmt(p.newUsers)}명`, delta: delta(p.newUsers, p.newUsersPrev), sub: `전체 ${fmt(t.users)}명`, to: '/admin/users' },
    { label: '등록 상품', value: `${fmt(t.products)}개`, delta: null, sub: `재고 부족 ${data.value.todo.lowStock}개`, to: '/admin/products' }
  ];
});

const todos = computed(() => {
  const t = data.value.todo;
  return [
    { label: '입금 확인 대기', count: t.awaitingDeposit, icon: 'mdi-bank-transfer-in', to: '/admin/orders', tone: 'amber' },
    { label: '배송 준비', count: t.toShip, icon: 'mdi-package-variant-closed', to: '/admin/orders', tone: 'blue' },
    { label: '미확인 문의', count: t.unreadInquiries, icon: 'mdi-email-outline', to: '/admin/inquiries', tone: 'violet' },
    { label: '재고 3개 이하', count: t.lowStock, icon: 'mdi-alert-circle-outline', to: '/admin/products', tone: 'red' }
  ];
});

const shippingItems = computed(() => {
  const s = data.value.shipping;
  return [
    { label: '배송 준비', value: s.preparing, color: '#84b9f3' },
    { label: '배송 중', value: s.shipping, color: '#338ced' },
    { label: '배송 완료', value: s.delivered, color: '#1757ac' }
  ];
});

// 방문자 — 서버 배포 전 응답에는 visitors가 없을 수 있어 0으로 채움
const showVisitTable = ref(false);
const visitors = computed(() => data.value.visitors || { today: 0, period: 0, periodPrev: 0, sources: {} });
const visitDelta = computed(() => delta(visitors.value.period, visitors.value.periodPrev));
const conversion = computed(() => {
  const v = visitors.value.period;
  return v ? `${((data.value.period.orders / v) * 100).toFixed(1)}%` : '-';
});
// 색은 브랜드 연상에 맞춤 (검증된 범주 팔레트 안에서 선택). 검색·기타는 서버에서 직접으로 합산됨
const SOURCES = [
  { key: 'blog', label: '블로그', color: '#008a17' },
  { key: 'sns', label: 'SNS', color: '#ee7fac' },
  { key: 'kakao', label: '카카오', color: '#f2a600' },
  { key: 'direct', label: '직접', color: '#257de0' }
];
const sourceItems = computed(() => SOURCES.map((s) => ({ label: s.label, value: visitors.value.sources[s.key] || 0, color: s.color })));

// 주문 관리 페이지와 같은 진행 단계·색·아이콘
const stateKey = (o) => (o.status === 'pending' || o.status === 'cancelled' ? o.status : o.shipping_status || 'preparing');
const statusIcon = { pending: 'mdi-clock-outline', preparing: 'mdi-package-variant-closed', shipping: 'mdi-truck-fast-outline', delivered: 'mdi-check', cancelled: 'mdi-close' };
const shippingText = { preparing: '배송 준비', shipping: '배송 중', delivered: '배송 완료' };
function statusText(o) {
  if (o.status === 'pending') return o.payment_method === 'bank_transfer' ? '입금 대기' : '결제 대기';
  if (o.status === 'cancelled') return '취소';
  return shippingText[o.shipping_status || 'preparing'] || '결제 완료';
}
function shortDate(d) {
  const dt = new Date(d);
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(dt.getMonth() + 1)}.${pad(dt.getDate())} ${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
}

onMounted(async () => {
  try {
    const res = await axios.get('/api/admin/dashboard');
    data.value = res.data;
  } catch {
    error.value = true;
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.admin-page { min-height: 100vh; }
.admin-container {
  padding: 36px 24px 56px;
  max-width: 1240px;
}

/* 헤더 */
.dash-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  margin-bottom: 24px;
}
.dash-date { font-size: 13px; color: #8a8a8a; margin-bottom: 6px; }
.dash-title { font-size: 24px; font-weight: 700; color: #111; letter-spacing: -0.4px; }
.dash-range {
  font-size: 12px;
  color: #666;
  padding: 6px 12px;
  background: #fff;
  border: 1px solid #e8e8e8;
  border-radius: 999px;
}
.dash-error { color: #666; font-size: 14px; padding: 48px 0; text-align: center; }

/* 공통 카드 */
.card {
  background: #fff;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 20px;
  min-width: 0;
}
.card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
}
.card-title { font-size: 15px; font-weight: 700; color: #191919; }
.card-sub { font-size: 12px; color: #8a8a8a; margin-top: 3px; }
.card-link {
  display: flex;
  align-items: center;
  gap: 2px;
  font-size: 12px;
  color: #666;
  text-decoration: none;
}
.card-link:hover { color: #111; }
.empty-note { font-size: 13px; color: #8a8a8a; padding: 28px 0; text-align: center; }

/* 할 일 */
.todo-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-bottom: 12px;
}
.todo {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  background: #fff;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  text-decoration: none;
  color: #191919;
  transition: border-color 0.25s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}
.todo:hover { border-color: #cfcfcf; box-shadow: 0 4px 14px rgba(0, 0, 0, 0.05); }
.todo-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  border-radius: 8px;
  background: var(--tone-bg);
  color: var(--tone-fg);
}
.todo { --tone-bg: #eaf2fd; --tone-fg: #1b64be; }
.todo.tone-amber { --tone-bg: #fff4dc; --tone-fg: #8a5a00; }
.todo.tone-violet { --tone-bg: #f1ecfd; --tone-fg: #6b3fc4; }
.todo.tone-red { --tone-bg: #fcebeb; --tone-fg: #b42c2d; }
.todo:not(.empty) { box-shadow: inset 3px 0 0 var(--tone-fg); }
.todo:not(.empty):hover { box-shadow: inset 3px 0 0 var(--tone-fg), 0 4px 14px rgba(0, 0, 0, 0.05); }
.todo.empty .todo-icon { background: #f4f4f4; color: #9c9c9c; }
.todo-text { flex: 1; display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.todo-label { font-size: 12px; color: #666; word-break: keep-all; }
.todo-count { font-size: 16px; font-weight: 700; }
.todo.empty .todo-count { color: #9c9c9c; font-weight: 600; }
.todo-arrow { color: #c4c4c4 !important; transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1); }
.todo:hover .todo-arrow { color: #111 !important; transform: translateX(3px); }

/* 핵심 지표 */
.kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-bottom: 12px;
}
.kpi-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  text-decoration: none;
  color: #191919;
  transition: border-color 0.25s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}
.kpi-card:hover { border-color: #cfcfcf; box-shadow: 0 4px 14px rgba(0, 0, 0, 0.05); }
.kpi-label { font-size: 13px; font-weight: 600; color: #666; }
.kpi-value { font-size: 26px; font-weight: 700; letter-spacing: -0.5px; line-height: 1.15; }
.kpi-foot { display: flex; align-items: center; gap: 8px; font-size: 12px; flex-wrap: wrap; }
.kpi-delta {
  display: inline-flex;
  align-items: center;
  gap: 1px;
  font-weight: 600;
  padding: 1px 6px 1px 3px;
  border-radius: 6px;
}
.kpi-delta.up { color: #006c10; background: #e8f5ea; }
.kpi-delta.down { color: #b42c2d; background: #fcebeb; }
.kpi-delta.flat { color: #666; background: #f2f2f2; }
.kpi-sub { color: #8a8a8a; }

/* 2단 행 */
.row-2 {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
  gap: 12px;
  margin-bottom: 12px;
}

/* 방문자 요약 */
.visit-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin-bottom: 18px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f2f2f2;
}
.visit-stat { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.visit-label { font-size: 12px; color: #8a8a8a; }
.visit-value {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.3px;
  font-variant-numeric: tabular-nums;
}
.visit-value small { font-size: 13px; font-weight: 600; color: #8a8a8a; margin-left: -6px; }
.visit-value .kpi-delta { font-size: 12px; letter-spacing: 0; }
.visit-empty { padding: 60px 0; }

/* 차트/표 토글 */
.seg-toggle {
  display: inline-flex;
  padding: 2px;
  background: #f2f2f2;
  border-radius: 8px;
}
.seg-toggle button {
  font-size: 12px;
  padding: 4px 12px;
  border-radius: 6px;
  color: #666;
}
.seg-toggle button.on { background: #fff; color: #191919; font-weight: 600; box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08); }

/* 표 */
.table-scroll { overflow-x: auto; max-height: 240px; overflow-y: auto; }
.data-table { width: 100%; border-collapse: collapse; font-size: 13px; }
.data-table th {
  text-align: left;
  font-size: 12px;
  font-weight: 600;
  color: #8a8a8a;
  padding: 0 10px 10px;
  border-bottom: 1px solid #ececec;
  white-space: nowrap;
  position: sticky;
  top: 0;
  background: #fff;
}
.data-table td {
  padding: 11px 10px;
  border-bottom: 1px solid #f3f3f3;
  color: #191919;
  white-space: nowrap;
}
.data-table tr:last-child td { border-bottom: none; }
.data-table th:first-child, .data-table td:first-child { padding-left: 0; }
.data-table th:last-child, .data-table td:last-child { padding-right: 0; }
.num { text-align: right !important; font-variant-numeric: tabular-nums; }
.mono { font-variant-numeric: tabular-nums; color: #666 !important; font-size: 12px; }
.muted { color: #8a8a8a !important; }
.status {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 12px;
  font-weight: 600;
  padding: 2px 8px 2px 6px;
  border-radius: 999px;
  background: #f2f2f2;
  color: #444;
}
.status.preparing { background: #eaf2fd; color: #1b64be; }
.status.shipping { background: #f1ecfd; color: #6b3fc4; }
.status.delivered { background: #e8f5ea; color: #006c10; }
.status.pending { background: #fff4dc; color: #8a5a00; }
.status.cancelled { background: #fcebeb; color: #b42c2d; }

/* 인기 상품 */
.top-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 16px; }
.top-row { display: flex; align-items: center; gap: 10px; font-size: 13px; margin-bottom: 7px; }
.top-rank { width: 16px; color: #8a8a8a; font-variant-numeric: tabular-nums; }
.top-name { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: #191919; }
.top-qty { font-weight: 600; font-variant-numeric: tabular-nums; }
.top-track { height: 8px; margin-left: 26px; background: #eef4fd; border-radius: 999px; }
.top-bar { height: 100%; background: #257de0; border-radius: 999px; transition: width 0.8s cubic-bezier(0.16, 1, 0.3, 1); }

/* 반응형 */
@media (max-width: 1024px) {
  .todo-grid, .kpi-grid { grid-template-columns: repeat(2, 1fr); }
  .row-2 { grid-template-columns: minmax(0, 1fr); }
}
@media (max-width: 768px) {
  .admin-container { padding: 24px 16px 40px; }
  .dash-title { font-size: 20px; }
  .dash-range { display: none; }
  .kpi-value { font-size: 22px; }
  .visit-value { font-size: 18px; flex-wrap: wrap; row-gap: 4px; }
  .visit-stats { gap: 8px; }
  .card { padding: 16px; }
  .todo { padding: 12px; gap: 10px; }
  .todo-arrow, .col-no { display: none; }
  .data-table th:nth-child(2), .data-table td:nth-child(2) { padding-left: 0; }
}
</style>
