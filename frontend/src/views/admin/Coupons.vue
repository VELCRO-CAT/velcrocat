<template>
  <AdminSidebar />

  <v-main class="bg-grey-lighten-4 admin-page a-page">
    <v-container class="a-wrap">
      <header class="a-head">
        <div>
          <p class="a-eyebrow">COUPONS</p>
          <h1 class="a-title">쿠폰 관리</h1>
          <p class="a-sub">총 {{ coupons.length }}개 · 누적 사용 {{ totalUsed }}회</p>
        </div>
      </header>

      <section class="a-stats">
        <button
          v-for="f in FILTERS"
          :key="f.key"
          class="a-stat"
          :class="[`tone-${f.tone}`, { on: filter === f.key }]"
          @click="filter = f.key"
        >
          <span class="a-stat-label">{{ f.label }}</span>
          <span class="a-stat-value">{{ counts[f.key] }}<small>개</small></span>
        </button>
      </section>

      <!-- 생성 폼 -->
      <section class="a-card form-card">
        <div class="a-card-head">
          <div>
            <p class="a-card-title">새 쿠폰 만들기</p>
            <p class="a-card-sub">코드와 할인 조건을 정하면 바로 사용할 수 있습니다</p>
          </div>
        </div>
        <div class="form-body">
          <div class="form-grid">
            <div class="form-field">
              <label class="field-label">코드</label>
              <input v-model="form.code" class="field-input code-input" placeholder="예: WELCOME10" />
            </div>
            <div class="form-field">
              <label class="field-label">할인 유형</label>
              <div class="a-seg type-seg">
                <button type="button" :class="{ on: form.discountType === 'PERCENT' }" @click="form.discountType = 'PERCENT'">정률 %</button>
                <button type="button" :class="{ on: form.discountType === 'FIXED' }" @click="form.discountType = 'FIXED'">정액 ₩</button>
              </div>
            </div>
            <div class="form-field">
              <label class="field-label">할인 값{{ form.discountType === 'PERCENT' ? ' (%)' : ' (원)' }}</label>
              <input v-model.number="form.discountValue" type="number" min="1" class="field-input" />
            </div>
            <div class="form-field">
              <label class="field-label">최소 주문금액</label>
              <select v-model.number="form.minOrderAmount" class="field-input">
                <option :value="30000">3만원</option>
                <option :value="50000">5만원</option>
                <option :value="100000">10만원</option>
                <option :value="150000">15만원</option>
              </select>
            </div>
            <div class="form-field">
              <label class="field-label">유효기간 (선택)</label>
              <input v-model="form.expiresAt" type="date" :min="todayKst" class="field-input" />
            </div>
            <div class="form-field">
              <label class="field-label">사용 횟수 한도</label>
              <select v-model.number="form.usageLimit" class="field-input">
                <option :value="1">1회</option>
                <option :value="10">10회</option>
                <option :value="20">20회</option>
              </select>
            </div>
          </div>
          <div class="form-foot">
            <p v-if="formError" class="form-error">{{ formError }}</p>
            <button class="a-btn a-btn-primary create-btn" :disabled="creating" @click="createCoupon">
              <v-icon size="16">mdi-plus</v-icon>{{ creating ? '생성 중...' : '쿠폰 생성' }}
            </button>
          </div>
        </div>
      </section>

      <v-progress-circular v-if="loading" indeterminate color="grey-darken-3" class="d-block mx-auto my-12" />

      <div v-else-if="!filtered.length" class="a-empty">
        <v-icon size="40">mdi-ticket-percent-outline</v-icon>
        <p>{{ coupons.length ? '해당하는 쿠폰이 없습니다' : '아직 생성된 쿠폰이 없습니다' }}</p>
      </div>

      <div v-else class="coupon-grid">
        <article
          v-for="(c, idx) in filtered"
          :key="c.id"
          class="a-card coupon a-rise"
          :class="[`tone-${STATE[stateKey(c)].tone}`, { dim: stateKey(c) !== 'active' }]"
          :style="{ '--i': Math.min(idx, 12) }"
        >
          <div class="coupon-main">
            <div class="coupon-head">
              <span class="coupon-code">{{ c.code }}</span>
              <span class="a-badge">{{ STATE[stateKey(c)].label }}</span>
            </div>
            <p class="coupon-amount">{{ amountText(c) }}</p>
            <p class="coupon-cond">
              <span v-if="c.min_order_amount">₩{{ Number(c.min_order_amount).toLocaleString() }} 이상 구매 시</span>
              <span v-if="c.discount_type === 'PERCENT' && c.max_discount_amount"> · 최대 ₩{{ Number(c.max_discount_amount).toLocaleString() }}</span>
            </p>
          </div>

          <div class="coupon-usage">
            <div class="usage-row">
              <span>사용 {{ c.used_count }}{{ c.usage_limit != null ? ` / ${c.usage_limit}` : '' }}회</span>
              <span>{{ c.expires_at ? `${formatDate(c.expires_at)}까지` : '기간 제한 없음' }}</span>
            </div>
            <div v-if="c.usage_limit" class="usage-track">
              <div class="usage-bar" :style="{ width: Math.min(100, (c.used_count / c.usage_limit) * 100) + '%' }"></div>
            </div>
          </div>

          <div class="coupon-foot">
            <button class="a-btn" @click="toggleActive(c)">
              {{ c.is_active ? '비활성화' : '활성화' }}
            </button>
            <button class="a-icon-btn" @click="deleteCoupon(c)" aria-label="쿠폰 삭제">
              <v-icon size="18">mdi-delete-outline</v-icon>
            </button>
          </div>
        </article>
      </div>
    </v-container>
  </v-main>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import axios from 'axios';
