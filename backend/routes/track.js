// 공개 — 방문 기록. 방문자당 하루 1행만 남기고, IP 원문 대신 날마다 바뀌는 익명 해시만 저장.
const express = require('express');
const crypto = require('crypto');
const db = require('../db');

const router = express.Router();
const KST = 9 * 60 * 60 * 1000;
const BOT_RE = /bot|crawl|spider|slurp|yeti|daum(oa)?|preview|facebookexternalhit|headless|lighthouse|curl|wget|python|axios|node-fetch/i;

// ?from= 값 → 유입 경로
const FROM_MAP = {
  blog: 'blog', naverblog: 'blog',
  instagram: 'sns', insta: 'sns', threads: 'sns', sns: 'sns',
  kakao: 'kakao', kakaotalk: 'kakao',
  search: 'search', google: 'search', naver: 'search'
};

function classify(from, referrer, ua) {
  const f = String(from || '').toLowerCase().trim();
  if (FROM_MAP[f]) return FROM_MAP[f];

  let host = '';
  try { host = new URL(String(referrer || '')).hostname.toLowerCase(); } catch {}
  if (host) {
    if (/(^|\.)vcat\.kr$/.test(host)) return 'direct';
    if (/(^|\.)blog\.naver\.com$/.test(host)) return 'blog';
    if (/(^|\.)(instagram\.com|threads\.net|threads\.com)$/.test(host)) return 'sns';
    if (/(^|\.)kakao\.com$/.test(host) || /(^|\.)kakao\./.test(host)) return 'kakao';
    if (/(^|\.)(naver\.com|daum\.net|bing\.com|duckduckgo\.com|yahoo\.com)$/.test(host) || /(^|\.)google\./.test(host)) return 'search';
    return 'other';
  }
  // 인앱 브라우저는 referrer를 안 보내는 경우가 많아 UA로 보완
  if (/KAKAOTALK/i.test(ua)) return 'kakao';
  if (/Instagram|Barcelona/i.test(ua)) return 'sns';
  return 'direct';
}

router.post('/', async (req, res) => {
  res.status(204).end(); // 방문자 화면을 기다리게 하지 않음 — 기록은 응답 후 처리
  try {
    const ua = String(req.get('user-agent') || '');
    if (!ua || BOT_RE.test(ua)) return;
    const path = String(req.body?.path || '/').slice(0, 255);
    if (path.startsWith('/admin')) return;

    const day = new Date(Date.now() + KST).toISOString().slice(0, 10);
    const secret = process.env.JWT_SECRET || 'vcat-visit';
    const visitor = crypto.createHash('sha256').update(`${day}|${req.ip}|${ua}|${secret}`).digest('hex').slice(0, 32);

    if (await db('visits').where('day', day).where('visitor', visitor).first()) return;
    await db('visits').insert({ day, visitor, source: classify(req.body?.from, req.body?.referrer, ua), path });
  } catch (e) {
    // 같은 방문자가 동시에 두 번 들어온 경우 unique 충돌 — 무시
    if (!/unique|duplicate/i.test(e.message)) console.error('[track]', e.message);
  }
});

router.classify = classify; // self-check용
module.exports = router;
