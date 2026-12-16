const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const db = require('../db');
const { adminMiddleware, superAdminMiddleware, SUPER_ADMIN_EMAIL } = require('../middleware/auth');
const { toExpiryDate } = require('../services/coupons');
const { applyOrderPaid } = require('../services/orderFulfillment');

// 최고 관리자 전용 로그인 (아이디/비밀번호 방식) — 이 계정(SUPER_ADMIN_EMAIL) 하나에 로그인
// 수단이 2개 있는 것. 이 계정만 다른 회원에게 관리자 권한을 주고 뺏을 수 있음
// (승격된 회원은 role=admin이어도 superAdminMiddleware에서 이메일이 안 맞아 거부됨).
// 승격된 일반/카카오/네이버 회원은 각자 평소 로그인으로 /admin 접근.
// 아이디/비밀번호는 .env에 설정 (SUPER_ADMIN_USERNAME / SUPER_ADMIN_PASSWORD, _2)

router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  const matchesAccount1 = username === process.env.SUPER_ADMIN_USERNAME && password === process.env.SUPER_ADMIN_PASSWORD;
  const matchesAccount2 = username === process.env.SUPER_ADMIN_USERNAME2 && password === process.env.SUPER_ADMIN_PASSWORD2;
  if (!matchesAccount1 && !matchesAccount2) {
    return res.status(401).json({ error: '아이디 또는 비밀번호가 올바르지 않습니다' });
  }

  const admin = await db('users').where('email', SUPER_ADMIN_EMAIL).first();
  if (!admin) return res.status(404).json({ error: '관리자 계정이 없습니다' });

  const token = jwt.sign(
    { id: admin.id, role: 'admin' },
    process.env.JWT_SECRET || 'osakamarket_secret',
    { expiresIn: '7d' }
  );
  res.json({ token, user: { id: admin.id, name: admin.name, email: admin.email, role: admin.role, username } });
});

// 회원 관리자 권한 부여/해제 — 최고 관리자만 가능
router.patch('/users/:id/role', superAdminMiddleware, async (req, res) => {
  const { role } = req.body;
  if (!['admin', 'user'].includes(role)) {
    return res.status(400).json({ error: '잘못된 권한 값입니다' });
  }
  const target = await db('users').where('id', req.params.id).first();
  if (!target) return res.status(404).json({ error: '회원을 찾을 수 없습니다' });
  await db('users').where('id', req.params.id).update({ role });
  res.json({ success: true });
});

