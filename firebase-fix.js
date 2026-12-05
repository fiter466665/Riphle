(function(w){
'use strict';

/**
 * firebase-fix.js — نكستور v2.2
 *
 * الإصلاحات:
 * 1. fb_loadPendingChanges: Missing/insufficient permissions → graceful fallback
 * 2. Cloudinary base64 upload → CSP fix (use FormData + File object)
 * 3. Real-time listeners error handling
 * 4. DB exports to window scope
 */

// ════════════════════════════════════════════
// WAIT FOR FIREBASE
// ════════════════════════════════════════════
w._fbReady = false;
var _fbCheckCount = 0;

function _waitForFirebase(callback, maxAttempts) {
  maxAttempts = maxAttempts || 50;
  if (w.db && w.auth && w.FB_ON) { callback(); return; }
  if (_fbCheckCount >= maxAttempts) {
    console.warn('[FB] Firebase not ready after timeout, proceeding anyway');
    callback(); return;
  }
  _fbCheckCount++;
  setTimeout(function(){ _waitForFirebase(callback, maxAttempts); }, 500);
}
w._waitForFirebase = _waitForFirebase;

// ════════════════════════════════════════════
// FIX: fb_loadPendingChanges — Permission guard
// ════════════════════════════════════════════
// المشكلة: عندما لا يكون المستخدم مسجل دخول يرجع "insufficient permissions"
// الحل: نتحقق من الـ auth أولاً قبل أي query على pending_changes

w._fbSafePendingChanges = async function(statusFilter) {
  // Guard: no auth or no db → return empty silently
  if (!w.FB_ON || !w.db) return [];
  if (w.auth && !w.auth.currentUser) {
    // Not logged in — skip the query to avoid permission error
    return [];
  }
  try {
    // Use dynamic import to avoid scope issues
    var snap;
    if (typeof window.fbGetDocs === 'function') {
      snap = await window.fbGetDocs('pending_changes', statusFilter);
    } else {
      return [];
    }
    return snap || [];
  } catch(e) {
    // Silently handle permission errors — don't pollute console
    if (e && e.code && (e.code === 'permission-denied' || e.code === 'PERMISSION_DENIED')) {
      return []; // Normal for non-admin users
    }
    console.warn('[FB] fb_loadPendingChanges:', e.message);
    return [];
  }
};

// Patch the original function if it exists, or define a safe stub
_waitForFirebase(function() {
  var _original_loadPending = w.fb_loadPendingChanges;
  w.fb_loadPendingChanges = async function(statusFilter) {
    if (!w.FB_ON || !w.db) return [];
    // Guard: only proceed if user is admin
    if (w.auth && w.auth.currentUser) {
      try {
        if (typeof _original_loadPending === 'function') {
          return await _original_loadPending(statusFilter);
        }
      } catch(e) {
        if (e && e.code === 'permission-denied') return [];
        console.warn('[FB] fb_loadPendingChanges wrapped:', e.message);
        return [];
      }
    }
    return [];
  };
});

// ════════════════════════════════════════════
// FIX: توثيق الهاتف (fb_listenPhoneVerification / fb_requestWhatsAppPhoneVerification /
// fb_adminListPendingPhoneVerifications) — نفس فئة الخطأ بالضبط ("Missing or
// insufficient permissions") اللي حصلت مع fb_loadPendingChanges أعلاه: الدوال
// كانت تُستدعى قبل ما تستقر حالة Firebase (auth.currentUser موجود بجافاسكربت
// لكن التوكن نفسه لسا ما وصل السيرفر) — بالذات بأول تحميل للصفحة. نطبّق نفس
// نمط _waitForFirebase المستخدم أعلاه لضمان الاستقرار قبل أي استدعاء فعلي.
// ════════════════════════════════════════════
_waitForFirebase(function() {
  var _origRequestWA = w.fb_requestWhatsAppPhoneVerification;
  if (typeof _origRequestWA === 'function') {
    w.fb_requestWhatsAppPhoneVerification = async function(phone){
      if (!w.auth || !w.auth.currentUser) return { ok:false, error:'لازم تسجّل دخول أولاً' };
      try { return await _origRequestWA(phone); }
      catch(e){
        if (e && e.code === 'permission-denied') return { ok:false, error:'تعذّر إرسال طلب التوثيق، أعد تحميل الصفحة وحاول مجدداً' };
        console.warn('[FB] fb_requestWhatsAppPhoneVerification wrapped:', e.message);
        return { ok:false, error:'تعذّر إرسال طلب التوثيق، حاول مجدداً' };
      }
    };
  }

  var _origListen = w.fb_listenPhoneVerification;
  if (typeof _origListen === 'function') {
    w.fb_listenPhoneVerification = function(cb){
      if (!w.auth || !w.auth.currentUser) return null;
      // ننتظر تيك واحد إضافي (300ms) بعد تأكيد جهوزية Firebase — يعطي
      // وقت كافٍ لتوكن المصادقة يستقر قبل فتح المستمع، بدل محاولة فورية
      // بنفس اللحظة اللي تستقر فيها _waitForFirebase (سبب الخطأ الأصلي).
      var unsub = null, cancelled = false;
      setTimeout(function(){
        if (cancelled) return;
        try { unsub = _origListen(cb); }
        catch(e){ console.warn('[FB] fb_listenPhoneVerification wrapped:', e.message); }
      }, 300);
      return function(){ cancelled = true; if (unsub) unsub(); };
    };
  }

  var _origAdminList = w.fb_adminListPendingPhoneVerifications;
  if (typeof _origAdminList === 'function') {
    w.fb_adminListPendingPhoneVerifications = async function(){
      if (!w.auth || !w.auth.currentUser) return [];
      try { return await _origAdminList(); }
      catch(e){
        if (e && e.code === 'permission-denied') return []; // طبيعي لغير الأدمن
        console.warn('[FB] fb_adminListPendingPhoneVerifications wrapped:', e.message);
        return [];
      }
    };
  }
});

// ════════════════════════════════════════════
// FIX: Cloudinary Upload — Remove base64 connect-src violation
// ════════════════════════════════════════════
// المشكلة: إرسال base64 data URI مباشرة للـ fetch → CSP تمنعه
// الحل: تحويل base64 إلى File/Blob أولاً ثم إرسال FormData

w._cloudinaryUploadSafe = async function(imageData, cloudName, uploadPreset, isAdmin) {
  var prefix = isAdmin ? '[Cloudinary Admin]' : '[Cloudinary]';

  if (!cloudName || cloudName === 'YOUR_CLOUD_NAME') {
    console.warn(prefix + ' Cloud name not configured');
    return null;
  }

  try {
    var blob;

    // Convert base64 data URI to Blob to avoid CSP connect-src violation
    if (typeof imageData === 'string' && imageData.startsWith('data:')) {
      var parts = imageData.split(',');
      var mime = parts[0].match(/:(.*?);/)[1];
      var bStr = atob(parts[1]);
      var n = bStr.length;
      var u8 = new Uint8Array(n);
      for (var i = 0; i < n; i++) u8[i] = bStr.charCodeAt(i);
      blob = new Blob([u8], { type: mime });
    } else if (imageData instanceof Blob || imageData instanceof File) {
      blob = imageData;
    } else {
      console.warn(prefix + ' Invalid image data type');
      return null;
    }

    if (blob.size > 10000000) {
      console.warn(prefix + ' Image too large (>10MB)');
      return null;
    }

    var formData = new FormData();
    formData.append('file', blob, 'upload.jpg');
    formData.append('upload_preset', uploadPreset);

    var res = await fetch(
      'https://api.cloudinary.com/v1_1/' + cloudName + '/image/upload',
      { method: 'POST', body: formData }
    );

    if (!res.ok) throw new Error('HTTP ' + res.status);
    var data = await res.json();
    console.log(prefix + ' ✅ Uploaded:', data.secure_url);
    return data.secure_url;

  } catch(e) {
    // Only log if not a network/CSP block (those are expected in dev)
    if (e.message && e.message.indexOf('Failed to fetch') === -1) {
      console.warn(prefix + ' Upload error:', e.message);
    } else {
      console.warn(prefix + ' ❌ Upload failed (network/CSP). Check Cloudinary preset settings.');
    }
    return null;
  }
};

// Patch window.uploadToCloudinary if firebase.js exports it
_waitForFirebase(function() {
  if (typeof w.uploadToCloudinary === 'function') {
    var _orig = w.uploadToCloudinary;
    w.uploadToCloudinary = function(imageData) {
      // Intercept and use safe version
      var cloudName = 'dbjceyldd';
      var preset = 'nextor_uploads';
      return w._cloudinaryUploadSafe(imageData, cloudName, preset, false);
    };
  }
  if (typeof w.adminUploadToCloudinary === 'function') {
    w.adminUploadToCloudinary = function(imageData) {
      var cloudName = 'dbjceyldd';
      var preset = 'nextor_uploads';
      return w._cloudinaryUploadSafe(imageData, cloudName, preset, true);
    };
  }
});

// ════════════════════════════════════════════
// SAFE FIRESTORE WRAPPERS
// ════════════════════════════════════════════
w._fbSafeOp = function(name, fn) {
  try {
    if (!w.db) { console.warn('[FB] ' + name + ': DB not ready'); return null; }
    return fn();
  } catch (e) {
    console.error('[FB] ' + name + ':', e.message);
    return null;
  }
};

w._fbSafeListener = function(name, listenerFn, onError) {
  try {
    if (!w.db) {
      if (typeof onError === 'function') onError([]);
      return function(){};
    }
    var unsub = listenerFn();
    var timeout = setTimeout(function(){
      if (typeof unsub === 'function') unsub();
    }, 30 * 60 * 1000);
    return function(){ clearTimeout(timeout); if(typeof unsub==='function') unsub(); };
  } catch (e) {
    console.error('[FB] ' + name + ' listener:', e.message);
    if (typeof onError === 'function') onError([]);
    return function(){};
  }
};

// ════════════════════════════════════════════
// INIT
// ════════════════════════════════════════════
function _init() {
  _waitForFirebase(function() {
    w._fbReady = true;
    if (typeof w.fb_initAdminList === 'function') w.fb_initAdminList();
    if (typeof w._fbFlushQueue === 'function') w._fbFlushQueue();
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', _init);
} else {
  _init();
}

// ════════════════════════════════════════════
// SELECTIVE CONSOLE SUPPRESSION
// ════════════════════════════════════════════
// Only suppress noise, never hide real errors
var _suppress = [
  'WebChannelConnection',
  'transport errored',
  'ERR_CONNECTION_CLOSED',
  'ERR_BLOCKED_BY_CLIENT',
  'via.placeholder.com'
];

var _origWarn = console.warn.bind(console);
console.warn = function() {
  var msg = arguments[0] ? String(arguments[0]) : '';
  if (_suppress.some(function(p){ return msg.indexOf(p) !== -1; })) return;
  _origWarn.apply(console, arguments);
};

})(window);
