// ═══════════════════════════════════════════════════════════════
// marketing.js  v2.0 — نظام التسويق الكامل (احترافي)
// POST { action, ...data }
//
// عام (بدون صلاحية): abandoned_cart | referral_create | referral_check |
//                     referral_use | track
// أدمن (يتطلب x-admin-secret أو x-admin-token):
//   send_campaign | campaign_history | flash_sale_create | flash_sale_list |
//   flash_sale_end | analytics | referral_leaderboard |
//   abandoned_cart_list | resend_abandoned_email | segment_count
// ═══════════════════════════════════════════════════════════════

const FB_PROJECT = () => process.env.FIREBASE_PROJECT_ID || 'nextor-store';
const FB_KEY     = () => process.env.FIREBASE_API_KEY    || '';
const FB_BASE    = () => `https://firestore.googleapis.com/v1/projects/${FB_PROJECT()}/databases/(default)/documents`;
const fbHelper   = require('./firebase-admin-helper');
const { requireAdmin } = require('./auth-helper');
const emailService = require('./email-service');
const { withSentry } = require('./sentry-init');
const { getClientIp } = require('./request-helper');
const SITE_URL   = () => process.env.SITE_URL || 'https://nextorstore.netlify.app';

// ── تحقق مدخلات الإجراءات العامة (بدون صلاحية) ─────────────────────
const EMAIL_RE   = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/;
const CODE_RE    = /^[A-Z0-9]{4,24}$/;
const SESSION_RE = /^[A-Za-z0-9_-]{1,64}$/;
const EVENT_RE   = /^[A-Za-z0-9_:.-]{1,40}$/;
function cleanText(v, max) { return String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f<>]/g, ' ').trim().slice(0, max); }
function cleanEmailOf(v) {
  const e = String(v || '').trim().toLowerCase();
  return (e.length <= 254 && EMAIL_RE.test(e)) ? e : '';
}
// حد معدّل: الإجراءات العامة كانت بلا أي حد (يُساء استخدامها كمرسل رسائل مزعجة وتخزين مجاني)
async function allow(bucket, id, max, windowSec, failClosed) {
  const r = await fbHelper.checkRateLimit(bucket, id, max, windowSec, { failClosed: failClosed !== false });
  return !!(r && r.allowed);
}

function cors(o) {
  return { 'Access-Control-Allow-Origin': fbHelper.safeOrigin(o), 'Access-Control-Allow-Headers':'Content-Type, x-admin-secret, x-admin-token', 'Access-Control-Allow-Methods':'POST,GET,OPTIONS', 'Content-Type':'application/json;charset=utf-8' };
}

const ADMIN_ACTIONS = new Set([
  'referral_use', // كان عاماً: أي زائر يرفع أرباح أي كود بمبلغ يختاره ويرسل بريداً لصاحبه
  'send_campaign', 'campaign_history', 'flash_sale_create', 'flash_sale_list',
  'flash_sale_end', 'analytics', 'referral_leaderboard',
  'abandoned_cart_list', 'resend_abandoned_email', 'segment_count',
]);