// 대시보드 집계 — 로컬 JSON DB와 Postgres 양쪽에서 돌도록 SQL 집계 대신 JS로 계산.
// shortcut: 주문 전체를 메모리로 읽음. 주문이 수만 건을 넘으면 SQL GROUP BY로 바꿀 것.
router.get('/dashboard', adminMiddleware, async (req, res) => {
  const [orders, users, products, inquiries, visits] = await Promise.all([
    db('orders').select('order_no', 'user_name', 'items_json', 'total', 'status', 'shipping_status', 'payment_method', 'created_at'),
    db('users').where('role', 'user').select('created_at'),
    db('products').select('id', 'name', 'stock'),
    db('inquiries').select('status'),
    // 방문 기록 테이블이 아직 없더라도 대시보드는 떠야 함
    Promise.resolve(db('visits').select('day', 'source')).catch(() => [])
  ]);

  const DAY = 24 * 60 * 60 * 1000;
  const KST = 9 * 60 * 60 * 1000;
  const now = Date.now();
  const ts = (d) => new Date(d).getTime();
  const dayKey = (t) => new Date(t + KST).toISOString().slice(0, 10);
  const inRange = (d, fromDaysAgo, toDaysAgo) => ts(d) > now - fromDaysAgo * DAY && ts(d) <= now - toDaysAgo * DAY;

  const live = orders.filter((o) => o.status !== 'cancelled');
  const paid = orders.filter((o) => o.status === 'paid');
  const sum = (list) => list.reduce((a, o) => a + (Number(o.total) || 0), 0);

  const daily = [];
  const byDay = {};
  for (let i = 29; i >= 0; i--) {
    const row = { date: dayKey(now - i * DAY), revenue: 0, orders: 0, visitors: 0 };
    byDay[row.date] = row;
    daily.push(row);
  }
  for (const o of live) {
    const row = byDay[dayKey(ts(o.created_at))];
    if (!row) continue;
    row.orders += 1;
    if (o.status === 'paid') row.revenue += Number(o.total) || 0;
  }

  // 방문자: 행 하나 = 그날의 방문자 1명. 최근 30일 / 그 이전 30일, 유입 경로
  const today = dayKey(now);
  const from30 = dayKey(now - 29 * DAY);
  const from60 = dayKey(now - 59 * DAY);
  // 화면에는 블로그/SNS/카카오/직접만 — 검색·기타는 직접으로 합산 (원본 분류는 visits에 그대로 보관)
  const sources = { blog: 0, sns: 0, kakao: 0, direct: 0 };
  let visitorsPrev = 0;
  for (const v of visits || []) {
    if (v.day >= from30) {
      if (byDay[v.day]) byDay[v.day].visitors += 1;
      sources[v.source in sources ? v.source : 'direct'] += 1;
    } else if (v.day >= from60) visitorsPrev += 1;
  }

  const shipping = { preparing: 0, shipping: 0, delivered: 0 };
  for (const o of paid) {
    const s = o.shipping_status || 'preparing';
    if (s in shipping) shipping[s] += 1;
  }

  const productName = Object.fromEntries(products.map((p) => [String(p.id), p.name]));
  const top = {};
  for (const o of paid.filter((o) => inRange(o.created_at, 30, 0))) {
    let items = [];
    try { items = JSON.parse(o.items_json || '[]'); } catch {}
    for (const it of items) {
      const qty = Number(it.quantity) || 0;
      if (!qty) continue;
      const key = String(it.id ?? it.name);
      top[key] ??= { name: it.name || productName[key] || `상품 #${key}`, qty: 0 };
      top[key].qty += qty;
    }
  }

  res.json({
    daily,
    period: {
      revenue: sum(paid.filter((o) => inRange(o.created_at, 30, 0))),
      revenuePrev: sum(paid.filter((o) => inRange(o.created_at, 60, 30))),
      orders: live.filter((o) => inRange(o.created_at, 30, 0)).length,
      ordersPrev: live.filter((o) => inRange(o.created_at, 60, 30)).length,
      newUsers: users.filter((u) => inRange(u.created_at, 30, 0)).length,
      newUsersPrev: users.filter((u) => inRange(u.created_at, 60, 30)).length
    },
    totals: {
      revenue: sum(paid),
      users: users.length,
      products: products.length
    },
    visitors: {
      today: byDay[today]?.visitors || 0,
      period: daily.reduce((a, d) => a + d.visitors, 0),
      periodPrev: visitorsPrev,
      sources
    },
    shipping,
    todo: {
      awaitingDeposit: orders.filter((o) => o.status === 'pending' && o.payment_method === 'bank_transfer').length,
      toShip: shipping.preparing,
      unreadInquiries: inquiries.filter((q) => q.status === 'unread').length,
      lowStock: products.filter((p) => Number(p.stock) <= 3).length
    },
    topProducts: Object.values(top).sort((a, b) => b.qty - a.qty).slice(0, 5),
    recentOrders: [...orders]
      .sort((a, b) => ts(b.created_at) - ts(a.created_at))
      .slice(0, 6)
      .map(({ items_json, ...o }) => o)
  });
});

// 문의 목록 조회
router.get('/inquiries', adminMiddleware, async (req, res) => {
  const inquiries = await db('inquiries').orderBy('created_at', 'desc');
  res.json(inquiries);
});

