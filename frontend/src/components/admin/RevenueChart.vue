<template>
  <div ref="wrap" class="rc" @mouseleave="hover = null">
    <svg v-if="width" :width="width" :height="H" role="img" :aria-label="ariaLabel">
      <!-- 가로 눈금선 + y축 값 -->
      <g v-for="t in yTicks" :key="t.v">
        <line :x1="PAD_L" :x2="width - PAD_R" :y1="t.y" :y2="t.y" class="rc-grid" />
        <text :x="PAD_L - 10" :y="t.y + 4" text-anchor="end" class="rc-tick">{{ t.label }}</text>
      </g>
      <!-- x축 날짜 -->
      <text v-for="t in xTicks" :key="t.i" :x="t.x" :y="H - 6" text-anchor="middle" class="rc-tick">{{ t.label }}</text>

      <path :d="areaPath" class="rc-area" />
      <path :d="linePath" class="rc-line" />

      <g v-if="hover !== null">
        <line :x1="pts[hover].x" :x2="pts[hover].x" :y1="PAD_T" :y2="baseY" class="rc-cross" />
        <circle :cx="pts[hover].x" :cy="pts[hover].y" r="5" class="rc-dot" />
      </g>
      <rect :x="PAD_L" :y="PAD_T" :width="plotW" :height="baseY - PAD_T" fill="transparent" @mousemove="onMove" />
    </svg>

    <div
      v-if="hover !== null"
      class="rc-tip"
      :style="{ left: pts[hover].x + 'px', top: pts[hover].y + 'px' }"
      :class="{ 'rc-tip-left': pts[hover].x > width * 0.7 }"
    >
      <div class="rc-tip-date">{{ fullDate(data[hover].date) }}</div>
      <div class="rc-tip-row"><span class="rc-key"></span>매출 <b>₩{{ won(data[hover].revenue) }}</b></div>
      <div class="rc-tip-sub">주문 {{ data[hover].orders }}건</div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';

const props = defineProps({ data: { type: Array, required: true } });

const H = 240;
const PAD_L = 52;
const PAD_R = 12;
const PAD_T = 12;
const PAD_B = 28;

const wrap = ref(null);
const width = ref(0);
const hover = ref(null);
let ro;
onMounted(() => {
  ro = new ResizeObserver(([e]) => { width.value = Math.floor(e.contentRect.width); });
  ro.observe(wrap.value);
});
onUnmounted(() => ro?.disconnect());

const won = (n) => Number(n || 0).toLocaleString('ko-KR');
const compact = new Intl.NumberFormat('ko-KR', { notation: 'compact', maximumFractionDigits: 1 });
const fullDate = (d) => {
  const [, m, day] = d.split('-');
  return `${Number(m)}월 ${Number(day)}일`;
};

// 최대값과 그 절반이 깔끔한 숫자로 떨어지도록 올림 (플롯 높이를 최대한 씀)
const NICE = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
function niceMax(v) {
  if (v <= 0) return 100000;
  const exp = 10 ** Math.floor(Math.log10(v));
  return NICE.find((f) => f * exp >= v) * exp;
}

const plotW = computed(() => Math.max(0, width.value - PAD_L - PAD_R));
const baseY = H - PAD_B;
const yMax = computed(() => niceMax(Math.max(...props.data.map((d) => d.revenue))));
const pts = computed(() => {
  const n = props.data.length;
  return props.data.map((d, i) => ({
    x: PAD_L + (n > 1 ? (i / (n - 1)) * plotW.value : plotW.value / 2),
    y: baseY - (d.revenue / yMax.value) * (baseY - PAD_T)
  }));
});
const linePath = computed(() => pts.value.map((p, i) => `${i ? 'L' : 'M'}${p.x},${p.y}`).join(''));
const areaPath = computed(() => {
  const p = pts.value;
  if (!p.length) return '';
  return `${linePath.value}L${p[p.length - 1].x},${baseY}L${p[0].x},${baseY}Z`;
});
const yTicks = computed(() => [0, 0.5, 1].map((f) => ({
  v: f,
  y: baseY - f * (baseY - PAD_T),
  label: f === 0 ? '0' : compact.format(yMax.value * f)
})));
const xTicks = computed(() => {
  const n = props.data.length;
  return [0, 7, 14, 21, n - 1].filter((i) => i < n).map((i) => {
    const [, m, d] = props.data[i].date.split('-');
    return { i, x: pts.value[i].x, label: `${Number(m)}.${Number(d)}` };
  });
});
const ariaLabel = computed(() => {
  const total = props.data.reduce((a, d) => a + d.revenue, 0);
  return `최근 ${props.data.length}일 일별 매출 추이, 합계 ${won(total)}원`;
});

function onMove(e) {
  const x = e.clientX - wrap.value.getBoundingClientRect().left - PAD_L;
  const n = props.data.length;
  hover.value = Math.min(n - 1, Math.max(0, Math.round((x / plotW.value) * (n - 1))));
}
</script>

<style scoped>
.rc { position: relative; width: 100%; }
.rc svg { display: block; overflow: visible; }
.rc-grid { stroke: #e7e7e7; stroke-width: 1; }
.rc-tick { font-size: 11px; fill: #666; font-variant-numeric: tabular-nums; }
.rc-area { fill: #257de0; fill-opacity: 0.1; }
.rc-line { fill: none; stroke: #257de0; stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
.rc-cross { stroke: #c2c2c2; stroke-width: 1; }
.rc-dot { fill: #257de0; stroke: #fff; stroke-width: 2; }
.rc-tip {
  position: absolute;
  transform: translate(12px, -50%);
  pointer-events: none;
  background: #fff;
  border: 1px solid rgba(11, 11, 11, 0.1);
  border-radius: 8px;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.08);
  padding: 10px 12px;
  font-size: 12px;
  color: #191919;
  white-space: nowrap;
  z-index: 2;
}
.rc-tip-left { transform: translate(calc(-100% - 12px), -50%); }
.rc-tip-date { color: #666; margin-bottom: 6px; }
.rc-tip-row { display: flex; align-items: center; gap: 6px; }
.rc-tip-row b { margin-left: 4px; font-variant-numeric: tabular-nums; }
.rc-key { width: 10px; height: 2px; background: #257de0; border-radius: 1px; }
.rc-tip-sub { color: #666; margin-top: 4px; padding-left: 16px; }
</style>
