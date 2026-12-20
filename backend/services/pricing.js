const db = require('../db');

function fail(status, message, extra) {
  return Object.assign(new Error(message), { status, ...extra });
}

// 손님 브라우저가 보낸 가격·상품명은 믿지 않고 DB 값으로 바꾼다.
// 장바구니에 담은 뒤 가격이 바뀌었으면, 화면과 다른 금액이 결제되지 않게 409로 새 가격을 알려준다.
async function priceItems(items) {
  const priced = [];
  const changed = {};
  for (const item of items) {
    const id = Number(item?.id);
    const quantity = Number(item?.quantity);
    if (!Number.isSafeInteger(id) || id <= 0 || !Number.isSafeInteger(quantity) || quantity <= 0) {
      throw fail(400, '주문 상품 정보가 올바르지 않습니다');
    }
    const product = await db('products').where('id', id).first();
    if (!product) {
      throw fail(400, '판매가 끝난 상품이 있습니다. 장바구니에서 빼고 다시 주문해주세요.');
    }
    const price = Number(product.price);
    if (Number(item.price) !== price) changed[id] = price;
    priced.push({ ...item, id, quantity, name: product.name, price });
  }
  if (Object.keys(changed).length) {
    throw fail(409, '상품 가격이 바뀌었습니다. 새 금액을 확인하고 다시 결제해주세요.', { prices: changed });
  }
  return { items: priced, subtotal: priced.reduce((sum, i) => sum + i.price * i.quantity, 0) };
}

module.exports = { priceItems };
