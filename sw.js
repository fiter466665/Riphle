// sw.js — نكستور Service Worker v3.0
// ⚠️ CACHE_NAME يُستبدل تلقائياً أثناء البناء على Netlify (انظر
// scripts/generate-sw-version.js) بمعرّف فريد لكل نشرة — حتى لا يبقى
// المستخدمون عالقين على نسخة كاش قديمة بعد كل تحديث تنسى تغيير رقمه يدوياً.
const CACHE_NAME = 'nextor-v2';
// كل الأسماء مبنية على CACHE_NAME نفسه — تعديل واحد بالأعلى يكفي لتفريغ الكل
const STATIC_CACHE       = CACHE_NAME + '-static';
const RUNTIME_ASSET_CACHE = CACHE_NAME + '-assets';   // CSS/JS من نفس النطاق
const RUNTIME_IMAGE_CACHE = CACHE_NAME + '-images';   // صور المنتجات (محلية أو Cloudinary)
const RUNTIME_FONT_CACHE  = CACHE_NAME + '-fonts';    // خطوط Google Fonts
const CURRENT_CACHES = [CACHE_NAME, STATIC_CACHE, RUNTIME_ASSET_CACHE, RUNTIME_IMAGE_CACHE, RUNTIME_FONT_CACHE];

// حد أقصى لعدد الصور المخزّنة بالكاش حتى ما يتضخم storage الجهاز بلا حدود
const IMAGE_CACHE_MAX_ENTRIES = 150;

const STATIC_FILES = [
  '/',
  '/index.html',
  '/shared.css',
  '/manifest.json',
  '/offline.html',
  '/favicon.png',
  '/nextor-logo.png',
  '/nextor-logo-icon.png',
  '/nextor-logo-nav.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then(cache => {
      return cache.addAll(STATIC_FILES).catch(err => {
        console.warn('SW cache addAll partial fail:', err);
      });
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames
          .filter(name => !CURRENT_CACHES.includes(name))
          .map(name => caches.delete(name))
      );
    }).then(() => self.clients.claim())
  );
});

function isImageRequest(url) {
  return /\.(png|jpe?g|webp|gif|svg|avif|ico)$/i.test(url.pathname) || url.hostname.includes('cloudinary');
}
function isFontRequest(url) {
  return /\.(woff2?|ttf|otf|eot)$/i.test(url.pathname) || url.hostname.includes('fonts.gstatic');
}
function isStaticAssetRequest(url) {
  return /\.(js|css)$/i.test(url.pathname);
}

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length <= maxEntries) return;
  // أبسط سياسة تفريغ: نحذف الأقدم أولاً (ترتيب الإدخال بالكاش)
  const excess = keys.length - maxEntries;
  for (let i = 0; i < excess; i++) await cache.delete(keys[i]);
}

// Cache-first — مناسبة للصور والخطوط لأنها نادراً ما تتغير ومحتواها ثقيل نسبياً.
// نقبل حتى الاستجابات opaque (صور من نطاقات خارجية بلا CORS مثل بعض روابط
// Cloudinary) لأن هذا هو النمط المتبع لتخزين صور CDN خارجية بالـ Service Worker.
async function cacheFirst(request, cacheName, trimTo) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  try {
    const response = await fetch(request);
    if (response && (response.status === 200 || response.type === 'opaque')) {
      cache.put(request, response.clone());
      if (trimTo) trimCache(cacheName, trimTo).catch(() => {});
    }
    return response;
  } catch (e) {
    return cached || new Response('', { status: 503 });
  }
}

// Stale-while-revalidate — مناسبة لملفات CSS/JS من نفس النطاق: نعرض النسخة
// المخزّنة فوراً (سرعة)، وبنفس الوقت نجيب نسخة جديدة بالخلفية لتحديث الكاش
// للمرة الجاية — بدون ما ننتظرها قبل ما نعرض شي للمستخدم.
async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const networkPromise = fetch(request).then(response => {
    if (response && response.status === 200) cache.put(request, response.clone());
    return response;
  }).catch(() => null);
  return cached || (await networkPromise) || new Response('', { status: 503 });
}

