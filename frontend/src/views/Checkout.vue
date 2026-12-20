<template>
  <div class="checkout-page">
    <!-- 로그인/비회원 선택 게이트 (로그인 상태가 아니고 아직 진행 방식을 고르지 않았을 때) -->
    <v-container v-if="!authStore.user && !checkoutMode" class="page-wrap" style="max-width:468px">
      <div class="gate-card">
        <h1 class="gate-title">{{ t('checkout.title') }}</h1>
        <p class="gate-desc">{{ t('checkout.gateDesc') }}</p>
        <div class="gate-actions">
          <button class="gate-btn gate-btn-primary" @click="goLogin">{{ t('auth.loginBtn') }}</button>
          <button class="gate-btn" @click="goRegister">{{ t('auth.registerBtn') }}</button>
          <button class="gate-btn gate-btn-guest" @click="checkoutMode = 'guest'">{{ t('checkout.guestBtn') }}</button>
        </div>
      </div>
    </v-container>

    <v-container v-else class="page-wrap">
      <!-- 상단 헤더 -->
      <div class="checkout-header">
        <h1 class="checkout-title">{{ t('checkout.title') }}</h1>
        <p class="checkout-subtitle">CHECKOUT</p>
        <div class="checkout-steps">
          <div class="step done">
            <span class="step-num">1</span>
            <span>{{ t('checkout.step1') }}</span>
          </div>
          <div class="step-divider"></div>
          <div class="step active">
            <span class="step-num">2</span>
            <span>{{ t('checkout.step2') }}</span>
          </div>
          <div class="step-divider"></div>
          <div class="step">
            <span class="step-num">3</span>
            <span>{{ t('checkout.step3') }}</span>
          </div>
        </div>
      </div>

      <v-row>
        <!-- 왼쪽: 입력 폼 -->
        <v-col cols="12" md="8">
          <!-- 배송지 -->
          <div class="section-card">
            <div class="section-head">
              <v-icon size="20" color="#111">mdi-truck-fast-outline</v-icon>
              <h2 class="section-heading">{{ t('checkout.shippingTitle') }}</h2>
            </div>

            <!-- 저장된 배송지 선택 -->
            <div v-if="addresses.length > 0" class="saved-addr-picker">
              <p class="field-label mb-2">{{ t('checkout.savedAddressLabel') }}</p>
              <div class="saved-addr-list">
                <button
                  v-for="a in addresses"
                  :key="a.id"
                  type="button"
                  class="saved-addr-card"
                  :class="{ active: selectedAddressId === a.id }"
                  @click="selectSavedAddress(a.id)"
                >
                  <span v-if="a.is_default" class="saved-addr-badge">{{ t('checkout.savedAddressDefaultBadge') }}</span>
                  <span class="saved-addr-recipient">{{ a.recipient }}</span>
                  <span class="saved-addr-line">{{ a.address }}</span>
                </button>
                <button
                  type="button"
                  class="saved-addr-card saved-addr-card-new"
                  :class="{ active: selectedAddressId === 'new' }"
                  @click="selectSavedAddress('new')"
                >
                  <v-icon size="16">mdi-plus</v-icon>
                  {{ t('checkout.savedAddressNewBtn') }}
                </button>
              </div>
            </div>

            <v-row dense>
              <v-col cols="12" sm="6">
                <label class="field-label">{{ t('checkout.nameLabel') }} <span class="required">*</span></label>
                <v-text-field
                  v-model="form.name"
                  variant="outlined"
                  density="comfortable"
                  hide-details
                  :placeholder="t('checkout.namePlaceholder')"
                />
              </v-col>
              <v-col cols="12" sm="6" class="mt-4 mt-sm-0">
                <label class="field-label">{{ t('checkout.phoneLabel') }} <span class="required">*</span></label>
                <v-text-field
                  v-model="form.phone"
                  variant="outlined"
                  density="comfortable"
                  hide-details
                  placeholder="010-0000-0000"
                  maxlength="13"
                  @input="onPhoneInput"
                />
              </v-col>

              <v-col cols="12" class="mt-4">
                <label class="field-label">{{ t('checkout.emailLabel') }} <span class="required">*</span></label>
                <v-text-field
                  v-model="form.email"
                  variant="outlined"
                  density="comfortable"
                  hide-details
                  type="email"
                  :placeholder="t('checkout.emailPlaceholder')"
                />
              </v-col>

              <!-- 비회원 주문: 나중에 주문조회에 쓸 비밀번호 -->
              <template v-if="checkoutMode === 'guest'">
                <v-col cols="12" class="mt-4">
                  <p class="guest-hint">{{ t('checkout.guestHint') }}</p>
                </v-col>
                <v-col cols="12" sm="6">
                  <label class="field-label">{{ t('checkout.guestPasswordLabel') }} <span class="required">*</span></label>
                  <v-text-field
                    v-model="guestPassword"
                    type="password"
                    variant="outlined"
                    density="comfortable"
                    hide-details
                  />
                </v-col>
                <v-col cols="12" sm="6" class="mt-4 mt-sm-0">
                  <label class="field-label">{{ t('checkout.guestPasswordConfirmLabel') }} <span class="required">*</span></label>
                  <v-text-field
                    v-model="guestPasswordConfirm"
                    type="password"
                    variant="outlined"
                    density="comfortable"
                    hide-details
                  />
                </v-col>
              </template>

              <v-col cols="12" sm="4" class="mt-4">
                <label class="field-label">{{ t('checkout.zipLabel') }}</label>
                <v-text-field
                  v-model="form.zip"
                  variant="outlined"
                  density="comfortable"
                  hide-details
                  :placeholder="t('checkout.zipPlaceholder')"
                  readonly
                  @click="searchAddress"
                  style="cursor:pointer"
                />
              </v-col>
              <v-col cols="12" sm="8" class="mt-4 d-flex align-end">
                <button class="addr-search-btn" @click="searchAddress">
                  <v-icon size="18">mdi-magnify</v-icon>
                  {{ t('checkout.addressSearchBtn') }}
                </button>
              </v-col>

              <v-col cols="12" class="mt-4">
                <label class="field-label">{{ t('checkout.addressLabel') }} <span class="required">*</span></label>
                <v-text-field
                  v-model="form.address"
                  variant="outlined"
                  density="comfortable"
                  hide-details
                  readonly
                  :placeholder="t('checkout.addressPlaceholder')"
                />
              </v-col>
              <v-col cols="12" class="mt-4">
                <label class="field-label">{{ t('checkout.addressDetailLabel') }} <span class="required">*</span></label>
                <v-text-field
                  v-model="form.addressDetail"
                  variant="outlined"
                  density="comfortable"
                  hide-details
                  :placeholder="t('checkout.addressDetailPlaceholder')"
                />
              </v-col>

              <v-col cols="12" class="mt-4">
                <label class="field-label">{{ t('checkout.memoLabel') }} <span class="optional">{{ t('checkout.memoOptional') }}</span></label>
                <v-select
                  v-model="form.memo"
                  :items="memoOptions"
                  item-title="title"
                  item-value="value"
                  variant="outlined"
                  density="comfortable"
                  hide-details
                  :placeholder="t('checkout.memoPlaceholder')"
                />
              </v-col>

              <v-col v-if="selectedAddressId === 'new'" cols="12" class="mt-4">
                <v-checkbox
                  v-model="saveAsDefaultAddress"
                  :label="t('checkout.saveAsDefaultLabel')"
                  density="compact"
                  hide-details
                  color="#111"
                />
              </v-col>
            </v-row>
          </div>

          <!-- 결제 수단 -->
          <div class="section-card mt-6">
            <div class="section-head">
              <v-icon size="20" color="#111">mdi-credit-card-outline</v-icon>
              <h2 class="section-heading">{{ t('checkout.paymentTitle') }}</h2>
            </div>

            <div class="pay-methods">
              <button
                v-for="method in payMethods"
                :key="method.key"
                class="pay-method-btn"
                :class="{ active: selectedMethod === method.key, ['pay-' + method.key]: true }"
                @click="selectedMethod = method.key"
              >
                <div class="pay-method-inner">
                  <v-icon size="28" class="pay-method-icon">{{ method.mdi }}</v-icon>
                </div>
                <span class="pay-method-label">{{ method.label }}</span>
                <span v-if="selectedMethod === method.key" class="pay-check">
                  <v-icon size="14" color="#fff">mdi-check</v-icon>
                </span>
              </button>
            </div>

            <div v-if="selectedMethod === 'bank_transfer'" class="mt-4">
              <label class="field-label">{{ t('checkout.depositorNameLabel') }} <span class="required">*</span></label>
              <v-text-field
                v-model="depositorName"
                variant="outlined"
                density="comfortable"
                hide-details
                :placeholder="t('checkout.depositorNamePlaceholder')"
              />
            </div>

            <div class="pay-info">
              <v-icon size="16" color="#888" class="mr-2">mdi-shield-check-outline</v-icon>
              {{ payDesc }}
            </div>

            <v-alert v-if="error" type="error" variant="tonal" density="compact" class="mt-4" border="start">{{ error }}</v-alert>
          </div>
        </v-col>

        <!-- 오른쪽: 주문 요약 -->
        <v-col cols="12" md="4">
          <div class="summary-card">
            <div class="summary-head">
              <h2 class="summary-title">{{ t('checkout.orderTitle') }}</h2>
              <span class="summary-count">{{ t('checkout.orderCount', { count: cartStore.items.length }) }}</span>
            </div>

            <div class="summary-items">
              <div v-for="item in cartStore.items" :key="item.id + '_' + (item.color || '') + '_' + (item.size || '')" class="summary-item">
                <div class="summary-img-wrap">
                  <img :src="item.image" :alt="lf(item, 'name')" class="summary-img" />
                  <span class="summary-qty">{{ item.quantity || item.qty }}</span>
                </div>
                <div class="summary-info">
                  <p class="summary-name">{{ lf(item, 'name') }}</p>
                  <p v-if="item.color || item.size" class="summary-size">
                    <span v-if="item.color">{{ t('detail.colorLabel') }}: {{ colorName(item.color) }}</span>
                    <span v-if="item.color && item.size"> · </span>
                    <span v-if="item.size">{{ t('detail.sizeLabel') }}: {{ item.size }}</span>
                  </p>
                </div>
                <p class="summary-price">₩{{ (item.price * (item.quantity || item.qty || 1)).toLocaleString() }}</p>
              </div>
            </div>

            <div class="summary-divider"></div>

            <!-- 쿠폰 입력 -->
            <div v-if="!appliedCoupon" class="coupon-box">
              <div class="coupon-input-row">
                <input
                  v-model="couponInput"
                  class="coupon-input"
                  :placeholder="t('checkout.couponPlaceholder')"
                  @keyup.enter="applyCoupon"
                />
                <button class="coupon-apply-btn" :disabled="!couponInput.trim() || couponLoading" @click="applyCoupon">
                  {{ t('checkout.couponApplyBtn') }}
                </button>
              </div>
              <p v-if="couponError" class="coupon-error">{{ couponError }}</p>
            </div>
            <div v-else class="coupon-ticket">
              <div class="coupon-ticket-main" role="status">
                <p class="coupon-ticket-label">
                  <v-icon size="16" color="#5fd38d">mdi-check-circle</v-icon>
                  <span>{{ t('checkout.couponApplied', { code: appliedCoupon.code }) }}</span>
                </p>
                <p class="coupon-ticket-amount">{{ t('checkout.couponOff', { amount: appliedCoupon.discountAmount.toLocaleString() }) }}</p>
              </div>
              <button class="coupon-remove-btn" @click="removeCoupon">{{ t('checkout.couponRemoveBtn') }}</button>
            </div>

            <div class="summary-divider"></div>

            <div class="summary-row">
              <span>{{ t('checkout.productAmount') }}</span>
              <span>₩{{ cartStore.total.toLocaleString() }}</span>
            </div>
            <div class="summary-row">
              <span>{{ t('cart.shipping') }}</span>
              <span class="summary-free">{{ t('cart.free') }}</span>
            </div>
            <div v-if="appliedCoupon" class="summary-row">
              <span>{{ t('checkout.discountAmount') }}</span>
              <span class="summary-discount">-₩{{ appliedCoupon.discountAmount.toLocaleString() }}</span>
            </div>

            <div class="summary-divider"></div>

            <div class="summary-total">
              <span>{{ t('checkout.totalPay') }}</span>
              <span class="total-prices">
                <del v-if="appliedCoupon" class="total-original">₩{{ cartStore.total.toLocaleString() }}</del>
                <span class="total-amount">₩{{ finalTotal.toLocaleString() }}</span>
              </span>
            </div>

            <button
              class="checkout-btn"
              :disabled="cartStore.items.length === 0 || loading"
              @click="processPayment"
            >
              <span v-if="loading" class="loading-spinner"></span>
              <template v-else>
                <span>{{ t('checkout.payBtn', { amount: finalTotal.toLocaleString() }) }}</span>
                <v-icon size="18" class="ml-2">mdi-arrow-right</v-icon>
              </template>
            </button>

            <div class="summary-secure">
              <v-icon size="14" color="#888">mdi-lock</v-icon>
              <span>{{ t('checkout.secureText') }}</span>
            </div>
          </div>
        </v-col>
      </v-row>

      <!-- 주소 검색 팝업 -->
      <div v-if="showPostcode" class="postcode-overlay" @click.self="showPostcode = false">
        <div class="postcode-modal">
          <div class="postcode-header">
            <span>{{ t('checkout.addressSearchBtn') }}</span>
            <button class="postcode-close" @click="showPostcode = false">✕</button>
          </div>
          <div id="daum-postcode-layer"></div>
        </div>
      </div>
    </v-container>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { slideIn } from '../utils/motion';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import axios from 'axios';