async function handleRequest(event) {
  const origin = event.headers?.origin || '*';
  const h = cors(origin);
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: h, body: '' };
  if (event.httpMethod === 'GET') return ok(h, { status: 'ok', message: 'Marketing function is available' });

  let body;
  try { body = JSON.parse(event.body || '{}'); } catch { return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'Bad JSON' }) }; }

  const { action } = body;

  // ── حماية موحّدة لكل الإجراءات الإدارية (RBAC حقيقي — لا مفتاح افتراضي مكشوف) ──
  let auth = null;
  if (ADMIN_ACTIONS.has(action)) {
    auth = await requireAdmin(event, ['super_admin', 'manager']);
    if (!auth.ok) {
      return { statusCode: auth.error === 'insufficient_role' ? 403 : 401, headers: h, body: JSON.stringify({ error: auth.error || 'Unauthorized' }) };
    }
  }

  // ── 1. Abandoned Cart Recovery ──────────────────────
  if (action === 'abandoned_cart') {
    const { cartItems, cartTotal, sessionId } = body;
    const email = cleanEmailOf(body.email);
    if (!email || !Array.isArray(cartItems) || !cartItems.length) return ok(h, { saved: false });

    // 🛡️ هذا الإجراء يرسل بريداً لأي عنوان يكتبه المتصل: بدون حدود كان يحوّل المتجر لمرسل
    // رسائل مزعجة (إغراق صندوق ضحية + إضرار بسمعة نطاق المتجر + استهلاك حصة Resend).
    if (!(await allow('mkt-abandoned-ip', getClientIp(event), 5, 3600))) {
      return { statusCode: 429, headers: h, body: JSON.stringify({ error: 'Too many requests' }) };
    }
    // رسالة واحدة لكل عنوان بكل 24 ساعة (بصمت: العميل الحقيقي لا يهمه التكرار)
    if (!(await allow('mkt-abandoned-email', email, 1, 86400))) return ok(h, { saved: false, throttled: true });

    const items = cartItems.slice(0, 20).map((it) => ({
      id: cleanText(it && it.id, 40),
      name: cleanText(it && it.name, 80) || 'منتج',
      priceUSD: Math.max(0, Math.min(100000, Number(it && it.priceUSD) || 0)),
      quantity: Math.max(1, Math.min(50, parseInt(it && it.quantity, 10) || 1)),
    }));
    // الإجمالي يُحسب بالسيرفر (العميل كان يرسله نصاً "12.345 د.ب" فيظهر "$NaN" بالبريد)
    const totalUSD = +items.reduce((sum, it) => sum + it.priceUSD * it.quantity, 0).toFixed(2);
    const id = SESSION_RE.test(String(sessionId || '')) ? String(sessionId) : Date.now().toString(36);
    await fsSet(`marketing/abandoned_${id}`, {
      email, cartItems: JSON.stringify(items), cartTotal: cleanText(cartTotal, 40), totalUSD,
      status: 'pending', createdAt: new Date().toISOString(), ts: Date.now(), recoveryEmailsSent: 1,
    });
    await sendAbandonedCartEmail(email, items, totalUSD, id);
    return ok(h, { saved: true });
  }

  // ── 2. Referral System ──────────────────────────────
  if (action === 'referral_create') {
    const email = cleanEmailOf(body.email);
    if (!email) return ok(h, { error: 'Missing or invalid email' });
    if (!(await allow('mkt-ref-create', getClientIp(event), 5, 3600))) {
      return { statusCode: 429, headers: h, body: JSON.stringify({ error: 'Too many requests' }) };
    }
    const code = 'NXT' + email.split('@')[0].toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5) + Math.random().toString(36).substr(2,3).toUpperCase();
    await fsSet(`referrals/${code}`, { code, ownerEmail: email, uses: 0, earnings: 0, discount: 15, createdAt: new Date().toISOString() });
    return ok(h, { code, discount: 15, link: `${SITE_URL()}/?ref=${code}` });
  }

  if (action === 'referral_check') {
    const code = String(body.code || '').trim().toUpperCase();
    if (!CODE_RE.test(code)) return ok(h, { valid: false });
    if (!(await allow('mkt-ref-check', getClientIp(event), 60, 60, false))) {
      return { statusCode: 429, headers: h, body: JSON.stringify({ error: 'Too many requests' }) };
    }
    const ref = await fsGet(`referrals/${code}`);
    if (!ref) return ok(h, { valid: false });
    // 🔒 لا نُرجِع ownerEmail أبداً (كان يكشف بريد صاحب أي كود إحالة لكل من يعرفه/يخمّنه)
    return ok(h, { valid: true, discount: ref.discount || 15 });
  }

  if (action === 'referral_use') {
    const code = String(body.code || '').trim().toUpperCase();
    const { buyerEmail, orderId } = body;
    const amount = Number(body.amount);
    if (!CODE_RE.test(code) || !(amount >= 0 && amount <= 100000)) return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'Invalid code or amount' }) };
    const ref = await fsGet(`referrals/${code}`);
    if (!ref) return ok(h, { error: 'Invalid code' });
    await fsPatch(`referrals/${code}`, { uses: (ref.uses||0)+1, earnings: ((ref.earnings||0)+amount*0.05) });
    await sendReferralNotification(ref.ownerEmail, buyerEmail, amount);
    return ok(h, { success: true, discount: ref.discount });
  }

  // ── 3. Email Campaign (احترافي: تقسيم + سجل حملات) ──
  if (action === 'send_campaign') {
    const { subject, html, text, segment } = body;
    if (!subject || !html) return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'subject and html are required' }) };

    const emails = await getEmailList(segment || 'all');
    const batch = emails.slice(0, 500); // حد Netlify Function الزمني — للحملات الأكبر استخدم Scheduled Functions
    let sent = 0;
    for (const email of batch) {
      await sendEmail(email, subject, html, text);
      sent++;
    }

    const campaignId = 'CMP_' + Date.now();
    await fsSet(`campaigns/${campaignId}`, {
      campaignId, subject, segment: segment || 'all',
      sentCount: sent, totalRecipients: emails.length,
      sentBy: auth.email, sentAt: new Date().toISOString(),
    });

    return ok(h, { sent, total: emails.length, campaignId, truncated: emails.length > 500 });
  }

  if (action === 'campaign_history') {
    const campaigns = await fsQueryAll('campaigns');
    campaigns.sort((a,b) => (b.sentAt||'').localeCompare(a.sentAt||''));
    return ok(h, { campaigns: campaigns.slice(0, 100) });
  }

  if (action === 'segment_count') {
    const [all, recent, highValue, abandoned, referrers] = await Promise.all([
      getEmailList('all'), getEmailList('recent30'), getEmailList('highvalue'),
      getEmailList('abandoned'), getEmailList('referrers'),
    ]);
    return ok(h, { all: all.length, recent30: recent.length, highvalue: highValue.length, abandoned: abandoned.length, referrers: referrers.length });
  }

  // ── 4. Track Event ──────────────────────────────────
  if (action === 'track') {
    const { event: ev, data, sessionId } = body;
    if (!EVENT_RE.test(String(ev || ''))) return ok(h, { tracked: false });
    if (!(await allow('mkt-track', getClientIp(event), 120, 60, false))) return ok(h, { tracked: false });
    let dataStr = '{}';
    try { dataStr = JSON.stringify(data || {}).slice(0, 2000); } catch (_) {}
    await fsSet(`analytics_events/${Date.now()}_${Math.random().toString(36).substr(2,4)}`, {
      event: String(ev), email: cleanEmailOf(body.email), data: dataStr,
      sessionId: SESSION_RE.test(String(sessionId || '')) ? String(sessionId) : '', ts: Date.now(), date: new Date().toISOString().slice(0,10)
    });
    return ok(h, { tracked: true });
  }

  // ── 5. Flash Sale (إدارة كاملة) ─────────────────────
  if (action === 'flash_sale_create') {
    const { productIds, discount, endsAt, label } = body;
    const saleId = 'SALE_' + Date.now();
    await fsSet(`flash_sales/${saleId}`, { saleId, productIds: JSON.stringify(productIds||[]), discount, endsAt, label: label||'فلاش سيل', active: true, createdBy: auth.email, createdAt: new Date().toISOString() });
    return ok(h, { saleId, active: true });
  }

  if (action === 'flash_sale_get') {
    const sales = await fsQuery('flash_sales', 'active', '==', true);
    const now = Date.now();
    const activeSales = sales
      .filter(s => !s.endsAt || new Date(s.endsAt).getTime() > now)
      // حقول العرض فقط: الكائن الكامل كان يكشف بريد الأدمن (createdBy/endedBy) لكل زائر
      .map(s => ({ saleId: s.saleId, productIds: s.productIds, discount: s.discount, endsAt: s.endsAt, label: s.label }));
    return ok(h, { sales: activeSales });
  }

  if (action === 'flash_sale_list') {
    const sales = await fsQueryAll('flash_sales');
    sales.sort((a,b) => (b.createdAt||'').localeCompare(a.createdAt||''));
    return ok(h, { sales: sales.slice(0, 100) });
  }

  if (action === 'flash_sale_end') {
    const { saleId } = body;
    if (!saleId) return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'saleId required' }) };
    await fsPatch(`flash_sales/${saleId}`, { active: false, endedBy: auth.email, endedAt: new Date().toISOString() });
    return ok(h, { success: true });
  }

  // ── 6. Referral Leaderboard ─────────────────────────
  if (action === 'referral_leaderboard') {
    const referrals = await fsQueryAll('referrals');
    referrals.sort((a,b) => (Number(b.earnings)||0) - (Number(a.earnings)||0));
    return ok(h, { leaderboard: referrals.slice(0, 50) });
  }

  // ── 7. Abandoned Carts — قائمة + إعادة إرسال يدوي ────
  if (action === 'abandoned_cart_list') {
    const carts = await fsQuery('marketing', 'status', '==', 'pending');
    carts.sort((a,b) => (Number(b.ts)||0) - (Number(a.ts)||0));
    return ok(h, { carts: carts.slice(0, 100) });
  }

  if (action === 'resend_abandoned_email') {
    const { docId, email, cartItems, cartTotal } = body;
    if (!email) return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'email required' }) };
    let items = cartItems;
    try { items = typeof cartItems === 'string' ? JSON.parse(cartItems) : cartItems; } catch(e) { items = []; }
    await sendAbandonedCartEmail(email, items || [], cartTotal || '', docId || Date.now());
    if (docId) await fsPatch(`marketing/${docId}`, { lastResendAt: new Date().toISOString(), resendBy: auth.email });
    return ok(h, { success: true });
  }

  // ── 8. Get Analytics Summary ────────────────────────
  if (action === 'analytics') {
    const [orders, abandoned, referrals, campaigns] = await Promise.all([
      fsQuery('orders', 'status', 'in', ['paid','delivered']),
      fsQuery('marketing', 'status', '==', 'pending'),
      fsQuery('referrals', 'uses', '>', 0),
      fsQueryAll('campaigns'),
    ]);
    const revenue = orders.reduce((s, o) => s + Number(o.amountBHD || o.totalBHD || 0), 0);
    return ok(h, {
      orders: orders.length,
      revenue: revenue.toFixed(3),
      abandonedCarts: abandoned.length,
      activeReferrals: referrals.length,
      campaignsSent: campaigns.length,
      conversionRate: orders.length && abandoned.length ? ((orders.length / (orders.length + abandoned.length)) * 100).toFixed(1) + '%' : 'N/A'
    });
  }

  return ok(h, { error: 'Unknown action' });
};