self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);

  // تجاهل schemes غير مدعومة (chrome-extension, data, blob, etc.)
  if (!url.protocol.startsWith('http')) return;

  // تجاهل جميع الطلبات الخارجية والـ APIs
  if (
    url.hostname.includes('firebase') ||
    url.hostname.includes('googleapis') ||
    (url.hostname.includes('gstatic') && !url.hostname.includes('fonts.gstatic')) ||
    url.hostname.includes('paypal') ||
    url.hostname.includes('paypalobjects') ||
    url.hostname.includes('emailjs') ||
    url.hostname.includes('anthropic') ||
    url.hostname.includes('googletagmanager') ||
    url.hostname.includes('jsdelivr') ||
    url.hostname.includes('cloudflare') ||
    url.pathname.startsWith('/.netlify/') ||
    request.method !== 'GET'
  ) {
    return;
  }

  // ── صور (محلية أو Cloudinary) ──
  if (isImageRequest(url)) {
    event.respondWith(cacheFirst(request, RUNTIME_IMAGE_CACHE, IMAGE_CACHE_MAX_ENTRIES));
    return;
  }

  // ── خطوط Google Fonts ──
  if (isFontRequest(url)) {
    event.respondWith(cacheFirst(request, RUNTIME_FONT_CACHE));
    return;
  }

  // ── CSS/JS من نفس النطاق ──
  if (url.origin === self.location.origin && isStaticAssetRequest(url)) {
    event.respondWith(staleWhileRevalidate(request, RUNTIME_ASSET_CACHE));
    return;
  }

  event.respondWith(
    fetch(request)
      .then(response => {
        if (response && response.status === 200 && response.type === 'basic') {
          const responseToCache = response.clone();
          caches.open(CACHE_NAME).then(cache => {
            cache.put(request, responseToCache);
          });
        }
        return response;
      })
      .catch(() => {
        return caches.match(request).then(cached => {
          if (cached) return cached;
          if (request.headers.get('accept') && request.headers.get('accept').includes('text/html')) {
            return caches.match('/offline.html') || new Response(
              '<html dir="rtl"><body style="font-family:Cairo,sans-serif;background:#0a0a0f;color:#e8e8f0;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;text-align:center"><div><h1 style="color:#f5c842">نكستور</h1><p>لا يوجد اتصال بالإنترنت</p><button onclick="location.reload()" style="background:#f5c842;color:#0a0a0f;border:none;padding:12px 24px;border-radius:10px;font-weight:700;cursor:pointer;font-size:1rem">إعادة المحاولة</button></div></body></html>',
              { headers: { 'Content-Type': 'text/html;charset=utf-8' } }
            );
          }
          return new Response('', { status: 503 });
        });
      })
  );
});

self.addEventListener('push', event => {
  if (!event.data) return;
  // ⚠️ لا نفترض إن الحمولة JSON صالحة دائماً — لو send-push.js أرسل نص خام
  // بالغلط أو صار خلل بالتنسيق، event.data.json() يرمي استثناء ويمنع ظهور
  // أي إشعار إطلاقاً بصمت. نتعامل بأمان مع أي شكل ممكن للحمولة.
  let data = {};
  try { data = event.data.json(); }
  catch (e) { data = { title: 'نكستور', body: event.data.text ? event.data.text() : '' }; }

  const title = data.title || 'نكستور';
  const options = {
    body: data.body || '',
    icon: data.icon || '/logo.png',
    badge: '/logo.png',
    dir: 'rtl',
    lang: 'ar',
    tag: data.tag || undefined,       // نفس tag يستبدل الإشعار القديم بدل تكديسه (مفيد لتحديثات حالة نفس الطلب)
    renotify: !!data.tag,
    data: { url: data.url || '/' }
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || '/';
  event.waitUntil(
    // لو فيه تبويب مفتوح أصلاً على نفس الموقع، نركّز عليه وننقله للرابط
    // بدل ما نفتح تبويب جديد كل مرة (يسبب تكدّس تبويبات مزعج للعميل)
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(windowClients => {
      for (const client of windowClients) {
        if ('focus' in client) {
          client.navigate ? client.navigate(targetUrl).catch(() => {}) : null;
          return client.focus();
        }
      }
      return clients.openWindow(targetUrl);
    })
  );
});
