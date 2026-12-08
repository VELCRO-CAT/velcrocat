<template>
  <div class="dc">
    <svg :width="SIZE" :height="SIZE" :viewBox="`0 0 ${SIZE} ${SIZE}`" role="img" :aria-label="ariaLabel">
      <g :transform="`rotate(-90 ${C} ${C})`">
        <circle :cx="C" :cy="C" :r="R" class="dc-track" />
      <circle
        v-for="(s, i) in segments"
        :key="s.label"
        :cx="C" :cy="C" :r="R"
        class="dc-seg"
        :class="{ dim: active !== null && active !== i }"
        :stroke="s.color"
        :stroke-dasharray="`${s.len} ${CIRC - s.len}`"
        :stroke-dashoffset="-s.offset"
        @mouseenter="active = i"
        @mouseleave="active = null"
      ><title>{{ s.label }} {{ s.value }}{{ unit }} ({{ s.pct }}%)</title></circle>
      </g>
      <text :x="C" :y="C - 2" text-anchor="middle" class="dc-total">{{ total.toLocaleString('ko-KR') }}</text>
      <text :x="C" :y="C + 18" text-anchor="middle" class="dc-cap">{{ caption }}</text>
    </svg>

    <ul class="dc-legend">
      <li
        v-for="(s, i) in segments"
        :key="s.label"
        :class="{ dim: active !== null && active !== i }"
        @mouseenter="active = i"
        @mouseleave="active = null"
      >
        <span class="dc-swatch" :style="{ background: s.color }"></span>
        <span class="dc-label">{{ s.label }}</span>
        <span class="dc-val">{{ s.value.toLocaleString('ko-KR') }}{{ unit }}</span>
        <span class="dc-pct">{{ s.pct }}%</span>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';

const props = defineProps({
  items: { type: Array, required: true }, // [{ label, value, color }]
  caption: { type: String, default: '' },
  unit: { type: String, default: '건' }
});

const SIZE = 148;
const C = SIZE / 2;
const R = 58;
const CIRC = 2 * Math.PI * R;
const GAP = 2;

const active = ref(null);
const total = computed(() => props.items.reduce((a, s) => a + s.value, 0));
const segments = computed(() => {
  let offset = 0;
  const nonZero = props.items.filter((s) => s.value > 0).length;
  return props.items.map((s) => {
    const share = total.value ? s.value / total.value : 0;
    // 조각이 2개 이상일 때만 2px 간격을 뺌 (하나뿐이면 꽉 찬 원)
    const len = s.value > 0 ? Math.max(0, share * CIRC - (nonZero > 1 ? GAP : 0)) : 0;
    const seg = { ...s, len, offset, pct: Math.round(share * 100) };
    offset += share * CIRC;
    return seg;
  });
});
const ariaLabel = computed(() => props.items.map((s) => `${s.label} ${s.value}${props.unit}`).join(', '));
</script>

<style scoped>
.dc { display: flex; align-items: center; gap: 28px; }
.dc svg { flex-shrink: 0; }
.dc-track { fill: none; stroke: #f2f2f2; stroke-width: 14; }
.dc-seg { fill: none; stroke-width: 14; cursor: default; transition: opacity 0.2s; }
.dc-seg.dim, .dc-legend li.dim { opacity: 0.35; }
.dc-total { font-size: 26px; font-weight: 700; fill: #191919; }
.dc-cap { font-size: 11px; fill: #666; }
.dc-legend {
  flex: 1;
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
  font-size: 13px;
}
.dc-legend li { display: flex; align-items: center; gap: 8px; transition: opacity 0.2s; }
.dc-swatch { width: 10px; height: 10px; border-radius: 3px; flex-shrink: 0; }
.dc-label { flex: 1; min-width: 0; color: #191919; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dc-val { color: #191919; font-weight: 600; font-variant-numeric: tabular-nums; }
.dc-pct { width: 40px; text-align: right; color: #666; font-variant-numeric: tabular-nums; }
@media (max-width: 480px) {
  .dc { flex-direction: column; align-items: stretch; }
  .dc svg { align-self: center; }
}
</style>
