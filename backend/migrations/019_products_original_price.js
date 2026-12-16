// 할인 전 기존가. 비어 있으면 할인 표시를 하지 않는다.
// 현재 할인 중인 상품의 기존가를 함께 채운다: [기존가, 현재 판매가, 상품 id]
const SALES = [
  [189000, 128000, [3, 17, 18, 19, 20, 21]],
  [228000, 160000, [2, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]],
  [160000, 89000, [40, 41]],
  [156000, 63000, [35, 36, 37]],
  [97000, 48000, [34]],
  [92000, 48000, [33]]
];

exports.up = async function(knex) {
  if (await knex.schema.hasColumn('products', 'original_price')) return;
  await knex.schema.alterTable('products', (t) => t.integer('original_price'));
  for (const [original, price, ids] of SALES) {
    // 판매가가 이미 바뀐 상품은 건드리지 않음
    await knex('products').whereIn('id', ids).where('price', price).update({ original_price: original });
  }
};

exports.down = async function(knex) {
  if (await knex.schema.hasColumn('products', 'original_price')) {
    await knex.schema.alterTable('products', (t) => t.dropColumn('original_price'));
  }
};
