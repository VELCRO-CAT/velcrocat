const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// 단계 이동: 다음이면 오른쪽에서, 이전이면 왼쪽에서 들어온다
export function slideIn(el, forward = true) {
  if (!el?.animate || calm()) return;
  const parent = el.parentElement;
  parent.style.overflowX = 'clip'; // 움직이는 동안 가로 스크롤 방지
  el.animate(
    [{ transform: `translateX(${forward ? 64 : -64}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }],
    { duration: 280, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
  ).finished.catch(() => {}).then(() => { parent.style.overflowX = ''; });
}

// 버튼 눌림: 누르면 살짝 작아지고, 떼면 튕기듯 돌아온다 (쇼핑몰 화면만, 줄 전체가 눌리는 메뉴·탭은 제외)
const PRESSABLE = 'button, a.v-btn, a[class*="-btn"], a[class*="btn-"]';
const SKIP = ':disabled, .detail-tab, .hamburger, .hamburger-btn, [class*="drawer-"], [class*="mypage-mobile"], [class*="mypage-sidebar"], .lang-switcher-item';
export function installPressEffect() {
  let el = null, rect, down;
  addEventListener('pointerdown', (e) => {
    const target = e.button === 0 && e.target.closest?.(PRESSABLE);
    if (!target || target.matches(SKIP) || location.pathname.startsWith('/admin') || calm()) return;
    el = target;
    rect = el.getBoundingClientRect();
    const scale = Math.max(0.94, 1 - 12 / rect.width);
    down = el.animate({ scale: [1, scale] }, { duration: 90, easing: 'ease-out', fill: 'forwards' });
    down.to = scale;
  }, { passive: true });
  const release = (e) => {
    if (!el) return;
    const pressed = el;
    el = null;
    down.cancel();
    pressed.animate({ scale: [down.to, 1] }, { duration: 320, easing: 'cubic-bezier(0.34, 2.2, 0.64, 1)' });
    // 작아진 만큼 가장자리를 벗어나 클릭이 빠지는 것을 보정
    const inside = e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
    if (e.type === 'pointerup' && inside && !pressed.contains(e.target)) pressed.click();
  };
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);
}
