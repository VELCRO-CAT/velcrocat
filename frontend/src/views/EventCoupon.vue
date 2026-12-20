<template>
  <div class="coupon-page page-wrap">
    <img class="coupon-img" src="/images/vip-coupon-square.jpg" width="1080" height="986" :alt="t('eventCoupon.alt')" />
    <template v-if="state === 'ok'">
      <h1 class="coupon-title">{{ t('eventCoupon.title') }}</h1>
      <p class="coupon-desc">{{ t('eventCoupon.desc') }}</p>
      <p class="coupon-code">{{ code }}</p>
    </template>
    <p v-else-if="state === 'error'" class="coupon-desc" role="alert">{{ error }}</p>
    <router-link v-if="state !== 'checking'" to="/products" class="coupon-btn">
      {{ state === 'ok' ? t('eventCoupon.useBtn') : t('notFound.backBtn') }}
    </router-link>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import axios from 'axios';

const { t } = useI18n();
const route = useRoute();
const code = String(route.query.code || '').trim().toUpperCase();
const state = ref('checking'); // 'checking' | 'ok' | 'error'
const error = ref('');

onMounted(async () => {
  if (!code) {
    error.value = t('eventCoupon.noCode');
    state.value = 'error';
    return;
  }
  try {
    // 최소 주문금액에 걸리지 않을 큰 금액으로, 쓸 수 있는 쿠폰인지만 확인한다 (할인액은 결제 때 서버가 다시 계산)
    await axios.post('/api/coupons/validate', { code, subtotal: 100000000 });
    localStorage.setItem('vcat_coupon', code); // 결제 화면(Checkout)에서 자동 적용
    state.value = 'ok';
  } catch (e) {
    error.value = e.response?.data?.error || t('eventCoupon.checkFailed');
    state.value = 'error';
  }
});
</script>

<style scoped>
.coupon-page.page-wrap {
  max-width: 528px;
  text-align: center;
}
.coupon-img {
  display: block;
  width: 100%;
  height: auto;
  margin-bottom: 24px;
}
.coupon-title {
  font-size: 22px;
  font-weight: 800;
  color: #111;
  margin: 0 0 8px;
}
.coupon-desc {
  font-size: 14px;
  color: #666;
  line-height: 1.6;
  margin: 0 0 16px;
  word-break: keep-all;
}
.coupon-code {
  font-size: 18px;
  font-weight: 800;
  letter-spacing: 2px;
  color: #111;
  padding: 16px;
  margin: 0 0 16px;
  border: 1.5px dashed #bbb;
  overflow-wrap: anywhere;
}
.coupon-btn {
  display: block;
  padding: 16px 24px;
  background: #111;
  color: #fff;
  font-size: 15px;
  font-weight: 700;
  text-decoration: none;
}
</style>
