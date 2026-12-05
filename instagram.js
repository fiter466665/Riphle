// ═══════════════════════════════════════════════════════
// instagram.js — واجهة بديلة (alias) لـ instagram-webhook.js
//
// كان ملفاً مكرراً تقريباً بالكامل مع instagram-webhook.js (نفس الغرض: رد آلي على Instagram DM،
// ونفس تحقق توقيع X-Hub-Signature-256) — ازدواجية صيانة: أي إصلاح أمني يُطبَّق بأحدهما وينسى الآخر.
// ولا يمكن معرفة أيهما مسجَّل بلوحة Meta Developer، فصار هذا الملف يُرجِع نفس المعالج بالضبط:
// الرابطان  /.netlify/functions/instagram  و  /.netlify/functions/instagram-webhook
// يعملان بنفس الكود. (الإعداد بلوحة Meta: Callback URL + Verify Token = INSTAGRAM_VERIFY_TOKEN.)
// ═══════════════════════════════════════════════════════
module.exports = require('./instagram-webhook');