// ─── Helpers ───────────────────────────────────────────
function ok(h, data) { return { statusCode: 200, headers: h, body: JSON.stringify(data) }; }

async function fsSet(path, data) {
  const admin = fbHelper.getAdmin && fbHelper.getAdmin();
  const [col, docId] = path.split('/');
  if (admin) {
    try { await admin.firestore().collection(col).doc(docId).set(data, { merge: true }); return true; } catch(e) { console.warn('admin.fsSet', e.message); }
  }
  if (!FB_KEY()) return;
  const fields = {};
  for (const [k,v] of Object.entries(data)) {
    if (typeof v === 'number') fields[k] = { doubleValue: v };
    else if (typeof v === 'boolean') fields[k] = { booleanValue: v };
    else fields[k] = { stringValue: String(v) };
  }
  try { await fetch(`${FB_BASE()}/${col}/${docId}?key=${FB_KEY()}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fields }) }); } catch(e) {}
}

async function fsPatch(path, data) { return fsSet(path, data); }

async function fsGet(path) {
  const admin = fbHelper.getAdmin && fbHelper.getAdmin();
  const [col, docId] = path.split('/');
  if (admin) {
    try {
      const doc = await admin.firestore().collection(col).doc(docId).get();
      if (!doc.exists) return null;
      return doc.data();
    } catch(e) { console.warn('admin.fsGet', e.message); }
  }
  if (!FB_KEY()) return null;
  try {
    const r = await fetch(`${FB_BASE()}/${path}?key=${FB_KEY()}`);
    if (!r.ok) return null;
    const doc = await r.json();
    if (!doc.fields) return null;
    const obj = {};
    for (const [k,v] of Object.entries(doc.fields)) obj[k] = v.stringValue ?? v.booleanValue ?? v.doubleValue ?? null;
    return obj;
  } catch(e) { return null; }
}

async function fsQuery(collection, field, op, value) {
  const admin = fbHelper.getAdmin && fbHelper.getAdmin();
  if (admin) {
    try {
      let q = admin.firestore().collection(collection);
      if (op === 'in' && Array.isArray(value)) q = q.where(field, 'in', value);
      else if (op === '>') q = q.where(field, '>', value);
      else if (op === '==') q = q.where(field, '==', value);
      else if (op === 'EQUAL') q = q.where(field, '==', value);
      const snap = await q.limit(500).get();
      return snap.docs.map(d => ({ id: d.id, ...d.data() }));
    } catch(e) { console.warn('admin.fsQuery', e.message); }
  }
  if (!FB_KEY()) return [];
  try {
    const filter = op === 'in' 
      ? { fieldFilter: { field: { fieldPath: field }, op: 'IN', value: { arrayValue: { values: value.map(v => ({ stringValue: v })) } } } }
      : op === '>'
      ? { fieldFilter: { field: { fieldPath: field }, op: 'GREATER_THAN', value: { integerValue: value } } }
      : { fieldFilter: { field: { fieldPath: field }, op: 'EQUAL', value: typeof value === 'boolean' ? { booleanValue: value } : { stringValue: value } } };
    const r = await fetch(`${FB_BASE()}:runQuery?key=${FB_KEY()}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ structuredQuery: { from: [{ collectionId: collection }], where: filter, limit: 500 } }) });
    const rows = await r.json();
    return (Array.isArray(rows)?rows:[]).filter(d=>d.document).map(d=>{
      const obj={};
      for(const[k,v]of Object.entries(d.document.fields||{})) obj[k]=v.stringValue??v.booleanValue??v.doubleValue??null;
      return obj;
    });
  } catch(e) { return []; }
}

