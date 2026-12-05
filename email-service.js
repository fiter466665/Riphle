// ═══════════════════════════════════════════════════════════════════════════
// email-service.js — نظام الإيميل الموحّد لنكستور  v1.0
// ═══════════════════════════════════════════════════════════════════════════
// المصدر الوحيد لكل رسائل الإيميل بالمشروع. قبل هذا الملف كان فيه 10 نسخ
// مختلفة من fetch('https://api.resend.com/emails') موزّعة بـ 10 ملفات، كل
// وحدة بتصميم مختلف (بعضها HTML جميل، وبعضها نص عادي بدون أي تصميم إطلاقاً
// — sendCodesEmailFailsafe بـ paypal-webhook.js وreconcile-pending-orders.js
// وpaypal-subscription-webhook.js كانت الثلاثة نص خام). الآن كل رسالة تمر من
// هنا: نفس الهوية البصرية، نفس جودة الكود، مكان واحد للتطوير المستقبلي.
//
// ── معايير احترافية حقيقية لتوافق أقصى مع كل عملاء البريد (وليس فقط تصميم
//    "يشبه" احترافي بمتصفح الديزاين) ──
//   • بنية جداول (tables) بدل flexbox/grid — Outlook Desktop (محرك Word)
//     ما يدعم flexbox إطلاقاً؛ التصاميم القديمة بالمشروع كانت تستخدم
//     display:flex داخل الإيميل وهذا ينكسر بالكامل بـ Outlook.
//   • كل الأنماط الحرجة inline على كل عنصر (الـ <style> فقط للتحسينات
//     التدريجية: الوضع الفاتح/الغامق + الموبايل — تُتجاهَل بأمان بالعملاء
//     اللي ما تدعمها).
//   • أزرار "Bulletproof" بـ VML احتياطي لـ Outlook (زوايا دائرية حقيقية
//     بدل زوايا حادة).
//   • دعم dark/light mode حقيقي عبر color-scheme + prefers-color-scheme
//     (مو بس افتراض إن الكل يفتح بالوضع الغامق).
//   • preheader مخفي (نص المعاينة اللي يظهر بقائمة الوارد قبل فتح الرسالة).
//   • نص بديل (text/plain) تلقائي لكل رسالة.
//   • تحقق HTML-escape لأي محتوى من المستخدم (رسائل تواصل، ملاحظات) قبل
//     حقنه بالقالب — كانت الرسائل القديمة تحقن message/name مباشرة بدون
//     أي تنظيف.
// ═══════════════════════════════════════════════════════════════════════════

const RESEND_KEY     = () => process.env.RESEND_API_KEY || '';
const RESEND_FROM    = () => process.env.RESEND_FROM    || 'نكستور Nextor <noreply@nextorstore.netlify.app>';
const SUPPORT_EMAIL  = () => process.env.SUPPORT_EMAIL  || undefined;
const SITE_URL       = () => (process.env.SITE_URL || 'https://nextorstore.netlify.app').replace(/\/$/, '');
const WA_NUM         = () => process.env.WA_NUM || '97333507769';
const CURRENT_YEAR    = new Date().getFullYear();

// ── هوية العلامة — نفس الألوان المعتمدة بكل الموقع (لا تُغيَّر هنا بمعزل عنه) ──
const BRAND = {
  bg:        '#050507',
  bgLight:   '#f3f2ee',
  card:      '#0f0f1a',
  cardAlt:   '#12121f',
  cardLight: '#ffffff',
  border:    'rgba(245,200,66,.14)',
  borderLight: '#ecdfb0',
  divider:   'rgba(255,255,255,.07)',
  dividerLight: '#efeee8',
  gold:      '#f5c842',
  goldLight: '#ffe27a',
  ink:       '#0a0a0f',
  text:      '#e9e9f1',
  textLight: '#181820',
  muted:     '#8d8d9c',
  mutedLight:'#67677a',
  faint:     '#4a4a56',
  faintLight:'#9c9cac',
  success:   '#22c55e',
  danger:    '#ef4444',
  info:      '#60a5fa',
  whatsapp:  '#25D366',
};
const F_AR = `'Segoe UI',Tahoma,Geneva,Arial,sans-serif`;
const F_MONO = `'SFMono-Regular',Consolas,'Courier New',monospace`;