import { useCartStore } from '../stores/cart';
import { useAuthStore } from '../stores/auth';
import { useLocalized } from '../composables/useLocalized';

const { t } = useI18n();
const { lf, colorName } = useLocalized();
const cartStore = useCartStore();
const authStore = useAuthStore();
const router = useRouter();
const error = ref('');
const loading = ref(false);

// 로그인 상태면 바로 'member', 아니면 게이트 화면에서 '비회원으로 주문하기'를 눌러야 'guest'가 됨
const checkoutMode = ref(authStore.user ? 'member' : null);
watch(checkoutMode, () => slideIn(document.querySelector('.checkout-page > .page-wrap')), { flush: 'post' });
const guestPassword = ref('');
const guestPasswordConfirm = ref('');

function goLogin() {
  router.push({ path: '/login', query: { redirect: '/checkout' } });
}
function goRegister() {
  router.push('/register');
}

const form = ref({
  name: authStore.user?.name || '',
  phone: '',
  email: authStore.user?.email || '',
  zip: '',
  address: '',
  addressDetail: '',
  memo: '문 앞에 놓아주세요'
});
const showPostcode = ref(false);
const selectedMethod = ref('card');
const depositorName = ref('');
const couponInput = ref('');
const appliedCoupon = ref(null);
const couponError = ref('');
const couponLoading = ref(false);
const finalTotal = computed(() => Math.max(0, cartStore.total - (appliedCoupon.value?.discountAmount || 0)));