// 문의 읽음 처리 + 해당 알림도 읽음 처리
router.patch('/inquiries/:id/read', adminMiddleware, async (req, res) => {
  await db('inquiries').where('id', req.params.id).update({ status: 'read' });
  // 해당 문의의 알림도 읽음 처리
  await db('notifications').where('type', 'inquiry').where('reference_id', String(req.params.id)).update({ is_read: true });
  res.json({ message: '읽음 처리되었습니다' });
});

router.get('/orders', adminMiddleware, async (req, res) => {
  const orders = await db('orders').orderBy('created_at', 'desc');
  res.json(orders.map(({ guest_password, ...o }) => ({
    ...o,
    items: JSON.parse(o.items_json),
    shippingAddress: o.shipping_address_json ? JSON.parse(o.shipping_address_json) : null
  })));
});

// 결제 상태(pending/paid/cancelled) 변경 — 배송 진행 상태는 /orders/:id/shipping-status에서 별도 관리.
router.patch('/orders/:id/status', adminMiddleware, async (req, res) => {
  if (!['pending', 'paid', 'cancelled'].includes(req.body.status)) {
    return res.status(400).json({ error: '잘못된 상태 값입니다' });
  }
  const before = await db('orders').where('id', req.params.id).first();
  await db('orders').where('id', req.params.id).update({ status: req.body.status });

  // pending → paid 전환은 (보통 무통장입금을 관리자가 눈으로 확인하고 수동으로 올리는 경우) PG
  // notify가 자동으로 하는 재고 차감/쿠폰 소진/확인 메일을 여기서도 똑같이 해줘야 한다 —
  // 안 그러면 "결제완료"로 바꿔도 재고가 그대로 남고 쿠폰도 안 닳는다.
  if (before && before.status === 'pending' && req.body.status === 'paid') {
    await applyOrderPaid(before);
  }

  // 결제 완료된 주문을 취소로 바꾸면 쿠폰도 재고와 대칭으로 복구한다.
  // paid였던 주문만 복구 대상 — pending/다른 상태에선 애초에 소진(used_count 증가)된 적이 없다.
  if (before && before.status === 'paid' && req.body.status === 'cancelled' && before.coupon_code) {
    try {
      await db('coupons').where('code', before.coupon_code).update({ used_count: db.raw('GREATEST(used_count - 1, 0)') });
    } catch (e) {
      console.error('[admin] 쿠폰 복구 실패', before.coupon_code, e.message);
    }
  }

  const order = await db('orders').where('id', req.params.id).first();
  res.json(order);
});

// 배송 진행 상태 — 결제완료(paid) 주문에서만 의미가 있지만 값 자체는 항상 바꿀 수 있게 둔다
// (관리자가 실수로 되돌리고 싶을 수도 있으니 굳이 status로 막지 않는다).
router.patch('/orders/:id/shipping-status', adminMiddleware, async (req, res) => {
  if (!['preparing', 'shipping', 'delivered'].includes(req.body.shipping_status)) {
    return res.status(400).json({ error: '잘못된 배송 상태 값입니다' });
  }
  await db('orders').where('id', req.params.id).update({ shipping_status: req.body.shipping_status });
  const order = await db('orders').where('id', req.params.id).first();
  res.json(order);
});

router.delete('/orders/:id', adminMiddleware, async (req, res) => {
  const count = await db('orders').where('id', req.params.id).del();
  if (!count) return res.status(404).json({ error: '주문을 찾을 수 없습니다' });
  res.json({ message: '삭제되었습니다' });
});

router.delete('/inquiries/:id', adminMiddleware, async (req, res) => {
  const count = await db('inquiries').where('id', req.params.id).del();
  if (!count) return res.status(404).json({ error: '문의를 찾을 수 없습니다' });
  res.json({ message: '삭제되었습니다' });
});

// 알림 목록 (읽지 않은 것만)
router.get('/notifications', adminMiddleware, async (req, res) => {
  const notifications = await db('notifications').orderBy('created_at', 'desc');
  const unread = notifications.filter(n => !n.is_read);
  res.json({ notifications: unread, total: notifications.length });
});