// ── تنظيف HTML من أي محتوى يُدخِله المستخدم (اسم/رسالة/ملاحظة) قبل حقنه بالقالب ──
function esc(v) {
  return String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
// نفس esc لكن يحافظ على أسطر جديدة كـ <br> (لمحتوى نصي متعدد الأسطر مثل رسائل التواصل)
function escMultiline(v) {
  return esc(v).replace(/\r?\n/g, '<br>');
}
function fmtMoney(n, cur = 'BHD') {
  const num = Number(n);
  if (!isFinite(num)) return `${esc(n)} ${cur}`;
  return `${num.toFixed(cur === 'BHD' ? 3 : 2)} ${cur === 'BHD' ? 'د.ب' : esc(cur)}`;
}

// ═══════════════════════════════════════════════════════════════════════════
// القالب الأساسي (Master Layout) — كل رسالة تُبنى فوقه
// ═══════════════════════════════════════════════════════════════════════════
function renderEmail({ title = 'نكستور', preheader = '', bodyHtml = '', dir = 'rtl' }) {
  const isRtl = dir === 'rtl';
  return `<!DOCTYPE html>
<html dir="${dir}" lang="${isRtl ? 'ar' : 'en'}" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="X-UA-Compatible" content="IE=edge">
<meta name="color-scheme" content="dark light">
<meta name="supported-color-schemes" content="dark light">
<title>${esc(title)}</title>
<!--[if mso]>
<noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript>
<style>table,td,div,h1,p,a{font-family:'Segoe UI',Tahoma,Arial,sans-serif !important;}</style>
<![endif]-->
<style>
  @font-face{ font-family:'Cairo'; font-weight:400 900; font-style:normal; src:url('https://fonts.gstatic.com/s/cairo/v28/SLXgc1nY6HkvangtZmpQdkhzfH5lkSscQyyS8U2ZKA.woff2') format('woff2'); }
  body,table,td,a{ -webkit-text-size-adjust:100%; -ms-text-size-adjust:100%; }
  table,td{ mso-table-lspace:0pt; mso-table-rspace:0pt; }
  img{ -ms-interpolation-mode:bicubic; border:0; outline:none; text-decoration:none; display:block; }
  body{ margin:0 !important; padding:0 !important; width:100% !important; height:100% !important; background:${BRAND.bg}; }
  a{ text-decoration:none; }
  .brand-word{ font-family:'Cairo',${F_AR}; }
  @media (prefers-color-scheme: light) {
    .e-bg{ background:${BRAND.bgLight} !important; }
    .e-card{ background:${BRAND.cardLight} !important; border-color:${BRAND.borderLight} !important; }
    .e-card-alt{ background:#faf8f2 !important; border-color:${BRAND.dividerLight} !important; }
    .e-text{ color:${BRAND.textLight} !important; }
    .e-muted{ color:${BRAND.mutedLight} !important; }
    .e-faint{ color:${BRAND.faintLight} !important; }
    .e-divider{ border-color:${BRAND.dividerLight} !important; }
  }
  @media screen and (max-width:600px) {
    .e-container{ width:100% !important; max-width:100% !important; }
    .e-pad{ padding-left:22px !important; padding-right:22px !important; }
    .e-hero-pad{ padding-top:30px !important; padding-bottom:24px !important; }
  }
</style>
</head>
<body class="e-bg" style="margin:0;padding:0;background:${BRAND.bg};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;font-size:1px;line-height:1px;color:${BRAND.bg};">
  ${esc(preheader)}${'&nbsp;&zwnj;'.repeat(60)}
</div>
<center class="e-bg" style="width:100%;background:${BRAND.bg};">
<!--[if mso]>
<table role="presentation" width="600" align="center" cellpadding="0" cellspacing="0" border="0"><tr><td>
<![endif]-->
<div class="e-container" style="max-width:600px;margin:0 auto;">
${bodyHtml}
</div>
<!--[if mso]>
</td></tr></table>
<![endif]-->
</center>
</body>
</html>`;
}

// ── رأس الرسالة: الشعار + اسم العلامة ──
function emailHeader(eyebrow) {
  return `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
  <td align="center" class="e-hero-pad" style="padding:40px 24px 26px;">
    <img src="${SITE_URL()}/logo.png" width="50" height="50" alt="Nextor" style="display:block;margin:0 auto 14px;border-radius:13px;width:50px;height:50px;">
    <div class="brand-word e-text" style="font-size:21px;font-weight:800;letter-spacing:.01em;color:${BRAND.gold};line-height:1;">نكستور</div>
    ${eyebrow ? `<div class="e-muted" style="font-size:12.5px;color:${BRAND.muted};margin-top:6px;font-family:${F_AR};">${esc(eyebrow)}</div>` : ''}
  </td>
</tr></table>`;
}

// ── البطاقة الرئيسية (الكونتينر الأساسي لمحتوى الرسالة) ──
function card(innerHtml) {
  return `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="e-card" style="background:${BRAND.card};border:1px solid ${BRAND.border};border-radius:20px;">
<tr><td class="e-pad" style="padding:34px 30px;">
${innerHtml}
</td></tr>
</table>`;
}

// ── شريط علوي ملوّن داخل البطاقة (أيقونة كبيرة + عنوان + وصف) ──
function heroBanner({ icon, title, subtitle, tone = 'gold' }) {
  const tones = {
    gold:    BRAND.gold,
    success: BRAND.success,
    danger:  BRAND.danger,
    info:    BRAND.info,
  };
  const c = tones[tone] || BRAND.gold;
  return `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:24px;"><tr>
  <td align="center">
    <div style="font-size:40px;line-height:1;margin-bottom:12px;">${icon}</div>
    <div class="e-text" style="font-size:19px;font-weight:800;color:${BRAND.text};margin-bottom:6px;font-family:${F_AR};">${esc(title)}</div>
    ${subtitle ? `<div class="e-muted" style="font-size:13.5px;color:${BRAND.muted};line-height:1.7;font-family:${F_AR};max-width:380px;margin:0 auto;">${subtitle}</div>` : ''}
  </td>
</tr></table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 22px;"><tr><td style="border-top:2px solid ${c};font-size:1px;line-height:1px;">&nbsp;</td></tr></table>`;
}

// ── شريط حالة صغير (نجاح/مراجعة/انتظار/تنبيه) ──
function statusBanner(type, text) {
  const map = {
    success: { bg: 'rgba(34,197,94,.1)',  border: 'rgba(34,197,94,.28)',  color: BRAND.success, icon: '⚡' },
    review:  { bg: 'rgba(245,200,66,.08)',border: 'rgba(245,200,66,.25)', color: BRAND.gold,    icon: '🔍' },
    pending: { bg: 'rgba(96,165,250,.08)',border: 'rgba(96,165,250,.25)', color: BRAND.info,    icon: '⏳' },
    danger:  { bg: 'rgba(239,68,68,.1)',  border: 'rgba(239,68,68,.28)',  color: BRAND.danger,  icon: '⚠️' },
  };
  const s = map[type] || map.pending;
  return `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${s.bg};border:1px solid ${s.border};border-radius:13px;margin:0 0 22px;"><tr>
  <td align="center" style="padding:13px 16px;font-family:${F_AR};font-size:13.5px;font-weight:800;color:${s.color};">${s.icon}&nbsp; ${esc(text)}</td>
</tr></table>`;
}

// ── جدول معلومات (رقم الطلب، المبلغ، التاريخ...) ──
// rows: [{ label, value?, html?, mono?, color? }]
function infoTable(rows) {
  const trs = rows.map((r, i) => `
    <tr>
      <td style="padding:11px 0;${i < rows.length - 1 ? `border-bottom:1px solid ${BRAND.divider};` : ''}font-size:13px;color:${BRAND.muted};font-family:${F_AR};" class="e-muted e-divider">${esc(r.label)}</td>
      <td dir="ltr" align="left" style="padding:11px 0;${i < rows.length - 1 ? `border-bottom:1px solid ${BRAND.divider};` : ''}font-size:13.5px;color:${r.color || BRAND.text};font-weight:700;font-family:${r.mono ? F_MONO : F_AR};" class="${r.color ? '' : 'e-text'} e-divider">${r.html || esc(r.value)}</td>
    </tr>`).join('');
  return `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="e-card-alt" style="background:rgba(255,255,255,.025);border:1px solid ${BRAND.divider};border-radius:14px;padding:0 18px;margin:0 0 22px;"><tr><td>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${trs}</table>
</td></tr></table>`;
}

// ── زر CTA — bulletproof (VML احتياطي لـ Outlook + جدول عادي للبقية) ──
function button(url, label, { variant = 'primary', block = true } = {}) {
  const variants = {
    primary:  { bg: BRAND.gold,     color: BRAND.ink,  outline: false },
    whatsapp: { bg: BRAND.whatsapp, color: '#ffffff',  outline: false },
    danger:   { bg: BRAND.danger,   color: '#ffffff',  outline: false },
    outline:  { bg: BRAND.card,     color: BRAND.gold, outline: true  },
  };
  const s = variants[variant] || variants.primary;
  const width = block ? '100%' : 'auto';
  return `
<!--[if mso]>
<v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="${url}" style="height:50px;v-text-anchor:middle;width:${block ? '560px' : '260px'};" arcsize="24%" strokecolor="${s.outline ? 'rgba(245,200,66,.5)' : s.bg}" fillcolor="${s.bg}">
<w:anchorlock/>
<center style="color:${s.color};font-family:Segoe UI,Arial,sans-serif;font-size:15px;font-weight:bold;">${esc(label)}</center>
</v:roundrect>
<![endif]-->
<!--[if !mso]><!-->
<table role="presentation" width="${width}" cellpadding="0" cellspacing="0" border="0" style="${block ? 'width:100%;' : 'margin:0 auto;'}"><tr>
  <td align="center" style="border-radius:14px;background:${s.bg};${s.outline ? 'border:1.5px solid rgba(245,200,66,.4);' : ''}">
    <a href="${url}" style="display:block;padding:15.5px 30px;font-family:${F_AR};font-size:15px;font-weight:800;color:${s.color};text-decoration:none;border-radius:14px;">${esc(label)}</a>
  </td>
</tr></table>
<!--<![endif]-->`;
}
function buttonSpacer() { return `<div style="height:12px;line-height:12px;font-size:1px;">&nbsp;</div>`; }

// ── عرض الأكواد المُسلَّمة (المنتج نفسه) ──
function codesBlock(codes) {
  const rows = codes.map(c => `
    <tr><td style="padding:0 0 10px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${BRAND.ink};border:1.5px dashed rgba(245,200,66,.45);border-radius:12px;"><tr>
        <td align="center" dir="ltr" style="padding:15px 16px;font-family:${F_MONO};font-size:15.5px;font-weight:800;color:${BRAND.gold};letter-spacing:.05em;word-break:break-all;">${esc(c)}</td>
      </tr></table>
    </td></tr>`).join('');
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows}</table>`;
}

// ── قائمة خطوات مرقّمة ──
// steps: [{ text (or html), done? }]
function stepsList(steps) {
  const rows = steps.map((s, i) => `
    <tr>
      <td width="24" valign="top" style="padding:0 0 ${i < steps.length - 1 ? '12' : '0'}px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="21" height="21" align="center" valign="middle" style="background:${s.done ? BRAND.success : BRAND.gold};border-radius:50%;font-size:10.5px;font-weight:900;color:${BRAND.ink};font-family:${F_AR};line-height:21px;">${s.done ? '✓' : (i + 1)}</td></tr></table>
      </td>
      <td style="padding:1px 0 ${i < steps.length - 1 ? '12' : '0'}px 10px;font-size:13.5px;color:${BRAND.muted};line-height:1.65;font-family:${F_AR};" class="e-muted">${s.html || esc(s.text)}</td>
    </tr>`).join('');
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows}</table>`;
}