// جلب كامل مجموعة بدون فلترة (لسجل الحملات/الفلاش سيل/الإحالات)
async function fsQueryAll(collection) {
  const admin = fbHelper.getAdmin && fbHelper.getAdmin();
  if (admin) {
    try {
      const snap = await admin.firestore().collection(collection).limit(500).get();
      return snap.docs.map(d => ({ id: d.id, ...d.data() }));
    } catch(e) { console.warn('admin.fsQueryAll', e.message); return []; }
  }
  return [];
}

async function sendEmail(to, subject, html, text) {
  return emailService.sendMarketingEmail({ to, subject, html, text }).catch((e) => console.warn('[marketing] sendEmail failed:', e.message));
}

async function sendAbandonedCartEmail(to, items, total, sessionId) {
  const recoveryUrl = `${SITE_URL()}/?ref=abandoned&session=${sessionId}`;
  return emailService.sendAbandonedCartEmail({ to, items: Array.isArray(items) ? items : [], total, recoveryUrl })
    .catch((e) => console.warn('[marketing] sendAbandonedCartEmail failed:', e.message));
}

async function sendReferralNotification(ownerEmail, buyerEmail, amount) {
  const commission = (Number(amount) * 0.05).toFixed(2);
  return emailService.sendReferralNotificationEmail({ to: ownerEmail, commission })
    .catch((e) => console.warn('[marketing] sendReferralNotification failed:', e.message));
}