// 알림 전체 읽음 처리 (반드시 :id 라우트보다 위에)
router.patch('/notifications/read-all', adminMiddleware, async (req, res) => {
  await db('notifications').where('is_read', false).update({ is_read: true });
  res.json({ message: '전체 읽음 처리되었습니다' });
});

// 알림 개별 읽음 처리
router.patch('/notifications/:id/read', adminMiddleware, async (req, res) => {
  await db('notifications').where('id', req.params.id).update({ is_read: true });
  res.json({ message: '읽음 처리되었습니다' });
});

router.get('/users', adminMiddleware, async (req, res) => {
  const users = await db('users').select('id', 'name', 'email', 'role', 'created_at', 'kakao_id', 'naver_id');
  res.json(users);
});

router.get('/products', adminMiddleware, async (req, res) => {
  res.json(await db('products').orderBy('id', 'desc'));
});

// products 테이블의 실제 컬럼만 골라 반환 (잉여 필드/id/timestamps 제거)
async function pickProductColumns(body) {
  const info = await db('products').columnInfo();
  const cols = Object.keys(info);
  const out = {};
  for (const c of cols) {
    if (c === 'id' || c === 'created_at' || c === 'updated_at') continue;
    if (body[c] !== undefined) out[c] = body[c];
  }
  return out;
}

// 기존가: 빈 값은 null(할인 표시 없음), 판매가보다 낮거나 같으면 거절
function checkOriginalPrice(data) {
  if (data.original_price === undefined) return null;
  if (!data.original_price) { data.original_price = null; return null; }
  const original = Number(data.original_price);
  if (!Number.isInteger(original) || original <= Number(data.price)) return '기존가는 판매가보다 큰 금액이어야 합니다';
  data.original_price = original;
  return null;
}

router.post('/products', adminMiddleware, async (req, res) => {
  try {
    const data = await pickProductColumns(req.body);
    const priceError = checkOriginalPrice(data);
    if (priceError) return res.status(400).json({ error: priceError });
    const [{ id }] = await db('products').insert(data).returning('id');
    const product = await db('products').where('id', id).first();
    res.status(201).json(product);
  } catch (e) {
    console.error('[admin POST /products]', e.message);
    res.status(500).json({ error: '상품 추가에 실패했습니다' });
  }
});

router.put('/products/:id', adminMiddleware, async (req, res) => {
  try {
    const data = await pickProductColumns(req.body);
    const priceError = checkOriginalPrice(data);
    if (priceError) return res.status(400).json({ error: priceError });
    await db('products').where('id', req.params.id).update(data);
    const product = await db('products').where('id', req.params.id).first();
    if (!product) return res.status(404).json({ error: '상품을 찾을 수 없습니다' });
    res.json(product);
  } catch (e) {
    console.error('[admin PUT /products]', e.message);
    res.status(500).json({ error: '상품 수정에 실패했습니다' });
  }
});

router.delete('/products/:id', adminMiddleware, async (req, res) => {
  const count = await db('products').where('id', req.params.id).del();
  if (!count) return res.status(404).json({ error: '상품을 찾을 수 없습니다' });
  res.json({ message: '삭제되었습니다' });
});

// 쿠폰 관리
router.get('/coupons', adminMiddleware, async (req, res) => {
  const coupons = await db('coupons').orderBy('created_at', 'desc');
  res.json(coupons);
});