// 서버가 보여주는 할인액은 미리보기일 뿐 — 실제 결제 생성 시(/ready) 서버가 다시 검증·계산한다
async function applyCoupon() {
  const code = couponInput.value.trim();
  if (!code) return;
  couponError.value = '';
  couponLoading.value = true;
  try {
    const { data } = await axios.post('/api/coupons/validate', { code, subtotal: cartStore.total });
    appliedCoupon.value = { code: code.toUpperCase(), discountAmount: data.discountAmount };
  } catch (e) {
    couponError.value = e.response?.data?.error || t('checkout.errorPaymentFailed');
  } finally {
    couponLoading.value = false;
  }
}
function removeCoupon() {
  localStorage.removeItem('vcat_coupon');
  appliedCoupon.value = null;
  couponInput.value = '';
  couponError.value = '';
}
// 쿠폰 링크(/event/coupon)로 들어왔던 손님은 코드를 자동으로 적용해준다
onMounted(() => {
  const saved = localStorage.getItem('vcat_coupon');
  if (!saved || cartStore.items.length === 0) return;
  couponInput.value = saved;
  applyCoupon();
});
const addresses = ref([]);
const selectedAddressId = ref('new');
const saveAsDefaultAddress = ref(true);

// 마이페이지에 저장해 둔 배송지 목록을 불러와 선택할 수 있게 하고, 기본 배송지는 자동으로 채워준다 (회원만)
onMounted(async () => {
  if (!authStore.user) return;
  try {
    const { data } = await axios.get('/api/addresses');
    const list = Array.isArray(data) ? data : [];
    addresses.value = list;
    const def = list.find(a => a.is_default) || list[0];
    if (def) {
      selectedAddressId.value = def.id;
      fillFormFromAddress(def);
    }
  } catch {}
});