function paragraph(text, { size = 13.5, color = BRAND.muted, mb = 20, cls = 'e-muted' } = {}) {
  return `<div class="${cls}" style="font-size:${size}px;color:${color};line-height:1.75;margin:0 0 ${mb}px;font-family:${F_AR};">${text}</div>`;
}
function sectionLabel(text) {
  return `<div class="e-faint" style="font-size:11.5px;color:${BRAND.faint};font-weight:800;text-transform:uppercase;letter-spacing:.06em;margin:0 0 10px;font-family:${F_AR};">${esc(text)}</div>`;
}

// ── تذييل الرسالة ──
function emailFooter({ dir = 'rtl' } = {}) {
  const isRtl = dir === 'rtl';
  return `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:22px;">
  <tr><td align="center" style="padding:0 24px 10px;">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
      <td style="padding:0 9px;font-size:11px;color:${BRAND.faint};font-family:${F_AR};" class="e-faint">⚡ ${isRtl ? 'تسليم فوري' : 'Instant delivery'}</td>
      <td style="padding:0 9px;font-size:11px;color:${BRAND.faint};font-family:${F_AR};" class="e-faint">🛡️ ${isRtl ? 'ضمان 7 أيام' : '7-day guarantee'}</td>
      <td style="padding:0 9px;font-size:11px;color:${BRAND.faint};font-family:${F_AR};" class="e-faint">💬 ${isRtl ? 'دعم 24/7' : '24/7 support'}</td>
    </tr></table>
  </td></tr>
  <tr><td align="center" style="padding:12px 24px 4px;font-size:11px;color:${BRAND.faint};font-family:${F_AR};" class="e-faint">
    © ${CURRENT_YEAR} ${isRtl ? 'نكستور' : 'Nextor'} · <a href="${SITE_URL()}" style="color:${BRAND.faint};">${SITE_URL().replace(/^https?:\/\//, '')}</a>
  </td></tr>
  <tr><td align="center" style="padding:5px 32px 34px;font-size:10.5px;color:#3d3d47;font-family:${F_AR};line-height:1.6;">
    ${isRtl ? 'وصلتك هذي الرسالة بخصوص عملية أجريتها على نكستور.' : 'You received this email regarding an action taken on Nextor.'}
    ${isRtl ? 'لأي استفسار' : 'For any inquiry'}: <a href="https://wa.me/${WA_NUM()}" style="color:#54545f;">${isRtl ? 'واتساب الدعم' : 'WhatsApp support'}</a>
  </td></tr>
</table>`;
}

