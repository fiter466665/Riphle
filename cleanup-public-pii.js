#!/usr/bin/env node
'use strict';
/**
 * scripts/cleanup-public-pii.js — ينظّف بيانات العملاء الموجودة أصلاً بمستندات كانت مقروءة للعامة.
 *
 * شغّله مرة واحدة بعد نشر قواعد Firestore الجديدة (v13) وقبل أي حفظ كوبونات من لوحة الإدارة:
 *   1) coupons/data: ينقل userUses (بريد→عدد) إلى coupon_usage/{CODE} بمفتاح هاش، ويحذفها من المستند العام.
 *   2) settings/reviews و settings/qa: يحذف email/phone من كل عنصر (المستندان عامّان).
 *   3) (اختياري --normalize-order-emails) orders: يحوّل email إلى حروف صغيرة ليتمكّن العميل من
 *      قراءة طلباته القديمة (القواعد تقارنه حرفياً ببريد حسابه).
 *
 * الاستخدام (تجريبي افتراضياً — لا يكتب شيئاً):
 *     FIREBASE_SERVICE_ACCOUNT='{...json...}' node scripts/cleanup-public-pii.js
 *     FIREBASE_SERVICE_ACCOUNT='{...}'        node scripts/cleanup-public-pii.js --apply
 *     ... --apply --normalize-order-emails
 *
 * ملاحظة: مستندا settings/stats وsettings/xp (فيهما إيميلات) صارا للأدمن فقط بالقواعد الجديدة،
 * فلا حاجة لتعديلهما. وبعد الترحيل يُنصح بتدوير أي معلومة ظهرت علناً سابقاً (انظر CHANGES.md).
 */
const fb = require('../netlify/functions/firebase-admin-helper');

const ARGV_APPLY = process.argv.includes('--apply');
const ARGV_NORMALIZE_ORDERS = process.argv.includes('--normalize-order-emails');

function stripDeep(v, stats) {
  return JSON.parse(JSON.stringify(v, (k, val) => {
    if (k === 'email' || k === 'phone') { stats.removed++; return undefined; }
    return val;
  }));
}

async function cleanCoupons(db, APPLY) {
  const ref = db.collection('coupons').doc('data');
  const snap = await ref.get();
  if (!snap.exists) return console.log('• coupons/data: غير موجود — تخطّي');
  const list = Array.isArray(snap.data().list) ? snap.data().list : [];
  let moved = 0, coupons = 0;
  for (const c of list) {
    if (!c || !c.userUses || typeof c.userUses !== 'object' || !Object.keys(c.userUses).length) continue;
    const code = String(c.code || '').trim().toUpperCase();
    if (!code || code.includes('/')) { console.warn('  ⚠️ كود غير صالح كمعرّف مستند، تخطّي:', c.code); continue; }
    const usageRef = db.collection('coupon_usage').doc(code);
    const us = await usageRef.get();
    const users = (us.exists && (us.data() || {}).users) || {};
    for (const [email, count] of Object.entries(c.userUses)) {
      const key = fb.emailUsageKey(email);
      users[key] = Math.max(Number(users[key] || 0), Number(count) || 0);
      moved++;
    }
    coupons++;
    if (APPLY) await usageRef.set({ users, updatedAt: new Date().toISOString() }, { merge: true });
    delete c.userUses;
  }
  if (APPLY && coupons) await ref.set({ list, _at: new Date().toISOString() }, { merge: true });
  console.log(`• coupons: ${coupons} كوبون، ${moved} عدّاد مستخدم ${APPLY ? 'نُقلت للمخزن الخاص وحُذفت من المستند العام' : 'سيُنقل (dry-run)'}`);
}

async function cleanSettingsList(db, docId, APPLY) {
  const ref = db.collection('settings').doc(docId);
  const snap = await ref.get();
  if (!snap.exists) return console.log(`• settings/${docId}: غير موجود — تخطّي`);
  const raw = (snap.data() || {}).list;
  if (!raw) return console.log(`• settings/${docId}: بلا list — تخطّي`);
  let parsed;
  try { parsed = typeof raw === 'string' ? JSON.parse(raw) : raw; } catch (e) { return console.warn(`  ⚠️ settings/${docId}: JSON تالف`, e.message); }
  const stats = { removed: 0 };
  const cleaned = stripDeep(parsed, stats);
  console.log(`• settings/${docId}: ${stats.removed} حقل email/phone ${APPLY ? 'حُذف' : 'سيُحذف (dry-run)'}`);
  if (APPLY && stats.removed) await ref.set({ list: typeof raw === 'string' ? JSON.stringify(cleaned) : cleaned, _at: new Date().toISOString() }, { merge: true });
}

async function normalizeOrderEmails(db, APPLY) {
  let last = null, scanned = 0, changed = 0;
  for (;;) {
    let q = db.collection('orders').orderBy('__name__').limit(400);
    if (last) q = q.startAfter(last);
    const snap = await q.get();
    if (snap.empty) break;
    const batch = db.batch(); let inBatch = 0;
    for (const d of snap.docs) {
      scanned++;
      const e = d.get('email');
      if (typeof e === 'string' && e !== e.trim().toLowerCase()) { changed++; inBatch++; if (APPLY) batch.update(d.ref, { email: e.trim().toLowerCase() }); }
    }
    if (APPLY && inBatch) await batch.commit();
    last = snap.docs[snap.docs.length - 1];
  }
  console.log(`• orders: فُحص ${scanned}، ${changed} بريد ${APPLY ? 'حُوّل لحروف صغيرة' : 'سيُحوَّل (dry-run)'}`);
}

module.exports = { cleanCoupons, cleanSettingsList, normalizeOrderEmails };

if (require.main === module) {
  (async () => {
    const db = fb.getAdminFirestore();
    if (!db) { console.error('❌ Admin SDK غير مهيّأ — اضبط FIREBASE_SERVICE_ACCOUNT'); process.exit(1); }
    console.log(ARGV_APPLY ? '⚠️  وضع التنفيذ (--apply): ستُكتب التغييرات فعلاً\n' : '🔎 تشغيل تجريبي (dry-run): لن يُكتب شيء — أضف --apply للتنفيذ\n');
    await cleanCoupons(db, ARGV_APPLY);
    await cleanSettingsList(db, 'reviews', ARGV_APPLY);
    await cleanSettingsList(db, 'qa', ARGV_APPLY);
    if (ARGV_NORMALIZE_ORDERS) await normalizeOrderEmails(db, ARGV_APPLY);
    console.log('\n✅ انتهى');
    process.exit(0);
  })().catch((e) => { console.error('❌ فشل:', e.message); process.exit(1); });
}
