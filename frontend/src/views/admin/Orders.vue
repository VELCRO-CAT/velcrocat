<template>
  <AdminSidebar />

  <v-main class="bg-grey-lighten-4 admin-page a-page">
    <v-container class="a-wrap">
      <header class="a-head">
        <div>
          <p class="a-eyebrow">ORDERS</p>
          <h1 class="a-title">주문 관리</h1>
          <p class="a-sub">총 {{ orders.length }}건 · 매출 ₩{{ paidTotal.toLocaleString() }} (결제 완료 기준)</p>
        </div>
      </header>

      <section class="a-stats">
        <button
          v-for="f in FILTERS"
          :key="f.key"
          class="a-stat"
          :class="[`tone-${f.tone}`, { on: statusFilter === f.key }]"
          @click="statusFilter = f.key"
        >
          <span class="a-stat-label">{{ f.label }}</span>
          <span class="a-stat-value">{{ filterCounts[f.key] }}<small>건</small></span>
        </button>
      </section>

      <div class="a-toolbar">
        <label class="a-search">
          <v-icon size="18">mdi-magnify</v-icon>
          <input v-model="searchQuery" placeholder="주문번호 또는 고객명으로 검색" />
          <button v-if="searchQuery" class="a-icon-btn" style="width:24px;height:24px" @click="searchQuery = ''" aria-label="검색어 지우기"><v-icon size="16">mdi-close</v-icon></button>
        </label>
        <span class="a-count">{{ filteredOrders.length }}건<span v-if="totalPages > 1"> · {{ currentPage }}/{{ totalPages }}</span></span>
      </div>

      <v-progress-circular v-if="loading" indeterminate color="grey-darken-3" class="d-block mx-auto my-12" />

      <div v-else-if="!filteredOrders.length" class="a-empty">
        <v-icon size="40">mdi-receipt-text-outline</v-icon>
        <p>{{ orders.length ? '조건에 맞는 주문이 없습니다' : '아직 주문이 없습니다' }}</p>
      </div>

      <div v-else class="a-list">
        <div
          v-for="(order, idx) in pagedOrders"
          :key="order.id"
          class="a-card order-card a-rise"
          :class="[`tone-${STATE[orderKey(order)].tone}`, { 'order-card-pending': order.status === 'pending' }]"
          :style="{ '--i': idx }"
        >
          <div class="order-top">
            <div class="order-id">
              <span class="order-no">{{ order.order_no }}</span>
              <span class="order-date">{{ formatDate(order.created_at) }}</span>
            </div>
            <span class="a-badge">
              <v-icon size="13">{{ STATE[orderKey(order)].icon }}</v-icon>{{ stateLabel(order) }}
            </span>
          </div>
          <div class="order-body">
            <div class="order-grid">
              <div class="order-cell">
                <span class="order-label">고객</span>
                <span class="order-value">{{ order.user_name }}</span>
              </div>
              <div class="order-cell">
                <span class="order-label">결제금액</span>
                <span class="order-value order-price">₩{{ Number(order.total).toLocaleString() }}</span>
              </div>
              <div class="order-cell">
                <span class="order-label">결제수단</span>
                <span class="order-value">{{ methodLabel(order.payment_method) }}</span>
              </div>
              <div v-if="order.payment_method === 'bank_transfer'" class="order-cell">
                <span class="order-label">입금자명</span>
                <span class="order-value">
                  {{ order.depositor_name || '-' }}
                  <span v-if="order.deposit_notified_at" class="a-badge tone-blue notify-badge"><v-icon size="12">mdi-bell-ring-outline</v-icon>입금 알림</span>
                </span>
              </div>
              <div v-if="order.coupon_code" class="order-cell">
                <span class="order-label">적용 쿠폰</span>
                <span class="order-value">{{ order.coupon_code }} <span class="order-discount">-₩{{ Number(order.discount_amount || 0).toLocaleString() }}</span></span>
              </div>
            </div>

            <button class="order-detail-toggle" @click="toggleExpand(order.id)">
              <span>주문 상품 {{ order.items?.length || 0 }}건 {{ isExpanded(order.id) ? '접기' : '상세보기' }}</span>
              <v-icon size="16">{{ isExpanded(order.id) ? 'mdi-chevron-up' : 'mdi-chevron-down' }}</v-icon>
            </button>

            <div v-if="isExpanded(order.id)" class="order-detail">
              <div v-for="(item, i) in order.items" :key="i" class="order-item-row">
                <img v-if="item.image" :src="item.image" :alt="item.name" class="order-item-thumb" />
                <div v-else class="order-item-thumb order-item-thumb-empty">
                  <v-icon size="18" color="#ccc">mdi-image-off-outline</v-icon>
                </div>
                <div class="order-item-meta">
                  <p class="order-item-name">{{ item.name }}</p>
                  <p class="order-item-opts">
                    <span v-if="item.color">색상: {{ item.color }}</span>
                    <span v-if="item.color && item.size"> · </span>
                    <span v-if="item.size">사이즈: {{ item.size }}</span>
                    <span v-if="item.quantity"> · 수량: {{ item.quantity }}</span>
                  </p>
                </div>
                <div class="order-item-price">₩{{ Number(item.price).toLocaleString() }}</div>
              </div>

              <div v-if="order.shippingAddress?.address" class="order-shipping-detail">
                <v-icon size="14" color="#999" class="mr-1">mdi-map-marker-outline</v-icon>
                <span>
                  {{ order.shippingAddress.name }}
                  <span v-if="order.shippingAddress.phone">· {{ order.shippingAddress.phone }}</span>
                  <br>
                  ({{ order.shippingAddress.zip }}) {{ order.shippingAddress.address }} {{ order.shippingAddress.addressDetail }}
                  <span v-if="order.shippingAddress.memo"> — {{ order.shippingAddress.memo }}</span>
                </span>
              </div>
            </div>
          </div>
          <div class="order-bottom">
            <div class="order-bottom-left">
              <button
                v-if="order.status === 'pending'"
                class="a-btn a-btn-primary"
                @click="confirmDeposit(order)"
              ><v-icon size="15">mdi-check</v-icon>입금 확인</button>

              <div v-else-if="order.status === 'paid'" class="a-seg" role="group" aria-label="배송 상태">
                <button
                  v-for="s in SHIPPING_STEPS"
                  :key="s.value"
                  :class="{ on: (order.shipping_status || 'preparing') === s.value }"
                  @click="updateShippingStatus(order, s.value)"
                >{{ s.title }}</button>
              </div>

              <span v-else class="order-cancelled-note">취소된 주문입니다</span>
            </div>

            <div class="order-bottom-right">
              <template v-if="isEditing(order.id)">
                <button v-if="order.status !== 'cancelled'" class="a-btn a-btn-danger" @click="cancelOrder(order)">주문 취소</button>
                <button class="a-btn" @click="toggleEdit(order.id)">닫기</button>
              </template>
              <button v-else class="a-btn" @click="toggleEdit(order.id)">수정</button>
              <button class="a-icon-btn" @click="deleteOrder(order)" aria-label="주문 삭제">
                <v-icon size="18">mdi-delete-outline</v-icon>
              </button>
            </div>
          </div>
        </div>
      </div>

      <nav v-if="totalPages > 1" class="a-pager">
        <button :disabled="currentPage === 1" @click="goToPage(currentPage - 1)" aria-label="이전 페이지">
          <v-icon size="16">mdi-chevron-left</v-icon>
        </button>
        <template v-for="(p, i) in pageNumbers" :key="i">
          <span v-if="p === '...'">…</span>
          <button v-else :class="{ on: p === currentPage }" @click="goToPage(p)">{{ p }}</button>
        </template>
        <button :disabled="currentPage === totalPages" @click="goToPage(currentPage + 1)" aria-label="다음 페이지">
          <v-icon size="16">mdi-chevron-right</v-icon>
        </button>
      </nav>
    </v-container>
  </v-main>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import axios from 'axios';
