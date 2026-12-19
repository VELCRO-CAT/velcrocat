<template>
  <v-container class="page-wrap">
    <h1 class="text-h5 font-weight-bold mb-6">{{ t('cart.title') }}</h1>

    <div v-if="cartStore.items.length === 0" class="text-center py-6">
      <v-icon size="64" color="#ccc">mdi-cart-outline</v-icon>
      <p class="text-h6 text-grey mt-4 mb-6">{{ t('cart.empty') }}</p>
      <v-btn variant="outlined" color="#111" size="large" to="/products">{{ t('cart.browseProducts') }}</v-btn>
    </div>

    <v-row v-else>
      <!-- 장바구니 아이템 -->
      <v-col cols="12" md="8">
        <div class="cart-bulk-row">
          <label class="cart-check">
            <input type="checkbox" :checked="allSelected" @change="toggleSelectAll" />
            <span>{{ t('cart.selectAll') }} ({{ selected.length }}/{{ cartStore.items.length }})</span>
          </label>
          <button class="cart-bulk-delete" :disabled="selected.length === 0" @click="deleteSelected">
            {{ t('cart.deleteSelected') }}
          </button>
        </div>

        <TransitionGroup tag="div" name="cart" class="cart-list">
          <div v-for="item in cartStore.items" :key="vk(item)" class="cart-row">
            <label class="cart-check cart-row-check">
              <input type="checkbox" :value="vk(item)" v-model="selected" />
            </label>
            <div class="cart-item-row">
              <v-img :src="item.image" width="80" height="80" class="cart-item-img" style="background:#f5f5f5" />
              <div class="cart-item-info">
                <p class="text-caption text-grey mb-2">{{ item.seller }}</p>
                <p class="font-weight-medium">{{ lf(item, 'name') }}</p>
                <p v-if="item.color || item.size" class="text-caption text-grey">
                  <span v-if="item.color">{{ t('detail.colorLabel') }}: {{ colorName(item.color) }}</span>
                  <span v-if="item.color && item.size"> / </span>
                  <span v-if="item.size">{{ t('detail.sizeLabel') }}: {{ item.size }}</span>
                </p>
                <p class="text-body-2 font-weight-bold mt-2">₩{{ Number(item.price).toLocaleString() }}</p>
              </div>
              <div class="cart-item-actions">
                <div class="cart-qty-stepper">
                  <button class="cart-qty-btn" @click="item.qty > 1 ? cartStore.updateQty(vk(item), item.qty - 1) : remove([vk(item)])">
                    <v-icon size="16">mdi-minus</v-icon>
                  </button>
                  <span class="cart-qty-num">{{ item.qty }}</span>
                  <button class="cart-qty-btn" @click="cartStore.updateQty(vk(item), item.qty + 1)">
                    <v-icon size="16">mdi-plus</v-icon>
                  </button>
                </div>
                <div class="text-right cart-item-total">
                  <p class="font-weight-bold">₩{{ (item.price * item.qty).toLocaleString() }}</p>
                  <button class="cart-item-remove" @click="remove([vk(item)])">
                    <v-icon size="16">mdi-close</v-icon>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </TransitionGroup>

        <button class="cart-clear-link" @click="remove(cartStore.items.map(vk))">{{ t('cart.clearCart') }}</button>
      </v-col>

      <!-- 주문 요약 -->
      <v-col cols="12" md="4">
        <div class="cart-summary">
          <h2 class="cart-summary-title">{{ t('cart.summaryTitle') }}</h2>
          <div class="cart-summary-row">
            <span>{{ t('cart.itemCount') }}</span><span>{{ t('detail.qtyUnit', { count: cartStore.itemCount }) }}</span>
          </div>
          <div class="cart-summary-row">
            <span>{{ t('cart.subtotal') }}</span><span>₩{{ cartStore.total.toLocaleString() }}</span>
          </div>
          <div class="cart-summary-row">
            <span>{{ t('cart.shipping') }}</span><span class="cart-summary-free">{{ t('cart.free') }}</span>
          </div>
          <div class="cart-summary-divider"></div>
          <div class="cart-summary-total">
            <span>{{ t('cart.total') }}</span>
            <span>₩{{ shownTotal.toLocaleString() }}</span>
          </div>
          <button class="cart-checkout-btn" @click="checkout">{{ t('cart.checkoutBtn') }}</button>
        </div>
      </v-col>
    </v-row>

    <!-- 삭제 되돌리기 -->
    <v-snackbar :key="undoId" v-model="undoOpen" color="#222" timeout="6000" location="bottom">
      <span style="color:#fff">{{ t('cart.removed') }}</span>
      <template #actions>
        <button class="cart-undo-btn" @click="undo">{{ t('cart.undo') }}</button>
      </template>
    </v-snackbar>
  </v-container>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useCartStore, variantKey } from '../stores/cart';
import { useRouter } from 'vue-router';
import { useLocalized } from '../composables/useLocalized';
import { useCountUp } from '../composables/useCountUp';

const { t } = useI18n();
const { lf, colorName } = useLocalized();
const cartStore = useCartStore();
const vk = variantKey;
const router = useRouter();

const shownTotal = useCountUp(() => cartStore.total);

const selected = ref([]);
const allSelected = computed(() => cartStore.items.length > 0 && selected.value.length === cartStore.items.length);

