/* ══════════════════════════════════════════════════════════════════
   NEXTOR — NxStore
   بديل كامل عن localStorage يعتمد بالكامل على Firebase Firestore.
   - كل جهاز/زائر يحصل على هوية عبر Firebase Anonymous Auth (بدون أي
     تخزين محلي يدوي — Firebase نفسه يحافظ على الجلسة داخل IndexedDB).
   - كل البيانات (سلة، مفضلة، تفضيلات، سجل إشعارات، محادثة AI...)
     تُخزَّن في مستند Firestore واحد لكل جهاز: /device_states/{uid}
   - يوفّر نفس واجهة localStorage (getItem/setItem/removeItem) حتى
     يسهل استبدال كل الاستدعاءات القديمة بأقل تعديل ممكن، لكن التخزين
     الفعلي كله على Firebase.
   - القراءة تُقرأ من ذاكرة مؤقتة (cache) تُملأ فور اتصال Firestore،
     والكتابة تُرسل مباشرة إلى Firestore (مع تجميع/تأخير بسيط لتقليل
     عدد الطلبات).
   ══════════════════════════════════════════════════════════════════ */

// 🔒 هروب HTML مشترك لكل الصفحات (nx-store.js أول سكربت يُحمَّل بكل صفحة).
// استخدمه عند إدراج أي نص يتحكم به مستخدم (اسم، بريد، تعليق، اسم منتج بطلب...) داخل innerHTML أو قالب HTML.
// يُهرِّب & < > " ' فيصلح لسياق النص وسياق الخاصية المقتبسة. (لسياق JS داخل onclick استخدم
// _nxEsc(JSON.stringify(value)).) shared.js يعرّف نفس الدالة — الإعادة متطابقة وآمنة.
function _nxEsc(s){
  return String(s==null?'':s).replace(/[&<>"']/g, function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
  });
}
window._nxEsc = _nxEsc;