import AdminSidebar from '../../components/AdminSidebar.vue';
import '../../assets/admin-ui.css';

const route = useRoute();
const orders = ref([]);
const loading = ref(true);
const expandedIds = ref(new Set());
const searchQuery = ref('');
const statusFilter = ref('all');

// 결제 상태 + 배송 상태를 하나의 진행 단계로 합침 (배송 상태 미지정 결제건은 배송 준비로 봄)
function orderKey(o) {
  if (o.status === 'pending' || o.status === 'cancelled') return o.status;
  return o.shipping_status || 'preparing';
}
const STATE = {
  pending: { tone: 'amber', icon: 'mdi-clock-outline' },
  preparing: { tone: 'blue', icon: 'mdi-package-variant-closed' },
  shipping: { tone: 'violet', icon: 'mdi-truck-fast-outline' },
  delivered: { tone: 'green', icon: 'mdi-check' },
  cancelled: { tone: 'red', icon: 'mdi-close' }
};
const FILTERS = [
  { key: 'all', label: '전체', tone: 'gray' },
  { key: 'pending', label: '입금 대기', tone: 'amber' },
  { key: 'preparing', label: '배송 준비', tone: 'blue' },
  { key: 'shipping', label: '배송 중', tone: 'violet' },
  { key: 'delivered', label: '배송 완료', tone: 'green' },
  { key: 'cancelled', label: '취소', tone: 'red' }
];
function stateLabel(o) {
  const k = orderKey(o);
  if (k === 'pending') return o.payment_method === 'bank_transfer' ? '입금 대기' : '결제 대기';
  return FILTERS.find(f => f.key === k).label;
}
const filterCounts = computed(() => {
  const c = Object.fromEntries(FILTERS.map(f => [f.key, 0]));
  orders.value.forEach(o => { c.all++; c[orderKey(o)]++; });
  return c;
});
const paidTotal = computed(() =>
  orders.value.filter(o => o.status === 'paid').reduce((a, o) => a + Number(o.total || 0), 0)
);

