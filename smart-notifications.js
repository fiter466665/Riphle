/* ══════════════════════════════════════════════════════════════════
   NEXTOR — SMART NOTIFICATIONS SYSTEM (customer-facing)
   نظام إشعارات ذكي لكل زوار/عملاء المتجر:
   - جرس إشعارات + لوحة سجل + توست منبثق
   - تنبيهات ذكية: عودة للمخزون، انخفاض السعر، تذكير بالسلة،
     تحديث حالة الطلب، ترحيب بالزائر الجديد
   - دعم إشعارات المتصفح (Web Notifications API) اختيارياً
   يعمل بالكامل عبر NxStore (Firebase Firestore) — لا يوجد أي تخزين محلي.
   ══════════════════════════════════════════════════════════════════ */

(function(){
  'use strict';

  var LS_NOTIFS   = 'nx_smart_notifs_v1';      // سجل الإشعارات
  var LS_SEEN_PRICE = 'nx_seen_prices_v1';      // آخر سعر شوهد لكل منتج

  // تنقية HTML آمنة قبل الإدراج بـ innerHTML — بعض الصفحات (مثل sports-iptv.html)
  // ما تحمّل shared.js فتكون window._nxEsc غير معرَّفة، فنستخدم نسخة بديلة محلية
  // بنفس المنطق بدل ما نفترض توفرها دائماً (كان بيرمي خطأ ويكسر عرض الإشعارات كاملاً).
  function _nxEscNotif(s){
    if (typeof window._nxEsc === 'function') return window._nxEsc(s);
    return String(s==null?'':s).replace(/[&<>"']/g, function(c){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }
  var LS_SEEN_STOCK = 'nx_seen_stock_v1';       // آخر حالة مخزون لكل منتج
  var LS_FIRST_VISIT = 'nx_first_visit_done';
  var LS_CART_TS = 'nx_cart_last_touch';
  var LS_PUSH_OPT = 'nx_push_opt_in';
  var MAX_STORED = 60;
  var ABANDON_MS = 20 * 60 * 1000; // 20 دقيقة بدون تفاعل مع سلة فيها منتجات
  var CHECK_INTERVAL = 30 * 1000;

  var isAr = (function(){
    try{ return (window.lang||document.documentElement.lang||'ar').indexOf('en')===-1; }catch(e){ return true; }
  })();

  function t(ar,en){ return isAr?ar:en; }

  // ── تخزين ──
  function readNotifs(){
    try{ return JSON.parse(NxStore.getItem(LS_NOTIFS)||'[]'); }catch(e){ return []; }
  }
  function writeNotifs(list){
    try{ NxStore.setItem(LS_NOTIFS, JSON.stringify(list.slice(-MAX_STORED))); }catch(e){}
  }
  function readJSON(key){
    try{ return JSON.parse(NxStore.getItem(key)||'{}'); }catch(e){ return {}; }
  }
  function writeJSON(key,obj){
    try{ NxStore.setItem(key, JSON.stringify(obj)); }catch(e){}
  }

  // ── إضافة إشعار جديد (يخزّن + يبني توست + إشعار متصفح إن متاح) ──
  function addSmartNotification(opts){
    var notif = {
      id: 'n_'+Date.now()+'_'+Math.random().toString(36).slice(2,7),
      type: opts.type||'info',           // info | success | warning | price | stock | cart | order
      icon: opts.icon||'🔔',
      title: opts.title||'',
      message: opts.message||'',
      link: opts.link||null,
      ts: Date.now(),
      read: false
    };
    var list = readNotifs();
    list.push(notif);
    writeNotifs(list);
    updateBadge();
    showToastNotif(notif);
    maybeBrowserNotify(notif);
    return notif;
  }
  window.addSmartNotification = addSmartNotification;

  // ── دفعة الشارة (badge) على الجرس ──
  function updateBadge(){
    var list = readNotifs();
    var unread = list.filter(function(n){ return !n.read; }).length;
    var badge = document.getElementById('nx-notif-badge');
    var drawerBadge = document.getElementById('drawer-notif-badge');
    [badge, drawerBadge].forEach(function(b){
      if(!b) return;
      if(unread>0){
        b.textContent = unread>99?'99+':String(unread);
        b.style.display = (b===badge) ? 'inline-flex' : 'inline-block';
      } else {
        b.style.display='none';
      }
    });
  }

  function markAllRead(){
    var list = readNotifs();
    list.forEach(function(n){ n.read = true; });
    writeNotifs(list);
    updateBadge();
    renderPanelList();
  }

  // ── لوحة سجل الإشعارات (الجرس) ──
  function ensurePanel(){
    var existing = document.getElementById('nx-notif-panel');
    if(existing) return existing;
    var panel = document.createElement('div');
    panel.id = 'nx-notif-panel';
    panel.className = 'nx-notif-panel';
    panel.innerHTML =
      '<div class="nx-notif-panel-head">'+
        '<span>'+t('الإشعارات','Notifications')+'</span>'+
        '<div class="nx-notif-panel-actions">'+
          '<button type="button" id="nx-notif-mark-all">'+t('تعليم الكل كمقروء','Mark all read')+'</button>'+
          '<button type="button" id="nx-notif-close" aria-label="'+t('إغلاق','Close')+'">✕</button>'+
        '</div>'+
      '</div>'+
      '<div class="nx-notif-panel-body" id="nx-notif-panel-body"></div>'+
      '<div class="nx-notif-panel-foot">'+
        '<label class="nx-notif-push-toggle">'+
          '<input type="checkbox" id="nx-notif-push-chk"> '+t('تفعيل إشعارات المتصفح','Enable browser alerts')+
        '</label>'+
      '</div>';
    document.body.appendChild(panel);
    panel.querySelector('#nx-notif-close').addEventListener('click', closePanel);
    panel.querySelector('#nx-notif-mark-all').addEventListener('click', markAllRead);
    var chk = panel.querySelector('#nx-notif-push-chk');
    chk.checked = NxStore.getItem(LS_PUSH_OPT)==='1';
    chk.addEventListener('change', function(){
      if(chk.checked){ requestPushPermission(); }
      else{ NxStore.setItem(LS_PUSH_OPT,'0'); unsubscribeFromRealPush(); }
    });
    document.addEventListener('click', function(e){
      var panelEl = document.getElementById('nx-notif-panel');
      var bell = document.getElementById('nx-notif-bell-btn');
      if(!panelEl || !panelEl.classList.contains('open')) return;
      if(panelEl.contains(e.target) || (bell && bell.contains(e.target))) return;
      closePanel();
    });
    return panel;
  }

  function timeAgo(ts){
    var s = Math.floor((Date.now()-ts)/1000);
    if(s<60) return t('الآن','now');
    var m = Math.floor(s/60);
    if(m<60) return m+t(' دقيقة',' min');
    var h = Math.floor(m/60);
    if(h<24) return h+t(' ساعة',' h');
    var d = Math.floor(h/24);
    return d+t(' يوم',' d');
  }

  function renderPanelList(){
    var body = document.getElementById('nx-notif-panel-body');
    if(!body) return;
    var list = readNotifs().slice().sort(function(a,b){ return b.ts-a.ts; });
    if(list.length===0){
      body.innerHTML = '<div class="nx-notif-empty">'+t('لا توجد إشعارات بعد','No notifications yet')+'</div>';
      return;
    }
    body.innerHTML = list.map(function(n){
      return '<div class="nx-notif-item'+(n.read?'':' unread')+'" data-id="'+n.id+'">'+
        '<div class="nx-notif-item-icon">'+n.icon+'</div>'+
        '<div class="nx-notif-item-body">'+
          '<div class="nx-notif-item-title">'+_nxEscNotif(n.title)+'</div>'+
          '<div class="nx-notif-item-msg">'+_nxEscNotif(n.message)+'</div>'+
          '<div class="nx-notif-item-time">'+timeAgo(n.ts)+'</div>'+
        '</div>'+
      '</div>';
    }).join('');
    Array.prototype.forEach.call(body.querySelectorAll('.nx-notif-item'), function(el){
      el.addEventListener('click', function(){
        var id = el.getAttribute('data-id');
        var list = readNotifs();
        var found = list.find(function(n){ return n.id===id; });
        if(found){
          found.read = true;
          writeNotifs(list);
          updateBadge();
          el.classList.remove('unread');
          if(found.link) window.location.href = found.link;
        }
      });
    });
  }

  function openPanel(){
    var panel = ensurePanel();
    renderPanelList();
    panel.classList.add('open');
  }
  function closePanel(){
    var panel = document.getElementById('nx-notif-panel');
    if(panel) panel.classList.remove('open');
  }
  window.toggleSmartNotifPanel = function(){
    var panel = document.getElementById('nx-notif-panel');
    if(panel && panel.classList.contains('open')) closePanel();
    else openPanel();
  };

  // ── التوست المنبثق (يظهر فوراً عند وصول إشعار جديد) ──
  var toastQueue = [];
  var toastBusy = false;
  function showToastNotif(notif){
    toastQueue.push(notif);
    if(!toastBusy) drainToastQueue();
  }
  function drainToastQueue(){
    if(toastQueue.length===0){ toastBusy=false; return; }
    toastBusy = true;
    var notif = toastQueue.shift();
    var host = document.getElementById('nx-toast-host');
    if(!host){
      host = document.createElement('div');
      host.id = 'nx-toast-host';
      document.body.appendChild(host);
    }
    var el = document.createElement('div');
    el.className = 'nx-smart-toast nx-toast-'+notif.type;
    el.innerHTML =
      '<div class="nx-smart-toast-icon">'+notif.icon+'</div>'+
      '<div class="nx-smart-toast-body">'+
        '<div class="nx-smart-toast-title">'+notif.title+'</div>'+
        '<div class="nx-smart-toast-msg">'+notif.message+'</div>'+
      '</div>'+
      '<button type="button" class="nx-smart-toast-x" aria-label="'+t('إغلاق','close')+'">✕</button>';
    host.appendChild(el);
    requestAnimationFrame(function(){ el.classList.add('show'); });
    var dismissed = false;
    function dismiss(){
      if(dismissed) return; dismissed = true;
      el.classList.remove('show');
      setTimeout(function(){ el.remove(); drainToastQueue(); }, 260);
    }
    el.querySelector('.nx-smart-toast-x').addEventListener('click', function(e){ e.stopPropagation(); dismiss(); });
    el.addEventListener('click', function(){
      if(notif.link) window.location.href = notif.link;
      dismiss();
    });
    setTimeout(dismiss, 6500);
  }

  // ── إشعارات المتصفح (Web Notifications API + Push حقيقي) ──
  // ⚠️ قبل هذا التعديل، هذا القسم كان يستخدم فقط new Notification() مباشرة،
  // اللي ما يشتغل إلا والتبويب مفتوح (حتى لو بالخلفية) — لو المتصفح مقفول
  // تماماً ما توصل أي رسالة أبداً. الآن نضيف اشتراك Push حقيقي (VAPID) عبر
  // Service Worker يوصل حتى والمتصفح مقفول بالكامل (تماماً زي تطبيقات الجوال).

  function urlBase64ToUint8Array(base64String){
    var padding = '='.repeat((4 - base64String.length % 4) % 4);
    var base64 = (base64String + padding).replace(/-/g,'+').replace(/_/g,'/');
    var rawData = window.atob(base64);
    var arr = new Uint8Array(rawData.length);
    for(var i=0;i<rawData.length;++i) arr[i] = rawData.charCodeAt(i);
    return arr;
  }

  // يحصل على uid الجهاز الحالي (مصادقة مجهولة أو حساب حقيقي — الاثنين عندهم
  // uid) — نفس المعرّف المستخدم لـ device_states، عشان push-subscribe.js
  // يقدر يربط اشتراك الجهاز بنفس المستخدم اللي order-status-notify.js
  // و refund-request-review.js يبحثان عنه بالإيميل.
  function getCurrentUid(cb){
    if(window.auth && window.auth.currentUser){ cb(window.auth.currentUser.uid); return; }
    if(typeof window.fb_onAuthChange==='function'){
      var unsub = window.fb_onAuthChange(function(user){
        if(user){ if(unsub) unsub(); cb(user.uid); }
      });
      setTimeout(function(){ if(unsub) unsub(); }, 8000); // لا ننتظر للأبد لو تعطّلت المصادقة
    } else { cb(null); }
  }

  // 🔒 توكن Firebase ID حقيقي (مو uid مباشر) — مطلوب الآن لتسجيل/إلغاء
  // اشتراك Push بأمان (انظر التعليق بأعلى push-subscribe.js لسبب هذا التغيير).
  function getCurrentIdToken(cb){
    getCurrentUid(function(uid){
      if(!uid || !window.auth || !window.auth.currentUser){ cb(null); return; }
      window.auth.currentUser.getIdToken().then(function(token){ cb(token); }).catch(function(){ cb(null); });
    });
  }

  function subscribeToRealPush(){
    if(!('serviceWorker' in navigator) || !('PushManager' in window)) return; // متصفح قديم/iOS Safari بدون دعم — نكتفي بـ Notification العادية أعلاه
    fetch('/.netlify/functions/push-config').then(function(r){ return r.json(); }).then(function(cfg){
      if(!cfg || !cfg.enabled || !cfg.publicKey) return; // VAPID غير مضبوط بعد بالسيرفر — تجاهل بهدوء، ما نكسر شي
      return navigator.serviceWorker.register('/sw.js').catch(function(){ return navigator.serviceWorker.ready; }).then(function(reg){
        return reg.pushManager.getSubscription().then(function(existing){
          if(existing) return existing; // مشترك أصلاً بنفس المتصفح — ما نكرر
          return reg.pushManager.subscribe({ userVisibleOnly:true, applicationServerKey: urlBase64ToUint8Array(cfg.publicKey) });
        });
      }).then(function(sub){
        if(!sub) return;
        getCurrentIdToken(function(idToken){
          if(!idToken) return;
          fetch('/.netlify/functions/push-subscribe', {
            method:'POST', headers:{'Content-Type':'application/json'},
            body: JSON.stringify({ idToken: idToken, subscription: sub.toJSON ? sub.toJSON() : sub })
          }).catch(function(){});
        });
      });
    }).catch(function(e){ console.warn('[push] subscribe failed:', e && e.message); });
  }

  function unsubscribeFromRealPush(){
    if(!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.getRegistration().then(function(reg){
      if(!reg) return;
      return reg.pushManager.getSubscription().then(function(sub){
        if(!sub) return;
        var endpoint = sub.endpoint;
        return sub.unsubscribe().then(function(){
          getCurrentIdToken(function(idToken){
            if(!idToken) return;
            fetch('/.netlify/functions/push-unsubscribe', {
              method:'POST', headers:{'Content-Type':'application/json'},
              body: JSON.stringify({ idToken: idToken, endpoint: endpoint })
            }).catch(function(){});
          });
        });
      });
    }).catch(function(){});
  }

  function requestPushPermission(){
    if(!('Notification' in window)){
      NxStore.setItem(LS_PUSH_OPT,'0');
      return;
    }
    Notification.requestPermission().then(function(perm){
      if(perm==='granted'){
        NxStore.setItem(LS_PUSH_OPT,'1');
        subscribeToRealPush(); // ⚡ الاشتراك الحقيقي — يشتغل حتى لو قفل العميل المتصفح بعدين
        addSmartNotification({
          type:'success', icon:'✅',
          title:t('تم التفعيل','Enabled'),
          message:t('سنرسل لك إشعارات المتصفح عند توفر عروض أو تحديثات','You will now get browser alerts for offers and updates')
        });
      } else {
        NxStore.setItem(LS_PUSH_OPT,'0');
        var chk = document.getElementById('nx-notif-push-chk');
        if(chk) chk.checked = false;
      }
    });
  }
  function maybeBrowserNotify(notif){
    try{
      if(NxStore.getItem(LS_PUSH_OPT)!=='1') return;
      if(!('Notification' in window) || Notification.permission!=='granted') return;
      if(document.visibilityState==='visible') return; // فقط عندما التبويب غير نشط
      var n = new Notification(notif.title, { body: notif.message, icon: 'favicon.ico' });
      n.onclick = function(){
        window.focus();
        if(notif.link) window.location.href = notif.link;
      };
    }catch(e){}
  }

  // ══════════════════════════════════════════════════════
  // المحفزات الذكية (Smart Triggers)
  // ══════════════════════════════════════════════════════

  // 1) ترحيب بالزائر الجديد (مرة واحدة فقط)
  function triggerWelcome(){
    if(NxStore.getItem(LS_FIRST_VISIT)) return;
    NxStore.setItem(LS_FIRST_VISIT,'1');
    setTimeout(function(){
      addSmartNotification({
        type:'info', icon:'👋',
        title:t('أهلاً بك في نكستور!','Welcome to Nextor!'),
        message:t('تصفّح أفضل الاشتراكات الرقمية بأسعار حصرية وتسليم فوري.','Browse the best digital subscriptions with instant delivery.')
      });
    }, 2500);
  }

  // 2) مراقبة انخفاض السعر (يعمل على صفحات المنتج حيث يتوفر curProd/products)
  function checkPriceDrops(){
    try{
      var list = (window.products && Array.isArray(window.products)) ? window.products : null;
      if(!list) return;
      var seen = readJSON(LS_SEEN_PRICE);
      var changed = false;
      list.forEach(function(p){
        if(!p || !p.id || typeof p.priceUSD!=='number') return;
        var prevPrice = seen[p.id];
        if(typeof prevPrice==='number' && p.priceUSD < prevPrice){
          var pct = Math.round((1 - p.priceUSD/prevPrice)*100);
          if(pct>=1){
            addSmartNotification({
              type:'price', icon:'💰',
              title:t('انخفاض في السعر!','Price drop!'),
              message:t(
                (isAr?p.name:(p.nameEn||p.name)) + ' — خصم ' + pct + '% الآن',
                (p.nameEn||p.name) + ' — now ' + pct + '% off'
              ),
              link: 'product.html?id='+encodeURIComponent(p.id)
            });
          }
        }
        seen[p.id] = p.priceUSD;
        changed = true;
      });
      if(changed) writeJSON(LS_SEEN_PRICE, seen);
    }catch(e){}
  }

  // 3) مراقبة عودة المنتجات للمخزون (لعناصر المفضلة تحديداً)
  function checkBackInStock(){
    try{
      var list = (window.products && Array.isArray(window.products)) ? window.products : null;
      var wish = null;
      try{ wish = window.wishlist instanceof Set ? window.wishlist : null; }catch(e){}
      if(!list) return;
      var seen = readJSON(LS_SEEN_STOCK);
      var changed = false;
      list.forEach(function(p){
        if(!p || !p.id) return;
        var codes = p.codes || [];
        var inStockNow = codes.length>0;
        var wasInStock = seen[p.id];
        var isRelevant = wish ? wish.has(p.id) : true;
        if(isRelevant && wasInStock===false && inStockNow){
          addSmartNotification({
            type:'stock', icon:'📦',
            title:t('رجع للمخزون!','Back in stock!'),
            message:t(
              (isAr?p.name:(p.nameEn||p.name)) + ' متوفر الآن',
              (p.nameEn||p.name) + ' is now available'
            ),
            link: 'product.html?id='+encodeURIComponent(p.id)
          });
        }
        seen[p.id] = inStockNow;
        changed = true;
      });
      if(changed) writeJSON(LS_SEEN_STOCK, seen);
    }catch(e){}
  }

  // 4) تذكير بالسلة المتروكة (مستقل عن بانر abandoned-banner الموجود)
  var cartReminderFired = false;
  function checkCartReminder(){
    try{
      if(cartReminderFired) return;
      var raw = NxStore.getItem('nextor_cart_v1');
      var cart = raw ? JSON.parse(raw) : [];
      if(!cart || cart.length===0) return;
      var lastTouch = parseInt(NxStore.getItem(LS_CART_TS)||'0', 10);
      if(!lastTouch){
        NxStore.setItem(LS_CART_TS, String(Date.now()));
        return;
      }
      if(Date.now() - lastTouch > ABANDON_MS){
        cartReminderFired = true;
        var count = cart.reduce(function(s,i){ return s + (Number(i.qty)||1); }, 0);
        addSmartNotification({
          type:'cart', icon:'🛒',
          title:t('لا تنسَ سلتك!','Don\u2019t forget your cart!'),
          message:t(
            'لديك '+count+' منتج بانتظارك — أكمل طلبك الآن',
            'You have '+count+' item(s) waiting — complete your order now'
          ),
          link:'cart.html'
        });
      }
    }catch(e){}
  }
  // تحديث وقت آخر لمس للسلة كلما تغيّرت
  (function watchCartTouch(){
    var lastLen = null;
    setInterval(function(){
      try{
        var raw = NxStore.getItem('nextor_cart_v1');
        var cart = raw ? JSON.parse(raw) : [];
        var len = cart.reduce(function(s,i){ return s + (Number(i.qty)||1); }, 0);
        if(lastLen!==null && len!==lastLen){
          NxStore.setItem(LS_CART_TS, String(Date.now()));
          cartReminderFired = false;
        }
        lastLen = len;
      }catch(e){}
    }, 5000);
  })();

  // 5) تحديثات حالة الطلب (يُستدعى من صفحات تتبع الطلب إن وُجدت)
  window.notifyOrderStatus = function(orderId, statusLabel, link){
    addSmartNotification({
      type:'order', icon:'📮',
      title:t('تحديث الطلب #'+orderId, 'Order #'+orderId+' update'),
      message: statusLabel,
      link: link || null
    });
  };

  // 6) عند إضافة منتج للسلة — نغلّف addById الموجودة إن كانت معرّفة
  function hookAddToCart(){
    if(window.__nxAddByIdHooked) return;
    if(typeof window.addById !== 'function') return;
    var original = window.addById;
    window.addById = function(pid){
      var result = original.apply(this, arguments);
      try{
        NxStore.setItem(LS_CART_TS, String(Date.now()));
        cartReminderFired = false;
      }catch(e){}
      return result;
    };
    window.__nxAddByIdHooked = true;
  }

  // ══════════════════════════════════════════════════════
  // تشغيل النظام
  // ══════════════════════════════════════════════════════
  function runStoreDependentChecks(){
    updateBadge();
    triggerWelcome();
    checkUnreadOnEntry();
    checkPriceDrops();
    checkBackInStock();
    checkCartReminder();
  }

  // 🆕 "لديك رسائل جديدة" عند الدخول — قبل هذا التعديل، الشارة الرقمية
  // بالجرس كانت الطريقة الوحيدة لمعرفة وجود إشعارات غير مقروءة (صامتة،
  // يحتاج العميل ينتبه لها بنفسه). هذا يعرض تنبيه فعلي مرة وحدة بالجلسة.
  function checkUnreadOnEntry(){
    var SS_KEY = 'nx_unread_prompt_shown_session';
    if (sessionStorage.getItem(SS_KEY)) return; // مرة وحدة كل جلسة تصفح — بدون إزعاج بكل تنقل صفحة
    var list = readNotifs();
    var unread = list.filter(function(n){ return !n.read; }).length;
    if (unread > 0) {
      sessionStorage.setItem(SS_KEY, '1');
      setTimeout(function(){
        showToastNotif({
          type: 'info', icon: '📬',
          title: t('لديك رسائل جديدة', 'You have new messages'),
          message: t('لديك '+unread+' إشعار'+(unread>1?'ات':'')+' جديدة بانتظارك', 'You have '+unread+' new notification'+(unread>1?'s':'')+' waiting')
        });
      }, 1800);
    }
  }

  function boot(){
    hookAddToCart();
    // ── ننتظر جهوزية NxStore (اتصال Firestore) قبل أي قراءة/كتابة فعلية ──
    if(window.NxStore){
      NxStore.onReady(runStoreDependentChecks);
    } else {
      runStoreDependentChecks();
    }
    // إعادة محاولة ربط addById لبعض الوقت لو تأخر تحميل shared.js
    var tries = 0;
    var hookTimer = setInterval(function(){
      hookAddToCart();
      tries++;
      if(window.__nxAddByIdHooked || tries>20) clearInterval(hookTimer);
    }, 500);

    setInterval(function(){
      checkPriceDrops();
      checkBackInStock();
      checkCartReminder();
    }, CHECK_INTERVAL);
  }

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
