import { ref, watch, onUnmounted } from 'vue';

// 숫자가 바뀌면 새 숫자까지 이어서 올라가거나 내려가게 보여준다. 처음 값은 바로 표시
export function useCountUp(source, duration = 400) {
  const shown = ref(source() || 0);
  let frame;
  watch(source, (to, before) => {
    cancelAnimationFrame(frame);
    const from = shown.value;
    if (!before || !to || document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      shown.value = to || 0;
      return;
    }
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, Math.max(0, (now - start) / duration));
      shown.value = Math.round(from + (to - from) * (1 - (1 - p) ** 3));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  });
  onUnmounted(() => cancelAnimationFrame(frame));
  return shown;
}