function fillFormFromAddress(a) {
  form.value.name = a.recipient || form.value.name;
  form.value.phone = a.phone || form.value.phone;
  form.value.zip = a.zip || '';
  form.value.address = a.address || '';
  form.value.addressDetail = a.address_detail || '';
  form.value.memo = a.memo || form.value.memo;
}

// 저장된 배송지 카드를 고르면 그 주소로 채우고, "새 배송지 입력"을 고르면 직접 입력할 수 있게 비운다
function selectSavedAddress(id) {
  selectedAddressId.value = id;
  if (id === 'new') {
    form.value.phone = '';
    form.value.zip = '';
    form.value.address = '';
    form.value.addressDetail = '';
    form.value.memo = '문 앞에 놓아주세요';
    return;
  }
  const a = addresses.value.find(x => x.id === id);
  if (a) fillFormFromAddress(a);
}

// 전화번호 자동 포맷팅
function formatPhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 3) return digits;
  if (digits.length <= 7) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
}
function onPhoneInput() {
  form.value.phone = formatPhone(form.value.phone);
}

// 결제 수단 목록
const payMethods = computed(() => [
  { key: 'card', label: t('checkout.paymentCard'), mdi: 'mdi-credit-card-outline' },
  { key: 'bank_transfer', label: t('checkout.paymentBankTransfer'), mdi: 'mdi-bank-outline' }
]);

