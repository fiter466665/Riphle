'use strict';
/**
 * currency-helper.js — المصدر الوحيد لأسعار الصرف وتحويل العملات بالسيرفر.
 *
 * ⚠️ تعريف المعدّل (RATES): "كم وحدة من هذه العملة تساوي 1 دولار".
 *    BHD: 0.377  يعني  1$ = 0.377 د.ب      SAR: 3.75  يعني  1$ = 3.75 ر.س
 *    لذلك:
 *      USD → عملة   :  ضرب   (usd * RATES[cur])
 *      عملة → USD   :  قسمة  (amount / RATES[cur])
 *
 * كان paypal-create-order.js يعكس الاتجاهين (قسمة بدل ضرب وبالعكس)، فيُحمَّل العميل
 * ~7× زيادة بـ BHD/OMR (و~10× بـ KWD) وينقص ~93% بـ SAR/AED. هذا الملف +
 * test/currency.test.js يمنعان رجوع الخطأ، وأي ملف جديد يحتاج تحويل عملة يستورد منه
 * بدل نسخ الجدول.
 */

const RATES = Object.freeze({
  USD: 1,
  BHD: 0.377,
  SAR: 3.75,
  KWD: 0.307,
  AED: 3.67,
  QAR: 3.64,
  OMR: 0.385,
  EGP: 30.9, // للتقدير الداخلي فقط — غير مفعّل للدفع عبر PayPal
});

// عدد الخانات العشرية حسب العملة (الافتراضي 2)
const DECIMALS = Object.freeze({ BHD: 3, KWD: 3, OMR: 3 });

function hasRate(cur) {
  return Object.prototype.hasOwnProperty.call(RATES, cur);
}

function decimalsOf(cur) {
  return DECIMALS[cur] != null ? DECIMALS[cur] : 2;
}

// تقريب نقدي حتمي (يتفادى مشاكل toFixed مع الأعداد الثنائية مثل 1.005)
function roundMoney(amount, cur) {
  const d = decimalsOf(cur || 'USD');
  const n = Number(amount);
  if (!isFinite(n)) return 0;
  const sign = n < 0 ? -1 : 1;
  return sign * Number(Math.round(Number(Math.abs(n) + 'e' + d)) + 'e-' + d);
}

function rateOf(cur) {
  if (!hasRate(cur)) throw new Error('NO_RATE_FOR_' + String(cur));
  return RATES[cur];
}

// دولار → عملة (ضرب)
function usdToCurrency(usd, cur) {
  return roundMoney(Number(usd) * rateOf(cur), cur);
}

// عملة → دولار (قسمة)
function currencyToUsd(amount, cur) {
  return roundMoney(Number(amount) / rateOf(cur), 'USD');
}

// دولار → دينار بحريني
function usdToBhd(usd) {
  return roundMoney(Number(usd) * RATES.BHD, 'BHD');
}

/**
 * العملات المفعّلة للدفع عبر PayPal.
 * الافتراضي USD فقط: PayPal لا يقبل BHD/KWD/QAR/OMR أصلاً، وSAR/AED متاحتان فقط
 * لحسابات مفعّل لها ميزة "presentment currency" (إصدار محدود). فعّل غيرها صراحةً
 * بمتغير البيئة PAYPAL_ENABLED_CURRENCIES (مثال: "USD,SAR,AED") فقط بعد التأكد
 * من دعم حسابك لها. أي عملة بلا سعر صرف معرَّف هنا تُتجاهل دائماً (منع الدفع بعملة
 * بلا تحويل صحيح).
 */
function enabledPayPalCurrencies(env) {
  const raw = String((env || process.env).PAYPAL_ENABLED_CURRENCIES || 'USD');
  const list = raw
    .split(',')
    .map((s) => s.trim().toUpperCase())
    .filter((c) => /^[A-Z]{3}$/.test(c) && hasRate(c) && c !== 'EGP');
  const set = new Set(['USD', ...list]);
  return Array.from(set);
}

module.exports = {
  RATES,
  DECIMALS,
  hasRate,
  rateOf,
  decimalsOf,
  roundMoney,
  usdToCurrency,
  currencyToUsd,
  usdToBhd,
  enabledPayPalCurrencies,
};