import AdminSidebar from '../../components/AdminSidebar.vue';
import '../../assets/admin-ui.css';

const coupons = ref([]);
const loading = ref(true);
const creating = ref(false);
const formError = ref('');
const filter = ref('all');

const todayKst = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul' }).format(new Date());

const emptyForm = () => ({
  code: '',
  discountType: 'PERCENT',
  discountValue: null,
  minOrderAmount: 50000,
  expiresAt: '',
  usageLimit: 10
});
const form = ref(emptyForm());

onMounted(async () => {
  const res = await axios.get('/api/admin/coupons');
  coupons.value = res.data;
  loading.value = false;
});

const STATE = {
  active: { label: '사용 중', tone: 'green' },
  inactive: { label: '비활성', tone: 'red' },
  expired: { label: '기간 만료', tone: 'amber' }
};
const FILTERS = [
  { key: 'all', label: '전체', tone: 'gray' },
  { key: 'active', label: '사용 중', tone: 'green' },
  { key: 'inactive', label: '비활성', tone: 'red' },
  { key: 'expired', label: '기간 만료', tone: 'amber' }
];
function stateKey(c) {
  if (c.expires_at && new Date(c.expires_at).getTime() <= Date.now()) return 'expired';
  return c.is_active ? 'active' : 'inactive';
}
const counts = computed(() => {
  const n = { all: 0, active: 0, inactive: 0, expired: 0 };
  coupons.value.forEach(c => { n.all++; n[stateKey(c)]++; });
  return n;
});
const filtered = computed(() => coupons.value.filter(c => filter.value === 'all' || stateKey(c) === filter.value));
const totalUsed = computed(() => coupons.value.reduce((a, c) => a + Number(c.used_count || 0), 0));

async function createCoupon() {
  formError.value = '';
  if (!form.value.code.trim()) { formError.value = '쿠폰 코드를 입력해주세요'; return; }
  if (!form.value.discountValue || form.value.discountValue <= 0) { formError.value = '할인 값을 입력해주세요'; return; }

  creating.value = true;
  try {
    const { data } = await axios.post('/api/admin/coupons', {
      code: form.value.code,
      discountType: form.value.discountType,
      discountValue: form.value.discountValue,
      minOrderAmount: form.value.minOrderAmount,
      expiresAt: form.value.expiresAt || undefined,
      usageLimit: form.value.usageLimit
    });
    coupons.value.unshift(data);
    form.value = emptyForm();
  } catch (e) {
    formError.value = e.response?.data?.error || '쿠폰 생성에 실패했습니다';
  } finally {
    creating.value = false;
  }
}