const filteredOrders = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return orders.value.filter(o =>
    (statusFilter.value === 'all' || orderKey(o) === statusFilter.value) &&
    (!q || o.order_no?.toLowerCase().includes(q) || o.user_name?.toLowerCase().includes(q))
  );
});

const PAGE_SIZE = 10;
const currentPage = ref(1);
const totalPages = computed(() => Math.max(1, Math.ceil(filteredOrders.value.length / PAGE_SIZE)));
const pagedOrders = computed(() => {
  const start = (currentPage.value - 1) * PAGE_SIZE;
  return filteredOrders.value.slice(start, start + PAGE_SIZE);
});
watch([searchQuery, statusFilter], () => { currentPage.value = 1; });
const pageNumbers = computed(() => {
  const total = totalPages.value;
  const cur = currentPage.value;
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const keep = new Set([1, 2, total - 1, total, cur - 1, cur, cur + 1]);
  const sorted = [...keep].filter(p => p >= 1 && p <= total).sort((a, b) => a - b);
  const result = [];
  let prev = 0;
  for (const p of sorted) {
    if (prev && p - prev > 1) result.push('...');
    result.push(p);
    prev = p;
  }
  return result;
});
watch(() => orders.value.length, () => {
  if (currentPage.value > totalPages.value) currentPage.value = totalPages.value;
});
function goToPage(p) {
  if (p < 1 || p > totalPages.value) return;
  currentPage.value = p;
}

function toggleExpand(id) {
  const next = new Set(expandedIds.value);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  expandedIds.value = next;
}
function isExpanded(id) {
  return expandedIds.value.has(id);
}

const SHIPPING_STEPS = [
  { title: '배송 준비', value: 'preparing' },
  { title: '배송 중', value: 'shipping' },
  { title: '배송 완료', value: 'delivered' }
];

const editingIds = ref(new Set());
function toggleEdit(id) {
  const next = new Set(editingIds.value);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  editingIds.value = next;
}
function isEditing(id) {
  return editingIds.value.has(id);
}

onMounted(async () => {
  const res = await axios.get('/api/admin/orders');
  orders.value = res.data;

  // 알림 토스트에서 특정 주문번호를 들고 들어온 경우 — 검색창에 채워 바로 찾아 펼쳐 보여준다.
  const targetOrderNo = route.query.orderNo;
  if (targetOrderNo) {
    searchQuery.value = String(targetOrderNo);
    const match = orders.value.find(o => o.order_no === targetOrderNo);
    if (match) expandedIds.value = new Set([match.id]);
  }
  loading.value = false;
});

async function confirmDeposit(order) {
  if (!confirm(`주문 ${order.order_no}의 입금을 확인하셨나요? 결제완료로 전환되며 재고가 차감됩니다.`)) return;
  const { data } = await axios.patch(`/api/admin/orders/${order.id}/status`, { status: 'paid' });
  order.status = data.status;
  order.shipping_status = data.shipping_status;
}

async function cancelOrder(order) {
  if (!confirm(`주문 ${order.order_no}을(를) 취소하시겠습니까?`)) return;
  const { data } = await axios.patch(`/api/admin/orders/${order.id}/status`, { status: 'cancelled' });
  order.status = data.status;
  toggleEdit(order.id);
}