(function(){
  'use strict';

  var COLLECTION = 'device_states';
  var WRITE_DEBOUNCE_MS = 500;

  var _cache = {};           // نسخة محلية في الذاكرة فقط (لا تُحفظ على القرص)
  var _dirty = {};           // مفاتيح تغيّرت ولم تُرسَل بعد
  var _deleted = {};         // مفاتيح طُلب حذفها
  var _uid = null;
  var _ready = false;
  var _readyCallbacks = [];
  var _writeTimer = null;

  function log(){ try{ console.log.apply(console, ['[NxStore]'].concat([].slice.call(arguments))); }catch(e){} }

  // ── جدولة الكتابة إلى Firestore (مُجمَّعة لتقليل عدد الطلبات) ──
  function scheduleFlush(){
    if(_writeTimer) clearTimeout(_writeTimer);
    _writeTimer = setTimeout(flush, WRITE_DEBOUNCE_MS);
  }

  var _flushRetries = 0;
  var MAX_FLUSH_RETRIES = 5;

  async function flush(){
    if(!_uid || !window.db || !window.doc || !window.setDoc) return;
    var toWrite = _dirty;
    var toDelete = _deleted;
    _dirty = {};
    _deleted = {};
    if(Object.keys(toWrite).length===0 && Object.keys(toDelete).length===0) return;
    try{
      var payload = Object.assign({}, toWrite);
      // Firestore يرفض قيم undefined — نحوّل الحذف إلى null (تُتجاهَل عند التحميل)
      Object.keys(toDelete).forEach(function(k){ payload[k] = null; });
      await window.setDoc(window.doc(window.db, COLLECTION, _uid), payload, { merge:true });
      _flushRetries = 0; // نجحت الكتابة — إعادة تصفير عدّاد المحاولات
    }catch(e){
      // أعد البيانات لقائمة الانتظار حتى لا تُفقد
      Object.keys(toWrite).forEach(function(k){ _dirty[k]=toWrite[k]; });
      Object.keys(toDelete).forEach(function(k){ _deleted[k]=true; });
      _flushRetries++;
      if(_flushRetries === 1){
        // أول فشل فقط — نطبعه كاملاً (مفيد للتشخيص)
        log('flush error', e.message, '— سيُعاد المحاولة مع تأخير تصاعدي (المحاولة', _flushRetries+'/'+MAX_FLUSH_RETRIES+')');
      }
      if(_flushRetries > MAX_FLUSH_RETRIES){
        // تجاوزنا الحد الأقصى للمحاولات — نتوقف عن إعادة المحاولة لتفادي سيل
        // أخطاء لا نهائي في الـ Console (شائع عند حجب Firestore من إضافات
        // المتصفح مثل Brave Shields/أدوات حجب الإعلانات، أو مشكلة صلاحيات
        // حقيقية في Firestore Security Rules). البيانات تبقى محفوظة محلياً
        // في الذاكرة (_cache) وتعمل الميزات بشكل طبيعي، لكن دون مزامنة سحابية
        // حتى يُعاد تحميل الصفحة أو يحدث تغيير جديد يُعيد المحاولة من جديد.
        if(_flushRetries === MAX_FLUSH_RETRIES+1){
          log('توقفت المزامنة مع Firestore بعد', MAX_FLUSH_RETRIES, 'محاولات فاشلة. البيانات تعمل محلياً فقط الآن. السبب الشائع: حجب من إضافة متصفح (Brave Shields/AdBlock) أو صلاحيات Firestore.');
        }
        return;
      }
      var delay = Math.min(3000 * Math.pow(2, _flushRetries-1), 30000); // 3s,6s,12s,24s,30s(cap)
      setTimeout(scheduleFlush, delay);
    }
  }

  // ── التحميل الأولي من Firestore ──
  async function hydrate(){
    if(!window.db || !window.doc || !window.getDoc){
      // Firestore لسه ما جهز — جرّب بعد قليل
      setTimeout(hydrate, 250);
      return;
    }
    try{
      var snap = await window.getDoc(window.doc(window.db, COLLECTION, _uid));
      if(snap && snap.exists()){
        var data = snap.data() || {};
        Object.keys(data).forEach(function(k){
          if(data[k] !== null && data[k] !== undefined) _cache[k] = data[k];
        });
      }
    }catch(e){
      log('hydrate error', e.message);
    }
    _ready = true;
    var cbs = _readyCallbacks;
    _readyCallbacks = [];
    cbs.forEach(function(cb){ try{ cb(); }catch(e){} });
    try{ document.dispatchEvent(new CustomEvent('nx:store-ready')); }catch(e){}
  }

  function boot(){
    if(window._fbUid){
      _uid = window._fbUid;
      hydrate();
      return;
    }
    if(typeof window._fbOnAuthReady === 'function'){
      window._fbOnAuthReady(function(user){
        _uid = user.uid;
        hydrate();
      });
      return;
    }
    // firebase.js لم يُحمَّل بعد — أعد المحاولة
    setTimeout(boot, 200);
  }

  // ══════════════════════════════════════════
  // الواجهة العامة — نفس أسلوب localStorage
  // ══════════════════════════════════════════
  window.NxStore = {
    ready: false,

    onReady: function(cb){
      if(_ready) cb();
      else _readyCallbacks.push(cb);
    },

    getItem: function(key){
      return Object.prototype.hasOwnProperty.call(_cache, key) ? _cache[key] : null;
    },

    setItem: function(key, value){
      var v = (typeof value === 'string') ? value : String(value);
      _cache[key] = v;
      delete _deleted[key];
      _dirty[key] = v;
      scheduleFlush();
    },

    removeItem: function(key){
      delete _cache[key];
      delete _dirty[key];
      _deleted[key] = true;
      scheduleFlush();
    },

    // مساعد لقراءة/كتابة JSON مباشرة (اختياري، لتبسيط الكود)
    getJSON: function(key, fallback){
      try{
        var raw = this.getItem(key);
        return raw ? JSON.parse(raw) : (fallback !== undefined ? fallback : null);
      }catch(e){ return fallback !== undefined ? fallback : null; }
    },
    setJSON: function(key, obj){
      try{ this.setItem(key, JSON.stringify(obj)); }catch(e){}
    },

    // يرجع كل المفاتيح المخزّنة حالياً (اختيارياً المطابقة لبادئة معيّنة)
    // بديل عن Object.keys(localStorage) — يعمل على النسخة المحمّلة في الذاكرة
    keys: function(prefix){
      var all = Object.keys(_cache);
      return prefix ? all.filter(function(k){ return k.indexOf(prefix)===0; }) : all;
    },

    // للتصحيح: هل الاتصال بـ Firestore جاهز والهوية معروفة؟
    isReady: function(){ return _ready; },
    getDeviceId: function(){ return _uid; }
  };

  // خاصية "ready" تُحدَّث تلقائياً كي يقدر أي كود قديم يفحصها كـ boolean
  Object.defineProperty(window.NxStore, 'ready', {
    get: function(){ return _ready; }
  });

  boot();
})();