async function toggleActive(c) {
  const { data } = await axios.patch(`/api/admin/coupons/${c.id}`, { isActive: !c.is_active });
  Object.assign(c, data);
}

async function deleteCoupon(c) {
  if (!confirm(`쿠폰 ${c.code}을(를) 삭제하시겠습니까?`)) return;
  await axios.delete(`/api/admin/coupons/${c.id}`);
  coupons.value = coupons.value.filter(x => x.id !== c.id);
}

function amountText(c) {
  return c.discount_type === 'FIXED'
    ? `₩${Number(c.discount_value).toLocaleString()} 할인`
    : `${c.discount_value}% 할인`;
}
function formatDate(dt) {
  return new Date(dt).toLocaleDateString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit' });
}
</script>

<style scoped>
/* 생성 폼 */
.form-card { margin-bottom: 20px; }
.form-body { padding: 18px 20px 20px; }
.form-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
.form-field { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.field-label { font-size: 12px; font-weight: 600; color: #666; }
.field-input {
  height: 38px;
  padding: 0 12px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  font-size: 13px;
  outline: none;
  background: #fff;
  color: #191919;
  transition: border-color 0.2s;
}
.field-input:focus { border-color: #111; }
.code-input { font-weight: 700; letter-spacing: 0.5px; }
.code-input::placeholder { font-weight: 400; letter-spacing: 0; }
.type-seg { height: 38px; align-items: center; }
.type-seg button { flex: 1; height: 32px; }
.form-foot { display: flex; align-items: center; justify-content: flex-end; gap: 12px; margin-top: 18px; }
.form-error { margin: 0 auto 0 0; font-size: 12.5px; color: #b42c2d; }
.create-btn { height: 38px; padding: 0 18px; font-size: 13px; }

/* 쿠폰 티켓 */
.coupon-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 12px; }
.coupon {
  position: relative;
  display: flex;
  flex-direction: column;
  transition: border-color 0.25s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s cubic-bezier(0.16, 1, 0.3, 1), transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}
.coupon:hover { border-color: #d6d6d6; box-shadow: 0 6px 18px rgba(0, 0, 0, 0.06); transform: translateY(-2px); }
.coupon-main { padding: 18px 20px 16px; border-bottom: 1px dashed #e4e4e4; position: relative; }
/* 티켓 절취선 양쪽 홈 */
.coupon-main::before, .coupon-main::after {
  content: '';
  position: absolute;
  bottom: -8px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #f5f5f5;
  border: 1px solid #e8e8e8;
}
.coupon-main::before { left: -9px; clip-path: inset(0 0 0 50%); }
.coupon-main::after { right: -9px; clip-path: inset(0 50% 0 0); }
.coupon-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.coupon-code { font-size: 13px; font-weight: 700; letter-spacing: 1px; color: #191919; padding: 3px 8px; background: #f5f5f5; border-radius: 6px; }
.coupon-amount { margin-top: 14px; font-size: 24px; font-weight: 700; color: #111; letter-spacing: -0.4px; font-variant-numeric: tabular-nums; }
.coupon-cond { margin-top: 4px; font-size: 12px; color: #8a8a8a; min-height: 18px; }
.coupon.dim .coupon-amount { color: #8a8a8a; }

.coupon-usage { padding: 14px 20px 0; }
.usage-row { display: flex; justify-content: space-between; gap: 8px; font-size: 12px; color: #666; font-variant-numeric: tabular-nums; }
.usage-track { height: 6px; margin-top: 8px; background: #f0f0f0; border-radius: 999px; overflow: hidden; }
.usage-bar { height: 100%; background: var(--tone-fg); border-radius: 999px; transition: width 0.8s cubic-bezier(0.16, 1, 0.3, 1); }

.coupon-foot { display: flex; justify-content: space-between; align-items: center; padding: 14px 20px 16px; margin-top: auto; }

@media (max-width: 768px) {
  .form-grid { grid-template-columns: repeat(2, 1fr); gap: 12px; }
  .form-body { padding: 16px; }
  .coupon-grid { grid-template-columns: 1fr; }
}
</style>