router.post('/coupons', adminMiddleware, async (req, res) => {
  try {
    const { code, discountType, discountValue, minOrderAmount, maxDiscountAmount, expiresAt, usageLimit } = req.body;
    if (!code || !String(code).trim()) return res.status(400).json({ error: '쿠폰 코드를 입력해주세요' });
    if (!['FIXED', 'PERCENT'].includes(discountType)) return res.status(400).json({ error: '할인 유형이 올바르지 않습니다' });
    const value = Number(discountValue);
    if (!Number.isFinite(value) || value <= 0) return res.status(400).json({ error: '할인 값이 올바르지 않습니다' });
    // 이미 지난 날짜로는 쿠폰을 만들 수 없다 — 만들자마자 못 쓰는 쿠폰이 생기지 않게
    const expiry = expiresAt ? toExpiryDate(expiresAt) : null;
    if (expiry && expiry.getTime() <= Date.now()) {
      return res.status(400).json({ error: '유효기간이 이미 지난 날짜입니다. 오늘 이후 날짜를 골라주세요.' });
    }

    const normalizedCode = String(code).trim().toUpperCase();
    const existing = await db('coupons').where('code', normalizedCode).first();
    if (existing) return res.status(409).json({ error: '이미 존재하는 쿠폰 코드입니다' });

    const [{ id }] = await db('coupons').insert({
      code: normalizedCode,
      discount_type: discountType,
      discount_value: value,
      min_order_amount: minOrderAmount !== undefined && minOrderAmount !== '' ? Number(minOrderAmount) : null,
      max_discount_amount: maxDiscountAmount !== undefined && maxDiscountAmount !== '' ? Number(maxDiscountAmount) : null,
      expires_at: expiry,
      usage_limit: usageLimit !== undefined && usageLimit !== '' ? Number(usageLimit) : null,
      used_count: 0,
      is_active: true
    }).returning('id');
    const coupon = await db('coupons').where('id', id).first();
    res.status(201).json(coupon);
  } catch (e) {
    console.error('[admin POST /coupons]', e.message);
    res.status(500).json({ error: '쿠폰 생성에 실패했습니다' });
  }
});

router.patch('/coupons/:id', adminMiddleware, async (req, res) => {
  try {
    const existing = await db('coupons').where('id', req.params.id).first();
    if (!existing) return res.status(404).json({ error: '쿠폰을 찾을 수 없습니다' });

    const data = {};
    if (req.body.discountType !== undefined) {
      if (!['FIXED', 'PERCENT'].includes(req.body.discountType)) return res.status(400).json({ error: '할인 유형이 올바르지 않습니다' });
      data.discount_type = req.body.discountType;
    }
    if (req.body.discountValue !== undefined) {
      const value = Number(req.body.discountValue);
      if (!Number.isFinite(value) || value <= 0) return res.status(400).json({ error: '할인 값이 올바르지 않습니다' });
      data.discount_value = value;
    }
    if (req.body.minOrderAmount !== undefined) data.min_order_amount = req.body.minOrderAmount === '' ? null : Number(req.body.minOrderAmount);
    if (req.body.maxDiscountAmount !== undefined) data.max_discount_amount = req.body.maxDiscountAmount === '' ? null : Number(req.body.maxDiscountAmount);
    if (req.body.usageLimit !== undefined) data.usage_limit = req.body.usageLimit === '' ? null : Number(req.body.usageLimit);
    if (req.body.expiresAt !== undefined) {
      const expiry = req.body.expiresAt ? toExpiryDate(req.body.expiresAt) : null;
      if (expiry && expiry.getTime() <= Date.now()) {
        return res.status(400).json({ error: '유효기간이 이미 지난 날짜입니다. 오늘 이후 날짜를 골라주세요.' });
      }
      data.expires_at = expiry;
    }
    if (req.body.isActive !== undefined) data.is_active = !!req.body.isActive;

    await db('coupons').where('id', req.params.id).update(data);
    const coupon = await db('coupons').where('id', req.params.id).first();
    res.json(coupon);
  } catch (e) {
    console.error('[admin PATCH /coupons]', e.message);
    res.status(500).json({ error: '쿠폰 수정에 실패했습니다' });
  }
});

router.delete('/coupons/:id', adminMiddleware, async (req, res) => {
  const count = await db('coupons').where('id', req.params.id).del();
  if (!count) return res.status(404).json({ error: '쿠폰을 찾을 수 없습니다' });
  res.json({ message: '삭제되었습니다' });
});

module.exports = router;