// ── قوائم بريدية حسب التقسيم (Segmentation) ────────────────────
async function getEmailList(segment) {
  if (segment === 'abandoned') {
    const carts = await fsQuery('marketing', 'status', '==', 'pending');
    return [...new Set(carts.map(c => c.email).filter(Boolean))];
  }
  if (segment === 'referrers') {
    const refs = await fsQueryAll('referrals');
    return [...new Set(refs.map(r => r.ownerEmail).filter(Boolean))];
  }

  const orders = await fsQuery('orders', 'status', 'in', ['paid','delivered']);

  if (segment === 'recent30') {
    const since = Date.now() - 30 * 86400000;
    const recent = orders.filter(o => o.createdAt && new Date(o.createdAt).getTime() >= since);
    return [...new Set(recent.map(o => o.email).filter(Boolean))];
  }

  if (segment === 'highvalue') {
    // تجميع إجمالي الإنفاق لكل عميل — عملاء بإجمالي ≥ 20 د.ب
    const spend = {};
    orders.forEach(o => {
      if (!o.email) return;
      spend[o.email] = (spend[o.email] || 0) + (Number(o.amountBHD || o.totalBHD) || 0);
    });
    return Object.keys(spend).filter(e => spend[e] >= 20);
  }

  // all
  return [...new Set(orders.map(o => o.email).filter(Boolean))];
}

exports.handler = withSentry(handleRequest, 'marketing');