// ── رابط واتساب جاهز بنص مُعدّ مسبقاً ──
function waLink(text) { return `https://wa.me/${WA_NUM()}?text=${encodeURIComponent(text)}`; }

// ═══════════════════════════════════════════════════════════════════════════
// المُرسِل المركزي — نقطة الاتصال الوحيدة بـ Resend بكل المشروع
// ═══════════════════════════════════════════════════════════════════════════
function plainTextFromHtml(html) {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|td|tr|table)>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&zwnj;/g, '')
    .replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
}

/**
 * المُرسِل المركزي — كل رسالة بالمشروع تمر من هنا.
 * @param {object} p
 * @param {string|string[]} p.to
 * @param {string} p.subject
 * @param {string} p.html            — عادةً ناتج renderEmail()
 * @param {string} [p.text]          — لو ما تحدد، يُبنى تلقائياً من html
 * @param {string} [p.replyTo]
 * @param {string} [p.tag]           — لتصنيف الرسائل بلوحة Resend (اختياري)
 * @returns {Promise<{sent:boolean,id?:string,error?:string}>}
 */
async function sendEmail({ to, subject, html, text, replyTo, tag }) {
  const key = RESEND_KEY();
  if (!key || !to) {
    console.warn('[email-service] تخطي الإرسال — بدون RESEND_API_KEY أو بريد مستلم صالح');
    return { sent: false, reason: 'no_key_or_recipient' };
  }
  try {
    const payload = {
      from: RESEND_FROM(),
      reply_to: replyTo || SUPPORT_EMAIL(),
      to: Array.isArray(to) ? to : [to],
      subject,
      html,
      text: text || plainTextFromHtml(html),
    };
    if (tag) payload.tags = [{ name: 'category', value: tag }];
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      const msg = data?.message || JSON.stringify(data);
      if (/domain is not verified/i.test(msg)) {
        console.error(`[email-service] 🚨 نطاق RESEND_FROM غير موثّق بـ Resend — كل الإيميلات تفشل حتى تحل هذا. راجع https://resend.com/domains — التفاصيل: ${msg}`);
      } else {
        console.warn(`[email-service] فشل الإرسال (HTTP ${r.status}) لـ ${tag || 'رسالة'}:`, msg);
      }
    }
    return { sent: r.ok, id: data?.id, error: r.ok ? undefined : (data?.message || `HTTP ${r.status}`) };
  } catch (e) {
    console.warn(`[email-service] خطأ إرسال (${tag || 'رسالة'}):`, e.message);
    return { sent: false, error: e.message };
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// الرسائل الجاهزة — كل نوع رسالة يستخدمها المشروع فعلياً
// ═══════════════════════════════════════════════════════════════════════════

// ── 1. تم استلام الطلب (بانتظار التواصل عبر واتساب لاستلام المنتج) ──
async function sendOrderReceivedEmail({ to, orderId, items, totalBHD, payMethod, productName }) {
  const orderItems = items?.length ? items : [{ name: productName, icon: '📦', amountBHD: totalBHD }];
  const payLabels = { paypal: 'PayPal 💳', benefit: 'Benefit Pay 🇧🇭', visa: 'Visa/MasterCard 💳' };
  const payLabel = payLabels[payMethod] || payMethod || 'PayPal';

  const itemsHtml = orderItems.map((it, i) => `
    <tr>
      <td style="padding:12px 0;${i < orderItems.length - 1 ? `border-bottom:1px solid ${BRAND.divider};` : ''}" class="e-divider">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
          <td width="40" valign="middle" style="font-size:22px;">${it.icon || '📦'}</td>
          <td valign="middle" style="padding:0 10px;font-size:13.5px;font-weight:700;color:${BRAND.text};font-family:${F_AR};" class="e-text">${esc(it.name || 'منتج')}</td>
          <td valign="middle" align="left" dir="ltr" style="font-size:13.5px;font-weight:800;color:${BRAND.gold};white-space:nowrap;">${it.amountBHD || fmtMoney(it.priceUSD ? it.priceUSD * 0.377 : 0)}</td>
        </tr></table>
      </td>
    </tr>`).join('');

  const bodyHtml = `
${emailHeader('المتجر الرقمي الأول في البحرين 🇧🇭')}
${card(`
  ${heroBanner({ icon: '✅', title: 'تم استلام طلبك!', subtitle: 'شكراً لثقتك في نكستور — خطوة وحدة تفصلك عن منتجك', tone: 'gold' })}
  ${infoTable([
    { label: 'رقم الطلب', value: orderId, mono: true, color: BRAND.gold },
    { label: 'طريقة الدفع', value: payLabel },
    { label: 'التاريخ', value: new Date().toLocaleDateString('ar-BH') },
  ])}
  ${sectionLabel('🛒 المنتجات')}
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="e-card-alt" style="background:rgba(255,255,255,.025);border:1px solid ${BRAND.divider};border-radius:14px;padding:2px 16px;margin:0 0 12px;"><tr><td>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${itemsHtml}</table>
  </td></tr></table>
  ${infoTable([{ label: 'الإجمالي', value: typeof totalBHD === 'string' ? totalBHD : fmtMoney(totalBHD), color: BRAND.success }])}
  ${sectionLabel('📋 خطوات استلام منتجك')}
  <div style="margin-bottom:24px;">
  ${stepsList([
    { html: `احفظ رقم طلبك: <strong style="color:${BRAND.gold};font-family:${F_MONO};" dir="ltr">${esc(orderId)}</strong>` },
    { text: 'تواصل معنا عبر واتساب بالضغط على الزر أدناه' },
    { text: 'استلم منتجك فوراً ⚡', done: true },
  ])}
  </div>
  ${button(waLink(`مرحباً 👋\nأكملت الدفع وأريد استلام المنتج\n\n🔖 رقم الطلب: ${orderId}\n🛒 المنتج: ${productName || orderItems.map(i => i.name).join(', ')}\n📧 البريد: ${to}`), '📱 تواصل الآن لاستلام منتجك', { variant: 'whatsapp' })}
  ${buttonSpacer()}
  ${button(`${SITE_URL()}/account.html`, '📦 تتبع طلبك في «طلباتي»', { variant: 'outline' })}
`)}
${emailFooter()}`;

  const html = renderEmail({ title: 'تم استلام طلبك — نكستور', preheader: `رقم طلبك ${orderId} — تواصل معنا عبر واتساب لاستلام منتجك فوراً`, bodyHtml });
  return sendEmail({ to, subject: `✅ تم استلام طلبك ${orderId} — نكستور`, html, replyTo: SUPPORT_EMAIL(), tag: 'order-received' });
}

// ── 2. تسليم الأكواد (يُستخدم من الالتقاط المباشر + الويب هوك الاحتياطي + التسوية الدورية) ──
async function sendCodesDeliveredEmail({ to, orderId, product, amountBHD, codes = [], status = 'delivered' }) {
  const isDelivered = status === 'delivered';
  const isReview    = status === 'review';
  const banner = isDelivered ? { type: 'success', text: `تم التسليم فوراً — ${codes.length} كود` }
    : isReview ? { type: 'review', text: 'طلبك قيد المراجعة — سنتواصل معك خلال دقائق' }
    : { type: 'pending', text: 'جارٍ إعداد طلبك' };

  const bodyHtml = `
${emailHeader('متجرك الرقمي الموثوق 🇧🇭')}
${card(`
  ${heroBanner({ icon: '✅', title: 'تم تأكيد طلبك بنجاح!', tone: 'success' })}
  ${statusBanner(banner.type, banner.text)}
  ${infoTable([
    { label: 'رقم الطلب', value: orderId, mono: true, color: BRAND.gold },
    { label: 'المنتج', value: product },
    { label: 'المبلغ', value: fmtMoney(amountBHD), color: BRAND.success },
    { label: 'التاريخ', value: new Date().toLocaleString('ar-BH', { dateStyle: 'medium', timeStyle: 'short' }) },
  ])}
  ${codes.length ? `${sectionLabel('🔑 أكوادك')}<div style="margin-bottom:22px;">${codesBlock(codes)}</div>` : ''}
  ${button(`${SITE_URL()}/thankyou.html?order=${encodeURIComponent(orderId)}`, '📦 متابعة حالة طلبك', { variant: 'primary' })}
  ${buttonSpacer()}
  ${button(waLink(`مرحباً، أكملت الدفع\nرقم الطلب: ${orderId}\nالمنتج: ${product}`), '💬 تواصل مع الدعم', { variant: 'outline' })}
`)}
${emailFooter()}`;

  const html = renderEmail({ title: 'تم تأكيد طلبك — نكستور', preheader: codes.length ? `أكوادك جاهزة لطلب ${orderId}` : `تحديث بخصوص طلبك ${orderId}`, bodyHtml });
  const subject = codes.length ? `✅ أكوادك جاهزة — طلب ${orderId} — نكستور` : `✅ تم تأكيد طلبك ${orderId} — نكستور`;
  return sendEmail({ to, subject, html, tag: 'codes-delivered' });
}

// ── 3. تجديد اشتراك (أكواد جديدة من PayPal Subscriptions) ──
async function sendSubscriptionRenewedEmail({ to, subId, codes = [] }) {
  const bodyHtml = `
${emailHeader('تجديد الاشتراك التلقائي 🔁')}
${card(`
  ${heroBanner({ icon: '🔁', title: 'تم تجديد اشتراكك بنجاح!', subtitle: 'أكوادك الجديدة جاهزة — شكراً لثقتك المستمرة بنا', tone: 'success' })}
  ${infoTable([{ label: 'رقم الاشتراك', value: subId, mono: true }])}
  ${sectionLabel('🔑 أكوادك الجديدة')}
  <div style="margin-bottom:22px;">${codesBlock(codes)}</div>
  ${button(`${SITE_URL()}/account.html`, '📦 عرض اشتراكاتي', { variant: 'primary' })}
`)}
${emailFooter()}`;
  const html = renderEmail({ title: 'تم تجديد اشتراكك — نكستور', preheader: 'أكوادك الجديدة جاهزة', bodyHtml });
  return sendEmail({ to, subject: '🔁 تجديد اشتراكك — أكوادك الجديدة جاهزة — نكستور', html, tag: 'subscription-renewed' });
}

// ── 3.5. تذكير باقتراب/انتهاء اشتراك IPTV (d7/d3/d1/expired) ──
async function sendSubscriptionExpiringEmail({ to, planName, expiresAt, daysLeft }) {
  const isExpired = daysLeft < 0;
  const urgent = isExpired || daysLeft <= 1;
  const title = isExpired ? 'انتهى اشتراك IPTV الخاص بك ⏰'
    : (daysLeft <= 1 ? 'اشتراك IPTV ينتهي اليوم تقريباً ⚠️' : `اشتراك IPTV ينتهي خلال ${daysLeft} أيام`);
  const subtitle = isExpired
    ? `انتهت باقة ${esc(planName)} بتاريخ ${expiresAt} — جدّدها الآن لتستمر بالمشاهدة بدون انقطاع`
    : `باقتك (${esc(planName)}) تنتهي بتاريخ ${expiresAt} — جدّدها قبل الانتهاء لتفادي انقطاع الخدمة`;
  const bodyHtml = `
${emailHeader('تذكير اشتراك IPTV 📺')}
${card(`
  ${heroBanner({ icon: isExpired ? '⏰' : '📺', title, subtitle, tone: urgent ? 'danger' : 'gold' })}
  ${infoTable([{ label: 'الباقة', value: planName }, { label: 'تاريخ الانتهاء', value: expiresAt, mono: true }])}
  ${button(`${SITE_URL()}/sports-iptv.html`, '🔁 جدّد اشتراكك الآن', { variant: 'primary' })}
  ${buttonSpacer()}
  ${button(waLink('مرحباً، أبي أجدد اشتراك IPTV باقة ' + planName), '💬 تواصل معنا عبر واتساب', { variant: 'whatsapp' })}
`)}
${emailFooter()}`;
  const html = renderEmail({ title: isExpired ? 'انتهى اشتراك IPTV — نكستور' : 'تذكير بانتهاء اشتراك IPTV — نكستور', preheader: title, bodyHtml });
  const subject = isExpired ? '⏰ انتهى اشتراك IPTV — جدّده الآن' : `⚠️ اشتراك IPTV ينتهي خلال ${daysLeft} ${daysLeft === 1 ? 'يوم' : 'أيام'}`;
  return sendEmail({ to, subject, html, tag: 'iptv-subscription-reminder' });
}

// ── 4. استرداد مبلغ مكتمل ──
async function sendRefundCompletedEmail({ to, orderId, amount, currency, refundId, reason }) {
  const bodyHtml = `
${emailHeader('متجرك الرقمي الموثوق 🇧🇭')}
${card(`
  ${heroBanner({ icon: '🔄', title: 'تم استرداد مبلغ طلبك', tone: 'danger' })}
  ${infoTable([
    { label: 'رقم الطلب', value: orderId, mono: true, color: BRAND.gold },
    { label: 'المبلغ المُستردّ', value: `${amount} ${currency}`, color: BRAND.success },
    { label: 'رقم الاسترداد', value: refundId, mono: true, color: BRAND.muted },
    ...(reason ? [{ label: 'السبب', value: reason }] : []),
  ])}
  ${statusBanner('pending', `سيظهر المبلغ بحسابك خلال 3–5 أيام عمل حسب بنكك`)}
  ${button(`${SITE_URL()}/products.html`, '🛒 تسوق مجدداً', { variant: 'outline' })}
`)}
${emailFooter()}`;
  const html = renderEmail({ title: 'تم استرداد مبلغ طلبك — نكستور', preheader: `تم استرداد ${amount} ${currency} لطلبك ${orderId}`, bodyHtml });
  return sendEmail({ to, subject: `🔄 تم استرداد مبلغ طلبك ${orderId} — نكستور`, html, tag: 'refund-completed' });
}

// ── 5. قرار طلب استرداد (موافقة/رفض/حل بديل) ──
async function sendRefundDecisionEmail({ to, requestId, approved, reason, note, title, subject }) {
  const bodyHtml = `
${emailHeader('تحديث على طلب الاسترداد')}
${card(`
  ${heroBanner({
    icon: approved ? '✅' : '❌',
    title: title || (approved ? 'تمت الموافقة على طلب استردادك' : 'لم تتم الموافقة على طلب استردادك'),
    tone: approved ? 'success' : 'danger',
  })}
  ${infoTable([{ label: 'رقم الطلب', value: requestId, mono: true, color: BRAND.gold }])}
  ${reason ? paragraph(esc(reason)) : ''}
  ${note ? `${sectionLabel('ملاحظة الفريق')}<div style="background:rgba(255,255,255,.03);border:1px solid ${BRAND.divider};border-radius:12px;padding:14px 16px;margin-bottom:20px;font-size:13px;color:${BRAND.muted};line-height:1.7;font-family:${F_AR};" class="e-muted e-divider">${escMultiline(note)}</div>` : ''}
  ${button(waLink(`مرحباً، عندي استفسار بخصوص طلب الاسترداد ${requestId}`), '💬 تواصل مع الدعم', { variant: approved ? 'outline' : 'whatsapp' })}
`)}
${emailFooter()}`;
  const html = renderEmail({ title: 'تحديث على طلب الاسترداد — نكستور', preheader: `رقم الطلب ${requestId}`, bodyHtml });
  const finalSubject = subject || (approved ? `✅ تمت الموافقة على استرداد طلبك ${requestId} — نكستور` : `تحديث على طلب استرداد ${requestId} — نكستور`);
  return sendEmail({ to, subject: finalSubject, html, tag: 'refund-decision' });
}

// ── 6. تحديث عام على محادثة/حالة طلب استرداد (رسالة جديدة، طلب معلومات إضافية...) ──
async function sendRefundUpdateEmail({ to, requestId, subject, message }) {
  const bodyHtml = `
${emailHeader('تحديث على طلب الاسترداد')}
${card(`
  ${heroBanner({ icon: '🔄', title: subject || 'تحديث على طلب استردادك', tone: 'gold' })}
  ${infoTable([{ label: 'رقم الطلب', value: requestId, mono: true, color: BRAND.gold }])}
  <div style="background:rgba(255,255,255,.03);border:1px solid ${BRAND.divider};border-radius:12px;padding:16px;margin-bottom:20px;font-size:13.5px;color:${BRAND.text};line-height:1.75;font-family:${F_AR};white-space:pre-wrap;" class="e-text e-divider">${escMultiline(message)}</div>
  ${paragraph('للرد، تواصل معنا عبر واتساب أو أرسل رداً على هذا الإيميل مباشرة.', { size: 12.5, mb: 22 })}
  ${button(waLink(`مرحباً، بخصوص طلب الاسترداد ${requestId}`), '💬 الرد عبر واتساب', { variant: 'whatsapp' })}
`)}
${emailFooter()}`;
  const html = renderEmail({ title: 'تحديث على طلب الاسترداد — نكستور', preheader: message.slice(0, 90), bodyHtml });
  return sendEmail({ to, subject: subject || `تحديث على طلب استرداد ${requestId} — نكستور`, html, tag: 'refund-update' });
}

// ── 7. نموذج التواصل: إشعار للإدارة + رد تلقائي للعميل (ثنائي اللغة) ──
async function sendContactNotifications({ name, email, message, lang = 'ar' }) {
  const isAr = lang === 'ar';
  const dir = isAr ? 'rtl' : 'ltr';

  const adminBody = `
${emailHeader(isAr ? 'رسالة جديدة من نموذج التواصل' : 'New message from contact form')}
${card(`
  ${heroBanner({ icon: '📬', title: isAr ? 'رسالة جديدة من الموقع' : 'New message from the website', tone: 'gold' })}
  ${infoTable([
    { label: isAr ? 'الاسم' : 'Name', value: name },
    { label: isAr ? 'البريد' : 'Email', value: email },
  ])}
  ${sectionLabel(isAr ? 'الرسالة' : 'Message')}
  <div style="background:rgba(255,255,255,.03);border:1px solid ${BRAND.divider};border-radius:12px;padding:16px;font-size:13.5px;color:${BRAND.text};line-height:1.75;font-family:${F_AR};white-space:pre-wrap;" class="e-text e-divider">${escMultiline(message)}</div>
`)}
${emailFooter({ dir })}`;

  const customerBody = `
${emailHeader(isAr ? 'المتجر الرقمي الأول في البحرين 🇧🇭' : 'Bahrain\u2019s #1 digital store 🇧🇭')}
${card(`
  ${heroBanner({
    icon: '✅',
    title: isAr ? 'شكراً لتواصلك معنا!' : 'Thank you for reaching out!',
    subtitle: isAr ? 'تم استقبال رسالتك بنجاح — سنرد عليك قريباً عبر البريد أو واتساب' : 'We\u2019ve received your message — we\u2019ll get back to you soon via email or WhatsApp',
    tone: 'success',
  })}
  ${button(`https://wa.me/${WA_NUM()}`, isAr ? '💬 راسلنا الآن عبر واتساب' : '💬 Message us on WhatsApp', { variant: 'whatsapp' })}
`)}
${emailFooter({ dir })}`;

  const adminHtml = renderEmail({ title: isAr ? 'رسالة جديدة — نكستور' : 'New message — Nextor', preheader: message.slice(0, 90), bodyHtml: adminBody, dir });
  const customerHtml = renderEmail({ title: isAr ? 'شكراً لتواصلك — نكستور' : 'Thank you — Nextor', preheader: isAr ? 'تم استقبال رسالتك بنجاح' : 'We received your message', bodyHtml: customerBody, dir });

  const [adminResult, customerResult] = await Promise.all([
    sendEmail({
      to: 'storenextor@gmail.com',
      subject: isAr ? `رسالة جديدة من ${name} — نكستور` : `New message from ${name} — Nextor`,
      html: adminHtml, replyTo: email, tag: 'contact-admin-notify',
    }),
    sendEmail({
      to: email,
      subject: isAr ? 'تم استقبال رسالتك — نكستور' : 'We received your message — Nextor',
      html: customerHtml, tag: 'contact-auto-reply',
    }),
  ]);
  return { adminResult, customerResult };
}

// ── إشعار الأدمن بطلب استرداد جديد أو رسالة عميل جديدة (كانت غائبة تماماً —
// الأدمن ما كان يعرف بطلب/رسالة جديدة إلا لو فتح اللوحة بنفسه يدوياً) ──
async function sendAdminRefundAlertEmail({ requestId, orderId, email, reason, amount, currency, kind = 'new_request', preview = '' }) {
  const isNewMsg = kind === 'new_message';
  const title = isNewMsg ? 'رسالة جديدة من عميل — طلب استرداد' : 'طلب استرداد جديد يحتاج مراجعة';
  const body = `
${emailHeader('لوحة الإدارة — نكستور')}
${card(`
  ${heroBanner({ icon: isNewMsg ? '💬' : '🔔', title, tone: isNewMsg ? 'gold' : 'info' })}
  ${infoTable([
    { label: 'رقم الطلب', value: requestId },
    ...(orderId ? [{ label: 'رقم الشراء', value: orderId }] : []),
    { label: 'العميل', value: email },
    ...(reason ? [{ label: 'السبب', value: reason }] : []),
    ...(amount ? [{ label: 'المبلغ', value: fmtMoney(amount, currency || 'BHD') }] : []),
  ])}
  ${preview ? sectionLabel('نص الرسالة') + `<div style="background:rgba(255,255,255,.03);border:1px solid ${BRAND.divider};border-radius:12px;padding:16px;font-size:13.5px;color:${BRAND.text};line-height:1.75;font-family:${F_AR};white-space:pre-wrap;" class="e-text e-divider">${escMultiline(preview)}</div>` : ''}
  ${button(`https://nextorstore.netlify.app/index.html`, '🔎 فتح لوحة الإدارة', { variant: 'primary' })}
`)}
${emailFooter({ dir: 'rtl' })}`;
  const html = renderEmail({ title: 'تنبيه أدمن — نكستور', preheader: title, bodyHtml: body, dir: 'rtl' });
  return sendEmail({
    to: 'storenextor@gmail.com',
    subject: `${isNewMsg ? '💬' : '🔔'} ${title} — ${requestId}`,
    html, tag: isNewMsg ? 'refund-admin-new-message' : 'refund-admin-new-request',
  });
}

// ── 8. سلة متروكة (تسويق) ──
async function sendAbandonedCartEmail({ to, items = [], total, recoveryUrl }) {
  const rows = items.map((it, i) => `
    <tr><td style="padding:11px 0;${i < items.length - 1 ? `border-bottom:1px solid ${BRAND.divider};` : ''}font-size:13.5px;color:${BRAND.text};font-family:${F_AR};" class="e-text e-divider">
      <strong>${esc(it.name || 'منتج')}</strong> × ${Number(it.quantity) || 1}
    </td>
    <td align="left" dir="ltr" style="padding:11px 0;${i < items.length - 1 ? `border-bottom:1px solid ${BRAND.divider};` : ''}font-size:13px;color:${BRAND.muted};font-family:${F_AR};" class="e-muted e-divider">$${Number(it.priceUSD || 0).toFixed(2)}</td></tr>`).join('');

  const bodyHtml = `
${emailHeader('نسيت شيئاً بسلتك؟ 🛒')}
${card(`
  ${heroBanner({ icon: '🛒', title: 'لا تزال سلتك بانتظارك!', subtitle: 'أكمل طلبك الآن قبل نفاد الكمية', tone: 'gold' })}
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="e-card-alt" style="background:rgba(255,255,255,.025);border:1px solid ${BRAND.divider};border-radius:14px;padding:2px 16px;margin:0 0 12px;"><tr><td>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows}</table>
  </td></tr></table>
  ${infoTable([{ label: 'الإجمالي', value: `$${Number(total || 0).toFixed(2)}`, color: BRAND.success }])}
  ${button(recoveryUrl, '🛍️ أكمل طلبك الآن', { variant: 'primary' })}
`)}
${emailFooter()}`;
  const html = renderEmail({ title: 'نسيت شيئاً؟ — نكستور', preheader: 'لا تزال سلتك بانتظارك في نكستور', bodyHtml });
  return sendEmail({ to, subject: '🛒 نسيت شيئاً؟ سلتك بانتظارك — نكستور', html, tag: 'abandoned-cart' });
}

