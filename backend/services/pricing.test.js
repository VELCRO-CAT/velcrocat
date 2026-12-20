const test = require('node:test');
const assert = require('node:assert');

const products = { 1: { id: 1, name: '니트', price: 160000 } };
require.cache[require.resolve('../db')] = {
  exports: () => ({ where: (_, id) => ({ first: async () => products[id] }) })
};
const { priceItems } = require('./pricing');

test('정상 주문은 DB 가격과 이름으로 계산한다', async () => {
  const r = await priceItems([{ id: 1, name: '가짜', price: 160000, quantity: 2, color: '네이비' }]);
  assert.equal(r.subtotal, 320000);
  assert.equal(r.items[0].name, '니트');
  assert.equal(r.items[0].color, '네이비');
});

test('가격을 바꿔 보내면 막고 진짜 가격을 알려준다', async () => {
  await assert.rejects(priceItems([{ id: 1, price: 1000, quantity: 1 }]),
    (e) => e.status === 409 && e.prices[1] === 160000);
});

test('없는 상품과 이상한 수량은 막는다', async () => {
  await assert.rejects(priceItems([{ id: 99, price: 1, quantity: 1 }]), { status: 400 });
  for (const quantity of [-1, 0, 0.5, 'abc', undefined]) {
    await assert.rejects(priceItems([{ id: 1, price: 160000, quantity }]), { status: 400 });
  }
});