// 배송 메모 옵션 (value는 관리자 화면 호환을 위해 항상 한국어로 전송)
const memoOptions = computed(() => [
  { title: t('checkout.memo1'), value: '문 앞에 놓아주세요' },
  { title: t('checkout.memo2'), value: '경비실에 맡겨주세요' },
  { title: t('checkout.memo3'), value: '택배함에 넣어주세요' },
  { title: t('checkout.memo4'), value: '배송 전 연락 부탁드립니다' },
  { title: t('checkout.memo5'), value: '부재시 문 앞에 놓아주세요' }
]);

const payDesc = computed(() => selectedMethod.value === 'bank_transfer' ? t('checkout.paymentBankTransferDesc') : t('checkout.paymentDesc'));

// 주소 검색
function searchAddress() {
  showPostcode.value = true;
  setTimeout(() => {
    new window.daum.Postcode({
      oncomplete(data) {
        form.value.zip = data.zonecode;
        form.value.address = data.roadAddress || data.jibunAddress;
        showPostcode.value = false;
      }
    }).embed(document.getElementById('daum-postcode-layer'));
  }, 100);
}

// MainPay 결제
async function processPayment() {
  error.value = '';

  if (!form.value.name) { error.value = t('checkout.errorName'); return; }
  if (!form.value.phone || form.value.phone.replace(/\D/g, '').length < 10) { error.value = t('checkout.errorPhone'); return; }
  if (!form.value.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.value.email)) { error.value = t('checkout.errorEmail'); return; }
  if (!form.value.address) { error.value = t('checkout.errorAddress'); return; }
  if (!form.value.addressDetail?.trim()) { error.value = t('checkout.errorAddressDetail'); return; }
  if (cartStore.items.length === 0) { error.value = t('checkout.errorEmptyCart'); return; }

  if (checkoutMode.value === 'guest') {
    if (!guestPassword.value || guestPassword.value.length < 4) { error.value = t('checkout.errorGuestPassword'); return; }
    if (guestPassword.value !== guestPasswordConfirm.value) { error.value = t('checkout.errorGuestPasswordMismatch'); return; }
  }
  if (selectedMethod.value === 'bank_transfer' && !depositorName.value.trim()) {
    error.value = t('checkout.errorDepositorName');
    return;
  }

  // 새 배송지를 직접 입력했고 저장하기로 체크했다면, 결제 진행과 별개로 기본 배송지로 저장 (회원만)
  if (authStore.user && selectedAddressId.value === 'new' && saveAsDefaultAddress.value) {
    try {
      await axios.post('/api/addresses', {
        recipient: form.value.name,
        phone: form.value.phone,
        zip: form.value.zip,
        address: form.value.address,
        addressDetail: form.value.addressDetail,
        memo: form.value.memo,
        isDefault: true
      });
    } catch {
      // 주소 저장에 실패해도 결제 진행은 막지 않는다
    }
  }

  loading.value = true;

  try {
    const { data } = await axios.post('/api/payment/mainpay/ready', {
      items: cartStore.items.map(i => ({
        id: i.id,
        name: i.name,
        price: i.price,
        quantity: i.quantity || i.qty,
        color: i.color,
        size: i.size,
        image: i.image
      })),
      amount: finalTotal.value,
      couponCode: appliedCoupon.value?.code,
      shippingAddress: form.value,
      paymethod: selectedMethod.value === 'bank_transfer' ? 'BANK_TRANSFER' : 'CARD',
      depositorName: selectedMethod.value === 'bank_transfer' ? depositorName.value.trim() : undefined,
      guestInfo: checkoutMode.value === 'guest'
        ? { name: form.value.name, email: form.value.email, password: guestPassword.value }
        : undefined
    });

    if (data?.bankTransfer) {
      // 무통장입금은 PG 결제창 없이 바로 주문이 접수된다 — 계좌 안내는 order-complete 화면에서 보여준다.
      cartStore.clearCart();
      localStorage.removeItem('vcat_coupon');
      router.push(`/order-complete?orderNo=${encodeURIComponent(data.orderNo)}`);
      return;
    }

    if (!data?.nextPcUrl) {
      error.value = t('checkout.errorNoPayUrl');
      loading.value = false;
      // 결제창을 열지도 못했으므로 방금 생성된 pending 주문을 정리한다
      if (data?.orderNo) abandonOrder(data.orderNo);
      return;
    }

    const isMobile = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (isMobile && data.nextMobileUrl) {
      // 모바일은 결제사 페이지로 완전히 이동하므로 페이지 상태가 사라짐 — 부득이 여기서 비운다.
      // 실제 결제 완료 여부는 결제사가 돌아오는 /order-complete 화면에서 다시 확인한다.
      cartStore.clearCart();
      window.location.href = data.nextMobileUrl;
      return;
    }

    const popup = window.open(data.nextPcUrl, 'mainpay_popup',
      'width=600,height=750,scrollbars=yes,resizable=yes');

    if (!popup) {
      error.value = t('checkout.errorPopupBlocked');
      loading.value = false;
      // 결제창을 열지도 못했으므로 방금 생성된 pending 주문을 정리한다
      abandonOrder(data.orderNo);
      return;
    }

    // 장바구니는 여기서 비우지 않는다 — 실제 결제 완료가 확인된 뒤(/order-complete)에만 비운다.
    // 결제창이 닫히면 곧바로 완료 확인 화면으로 이동해서, 그 화면이 실제 결제 여부를 직접 확인·표시한다.
    const checkClosed = setInterval(() => {
      if (popup.closed) {
        clearInterval(checkClosed);
        router.push(`/order-complete?orderNo=${encodeURIComponent(data.orderNo)}`);
      }
    }, 500);
  } catch (e) {
    error.value = e.response?.data?.error || t('checkout.errorPaymentFailed');
    // 담아둔 사이 가격이 바뀐 경우: 새 가격으로 고치고 쿠폰 할인도 다시 계산한다
    if (e.response?.data?.prices) {
      cartStore.updatePrices(e.response.data.prices);
      if (appliedCoupon.value) {
        appliedCoupon.value = null;
        await applyCoupon();
      }
    }
    loading.value = false;
  }
}

