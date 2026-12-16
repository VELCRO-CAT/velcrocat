<template>
  <span class="sale-price">
    <del v-if="percent" class="sale-original"><span class="sr-only">{{ t('products.originalPrice') }} </span>₩{{ Number(original).toLocaleString() }}</del>
    <span class="sale-now">
      <span v-if="percent" class="sale-percent"><span class="sr-only">{{ t('products.discountRate') }} </span>{{ percent }}%</span>
      <span><span v-if="percent" class="sr-only">{{ t('products.salePrice') }} </span>₩{{ Number(price).toLocaleString() }}</span>
    </span>
  </span>
</template>

<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { discountPercent } from '../utils/discount';

const props = defineProps({
  price: { type: [Number, String], required: true },
  original: { type: [Number, String], default: null }
});
const { t } = useI18n();
const percent = computed(() => discountPercent(props.original, props.price));
</script>

<style scoped>
/* 글자 크기·굵기는 쓰는 자리의 가격 스타일을 그대로 물려받는다 */
.sale-price { display: inline-flex; flex-direction: column; gap: 2px; line-height: 1.3; white-space: nowrap; }
.sale-original { font-size: max(11px, 0.62em); font-weight: 400; color: #767676; }
.sale-now { display: flex; align-items: baseline; gap: 0.4em; }
.sale-percent { color: #d91f26; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