async function updateShippingStatus(order, shipping_status) {
  await axios.patch(`/api/admin/orders/${order.id}/shipping-status`, { shipping_status });
  order.shipping_status = shipping_status;
}

async function deleteOrder(order) {
  if (!confirm(`주문 ${order.order_no}을(를) 삭제하시겠습니까?`)) return;
  await axios.delete(`/api/admin/orders/${order.id}`);
  orders.value = orders.value.filter(o => o.id !== order.id);
}

function methodLabel(m) {
  return { card:'카드결제', kakaopay:'카카오페이', naverpay:'네이버페이', tosspay:'토스페이', mpc:'카드결제', bank_transfer:'무통장입금' }[m] || m || '-';
}
function formatDate(dt) {
  if (!dt) return '-';
  return new Date(dt).toLocaleString('ko-KR', { year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit' });
}
</script>

<style scoped>
.order-card { overflow: hidden; transition: border-color 0.25s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s cubic-bezier(0.16, 1, 0.3, 1); }
.order-card:hover { border-color: #d6d6d6; box-shadow: 0 4px 14px rgba(0, 0, 0, 0.04); }
/* 입금 대기 주문 — 대시보드 '입금 확인 대기'와 같은 앰버 톤으로 한눈에 구분 */
.order-card-pending { border-color: #ecd09a; }
.order-card-pending:hover { border-color: #ddb466; }
.order-card-pending .order-top { background: #fff6e2; border-bottom-color: #f5e3bd; }

.order-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 12px 20px;
  border-bottom: 1px solid #f2f2f2;
}
.order-id { display: flex; align-items: baseline; gap: 10px; min-width: 0; flex-wrap: wrap; }
.order-no { font-size: 13px; font-weight: 700; color: #111; font-variant-numeric: tabular-nums; }
.order-date { font-size: 12px; color: #8a8a8a; font-variant-numeric: tabular-nums; }

.order-body { padding: 16px 20px 12px; }
.order-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 12px 20px;
}
.order-cell { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.order-label { font-size: 11.5px; color: #8a8a8a; }
.order-value { font-size: 13.5px; font-weight: 600; color: #191919; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.order-price { font-size: 15px; font-weight: 700; font-variant-numeric: tabular-nums; }
.order-discount { font-size: 12px; font-weight: 600; color: #b42c2d; }
.notify-badge { font-size: 11px; padding: 2px 6px; }

.order-detail-toggle {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 14px;
  padding: 0;
  background: none;
  border: none;
  font-size: 12px;
  font-weight: 600;
  color: #666;
  cursor: pointer;
}
.order-detail-toggle:hover { color: #111; }

.order-detail {
  margin-top: 12px;
  padding: 12px;
  background: #fafafa;
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.order-item-row { display: flex; align-items: center; gap: 12px; }
.order-item-thumb {
  width: 44px;
  height: 44px;
  object-fit: cover;
  border: 1px solid #ececec;
  border-radius: 8px;
  flex-shrink: 0;
  background: #fff;
}
.order-item-thumb-empty { display: flex; align-items: center; justify-content: center; }
.order-item-meta { flex: 1; min-width: 0; }
.order-item-name {
  font-size: 13px;
  font-weight: 600;
  color: #191919;
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.order-item-opts { font-size: 11.5px; color: #8a8a8a; margin: 2px 0 0; }
.order-item-price { font-size: 13px; font-weight: 700; color: #191919; white-space: nowrap; font-variant-numeric: tabular-nums; }
.order-shipping-detail {
  display: flex;
  align-items: flex-start;
  gap: 2px;
  padding-top: 10px;
  border-top: 1px solid #ececec;
  font-size: 12px;
  color: #666;
  line-height: 1.6;
}

.order-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding: 12px 20px;
  border-top: 1px solid #f2f2f2;
}
.order-bottom-left, .order-bottom-right { display: flex; align-items: center; gap: 6px; }
.order-cancelled-note { font-size: 12.5px; color: #b42c2d; font-weight: 600; }

@media (max-width: 768px) {
  .order-top, .order-body, .order-bottom { padding-left: 16px; padding-right: 16px; }
  .order-grid { grid-template-columns: repeat(2, 1fr); }
  .order-bottom { flex-wrap: wrap; }
  .a-seg button { padding: 0 9px; }
}
</style>
