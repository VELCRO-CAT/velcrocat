// 소수점은 버려서 실제보다 큰 할인율로 보이지 않게 한다. 할인이 아니면 0.
export function discountPercent(original, price) {
  const o = Number(original), p = Number(price);
  return o > p && p > 0 ? Math.floor(((o - p) * 100) / o) : 0;
}
