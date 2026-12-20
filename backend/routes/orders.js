const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../db');
const { authMiddleware } = require('../middleware/auth');

function safeParse(json, fallback) {
  try { return json ? JSON.parse(json) : fallback; } catch { return fallback; }
}

router.get('/my', authMiddleware, async (req, res) => {
  try {
    // 결제가 확정되지 않은(pending) 주문은 노출하지 않는다 — 단, 무통장입금은 예외.
    // 무통장입금은 PG 결제 시도 없이 바로 주문이 "접수"된 상태라 pending이어도 실제 주문이고,
    // 고객이 계좌 안내를 다시 확인할 수 있어야 한다. 중단된 카드결제 pending만 계속 숨긴다.
    const orders = await db('orders')
      .where('user_id', req.user.id)
      .where(function () {
        this.whereNot('status', 'pending').orWhere('payment_method', 'bank_transfer');
      })
      .orderBy('created_at', 'desc');
    res.json(orders.map(o => ({
      ...o,
      items: safeParse(o.items_json, []),
      shippingAddress: safeParse(o.shipping_address_json, null)
    })));
  } catch (e) {
    console.error('주문 조회 실패:', e);
    res.status(500).json({ error: '주문 내역을 불러오지 못했습니다' });
  }
});

// 비회원 주문조회 (주문번호 + 주문 시 설정한 비밀번호)
router.post('/guest-lookup', async (req, res) => {
  try {
    const { orderNo, password } = req.body;
    if (!orderNo || !password) {
      return res.status(400).json({ error: '주문번호와 비밀번호를 입력해주세요' });
    }
    const order = await db('orders')
      .where('order_no', orderNo)
      .whereNull('user_id')
      .where(function () {
        this.whereNot('status', 'pending').orWhere('payment_method', 'bank_transfer');
      })
      .first();
    if (!order || !order.guest_password) {
      return res.status(404).json({ error: '주문 정보를 찾을 수 없습니다' });
    }
    const valid = await bcrypt.compare(String(password), order.guest_password);
    if (!valid) {
      return res.status(401).json({ error: '주문번호 또는 비밀번호가 일치하지 않습니다' });
    }
    const { guest_password, ...safeOrder } = order;
    res.json({
      ...safeOrder,
      items: safeParse(order.items_json, []),
      shippingAddress: safeParse(order.shipping_address_json, null)
    });
  } catch (e) {
    console.error('비회원 주문조회 실패:', e);
    res.status(500).json({ error: '주문 조회 중 오류가 발생했습니다' });
  }
});

module.exports = router;