function toggleSelectAll() {
  selected.value = allSelected.value ? [] : cartStore.items.map(vk);
}

// 지우기 전 자리를 기억해 두고, 되돌리기를 누르면 그 자리에 다시 넣는다
let removed = [];
const undoOpen = ref(false);
const undoId = ref(0);
function remove(keys) {
  removed = cartStore.items.map((item, index) => ({ item, index })).filter(r => keys.includes(vk(r.item)));
  keys.forEach(key => cartStore.removeItem(key));
  selected.value = selected.value.filter(key => !keys.includes(key));
  undoId.value++; // 연달아 지우면 표시 시간을 다시 센다
  undoOpen.value = true;
}
function undo() {
  cartStore.restoreItems(removed);
  removed = [];
  undoOpen.value = false;
}

function deleteSelected() {
  remove([...selected.value]);
}

function checkout() {
  router.push('/checkout');
}
</script>

<style scoped>
/* 전체선택 / 선택삭제 */
.cart-bulk-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 8px;
  border-bottom: 1px solid #111;
}
.cart-check {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #333;
  cursor: pointer;
  min-height: 48px;
}
.cart-check input[type="checkbox"] {
  width: 16px;
  height: 16px;
  accent-color: #111;
  cursor: pointer;
}
.cart-bulk-delete {
  background: none;
  border: none;
  font-size: 12.5px;
  color: #888;
  cursor: pointer;
  min-height: 48px;
}
.cart-bulk-delete:hover:not(:disabled) { color: #111; }
.cart-bulk-delete:disabled { opacity: 0.4; cursor: default; }

/* 아이템 목록 — 카드 박스 대신 구분선으로 플랫하게 */
.cart-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 24px 0;
  border-bottom: 1px solid #eee;
}

.cart-item-row {
  display: flex;
  align-items: center;
  gap: 16px;
  flex: 1;
  min-width: 0;
}
.cart-item-img {
  flex: 0 0 80px !important;
  width: 80px !important;
  max-width: 80px !important;
}
.cart-item-info { flex: 1 1 0; min-width: 0; }
.cart-item-info p { overflow-wrap: break-word; }
.cart-item-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}
.cart-item-total { min-width: 72px; }

.cart-qty-stepper {
  display: flex;
  align-items: center;
  border: 1px solid #ddd;
}
.cart-qty-btn {
  width: 48px;
  height: 48px;
  background: #fff;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #333;
}
.cart-qty-btn:hover { background: #f5f5f5; }
.cart-qty-num {
  width: 32px;
  text-align: center;
  font-size: 13px;
  font-weight: 700;
  border-left: 1px solid #ddd;
  border-right: 1px solid #ddd;
  line-height: 48px;
}
.cart-item-remove {
  display: inline-flex;
  align-items: center;
  justify-content: flex-end;
  background: none;
  border: none;
  color: #767676;
  cursor: pointer;
  padding: 0;
  width: 48px;
  height: 48px;
}
.cart-item-remove:hover { color: #111; }

.cart-clear-link {
  background: none;
  border: none;
  font-size: 12.5px;
  color: #767676;
  cursor: pointer;
  padding: 0;
  min-height: 48px;
  margin-top: 8px;
}
.cart-clear-link:hover { color: #111; }

/* 지우면 사라지고, 나머지는 빈자리로 올라온다 */
.cart-list { position: relative; }
.cart-move,
.cart-enter-active,
.cart-leave-active { transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.2s ease; }
.cart-enter-from,
.cart-leave-to { opacity: 0; transform: translateX(-24px); }
.cart-leave-active { position: absolute; left: 0; right: 0; }
@media (prefers-reduced-motion: reduce) {
  .cart-move,
  .cart-enter-active,
  .cart-leave-active { transition: none; }
}
.cart-undo-btn {
  height: 48px;
  padding: 0 16px;
  background: none;
  border: none;
  color: #fff;
  font-size: 13px;
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 4px;
  cursor: pointer;
}

/* 주문 요약 */
.cart-summary {
  background: #fafafa;
  border: 1px solid #eee;
  padding: 24px;
  position: sticky;
  top: 90px;
}
.cart-summary-title {
  font-size: 15px;
  font-weight: 700;
  color: #111;
  margin: 0 0 16px;
}
.cart-summary-row {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  color: #555;
  margin-bottom: 8px;
}
.cart-summary-free { color: #2a9d5c; font-weight: 600; }
.cart-summary-divider { height: 1px; background: #ddd; margin: 8px 0 16px; }
.cart-summary-total {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  font-weight: 700;
  font-size: 18px;
  color: #111;
  margin-bottom: 24px;
}
.cart-checkout-btn {
  width: 100%;
  height: 52px;
  background: #fff;
  color: #111;
  border: 1px solid #111;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.3px;
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
}
.cart-checkout-btn:hover { background: #111; color: #fff; }

/* 좁은 화면에서는 이미지/이름 아래로 수량·가격을 한 줄 전체로 내려서 잘림 방지 */
@media (max-width: 600px) {
  .cart-row { align-items: flex-start; }
  .cart-row-check { height: 80px; }
  .cart-item-row { flex-wrap: wrap; }
  .cart-item-actions {
    flex-basis: 100%;
    justify-content: space-between;
  }
  .cart-summary { position: static; padding: 16px; }
}
</style>