// ── رسالة تسويقية عامة (نص/HTML جاهز من لوحة التسويق) ──
async function sendMarketingEmail({ to, subject, html, text }) {
  return sendEmail({ to, subject, html, text, tag: 'marketing' });
}

// ── 9. إشعار عمولة إحالة (بيع جديد عبر رابط إحالة العميل) ──
async function sendReferralNotificationEmail({ to, commission }) {
  const bodyHtml = `
${emailHeader('برنامج الإحالة 🎉')}
${card(`
  ${heroBanner({ icon: '🎉', title: 'بيع جديد عبر رابط إحالتك!', subtitle: 'عميل جديد اشترى عبر رابطك الخاص', tone: 'success' })}
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 22px;"><tr>
    <td align="center" style="font-size:30px;font-weight:900;color:${BRAND.success};font-family:${F_AR};">+$${commission} <span style="font-size:14px;color:${BRAND.muted};font-weight:700;">عمولة</span></td>
  </tr></table>
  ${button(waLink('مرحباً، أريد استلام عمولة الإحالة'), '💬 تواصل لاستلام عمولتك', { variant: 'whatsapp' })}
`)}
${emailFooter()}`;
  const html = renderEmail({ title: 'عمولة إحالة جديدة — نكستور', preheader: `ربحت $${commission} عمولة إحالة`, bodyHtml });
  return sendEmail({ to, subject: '🎉 رابط الإحالة الخاص بك أثمر! — نكستور', html, tag: 'referral-notify' });
}

module.exports = {
  // مكوّنات لبناء قوالب جديدة مستقبلاً بنفس الهوية دون تكرار الكود
  BRAND, esc, escMultiline, fmtMoney, renderEmail, emailHeader, card, heroBanner,
  statusBanner, infoTable, button, buttonSpacer, codesBlock, stepsList,
  paragraph, sectionLabel, emailFooter, waLink, sendEmail,
  // الرسائل الجاهزة
  sendOrderReceivedEmail, sendCodesDeliveredEmail, sendSubscriptionRenewedEmail,
  sendSubscriptionExpiringEmail,
  sendRefundCompletedEmail, sendRefundDecisionEmail, sendRefundUpdateEmail,
  sendContactNotifications, sendAbandonedCartEmail, sendMarketingEmail, sendReferralNotificationEmail,
  sendAdminRefundAlertEmail,
};
