# ترقية الإصدار 13 — خطوات إلزامية (بالترتيب)

> التفاصيل الكاملة بـ `CHANGES.md` (أول قسم). هذا الملف لا يُنشر علناً (مستبعَد من `dist/`).

## 0) محلياً قبل أي نشر
```bash
npm install                 # يحدّث package-lock.json (كان ينقصه web-push و@sentry/node) — أودِعه
npm test                    # 8 ملفات اختبار (189 اختباراً) — يجب أن تنجح كلها
npm run lint                # صياغة كل JS والسكربتات المضمّنة وJSON
npm run secret-scan         # لا أسرار مكتوبة صراحةً
npm run build               # يبني dist/ ويتأكد أن كل ملف مُشار إليه منشور
```

## 1) أسرار — دوّرها الآن (كانت علنية أو مسرّبة)
- **كلمة مرور الأدمن القديمة**: هاشها كان بملف عام وكُسر بثوانٍ. غيّرها أينما استُخدمت.
- **`ADMIN_SECRET`**: إن لم يكن قد دُوِّر بعد v10، دوّره بقيمة طويلة عشوائية. احذف متغير **`ADMIN_SECRET_KEY`** (كان يعود لقيمة مسرّبة).
- لو نُشر أي إصدار سابق يحوي `paygcc-webhook.js` أو `test-payment.js` أو `paypal-ipn.js` فراجع طلبات `source: 'paygcc'` والطلبات المسلَّمة بلا دفع PayPal مطابق.

## 2) متغيرات Netlify (Site settings → Environment variables)
| المتغير | القيمة |
|---|---|
| `ADMIN_PASSWORD_HASH` | ناتج `npm run hash-admin-password` (اختياري: بدونه يعمل دخول Google فقط، وكلمة المرور تعطي 503 صريحاً) |
| `SUPER_ADMIN_EMAIL` | اختياري (الافتراضي بريد المدير الحالي) |
| `PAYPAL_ENABLED_CURRENCIES` | **اتركه غير مضبوط** (= USD فقط). لا تضف SAR/AED/... إلا بعد تأكيد أن حساب PayPal يدعمها (BHD/KWD/QAR/OMR غير مدعومة) |
| `FIREBASE_SERVICE_ACCOUNT` | **مطلوب** (Admin SDK): التحقق من هوية Google بالأدمن، عدّادات الكوبون، الإشعارات |

## 3) النشر — الترتيب مهم
1. **انشر الموقع** (push). الواجهة الجديدة تعمل مع القواعد القديمة والجديدة؛ القديمة لا تعمل مع الجديدة.
   - تحقق: `SITE_URL=https://… npm run smoke-test`، وافتح: الرئيسية، صفحة منتج، `checkout` (العملة USD)، `login`، `account`.
2. **نظّف البيانات الشخصية العامة** (مرة واحدة، تجريبي أولاً):
   ```bash
   FIREBASE_SERVICE_ACCOUNT='{...}' node scripts/cleanup-public-pii.js                       # يعرض ما سيتغيّر
   FIREBASE_SERVICE_ACCOUNT='{...}' node scripts/cleanup-public-pii.js --apply --normalize-order-emails
   ```
   (ينقل عدّادات الكوبون الشخصية لمخزن خاص، يحذف email/phone من التقييمات والأسئلة العامة، ويوحّد بريد الطلبات القديمة.)
3. **انشر قواعد Firestore**: `firebase deploy --only firestore:rules` — **جرّبها قبلها بـ emulator أو على مشروع تجريبي**
   (اختُبرت بمحاكٍ مصغّر فقط).
4. اختبر بعد القواعد: دخول Google كأدمن ← تفتح اللوحة؛ عميل Google يرى طلباته؛ عميل كلمة مرور غير موثَّق يرى تنبيه التأكيد؛
   زائر مجهول لا يقرأ `settings/stats` ولا `user_xp`.

## 4) Google Cloud / Firebase
- **قيّد مفتاح Firebase API** بـ HTTP referrers (نطاق موقعك فقط): المفتاح علني بحكم التصميم، فالقيد هو حمايته.
- (اختياري) فعّل Firebase App Check.

## 5) ما الذي سيلاحظه الناس
- **العملاء بكلمة مرور (قبل v13)**: تنبيه بـ `account.html` لتأكيد البريد ليظهر سجل طلباتهم (Google/المؤكَّدون لا يتأثرون).
- **المشرفون**: يدخلون بـ Google (بريد موثَّق شرط)، وقائمة الصلاحيات تُحمَّل بعد الدخول. أول دخول بمتصفح جديد قد يحتاج إعادة تحميل.
- **الدفع**: بالدولار (USD) فقط افتراضياً — صف العملة يختفي من صفحة الدفع حتى تُفعّل عملات أخرى.
- أرقام الطلبات الجديدة أطول قليلاً (`NXT-<وقت>-<8 خانات عشوائية>`).

## 6) فحوصات سريعة بعد النشر (ادفع بالـ Sandbox)
- سلة بـ $10 ← مبلغ PayPal = 10.00 USD. وكوبون 20% ← 8.00 USD.
- `curl -s https://…/.netlify/functions/paypal-create-order | jq .currencies` ← `["USD"]`.
- `curl -I https://…/CHANGES.md` و`/firestore.rules` و`/netlify/functions/ai.js` ← **404** (لم تعد منشورة).
- `curl -I https://…/products` ← ترويسات `Content-Security-Policy` و`X-Frame-Options` موجودة.

## 7) للرجوع
القواعد القديمة محفوظة بالتاريخ (git). لا ترجع لـ `publish = "."` ولا تعِد ملفات الدفع المحذوفة (`paygcc-webhook`، `paypal-ipn`، `test-payment`) —
اختبار `payment-security` سيفشل عمداً.