// 결제 시도가 실제로 이루어지지 않은 채 끝난 경우, 남아있는 pending 주문을 정리 (실패해도 무방)
function abandonOrder(orderNo) {
  if (!orderNo) return;
  axios.post('/api/payment/mainpay/abandon', { orderNo }).catch(() => {});
}
</script>

<style scoped>
.checkout-page {
  background: #fafafa;
  min-height: 100vh;
}

/* 로그인/비회원 선택 게이트 */
.gate-card {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.04);
}
.gate-title {
  font-size: 22px;
  font-weight: 800;
  color: #111;
  letter-spacing: -0.5px;
  margin: 0 0 8px;
}
.gate-desc {
  font-size: 13px;
  color: #888;
  margin: 0 0 24px;
  line-height: 1.6;
}
.gate-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.gate-btn {
  height: 50px;
  border-radius: 8px;
  border: 1.5px solid #e0e0e0;
  background: #fff;
  color: #333;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
}
.gate-btn:hover { border-color: #111; color: #111; }
.gate-btn-primary { background: #fff; border-color: #111; color: #111; }
.gate-btn-primary:hover { background: #111; color: #fff; }
.gate-btn-guest { color: #777; border-style: dashed; }

.guest-hint {
  font-size: 12px;
  color: #767676;
  margin: 0;
  line-height: 1.5;
}

/* 상단 헤더 */
.checkout-header {
  margin-bottom: 24px;
}
.checkout-title {
  font-size: 28px;
  font-weight: 800;
  color: #111;
  letter-spacing: -0.5px;
  margin: 0;
}
.checkout-subtitle {
  font-size: 11px;
  color: #767676;
  letter-spacing: 6px;
  margin: 8px 0 24px;
  font-weight: 600;
}
.checkout-steps {
  display: flex;
  align-items: center;
  gap: 8px;
}
.step {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #767676;
  font-weight: 600;
}
.step-num {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #eee;
  color: #767676;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
}
.step.done .step-num { background: #111; color: #fff; }
.step.done { color: #111; }
.step.active .step-num { background: #111; color: #fff; }
.step.active { color: #111; }
.step-divider {
  width: 40px;
  height: 1px;
  background: #ddd;
}

/* 섹션 카드 */
.section-card {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.04);
}
.section-head {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}
.section-heading {
  font-size: 16px;
  font-weight: 700;
  color: #111;
  letter-spacing: -0.3px;
  margin: 0;
}

/* 필드 */
.field-label {
  display: block;
  font-size: 12px;
  font-weight: 600;
  color: #555;
  margin-bottom: 8px;
  letter-spacing: -0.2px;
}
.required { color: #e53e3e; margin-left: 0; }
.optional { color: #999; font-weight: 400; font-size: 11px; margin-left: 0; }

/* 저장된 배송지 선택 */
.saved-addr-picker { margin-bottom: 24px; }
.saved-addr-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 8px;
}
.saved-addr-card {
  text-align: left;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  background: #fff;
  padding: 16px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 0;
  transition: border-color 0.15s;
}
.saved-addr-card:hover { border-color: #999; }
.saved-addr-card.active { border-color: #111; border-width: 1.5px; }
.saved-addr-badge {
  align-self: flex-start;
  font-size: 10px;
  font-weight: 700;
  color: #fff;
  background: #111;
  padding: 0 8px;
  border-radius: 2px;
  margin-bottom: 0;
}
.saved-addr-recipient { font-size: 13px; font-weight: 600; color: #111; }
.saved-addr-line {
  font-size: 11.5px;
  color: #888;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.saved-addr-card-new {
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #666;
  font-size: 13px;
  font-weight: 600;
  border-style: dashed;
}
.saved-addr-card-new:hover { color: #111; }

:deep(.v-field) {
  border-radius: 8px !important;
  font-size: 14px;
}
:deep(.v-field__outline__start),
:deep(.v-field__outline__end) {
  border-color: #e0e0e0 !important;
}
/* notch(라벨 자리) 완전 숨김 - 라벨을 위에 별도로 두기 때문 */
:deep(.v-field__outline__notch) {
  display: none !important;
}
:deep(.v-field__outline__start) {
  border-right: 0 !important;
}
:deep(.v-field__outline__end) {
  border-left: 0 !important;
}
:deep(.v-field--variant-outlined .v-field__outline) {
  --v-field-border-width: 1px;
}
:deep(.v-field--variant-outlined .v-field__outline__start),
:deep(.v-field--variant-outlined .v-field__outline__end) {
  border-top: 1px solid #e0e0e0 !important;
  border-bottom: 1px solid #e0e0e0 !important;
}
:deep(.v-field--focused .v-field__outline__start),
:deep(.v-field--focused .v-field__outline__end) {
  border-color: #111 !important;
  border-top-color: #111 !important;
  border-bottom-color: #111 !important;
  border-width: 1.5px !important;
}

/* 주소 검색 버튼 */
.addr-search-btn {
  width: 100%;
  height: 48px;
  background: #fff;
  color: #111;
  border: 1px solid #111;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.3px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: background 0.2s, color 0.2s;
}
.addr-search-btn:hover { background: #111; color: #fff; }

/* 결제 수단 */
.pay-methods {
  display: grid;
  grid-template-columns: 1fr;
  gap: 8px;
  margin-bottom: 16px;
}
.pay-method-btn {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 16px 8px;
  border: 1.5px solid #e8e8e8;
  background: #fff;
  cursor: pointer;
  transition: all 0.2s;
  border-radius: 10px;
}
.pay-method-btn:hover {
  border-color: #ccc;
  background: #fafafa;
}
.pay-method-btn.active {
  border-color: #111;
  background: #fff;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
}
.pay-method-inner {
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.pay-logo {
  height: 28px;
  width: auto;
  max-width: 100%;
  object-fit: contain;
}
.pay-method-icon { color: #777; }
.pay-method-btn.active .pay-method-icon { color: #111; }
.pay-method-label {
  font-size: 12px;
  font-weight: 600;
  color: #666;
  letter-spacing: -0.2px;
  margin-top: 0;
}
.pay-method-btn.active .pay-method-label { color: #111; }
.pay-check {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #111;
  display: flex;
  align-items: center;
  justify-content: center;
}

.pay-info {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12.5px;
  color: #707070;
  padding: 16px;
  background: #f8f8f8;
  border-radius: 8px;
}

/* 주문 요약 */
.summary-card {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  position: sticky;
  top: 90px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.04);
}
.summary-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}
.summary-title {
  font-size: 15px;
  font-weight: 700;
  color: #111;
  margin: 0;
  letter-spacing: -0.3px;
}
.summary-count {
  font-size: 12px;
  color: #767676;
  font-weight: 500;
}

.summary-items {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 280px;
  overflow-y: auto;
  margin: -8px;
  padding: 8px;
}
.summary-items::-webkit-scrollbar { width: 4px; }
.summary-items::-webkit-scrollbar-thumb { background: #ddd; border-radius: 2px; }

.summary-item {
  display: flex;
  align-items: center;
  gap: 8px;
}
.summary-img-wrap {
  position: relative;
  flex-shrink: 0;
}
.summary-img {
  width: 56px;
  height: 56px;
  border-radius: 8px;
  object-fit: cover;
  background: #f5f5f5;
  border: 1px solid #f0f0f0;
}
.summary-qty {
  position: absolute;
  top: -6px;
  right: -6px;
  background: #111;
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.summary-info { flex: 1; min-width: 0; }
.summary-name {
  font-size: 12.5px;
  font-weight: 500;
  color: #222;
  margin: 0 0 0;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  word-break: keep-all;
}
.summary-size {
  font-size: 11px;
  color: #767676;
  margin: 0;
}
.summary-price {
  font-size: 12.5px;
  font-weight: 700;
  color: #111;
  margin: 0;
  white-space: nowrap;
}

.summary-divider {
  height: 1px;
  background: #f0f0f0;
  margin: 16px 0;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  color: #555;
  margin-bottom: 8px;
}
.summary-free { color: #2a9d5c; font-weight: 600; }
.summary-discount { color: #e53e3e; font-weight: 600; }

/* 쿠폰 입력 */
.coupon-box {
  padding: 16px;
  background: #f2f2f0;
  border: 1px solid #ddd;
  border-radius: 2px;
}
.coupon-input-row {
  display: flex;
  gap: 8px;
}
.coupon-input {
  flex: 1;
  min-width: 0;
  height: 48px;
  padding: 0 16px;
  border: 1px solid #d5d5d5;
  border-radius: 2px;
  font-size: 13px;
  outline: none;
  background: #fff;
}
.coupon-input:focus { border-color: #111; }
.coupon-apply-btn {
  height: 48px;
  padding: 0 16px;
  border: 1px solid #111;
  border-radius: 2px;
  background: #111;
  color: #fff;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.15s;
}
.coupon-apply-btn:hover:not(:disabled) { background: #333; }
.coupon-apply-btn:disabled { background: #ddd; border-color: #ddd; color: #999; cursor: not-allowed; }
.coupon-error {
  margin: 8px 0 0;
  font-size: 11.5px;
  color: #e53e3e;
}
/* 카톡으로 받은 쿠폰 이미지와 같은 검은 쿠폰 모양. 오른쪽 홈은 mask로 파낸다 */
.coupon-ticket {
  display: flex;
  background: #2b2b2b;
  color: #fff;
  border-radius: 8px;
  -webkit-mask: radial-gradient(circle 8px at 100% 50%, transparent 98%, #000);
  mask: radial-gradient(circle 8px at 100% 50%, transparent 98%, #000);
}
.coupon-ticket-main {
  flex: 1;
  min-width: 0;
  padding: 16px;
}
.coupon-ticket-label {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin: 0 0 8px;
  font-size: 12.5px;
  line-height: 16px;
  color: #ddd;
}
.coupon-ticket-label span { min-width: 0; overflow-wrap: anywhere; word-break: keep-all; }
.coupon-ticket-amount {
  margin: 0;
  font-size: 22px;
  font-weight: 800;
  line-height: 1.2;
  letter-spacing: -0.5px;
}
.coupon-remove-btn {
  flex-shrink: 0;
  min-width: 72px;
  min-height: 48px;
  padding: 0 16px;
  background: none;
  border: none;
  border-left: 2px dashed #777;
  color: #ddd;
  font-size: 12.5px;
  text-decoration: underline;
  cursor: pointer;
}
.coupon-remove-btn:hover { color: #fff; }

.summary-total {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 16px;
}
.summary-total > span:first-child {
  font-size: 14px;
  font-weight: 600;
  color: #555;
}
.total-prices {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}
.total-original {
  font-size: 14px;
  color: #767676;
}
.total-amount {
  font-size: 22px;
  font-weight: 800;
  color: #111;
  letter-spacing: -0.5px;
}

/* 결제 버튼 */
.checkout-btn {
  width: 100%;
  height: 54px;
  background: #fff;
  color: #111;
  border: 1px solid #111;
  border-radius: 10px;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: -0.2px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s, color 0.2s, transform 0.2s, box-shadow 0.2s;
}
.checkout-btn:hover:not(:disabled) {
  background: #111;
  color: #fff;
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(0,0,0,0.15);
}
.checkout-btn:disabled {
  background: #ddd;
  cursor: not-allowed;
}
.loading-spinner {
  width: 20px;
  height: 20px;
  border: 2px solid rgba(255,255,255,0.3);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

.summary-secure {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 8px;
  font-size: 11px;
  color: #767676;
  font-weight: 500;
}

/* 주소 팝업 */
.postcode-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
}
.postcode-modal {
  background: #fff;
  width: 500px;
  max-width: 92vw;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 12px 48px rgba(0, 0, 0, 0.25);
}
.postcode-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 8px 8px 24px;
  background: #111;
  color: #fff;
  font-size: 14px;
  font-weight: 700;
}
.postcode-close {
  background: none;
  border: none;
  font-size: 20px;
  color: #fff;
  cursor: pointer;
  width: 48px;
  height: 48px;
}

@media (max-width: 600px) {
  .section-card { padding: 16px; border-radius: 8px; }
  .summary-card { padding: 16px; border-radius: 8px; position: static; }
  .checkout-title { font-size: 24px; }
  .step-divider { width: 24px; }
  .step span:not(.step-num) { font-size: 11px; }
}
</style>
