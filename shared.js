window.dataLayer=window.dataLayer||[];
function gtag(){dataLayer.push(arguments);}
gtag('js',new Date());
gtag('config','G-7VFGQDX3DV');

// ═══════════════════════════════════════════════════════════
// ── محرّك سكرول موحّد وسلس (requestAnimationFrame) ──
// بدل ما كل جزء بالموقع (progress bar / navbar / زر الرجوع للأعلى /
// الـ sticky CTA / parallax) يسوي addEventListener('scroll') منفصل يشتغل
// بلا تحكّم على كل بكسل سكرول (يسبب تقطيع/جيتر بالجوال خصوصاً)، صارت
// كل هذي التحديثات تنسجّل هنا وتشتغل مجمّعة مرة وحدة بكل إطار عبر rAF —
// نفس الأسلوب المستخدم بالمواقع الاحترافية لسكرول ناعم.
// ═══════════════════════════════════════════════════════════
var _nxScrollTicking = false;
var _nxScrollCallbacks = [];
function _nxRegisterScrollFx(fn){ _nxScrollCallbacks.push(fn); }
function _nxScrollDispatch(){
  if(_nxScrollTicking) return;
  _nxScrollTicking = true;
  requestAnimationFrame(function(){
    for(var i=0;i<_nxScrollCallbacks.length;i++){
      try{ _nxScrollCallbacks[i](); }catch(e){}
    }
    _nxScrollTicking = false;
  });
}
window.addEventListener('scroll', _nxScrollDispatch, {passive:true});

// ─── Facebook Pixel ───
// Commented out: Facebook Pixel requires a valid Pixel ID
// Uncomment and replace 'YOUR_PIXEL_ID' with your actual ID if needed
// !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
// n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
// n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
// t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
// document,'script','https://connect.facebook.net/en_US/fbevents.js');
// try {
//   fbq('init','YOUR_PIXEL_ID');
//   fbq('track','PageView');
// } catch(e) {}
// دوال التتبع
window._fbqViewContent=function(name,price){try{if(window.fbq)fbq('track','ViewContent',{content_name:name,value:price,currency:'BHD'});}catch(e){}};
window._fbqAddToCart=function(name,price,qty){try{if(window.fbq)fbq('track','AddToCart',{content_name:name,value:price*(qty||1),currency:'BHD'});}catch(e){}};
window._fbqPurchase=function(value){try{if(window.fbq)fbq('track','Purchase',{value:value,currency:'BHD'});}catch(e){}};
window._fbqInitiateCheckout=function(value){try{if(window.fbq)fbq('track','InitiateCheckout',{value:value,currency:'BHD'});}catch(e){}};

// Track purchases
window._gtagPurchase=function(orderId,value,product){
  gtag('event','purchase',{transaction_id:orderId,value:value,currency:'BHD',items:[{item_name:product,price:value}]});
  try{if(window.fbq)fbq('track','Purchase',{value:value,currency:'BHD'});}catch(e){}
};
// Track product views
window._gtagViewItem=function(name,price){
  gtag('event','view_item',{items:[{item_name:name,price:price}]});
  try{if(window.fbq)fbq('track','ViewContent',{content_name:name,value:price,currency:'BHD'});}catch(e){}
};
// Track add to cart
window._gtagAddToCart=function(name,price,qty){
  try{gtag('event','add_to_cart',{currency:'BHD',value:price*(qty||1),items:[{item_name:name,price:price,quantity:qty||1}]});}catch(e){}
  try{if(window.fbq)fbq('track','AddToCart',{content_name:name,value:price*(qty||1),currency:'BHD'});}catch(e){}
};
// Track begin checkout
window._gtagBeginCheckout=function(value,items){
  try{gtag('event','begin_checkout',{currency:'BHD',value:value,items:items||[]});}catch(e){}
  try{if(window.fbq)fbq('track','InitiateCheckout',{value:value,currency:'BHD'});}catch(e){}
};
// Track view cart
window._gtagViewCart=function(value,items){
  try{gtag('event','view_cart',{currency:'BHD',value:value,items:items||[]});}catch(e){}
};
// Track remove from cart
window._gtagRemoveFromCart=function(name,price){
  try{gtag('event','remove_from_cart',{currency:'BHD',value:price,items:[{item_name:name,price:price}]});}catch(e){}
};
// Track coupon applied
window._gtagCoupon=function(code,discount){
  try{gtag('event','select_promotion',{promotion_name:code,discount:discount});}catch(e){}
};

// Google Login redirect callback — called by firebase.js after redirect sign-in
window.onGoogleLoginSuccess = function(user) {
  if(!user || !user.email) return;
  try {
    window._fbUser = user;
    // Sync with local accounts system if available
    if(typeof _loadUsers === 'function' && typeof _saveUsers === 'function') {
      const email = user.email;
      const name = user.displayName || email.split('@')[0] || 'مستخدم';
      const photo = user.photoURL || '';
      const users = _loadUsers();
      if(!users[email]) {
        users[email] = {name, email, photo, pw:'__google__', joined: new Date().toISOString().slice(0,10), joinedTs: Date.now(), provider:'google'};
      } else {
        users[email].name = name;
        if(photo) users[email].photo = photo;
        users[email].provider = 'google';
      }
      _saveUsers(users);
      if(typeof _acctUser !== 'undefined') _acctUser = users[email];
      if(typeof _saveSession === 'function') _saveSession({email});
      if(typeof _acctUpdateNavBtn === 'function') _acctUpdateNavBtn();
    }
    if(typeof showToast === 'function') showToast('أهلاً ' + (user.displayName || '') + '! 👋');
  } catch(e) { console.warn('onGoogleLoginSuccess:', e); }
};

// Chat open/close - simple and reliable
function nxChatOpen(){
  var panel = document.getElementById('nx-chat-panel');
  if(!panel) return;
  // ✅ تثبيت الزر دائماً
  var btn = document.getElementById('nx-chat-btn');
  if(btn){ btn.style.removeProperty('transform'); btn.style.removeProperty('animation'); }
  if(panel.classList.contains('open')){
    panel.classList.add('closing');
    setTimeout(function(){
      panel.classList.remove('open','closing');
      if(btn){ btn.style.setProperty('visibility','visible','important'); }
    }, 280);
  } else {
    panel.classList.remove('closing');
    panel.classList.add('open');
    var inp = document.getElementById('nx-inp');
    if(inp) setTimeout(function(){ inp.focus(); }, 300);
    // Show restored history if available, otherwise the welcome message
    var msgs = document.getElementById('nx-chat-msgs');
    if(msgs && msgs.children.length === 0 && _nxChatHistory && _nxChatHistory.length && typeof nxAddMsg === 'function'){
      _nxChatHistory.slice(-20).forEach(function(m){
        nxAddMsg(m.role === 'assistant' ? 'bot' : 'user', m.content);
      });
    } else
    if(msgs && msgs.children.length === 0){
      setTimeout(function(){
        if(typeof nxWelcome === 'function') nxWelcome();
        else {
          var d = document.createElement('div');
          d.className = 'nx-msg bot';
          d.style.whiteSpace = 'pre-wrap';
          d.textContent = 'أهلاً! 👋 أنا مساعد نكستور الذكي\nكيف أقدر أساعدك اليوم؟';
          msgs.appendChild(d);
        }
      }, 100);
    }
  }
}
window.nxToggleChat = nxChatOpen;

// Self-contained loader hide — no dependency on nxFX
(function(){
  var _loaderHidden = false;
  function hideL(){
    if(_loaderHidden) return;
    _loaderHidden = true;
    var l=document.getElementById('nx-loader');
    if(!l)return;
    l.style.transition='opacity .4s';
    l.style.opacity='0';
    l.style.pointerEvents='none';
    setTimeout(function(){l.style.display='none';},420);
  }
  // Expose globally so firebase.js can call it when ready
  window._nxHideLoader = hideL;

  // ✅ إخفاء الـ Loader فوراً عند الرجوع للصفحة (back navigation)
  // عند استخدام زر الرجوع في المتصفح، الصفحة قد تُعرض من الـ cache
  var isBackNavigation = false;
  
  // للمتصفحات القديمة
  if (window.performance && window.performance.navigation) {
    if (window.performance.navigation.type === window.performance.navigation.TYPE_BACK_FORWARD) {
      isBackNavigation = true;
    }
  }
  // للمتصفحات الحديثة - التحقق من نوع الـ navigation
  if (!isBackNavigation && window.performance && window.performance.getEntriesByType && window.performance.getEntriesByType('navigation').length > 0) {
    var navEntry = window.performance.getEntriesByType('navigation')[0];
    if (navEntry.type === 'back_forward') {
      isBackNavigation = true;
    }
  }
  // طريقة احتياطية إضافية - التحقق من sessionStorage
  try {
    if (sessionStorage.getItem('nx_page_visited') === 'true') {
      isBackNavigation = true;
    }
    sessionStorage.setItem('nx_page_visited', 'true');
  } catch(e) {}
  
  // ✅ إذا كان الرجوع للصفحة، إخفاء الـ Loader فوراً تماماً
  if (isBackNavigation) {
    var l = document.getElementById('nx-loader');
    if (l) {
      l.style.display = 'none';
      l.style.opacity = '0';
      l.style.visibility = 'hidden';
    }
    _loaderHidden = true;
  }
  
  // Absolute fallback — hide after 5s no matter what
  setTimeout(hideL, 5000);
  // Normal fallback — hide after 3s
  setTimeout(hideL, 3000);
  // Hide sooner when DOM ready
  if(document.readyState!=='loading'){
    setTimeout(hideL, 800);
  } else {
    document.addEventListener('DOMContentLoaded', function(){
      setTimeout(hideL, 800);
    });
  }
  // Ensure loader disappears even if a script error occurs
  window.addEventListener('load', hideL);
  window.addEventListener('error', function(){ setTimeout(hideL, 100); });
  window.addEventListener('unhandledrejection', function(){ setTimeout(hideL, 100); });
})();

// ═══ STATE ═══
let lang='ar', currency='BHD', cart=[], curProd=null, selPayMethod='', starRating=0, appliedCoupon=null;
let wishlist=new Set(); // product ids
let recentlyViewed=[]; // product ids (max 8)
const LS_WISH='nextor_wish_v1';
const LS_RECENT='nextor_recent_v1';
const LS_SEARCH_HISTORY='nextor_search_history_v1';
// Load persisted wishlist
(function(){try{const w=NxStore.getItem(LS_WISH);if(w)wishlist=new Set(JSON.parse(w));}catch(e){}})();
(function(){try{const r=NxStore.getItem(LS_RECENT);if(r)recentlyViewed=JSON.parse(r);}catch(e){}})();
let nxSearchHistory=[];
let _nxLastTrackedSearch='';
(function(){try{const h=NxStore.getItem(LS_SEARCH_HISTORY);if(h)nxSearchHistory=JSON.parse(h);}catch(e){}})();
function nxTrackSearch(query){
  if(!query) return;
  var normalized = String(query).trim().toLowerCase();
  if(normalized.length < 3 || normalized === _nxLastTrackedSearch) return;
  _nxLastTrackedSearch = normalized;
  nxSearchHistory = nxSearchHistory.filter(function(item){ return item !== normalized; });
  nxSearchHistory.unshift(normalized);
  if(nxSearchHistory.length > 10) nxSearchHistory = nxSearchHistory.slice(0,10);
  try{ NxStore.setItem(LS_SEARCH_HISTORY, JSON.stringify(nxSearchHistory)); }catch(e){}
}
function nxGetBehaviorContext(){
  return {
    viewHistory: recentlyViewed.slice(-6),
    searchHistory: nxSearchHistory.slice(0,6),
    cartItems: (cart || []).slice(0,6),
    lastSearch: nxSearchHistory[0] || ''
  };
}
const purchasedEmails=new Set(); // tracks verified buyer emails
const RATE=0.377;

// 📦 Products catalog loaded from data.js

let products=[...DEFAULT_PRODUCTS];
window.products=products; // expose for firebase.js
loadFromStorage();
window.products=products; // keep exposed array in sync after restoring from storage
_loadCart(); // استعادة السلة (من NxStore/Firestore)

// ══════════════════════════════════════════
// 🔄 إعادة تحميل البيانات بعد جهوزية Firestore
// كل القراءات أعلاه تحدث فور تحميل shared.js، أي قبل أن يصل رد
// Firestore الفعلي (لأنه غير متزامن). لذلك نعيد التحميل تلقائياً
// بمجرد أن يصبح NxStore جاهزاً حتى تنعكس البيانات الحقيقية بالواجهة.
// ══════════════════════════════════════════
function _nxRehydrateFromStore(){
  try{
    const w=NxStore.getItem(LS_WISH); wishlist = w ? new Set(JSON.parse(w)) : wishlist;
    const r=NxStore.getItem(LS_RECENT); if(r) recentlyViewed = JSON.parse(r);
    const h=NxStore.getItem(LS_SEARCH_HISTORY); if(h) nxSearchHistory = JSON.parse(h);
  }catch(e){}
  loadFromStorage();
  window.products = products;
  _loadCart();
  if(typeof updateWishBadge==='function') updateWishBadge();
  if(typeof window.updateBottomNavBadge==='function') window.updateBottomNavBadge();
  if(typeof renderProducts==='function' && document.getElementById('prods-grid')) { try{ renderProducts(); }catch(e){} }
  if(typeof acctInit==='function'){ try{ acctInit(); }catch(e){} }
  document.dispatchEvent(new CustomEvent('nx:data-rehydrated'));
}
if(window.NxStore){ NxStore.onReady(_nxRehydrateFromStore); }

// ═══ XP System (تسجيل XP) ═══
const LS_XP='nextor_xp_v1';
function _getCurrentUserKey(){
  if(typeof _acctUser !== 'undefined' && _acctUser && (_acctUser.uid || _acctUser.email)){
    return 'user_'+String(_acctUser.uid || _acctUser.email).trim().toLowerCase();
  }
  var guest = NxStore.getItem('nextor_guest_id');
  if(!guest){guest='guest_'+Date.now()+'_'+Math.floor(Math.random()*10000);NxStore.setItem('nextor_guest_id',guest);} 
  return guest;
}
function _loadXPData(){
  // Load per-user XP first for signed in accounts, otherwise fall back to the old shared XP map.
  var loadGlobalXP = function(){
    if(typeof window.fb_loadXPData !== 'function') return;
    window.fb_loadXPData().then(remote=>{
      if(remote && typeof remote==='object'){
        try{NxStore.setItem(LS_XP,JSON.stringify(remote));}catch(e){}
        if(typeof _renderXPWidget==='function') _renderXPWidget();
      }
    }).catch(e=>console.warn('fb_loadXPData failed', e));
  };

  if(typeof _acctUser !== 'undefined' && _acctUser && (_acctUser.uid || _acctUser.email) && typeof window.fb_loadCurrentUserXP === 'function'){
    window.fb_loadCurrentUserXP().then(remote=>{
      if(remote && typeof remote==='object'){
        try{
          var currentKey = _getCurrentUserKey();
          var existing = {};
          try{ existing = JSON.parse(NxStore.getItem(LS_XP)||'{}') || {}; }catch(e){}
          existing[currentKey] = remote;
          NxStore.setItem(LS_XP, JSON.stringify(existing));
        }catch(e){}
        if(typeof _renderXPWidget==='function') _renderXPWidget();
      } else {
        loadGlobalXP();
      }
    }).catch(e=>{
      console.warn('fb_loadCurrentUserXP failed', e);
      loadGlobalXP();
    });
  } else {
    loadGlobalXP();
  }
  // Use localStorage as cache and fallback for offline guests.
  try{var r=NxStore.getItem(LS_XP); if(r)return JSON.parse(r);}catch(e){}
  return {};
}
function _saveXPData(data){
  // Save locally first
  try{NxStore.setItem(LS_XP,JSON.stringify(data));}catch(e){}
  // Save current user XP to user-specific Firebase path when available.
  if(typeof _acctUser !== 'undefined' && _acctUser && (_acctUser.uid || _acctUser.email) && typeof window.fb_saveCurrentUserXP === 'function'){
    try{
      var currentKey = _getCurrentUserKey();
      var record = (data && typeof data==='object' && data[currentKey]) ? data[currentKey] : data;
      if(record && typeof record==='object'){
        window.fb_saveCurrentUserXP(record).catch(e=>console.warn('fb_saveCurrentUserXP failed', e));
      }
    }catch(e){ console.warn('fb_saveCurrentUserXP failed', e); }
  }
  if(typeof window.fb_saveXPData === 'function'){
    window.fb_saveXPData(data).catch(e=>console.warn('fb_saveXPData failed', e));
  }
}
function _calcLevelFromXp(xp){
  var level=1;
  while(xp >= level*100){ xp -= level*100; level++; }
  return level;
}
function _getUserXP(){
  var key=_getCurrentUserKey(); var data=_loadXPData();
  if(!data[key]) data[key]={xp:0,level:1,lastDaily:'',dailyCount:0,purchaseCount:0,perks:[]};
  return data[key];
}
function _setUserXP(record){
  var key=_getCurrentUserKey(); var data=_loadXPData(); data[key]=record; _saveXPData(data);
}

// ═══ XP Daily Login ═══
function _xpCheckDailyLogin(email){
  try{
    var today = new Date().toISOString().slice(0,10);
    var key = 'nx_xp_daily_' + (email||'guest');
    var last = NxStore.getItem(key) || '';
    if(last === today) return; // already logged in today
    NxStore.setItem(key, today);
    // Award XP via professional system if available
    if(window.XPSystem && typeof window.XPSystem.awardXP === 'function'){
      var uid = email;
      window.XPSystem.awardXP(uid, { type: 'daily_login', streak: 1 }).then(function(result){
        if(result && result.xp){
          setTimeout(function(){
            _renderXPWidget();
            showToast('🎉 +' + result.xp + ' XP — تسجيل الدخول اليومي!');
          }, 1000);
        }
      }).catch(function(){});
      return;
    }
    // Fallback: simple XP award
    var r = _getUserXP();
    var streak = (r.dailyCount||0) + 1;
    var xpGain = Math.min(30, 10 + streak * 2);
    r.xp = (r.xp||0) + xpGain;
    r.dailyCount = streak;
    r.lastDaily = today;
    // Recalculate level properly
    var lvl = 1;
    var xpCopy = r.xp;
    while(xpCopy >= lvl*100){ xpCopy -= lvl*100; lvl++; }
    r.level = lvl;
    _setUserXP(r);
    // ✅ sync to Firebase
    if(typeof window.fb_saveDailyLogin === 'function'){
      window.fb_saveDailyLogin(email, today, xpGain).catch(function(){});
    }
    setTimeout(function(){
      _renderXPWidget();
      showToast('🎉 +' + xpGain + ' XP — تسجيل الدخول اليومي! اليوم ' + streak);
    }, 800);
  }catch(e){}
}

function _renderXPWidget(){
  // ✅ Fix: ensure acctInit ran before rendering
  if(typeof acctInit==='function' && !window._acctInitDone){ acctInit(); window._acctInitDone=true; }
  var elMsg=document.getElementById('xp-login-msg');
  if(typeof _acctUser === 'undefined' || !_acctUser || !_acctUser.email){
    var ids=['xp-level','xp-value','xp-next','xp-benefit','drawer-xp-level','drawer-xp-value','drawer-xp-next','drawer-xp-benefit'];
    ids.forEach(function(id){ var el=document.getElementById(id); if(el) el.textContent='سجل دخول'; });
    if(elMsg) elMsg.style.display='block';
    // إظهار حالة "زائر" بدل الإحصائيات في الـ Drawer
    var xpLink=document.getElementById('drawer-xp-link');
    if(xpLink) xpLink.style.display='none';
    var xpGuest=document.getElementById('drawer-xp-guest');
    if(xpGuest) xpGuest.style.display='flex';
    _renderXPVerifyButton();
    return;
  }
  if(elMsg) elMsg.style.display='none';
  var r=_getUserXP();
  var nextXp = (r.level||1)*100 - (r.xp||0);
  if(nextXp<0) nextXp=0;
  var discount = Math.min(25,Math.floor((r.level||1)/2)*5);
  var items=[
    ['xp-level',r.level||1],
    ['xp-value',r.xp||0],
    ['xp-next', nextXp>0 ? nextXp + ' XP للوصول للمستوى ' + ((r.level||1)+1) : 'جاهز للترقية!'],
    ['xp-benefit', discount + '% خصم خاص على الطلب القادم'],
    ['drawer-xp-level',r.level||1],
    ['drawer-xp-value',r.xp||0],
    ['drawer-xp-next', nextXp>0 ? nextXp + ' XP للوصول للمستوى ' + ((r.level||1)+1) : 'جاهز للترقية!'],
    ['drawer-xp-benefit', discount + '% خصم خاص على الطلب القادم']
  ];
  items.forEach(function(item){var el=document.getElementById(item[0]); if(el) el.textContent=item[1];});
  // ✅ تحديث بطاقة XP الجانبية في Drawer (إخفاء حالة الزائر وإظهار الإحصائيات)
  var xpLink=document.getElementById('drawer-xp-link');
  if(xpLink) xpLink.style.display='flex';
  var xpGuest=document.getElementById('drawer-xp-guest');
  if(xpGuest) xpGuest.style.display='none';
  var sideVal=document.getElementById('drawer-xp-value-side');
  var sideLvl=document.getElementById('drawer-xp-level-side');
  var sideNext=document.getElementById('drawer-xp-next-side');
  var sideBar=document.getElementById('drawer-xp-bar');
  if(sideVal) sideVal.textContent=r.xp||0;
  if(sideLvl) sideLvl.textContent=r.level||1;
  if(sideNext) sideNext.textContent=nextXp>0 ? nextXp+' XP للمستوى التالي' : '🎉 جاهز للترقية!';
  if(sideBar){
    var pct = Math.min(100, Math.round(((r.xp||0) % ((r.level||1)*100)) / ((r.level||1)*100) * 100));
    if(pct===0 && (r.xp||0)>0) pct=100;
    sideBar.style.width = pct+'%';
  }
  // ✅ تحديث "تطوير ليفل" في القائمة
  var devLvl=document.getElementById('drawer-dev-level');
  if(devLvl) devLvl.textContent=r.level||1;
  _renderXPVerifyButton();
}

function _renderXPVerifyButton(){
  var btn=document.getElementById('xp-verify-btn');
  if(!btn) return;
  if(typeof _acctUser !== 'undefined' && _acctUser && _acctUser.email){
    btn.style.display='inline-flex';
    btn.disabled=false;
  } else {
    btn.style.display='none';
  }
}

function _xpVerifyAction(){
  if(!(_acctUser && _acctUser.email)){
    showToast('⚠️ سجّل دخول أولاً لتحقق XP');
    return;
  }
  var r = _getUserXP();
  if(!r) r = {xp:0, level:1};
  var nextXp = (r.level||1)*100 - (r.xp||0);
  if(nextXp < 0) nextXp = 0;
  showToast('✅ تم التحقق! مستوى '+ (r.level||1) +'، نقاط '+ (r.xp||0) +'، يحتاج '+ nextXp +' XP للمستوى التالي');
  _renderXPWidget();
}

// ═══ TRANSLATIONS ═══
const T={
  ar:{digital_store:'متجر رقمي',nav_cats:'الأقسام',nav_prods:'المنتجات',nav_games:'الألعاب',nav_reviews:'التقييمات',nav_faq:'الأسئلة الشائعة',nav_contact:'اتصل بنا',admin:'الإدارة',
    m1:'تسليم فوري خلال ثوانٍ',m2:'ضمان ذهبي على جميع المنتجات',m3:'أسعار لا تُنافَس',m4:'دعم فني ٢٤/٧',m5:'أكثر من ١٢٠٠٠ عميل راضٍ',
    hero_badge:'✦ المتجر الرقمي الأول ✦',hero_h1:'اشتراكاتك <span class="hl">المفضلة</span><br>بأقل الأسعار',
    hero_p:'نكستور يوفر لك أفضل الاشتراكات والمنتجات الرقمية بأسعار حصرية وتسليم فوري في أقل من دقيقة',
    shop_now:'🚀 تسوّق الآن',sec_cats:'الأقسام',see_all:'عرض الكل ←',sec_prods:'الأكثر مبيعاً',sec_reviews:'آراء عملائنا',
    cat_pc:'ألعاب PC / Steam',cat_ps:'ألعاب بلايستيشن',cat_ai:'ذكاء اصطناعي',cat_free:'منتجات مجانية',cat_plus:'اشتراك بلس',cat_game:'ألعاب & عملات',
    ps_choose:'اختر الجهاز المناسب',ps5_desc:'ألعاب PS5 الحصرية',ps4_desc:'ألعاب PS4 الكلاسيكية',
    plus_choose:'اختر نوع الاشتراك',ps5plus_desc:'بلس لـ PS5',ps4plus_desc:'بلس لـ PS4',
    r1:'اشتريت نتفلكس ووصلني في ثواني، أرخص من أي مكان ثاني!',r2:'وفرت أكثر من ١٠٠ ريال الشهر الأول مع باقة بلس',
    r3:'سرعة التسليم ذبحت! لحظة واحدة وجاء الكود على الإيميل',r4:'أفضل متجر رقمي تعاملت معه، الأسعار مميزة والضمان موجود',
    days2:'منذ يومين',week1:'منذ أسبوع',days3:'منذ ٣ أيام',days5:'منذ ٥ أيام',
    faq_title:'الأسئلة الشائعة',faq_sub:'كل ما تحتاج معرفته عن نكستور',
    faq1q:'كيف يتم تسليم المنتجات؟',faq1a:'جميع المنتجات رقمية وتُسلَّم تلقائياً فور إتمام الدفع في أقل من دقيقة.',
    faq2q:'ما طرق الدفع المتاحة؟',faq2a:'نقبل: فيزا، ماستركارد، PayPal، Benefit، وتحويل بنكي.',
    faq3q:'هل هناك ضمان على المنتجات؟',faq3a:'نعم، جميع منتجاتنا تأتي بضمان ذهبي مع إمكانية الاستبدال أو استرداد المبلغ.',
    quick_links:'روابط سريعة',home:'الرئيسية',policies:'سياسات المتجر',warranty:'الضمان الذهبي',refund:'سياسة الاسترداد',terms:'الشروط والأحكام',
    contact:'تواصل معنا',instagram:'📸 انستغرام',tiktok:'🎵 تيك توك',
    footer_desc:'المتجر الرقمي الأول لأفضل الاشتراكات والمنتجات الرقمية بأقل الأسعار وتسليم فوري موثوق.',
    contact_page_title:'تواصل معنا',
    contact_page_desc:'فريقنا متاح ٢٤/٧ — نرد عليك في دقائق',
    support_hours_title:'ساعات الدعم الفني',
    support_hours_text:'متاحون ٢٤ ساعة / ٧ أيام في الأسبوع\nمتوسط وقت الرد: أقل من ١٥ دقيقة',
    contact_whatsapp_name:'واتساب',
    contact_whatsapp_badge:'⚡ الأسرع',
    contact_instagram_name:'انستغرام',
    contact_instagram_badge:'DM مفتوح',
    contact_tiktok_name:'تيك توك',
    contact_tiktok_badge:'تابعنا',
    contact_email_name:'البريد الإلكتروني',
    contact_email_badge:'رد خلال ٢٤ ساعة',
    contact_form_title:'أرسل رسالة',
    contact_form_subtitle:'نرد عليك خلال دقائق',
    contact_name_label:'الاسم',
    contact_email_label:'البريد الإلكتروني',
    contact_message_label:'نص الرسالة',
    contact_name_placeholder:'الاسم',
    contact_email_placeholder:'البريد الإلكتروني',
    contact_message_placeholder:'اكتب سؤالك أو مشكلتك هنا',
    contact_send_btn:'أرسل الرسالة',
    contact_faq1_q:'ما طلبت ولم يصلني الكود؟',
    contact_faq1_a:'تحقق من بريدك الإلكتروني بما فيه مجلد Spam. إذا لم تجده، تواصل معنا فوراً عبر واتساب مع رقم طلبك.',
    contact_faq2_q:'الكود لا يعمل، ماذا أفعل؟',
    contact_faq2_a:'تأكد أنك تستخدمه في المنطقة الصحيحة. إذا الكود مشكلته حقيقية، نستبدله فوراً بموجب الضمان الذهبي.',
    contact_faq3_q:'كم وقت يستغرق الرد؟',
    contact_faq3_a:'واتساب: أقل من ١٥ دقيقة في معظم الأوقات. البريد الإلكتروني: خلال ٢٤ ساعة كحد أقصى.',
    contact_faq4_q:'هل تقبلون طلبات بالجملة؟',
    contact_faq4_a:'نعم! تواصل معنا عبر واتساب وسنعطيك عروض خاصة لطلبات الجملة والمتاجر.',
    copy:'جميع الحقوق محفوظة © نكستور ٢٠٢٥',added_cart:'تمت الإضافة إلى السلة!',
    close_panel:'إغلاق اللوحة',tab_prods:'المنتجات',tab_codes:'الأكواد',tab_add:'إضافة منتج',
    add_new_prod:'إضافة منتج جديد',prod_name_lbl:'اسم المنتج',prod_desc_lbl:'الوصف',price_usd_lbl:'السعر (USD)',cat_lbl:'القسم',badge_lbl:'بادج (اختياري)',
    add_prod_btn:'➕ إضافة المنتج',save:'حفظ',delete:'حذف',add_code:'إضافة كود',no_codes:'لا توجد أكواد',cur_symbol:'د.ب'
  },
  en:{digital_store:'Digital Store',nav_cats:'Categories',nav_prods:'Products',nav_games:'Games',nav_reviews:'Reviews',nav_faq:'FAQ',nav_contact:'Contact Us',admin:'Admin',
    m1:'Instant Delivery in Seconds',m2:'Golden Warranty on All Products',m3:'Unbeatable Prices',m4:'24/7 Support',m5:'12000+ Happy Customers',
    hero_badge:'✦ #1 Digital Store ✦',hero_h1:'Your Favorite <span class="hl">Subscriptions</span><br>at the Best Prices',
    hero_p:'Nextor offers the best digital subscriptions at exclusive prices with instant delivery',
    shop_now:'🚀 Shop Now',sec_cats:'Categories',see_all:'View All →',sec_prods:'Best Sellers',sec_reviews:'Customer Reviews',
    cat_pc:'PC / Steam Games',cat_ps:'PlayStation Games',cat_ai:'AI Tools',cat_free:'Free Products',cat_plus:'Plus Subscription',cat_game:'Games & Currency',
    ps_choose:'Choose your device',ps5_desc:'Exclusive PS5 Games',ps4_desc:'Classic PS4 Games',
    plus_choose:'Choose subscription type',ps5plus_desc:'PS Plus for PS5',ps4plus_desc:'PS Plus for PS4',
    r1:'Bought Netflix, received in seconds!',r2:'Saved over 100 SAR first month with Plus',
    r3:'Delivery speed is insane!',r4:"Best digital store I've dealt with",
    days2:'2 days ago',week1:'1 week ago',days3:'3 days ago',days5:'5 days ago',
    faq_title:'FAQ',faq_sub:'Everything about Nextor',
    faq1q:'How are products delivered?',faq1a:'All products are digital and delivered automatically upon payment in less than a minute.',
    faq2q:'What payment methods?',faq2a:'We accept: Visa, Mastercard, PayPal, Benefit, and bank transfer.',
    faq3q:'Is there a warranty?',faq3a:'Yes, all products come with golden warranty, replacement or refund available.',
    quick_links:'Quick Links',home:'Home',policies:'Store Policies',warranty:'Golden Warranty',refund:'Refund Policy',terms:'Terms & Conditions',
    contact:'Contact Us',instagram:'📸 Instagram',tiktok:'🎵 TikTok',
    footer_desc:'#1 digital store - best subscriptions at lowest prices with instant trusted delivery.',
    contact_page_title:'Contact Us',
    contact_page_desc:'Our team is available 24/7 — we reply in minutes',
    support_hours_title:'Support Hours',
    support_hours_text:'Available 24 hours / 7 days a week\nAverage reply time: under 15 minutes',
    contact_whatsapp_name:'WhatsApp',
    contact_whatsapp_badge:'⚡ Fastest',
    contact_instagram_name:'Instagram',
    contact_instagram_badge:'DM open',
    contact_tiktok_name:'TikTok',
    contact_tiktok_badge:'Follow us',
    contact_email_name:'Email',
    contact_email_badge:'Reply within 24h',
    contact_form_title:'Send Us a Message',
    contact_form_subtitle:'We will reply shortly',
    contact_name_label:'Name',
    contact_email_label:'Email Address',
    contact_message_label:'Message',
    contact_name_placeholder:'Your name',
    contact_email_placeholder:'Your email address',
    contact_message_placeholder:'Type your question or issue here',
    contact_send_btn:'Send Message',
    contact_faq1_q:'I ordered but did not get the code?',
    contact_faq1_a:'Check your email and spam folder. If not found, contact us on WhatsApp with your order number.',
    contact_faq2_q:'The code does not work, what should I do?',
    contact_faq2_a:'Make sure you are using it in the correct region. If it is genuinely faulty, we will replace it under the golden warranty.',
    contact_faq3_q:'How long does response take?',
    contact_faq3_a:'WhatsApp: under 15 minutes usually. Email: within 24 hours max.',
    contact_faq4_q:'Do you accept bulk orders?',
    contact_faq4_a:'Yes! Contact us on WhatsApp and we will provide special bulk pricing for stores.',
    copy:'All Rights Reserved © Nextor 2025',added_cart:'Added to cart!',
    close_panel:'Close Panel',tab_prods:'Products',tab_codes:'Codes',tab_add:'Add Product',
    add_new_prod:'Add New Product',prod_name_lbl:'Product Name',prod_desc_lbl:'Description',price_usd_lbl:'Price (USD)',cat_lbl:'Category',badge_lbl:'Badge (optional)',
    add_prod_btn:'➕ Add Product',save:'Save',delete:'Delete',add_code:'Add Code',no_codes:'No codes yet',cur_symbol:'BHD'
  }
};

const CATS_AR={ps5:'ألعاب PS5',ps4:'ألعاب PS4',ps:'ألعاب بلايستيشن',pc:'ألعاب PC/Steam',ai:'ذكاء اصطناعي',free:'منتجات مجانية',plus5:'PS Plus PS5',plus4:'PS Plus PS4',plus:'اشتراك بلس',game:'ألعاب & عملات'};
const CATS_EN={ps5:'PS5 Games',ps4:'PS4 Games',ps:'PlayStation',pc:'PC/Steam',ai:'AI Tools',free:'Free',plus5:'PS Plus PS5',plus4:'PS Plus PS4',plus:'Plus',game:'Games & Currency'};
const CAT_ICONS={ps5:'🔵',ps4:'🔷',ps:'🎮',pc:'💻',ai:'🤖',free:'🎁',plus5:'⭐',plus4:'⭐',plus:'⭐',game:'🕹️'};

function t(k){return(T[lang]||T.ar)[k]||k;}
function cLabel(c){return lang==='ar'?(CATS_AR[c]||c):(CATS_EN[c]||c);}

// ═══ PRICE ═══
function fmt(usd){
  if(usd===0)return lang==='ar'?'مجاني':'Free';
  // العملة الرئيسية: دينار بحريني دائماً
  var RATE_BHD = typeof RATE !== 'undefined' ? RATE : 0.377;
  return (usd * RATE_BHD).toFixed(3) + ' د.ب';
}
function _applyTheme(isLight){
  const root=document.getElementById('root');
  const flash=document.createElement('div');
  flash.style.cssText='position:fixed;inset:0;z-index:9999;background:var(--d1);opacity:0;pointer-events:none;transition:opacity .18s ease;';
  document.body.appendChild(flash);
  requestAnimationFrame(()=>{
    flash.style.opacity='.35';
    setTimeout(()=>{
      if(isLight) root.classList.add('light-mode');
      else root.classList.remove('light-mode');
      const btn=document.getElementById('theme-btn');
      if(btn){
        btn.style.transform='rotate(360deg)';
        btn.style.transition='transform .5s cubic-bezier(.34,1.56,.64,1)';
        setTimeout(()=>{btn.style.transform='';btn.style.transition='';},500);
        btn.textContent=isLight?'☀️':'🌙';
      }
      try{NxStore.setItem('nextor_theme',isLight?'light':'dark');}catch(e){}
      flash.style.opacity='0';
      setTimeout(()=>flash.remove(),200);
    },100);
  });
}
function toggleTheme(){
  const root=document.getElementById('root');
  _applyTheme(!root.classList.contains('light-mode'));
}
// Apply saved theme
(function(){
  try{
    const t=NxStore.getItem('nextor_theme');
    if(t==='light'){
      document.getElementById('root').classList.add('light-mode');
      setTimeout(()=>{const b=document.getElementById('theme-btn');if(b)b.textContent='☀️';},0);
    }
  }catch(e){}
})();

// استعادة اللغة المحفوظة، أو العربية افتراضياً
(function(){
  try{
    const s=NxStore.getItem('nextor_lang');
    _applyLang(s==='en'?'en':'ar');
  }catch(e){ _applyLang('ar'); }
})();

function toggleCurrency(){
  openSettingsModal();
}

// ═══ LANG (internal apply) ═══
function _applyLang(newLang){
  lang=newLang;
  const r=document.getElementById('root')||document.documentElement;
  if(r){r.setAttribute('lang',lang);r.setAttribute('dir',lang==='ar'?'rtl':'ltr');}
  const btn=document.getElementById('lang-btn');
  if(btn){btn.textContent=lang==='ar'?'🌐 EN':'🌐 AR';}
  // keep cur-btn updated
  const cb=document.getElementById('cur-btn');
  if(cb){cb.innerHTML=currency==='BHD'?'⚙️ <span id="cur-label">BHD</span>':'⚙️ <span id="cur-label">USD</span>';}
  document.querySelectorAll('section,nav,.mq-wrap,.hero').forEach(el=>{
    el.classList.remove('lang-flash');void el.offsetWidth;el.classList.add('lang-flash');
  });
  setTimeout(()=>{
    try{applyT();render();renderAdmin();}catch(e){console.warn('Deferred render/init error', e);}
    setTimeout(initCardShine,500);
    if(typeof _nxInitFXEngine==='function')_nxInitFXEngine();
  },0);
  try{document.getElementById('cat-back-lbl').textContent=lang==='ar'?'رجوع':'Back';}catch(e){}
  if(window._updateTimerLang)window._updateTimerLang(lang);
  try{document.getElementById('rev-btn-lbl').textContent=lang==='ar'?'✍️ أضف تقييمك':'✍️ Add Your Review';
  setTimeout(()=>{try{renderUserReviews();setTimeout(startReviewsAutoScroll, 400);}catch(e){console.warn('Deferred reviews render error', e);}},0);}catch(e){}
  try{NxStore.setItem('nextor_lang',lang);}catch(e){}
}
function toggleLang(){
  _applyLang(lang==='ar'?'en':'ar');
}

// ─── Inject Settings Modal CSS ───
(function(){
  if(document.getElementById('nx-settings-css')) return;
  const s = document.createElement('style');
  s.id = 'nx-settings-css';
  s.textContent = `
#nx-settings-modal{position:fixed;inset:0;z-index:2000;display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .25s ease;}
#nx-settings-modal.open{opacity:1;}
.nx-sm-overlay{position:absolute;inset:0;background:rgba(0,0,0,.65);backdrop-filter:blur(8px);}
.nx-sm-box{
  position:relative;z-index:1;
  background:var(--d2,#12121a);
  border:1px solid rgba(245,200,66,.2);
  border-radius:18px;
  padding:28px 24px 24px;
  width:min(340px,90vw);
  animation:nmBoxIn .28s cubic-bezier(.34,1.2,.64,1) both;
  box-shadow:0 24px 60px rgba(0,0,0,.6);
}
@keyframes nmBoxIn{from{transform:scale(.88) translateY(20px);opacity:0;}to{transform:scale(1) translateY(0);opacity:1;}}
.nx-sm-close{
  position:absolute;top:12px;left:14px;
  background:rgba(239,68,68,.15);border:1px solid rgba(239,68,68,.35);
  color:#ef4444;width:30px;height:30px;border-radius:50%;cursor:pointer;
  font-size:.85rem;display:flex;align-items:center;justify-content:center;
  transition:all .2s;
}
.nx-sm-close:hover{background:rgba(239,68,68,.3);}
.nx-sm-title{
  font-family:'Tajawal',sans-serif;font-weight:900;font-size:1.2rem;
  color:var(--gold,#f5c842);text-align:center;margin-bottom:22px;
}
.nx-sm-section{margin-bottom:18px;}
.nx-sm-label{
  font-size:.78rem;font-weight:700;color:var(--muted,#8888aa);
  margin-bottom:10px;letter-spacing:.5px;
}
.nx-sm-radios{display:flex;flex-direction:column;gap:8px;}
.nx-sm-radio{
  display:flex;align-items:center;gap:10px;justify-content:flex-end;
  background:var(--d3,#1a1a26);border:1.5px solid rgba(255,255,255,.08);
  border-radius:10px;padding:10px 14px;cursor:pointer;transition:all .2s;
  font-size:.88rem;font-weight:600;
}
.nx-sm-radio input[type=radio]{
  width:16px;height:16px;accent-color:var(--gold,#f5c842);cursor:pointer;order:1;
}
.nx-sm-radio span{flex:1;text-align:right;}
.nx-sm-radio.active{
  border-color:var(--gold,#f5c842);
  background:rgba(245,200,66,.08);
  color:var(--gold,#f5c842);
}
.nx-sm-theme-btns{display:flex;gap:8px;}
.nx-sm-theme-btn{
  flex:1;background:var(--d3,#1a1a26);border:1.5px solid rgba(255,255,255,.08);
  color:var(--txt,#e8e8f0);padding:10px;border-radius:10px;cursor:pointer;
  font-family:'Cairo',sans-serif;font-size:.85rem;font-weight:700;
  transition:all .2s;
}
.nx-sm-theme-btn.active{border-color:var(--gold,#f5c842);background:rgba(245,200,66,.1);color:var(--gold,#f5c842);}
.nx-sm-apply{
  width:100%;background:var(--gold,#f5c842);color:#0a0a0f;
  border:none;border-radius:11px;padding:13px;font-family:'Cairo',sans-serif;
  font-weight:900;font-size:.95rem;cursor:pointer;margin-top:6px;
  transition:all .2s;
}
.nx-sm-apply:hover{background:var(--gold2,#ffe87a);transform:translateY(-1px);}
  `;
  document.head.appendChild(s);
})();

function applyT(){
  document.querySelectorAll('[data-t]').forEach(el=>{
    if(el.tagName==='INPUT'||el.tagName==='TEXTAREA')return;
    // Skip elements with child elements (like faq-a, rev-txt with nested HTML)
    if(el.children.length>0)return;
    el.innerHTML=t(el.getAttribute('data-t'));
  });
  document.querySelectorAll('select option[data-t]').forEach(o=>o.textContent=t(o.getAttribute('data-t')));
  // Update buyer badge
  const bb=document.getElementById('rev-buyer-badge');
  if(bb)bb.textContent=purchasedEmails.size>0?(lang==='ar'?'✅ مشتري موثق':'✅ Verified Buyer'):(lang==='ar'?'🔒 للمشترين فقط':'🔒 Buyers only');
}

// ═══ CARD HTML ═══
// 🔒 معرّفات المنتجات كانت دائماً أرقام تُدرج بدون علامات اقتباس بأزرار
// onclick (مثل buyDirect(${_qid(p.id)}) → buyDirect(18))، بس منتجات IPTV
// الجديدة معرّفاتها نصية (iptv-basic..) — بدونها ينكسر onclick كـ JS غير
// صالح. هذي الدالة تحوّل أي معرّف نصي لصيغة JS صحيحة (بين علامتي اقتباس
// مفردة) وتترك الأرقام كما هي تماماً — مستخدمة بكل مكان يُدرج فيه معرّف
// منتج داخل onclick بالقالب (بحث/استبدال شامل بكل الملف).
function _qid(id){ return typeof id === 'string' ? "'"+id.replace(/'/g,"\\'")+"'" : id; }

function cardHTML(p){
  const name=lang==='en'?(p.nameEn||p.name):p.name;
  const desc=lang==='en'?(p.descEn||p.desc):p.desc;
  const badge=lang==='en'?(p.badgeEn||p.badge):p.badge;
  // ⚠️ معرّفات المنتجات كانت دائماً أرقام (بدون علامات اقتباس بأزرار
  // onclick)، بس منتجات IPTV الجديدة معرّفاتها نصية (iptv-basic..) —
  // بدون هذا التطويع، onclick="buyDirect(iptv-basic)" ينكسر كـ JS غير
  // صالح (يُفسَّر كطرح متغيرين غير معرّفين). الأرقام تبقى كما هي تماماً.
  const idLit = typeof p.id === 'string' ? "'"+p.id.replace(/'/g,"\\'")+"'" : p.id;
  const old=p.oldPriceUSD>0?`<span class="old">${fmt(p.oldPriceUSD)}</span>`:'';
  const bdg=badge?`<span class="prod-badge">${badge}</span>`:'';
  const buy=lang==='ar'?'اشتري الآن':'Buy Now';
  const cart=lang==='ar'?'+ السلة':'+ Cart';
  const imgTag=p.img?`<img src="${p.img}" alt="${name}" loading="lazy" onerror="this.parentElement.classList.remove('has-img');this.style.display='none'">`:''
  const _ratioMap={'1:1':'ratio-11','4:5':'ratio-45'}
  const _ratioClass=p.img&&_ratioMap[p.imgSize]?' '+_ratioMap[p.imgSize]:''
  const imgClass=p.img?(' has-img'+_ratioClass):''
  const _dynamicAspect=p.img&&p.imgSize&&!_ratioMap[p.imgSize]?`aspect-ratio:${p.imgSize};`:'';
  const imgBgVar=p.img?`style="--prod-bg-img:url('${p.img}');${_dynamicAspect}"`:''
  const inWish=wishlist.has(p.id);
  const stockVal=(p.stock===undefined||p.stock===null)?-1:Number(p.stock);
  const stockBadge=stockVal===0?`<span style="position:absolute;inset:0;background:rgba(0,0,0,.65);display:flex;align-items:center;justify-content:center;border-radius:inherit;z-index:2"><span style="background:rgba(239,68,68,.9);color:#fff;font-size:.78rem;font-weight:700;padding:6px 14px;border-radius:20px;letter-spacing:.5px">⛔ نفذ المخزون</span></span>`:'';
  const codesLeft=p.codes?p.codes.length:-1;
  const isLastCode=codesLeft===1;
  const stockWarnTxt=stockVal>0&&stockVal<=5&&!isLastCode?`⚡ ${stockVal} قطع فقط!`
    :codesLeft>=0&&codesLeft>1&&codesLeft<=3?`⚡ ${codesLeft} أكواد فقط!`
    :'';
  const stockWarn=stockWarnTxt?`<div style="font-size:.72rem;color:var(--gold);margin-top:4px;font-weight:700">${stockWarnTxt}</div>`:'';
  // Special "last code" badge — more urgent than regular warning
  const lastCodeBadge=isLastCode?`<div style="display:inline-flex;align-items:center;gap:5px;margin-top:5px;background:linear-gradient(135deg,rgba(239,68,68,.18),rgba(245,90,40,.12));border:1.5px solid rgba(239,68,68,.5);border-radius:8px;padding:4px 10px;font-size:.72rem;font-weight:900;color:#ff6b6b;animation:pulse 1.5s infinite;letter-spacing:.3px">🔥 آخر قطعة متبقية!</div>`:'';
  const isOutOfStock=stockVal===0;
  const _cardStyle=p.imgH?`--prod-img-h:${p.imgH}px;${isOutOfStock?'opacity:.7;cursor:pointer;':''}`:(isOutOfStock?'opacity:.7;cursor:pointer;':'')
  const _imgStyle=p.img?`--prod-bg-img:url('${p.img}');${p.imgSize&&!_ratioMap[p.imgSize]?`aspect-ratio:${p.imgSize};height:auto;`:''}position:relative;`:'position:relative;';
  return`<div class="prod-card anim-in${isOutOfStock?' out-of-stock':''}" onclick="triggerCardShine(this);${isOutOfStock?'showOutOfStockMsg('+p.id+')':'openPM('+p.id+')'}" style="${_cardStyle}">
    <div class="shine-beam"></div>
    <div class="shimmer-bar"></div>
    <div class="prod-img ${p.bg}${imgClass}${p.img&&p.imgSize&&!_ratioMap[p.imgSize]?' has-dyn-ratio':''}" style="${_imgStyle}">${imgTag}${p.img?'':`<span>${p.icon}</span>`}${bdg}${stockBadge}<button class="wish-btn ${inWish?'active':''}" onclick="event.stopPropagation();toggleWish(${_qid(p.id)})" title="مفضلة">${inWish?'♥':'♡'}</button></div>
    <div class="prod-info">
      <div class="prod-name">${name}</div>
      <div class="prod-desc">${desc}</div>
      ${stockWarn}
      ${lastCodeBadge}
      ${p.soldCount?`<div style="font-size:.72rem;color:var(--muted);margin-top:3px">🔥 بيع ${p.soldCount}+ مرة</div>`:''}
      <div class="prod-price">${old}${fmt(p.priceUSD)}</div>
      <div class="prod-btns">
        <button class="btn-buy" onclick="event.stopPropagation();buyDirect(${idLit})">⚡ ${buy}</button>
        <button class="btn-to-cart" onclick="event.stopPropagation();addById(${idLit})">🛒 ${cart}</button>
      </div>
    </div>
  </div>`;
}

// ══════════════════════════════════════════════
// ── 5-MINUTE CODE RESERVATION SYSTEM ──
// ══════════════════════════════════════════════
let _reservationTimer=null;
let _reservationPid=null;
let _reservationCountdown=null;

function startCodeReservation(prod){
  if(!prod||!prod.codes||!prod.codes.length)return;
  releaseCodeReservation();
  _reservationPid=prod.id;
  const DURATION=5*60; // 5 minutes in seconds
  let remaining=DURATION;

  // Inject or reuse countdown bar inside checkout
  let bar=document.getElementById('co-reservation-bar');
  if(!bar){
    bar=document.createElement('div');
    bar.id='co-reservation-bar';
    bar.style.cssText='margin:10px 0 4px;padding:9px 14px;background:rgba(245,200,66,.07);border:1px solid rgba(245,200,66,.25);border-radius:10px;display:flex;align-items:center;gap:10px;font-size:.78rem;';
    bar.innerHTML=`<span style="font-size:1rem">⏳</span><span style="flex:1;color:var(--txt)" id="co-res-msg"></span><span id="co-res-clock" style="font-weight:900;color:var(--gold);font-family:monospace;font-size:.85rem;min-width:42px;text-align:center"></span>`;
    // Insert after email label
    const emailLbl=document.getElementById('co-email-lbl');
    if(emailLbl&&emailLbl.parentNode) emailLbl.parentNode.insertBefore(bar,emailLbl);
    else document.querySelector('.co-box')?.prepend(bar);
  }
  bar.style.display='flex';
  document.getElementById('co-res-msg').textContent=lang==='ar'?'الكود محجوز لك لمدة:':'Code reserved for you for:';

  function tick(){
    if(remaining<=0){
      // Expired — show warning
      const bar2=document.getElementById('co-reservation-bar');
      if(bar2){bar2.style.background='rgba(239,68,68,.08)';bar2.style.borderColor='rgba(239,68,68,.3)';}
      const msg=document.getElementById('co-res-msg');
      const clk=document.getElementById('co-res-clock');
      if(msg)msg.textContent=lang==='ar'?'⚠️ انتهى وقت الحجز — الكود لا يزال متاحاً':'⚠️ Reservation expired — code may still be available';
      if(clk)clk.textContent='';
      clearInterval(_reservationTimer);
      _reservationTimer=null;
      return;
    }
    const m=String(Math.floor(remaining/60)).padStart(2,'0');
    const s=String(remaining%60).padStart(2,'0');
    const clk=document.getElementById('co-res-clock');
    if(clk)clk.textContent=m+':'+s;
    // Color shift when under 60s
    if(remaining<=60&&clk)clk.style.color='var(--red)';
    remaining--;
  }
  tick();
  _reservationTimer=setInterval(tick,1000);
}

function releaseCodeReservation(){
  if(_reservationTimer){clearInterval(_reservationTimer);_reservationTimer=null;}
  _reservationPid=null;
  const bar=document.getElementById('co-reservation-bar');
  if(bar)bar.style.display='none';
  const clk=document.getElementById('co-res-clock');
  if(clk)clk.style.color='var(--gold)';
}

// ══════════════════════════════════════════════
// ── REVIEW REQUEST EMAIL — 24H AFTER PURCHASE ──
// ══════════════════════════════════════════════
const LS_REVIEW_QUEUE='nextor_review_queue';
let _reviewQueue=[];
(function(){try{_reviewQueue=JSON.parse(NxStore.getItem(LS_REVIEW_QUEUE)||'[]');}catch(e){_reviewQueue=[];}})();

function scheduleReviewEmail(email, productName, orderId){
  if(!email||!productName)return;
  const entry={email,productName,orderId,sendAt:Date.now()+(24*60*60*1000),sent:false};
  _reviewQueue.push(entry);
  try{NxStore.setItem(LS_REVIEW_QUEUE,JSON.stringify(_reviewQueue));}catch(e){}
}

function checkReviewQueue(){
  const now=Date.now();
  let changed=false;
  _reviewQueue.forEach(entry=>{
    if(!entry.sent&&entry.sendAt<=now){
      entry.sent=true;
      changed=true;
      const sName=emailCfg.storeName||'نكستور';
      sendEmailJS(entry.email,{
        product_name:entry.productName,
        order_id:entry.orderId||'',
        amount:'',
        redeem_code:'',
        store_name:sName,
        is_free:false,
        message:`مرحباً 😊 نأمل أن تكون راضياً عن "${entry.productName}". يسعدنا لو شاركتنا تقييمك — رأيك يساعد زبائن آخرين وهو هدية رائعة لنا. شكراً لثقتك بـ${sName}! ✨`
      }).then(()=>console.log('[ReviewEmail] ✅ Sent review request to',entry.email))
        .catch(e=>console.warn('[ReviewEmail] Failed for',entry.email,e));
    }
  });
  if(changed){
    _reviewQueue=_reviewQueue.filter(e=>!e.sent||e.sendAt>now-7*24*60*60*1000); // keep 7 days
    try{NxStore.setItem(LS_REVIEW_QUEUE,JSON.stringify(_reviewQueue));}catch(e){}
  }
}
// Check queue every 5 minutes
setInterval(checkReviewQueue,5*60*1000);
setTimeout(checkReviewQueue,3000); // also check shortly after load

// ══════════════════════════════════════════════
// ── OUT-OF-STOCK WAITLIST ──
// ══════════════════════════════════════════════
const LS_WAITLIST='nextor_waitlist';
let _waitlist={};
(function(){try{_waitlist=JSON.parse(NxStore.getItem(LS_WAITLIST)||'{}');}catch(e){_waitlist={};}})();

function saveWaitlist(){try{NxStore.setItem(LS_WAITLIST,JSON.stringify(_waitlist));}catch(e){}}

// ══════════════════════════════════════════════
// ── SCROLL LOCK COUNTER (fixes scroll freeze) ──
// ══════════════════════════════════════════════
let _scrollLocks=0;
function lockScroll(){_scrollLocks++;document.body.style.overflow='hidden';}
function unlockScroll(){_scrollLocks=Math.max(0,_scrollLocks-1);if(_scrollLocks===0)document.body.style.overflow='';}

function subscribeWaitlist(){
  const emailEl=document.getElementById('wl-email-inp');
  const email=(emailEl?.value||'').trim().toLowerCase();
  if(!email||!email.includes('@')){showToast(lang==='ar'?'⚠️ أدخل بريداً إلكترونياً صحيحاً':'⚠️ Enter a valid email');return;}
  const pid=document.getElementById('wl-modal').dataset.pid;
  if(!pid)return;
  if(!_waitlist[pid])_waitlist[pid]=[];
  if(_waitlist[pid].includes(email)){
    showToast(lang==='ar'?'📧 أنت مسجل مسبقاً لهذا المنتج':'📧 Already subscribed for this product');
    closeWaitlistModal();return;
  }
  _waitlist[pid].push(email);
  saveWaitlist();
  const btn=document.getElementById('wl-submit-btn');
  if(btn){btn.textContent=lang==='ar'?'✅ تم التسجيل!':'✅ Subscribed!';btn.disabled=true;}
  setTimeout(closeWaitlistModal,1500);
  showToast(lang==='ar'?'✅ سنُعلمك فور توفر المنتج':'✅ We\'ll notify you when available');
}

function openWaitlistModal(pid){
  const p=products.find(x=>x.id==pid);if(!p)return;
  const modal=document.getElementById('wl-modal');
  modal.dataset.pid=pid;
  const name=lang==='en'?(p.nameEn||p.name):p.name;
  document.getElementById('wl-prod-name').textContent=name;
  document.getElementById('wl-email-inp').value='';
  const btn=document.getElementById('wl-submit-btn');
  if(btn){btn.textContent=lang==='ar'?'🔔 أشعرني عند التوفر':'🔔 Notify Me';btn.disabled=false;}
  // Reset animation
  const box=modal.querySelector('.wl-box');
  if(box){box.classList.remove('closing');void box.offsetWidth;}
  modal.style.display='flex';
  lockScroll();
}

function closeWaitlistModal(){
  const modal=document.getElementById('wl-modal');
  const box=modal.querySelector('.wl-box');
  if(box){
    box.classList.add('closing');
    setTimeout(()=>{modal.style.display='none';box.classList.remove('closing');},240);
  } else {
    modal.style.display='none';
  }
  unlockScroll();
}

function openWishlistPage(){
  const grid=document.getElementById('wish-page-grid');
  const page=document.getElementById('wish-page');
  const items=products.filter(p=>wishlist.has(p.id)&&!p.hidden);
  if(!items.length){
    grid.innerHTML=`<div style="text-align:center;padding:60px 20px;color:var(--muted);font-size:1rem;display:flex;flex-direction:column;align-items:center;gap:14px"><span style="font-size:3rem">🤍</span><span>لا توجد منتجات في المفضلة</span></div>`;
  } else {
    grid.innerHTML=items.map(p=>cardHTML(p)).join('');
    setTimeout(()=>observeAnimIn(),50);
  }
  const cnt=document.getElementById('wish-page-count');
  if(cnt)cnt.textContent=items.length?(' ('+items.length+')'): '';
  page.style.display='flex';
  lockScroll();
}
function closeWishlistPage(){
  const inner=document.getElementById('wish-page-inner');
  if(inner){
    inner.style.animation='pageSlideOut .28s ease forwards';
    setTimeout(()=>{
      document.getElementById('wish-page').style.display='none';
      inner.style.animation='';
    },280);
  } else {
    document.getElementById('wish-page').style.display='none';
  }
  unlockScroll();
}

function openOutOfStockPage(){
  const oos=products.filter(p=>Number(p.stock)===0&&!p.hidden);
  const grid=document.getElementById('oos-page-grid');
  const page=document.getElementById('oos-page');
  if(!oos.length){
    grid.innerHTML=`<div style="text-align:center;padding:60px 20px;color:var(--muted);font-size:1rem">${lang==='ar'?'لا توجد منتجات نافذة حالياً 🎉':'No out-of-stock products right now 🎉'}</div>`;
  } else {
    grid.innerHTML=oos.map(p=>{
      const name=lang==='en'?(p.nameEn||p.name):p.name;
      const bg=p.img?`background-image:url('${p.img}');background-size:cover;background-position:center`:'';
      return`<div style="background:var(--d2);border:1px solid rgba(239,68,68,.2);border-radius:16px;overflow:hidden;position:relative;opacity:.85">
        <div class="prod-img ${p.bg}" style="position:relative;${bg}">
          ${p.img?'':`<span>${p.icon}</span>`}
          <span style="position:absolute;inset:0;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;border-radius:inherit">
            <span style="background:rgba(239,68,68,.9);color:#fff;font-size:.75rem;font-weight:700;padding:5px 12px;border-radius:20px">⛔ نفذ المخزون</span>
          </span>
        </div>
        <div style="padding:12px 14px">
          <div style="font-weight:700;font-size:.88rem;margin-bottom:6px">${name}</div>
          <div style="font-size:.78rem;color:var(--gold);margin-bottom:10px">${fmt(p.priceUSD)}</div>
          <button onclick="openWaitlistModal(${_qid(p.id)})" style="width:100%;background:rgba(245,200,66,.1);border:1.5px solid rgba(245,200,66,.35);color:var(--gold);padding:9px;border-radius:9px;font-weight:700;font-size:.8rem;cursor:pointer;font-family:'Cairo',sans-serif;transition:all .2s" onmouseover="this.style.background='rgba(245,200,66,.2)'" onmouseout="this.style.background='rgba(245,200,66,.1)'">🔔 ${lang==='ar'?'أشعرني عند التوفر':'Notify Me'}</button>
        </div>
      </div>`;
    }).join('');
  }
  page.style.display='flex';
  // Animate inner content in
  const inner=document.getElementById('oos-page-inner');
  if(inner){inner.style.animation='';void inner.offsetWidth;inner.style.animation='pageSlideIn .35s cubic-bezier(.34,1.1,.64,1) both';}
  lockScroll();
}

function closeOutOfStockPage(){
  const inner=document.getElementById('oos-page-inner');
  if(inner){
    inner.style.animation='pageSlideOut .28s ease forwards';
    setTimeout(()=>{
      document.getElementById('oos-page').style.display='none';
      inner.style.animation='';
    },280);
  } else {
    document.getElementById('oos-page').style.display='none';
  }
  unlockScroll();
}

// ── CLICK SHINE + AUTO SEQUENTIAL SHIMMER ──
let _shimmerTimer=null;
let _shimmerIdx=0;

function initCardShine(){
  // 1. Click shine — attach to all prod-cards
  document.querySelectorAll('.prod-card').forEach(card=>{
    card.removeEventListener('click',_cardShineHandler);
    card.addEventListener('click',_cardShineHandler);
  });
  // 2. Stagger shimmer delays — each card gets unique delay
  startAutoShimmer();
}

function startAutoShimmer(){
  if(_shimmerTimer)clearInterval(_shimmerTimer);
  // Apply unique staggered delay to each card's shimmer-bar for continuous auto-shine
  const allCards=[
    ...document.querySelectorAll('#prods-grid .prod-card'),
    ...document.querySelectorAll('#recently-viewed-grid .prod-card')
  ];
  const period=4; // seconds — slow continuous shine on all products
  allCards.forEach((card,i)=>{
    const bar=card.querySelector('.shimmer-bar');
    if(bar){
      // Distribute evenly across the cycle
      const delay=-((i/allCards.length)*period).toFixed(2);
      bar.style.animationDelay=delay+'s';
      // Apply continuous auto-shimmer animation
      bar.style.animation=`hoverShineFlow ${period}s cubic-bezier(.25,.46,.45,.94) infinite`;
    }
  });
  _shimmerIdx=0;
}

function triggerCardShine(card){
  if(!card)return;
  card.classList.remove('clicked');
  const beam=card.querySelector('.shine-beam');
  if(beam){beam.style.animation='none';void beam.offsetWidth;beam.style.animation='';}
  void card.offsetWidth;
  card.classList.add('clicked');
  setTimeout(()=>card.classList.remove('clicked'),950);
}
function _cardShineHandler(){triggerCardShine(this);}

function render(){
  let visible=products.filter(p=>!p.hidden);
  const grid=document.getElementById('prods-grid');
  const skeletons=document.getElementById('prod-skeletons');
  if(!grid) return; // safety: not on index page
  if(products.length && visible.length===0){
    console.warn('[Nextor] No visible products found, recovering all products.');
    products.forEach(p=>p.hidden=false);
    if(typeof saveToStorage==='function') saveToStorage();
    visible=products.filter(p=>!p.hidden);
  }
  grid.innerHTML = visible.length
    ? visible.map(cardHTML).join('')
    : `<div style="grid-column:1/-1;text-align:center;padding:60px;color:var(--muted);font-size:1rem">${lang==='ar'?'لا توجد منتجات للعرض':'No products available'}</div>`;
  const countEl0=document.getElementById('prod-result-count');
  if(countEl0)countEl0.textContent=visible.length;
  if(typeof _cardMinW !== 'undefined' && _cardMinW!==250){grid.style.gridTemplateColumns='repeat(auto-fill,minmax('+_cardMinW+'px,1fr))';}
  // Hide skeletons, show real grid
  if(skeletons){
    skeletons.style.display='none';
    skeletons.style.opacity='0';
  }
  grid.style.display='';
  observeAnimIn();
  renderRecentlyViewed();
  setTimeout(startAutoShimmer,300);
}

// ─── Deals Page: products with discounts (oldPriceUSD > 0)
function openDealsPage(){
  const icon='🔥';
  const label=lang==='ar'?'العروض والخصومات':'Deals & Discounts';
  document.getElementById('cat-page-title').textContent=icon+' '+label;
  document.getElementById('cat-back-lbl').textContent=lang==='ar'?'رجوع':'Back';
  const deals=products.filter(p=>p.oldPriceUSD>0);
  if(!deals.length){
    document.getElementById('cat-page-grid').innerHTML=
      `<div style="text-align:center;padding:60px;color:var(--muted);font-size:1rem">${lang==='ar'?'لا توجد عروض حالياً':'No deals available right now'}</div>`;
  } else {
    document.getElementById('cat-page-grid').innerHTML=deals.map(cardHTML).join('');
  }
  const page=document.getElementById('cat-page');
  page.classList.add('open');page.scrollTop=0;
  lockScroll();
  setTimeout(observeAnimIn,100);
}

// ─── All Categories Page
function openAllCategories(){
  const icon='🗂️';
  const label=lang==='ar'?'جميع الأقسام':'All Categories';
  document.getElementById('cat-page-title').textContent=icon+' '+label;
  document.getElementById('cat-back-lbl').textContent=lang==='ar'?'رجوع':'Back';
  // Show all products grouped by category with headers
  const cats=[
    {key:'ps5',label:lang==='ar'?'🔵 ألعاب PS5':'🔵 PS5 Games'},
    {key:'ps4',label:lang==='ar'?'🔷 ألعاب PS4':'🔷 PS4 Games'},
    {key:'pc',label:lang==='ar'?'💻 ألعاب PC / Steam':'💻 PC / Steam'},
    {key:'ai',label:lang==='ar'?'🤖 ذكاء اصطناعي':'🤖 AI Tools'},
    {key:'plus5',label:lang==='ar'?'⭐ PS Plus PS5':'⭐ PS Plus PS5'},
    {key:'plus4',label:lang==='ar'?'⭐ PS Plus PS4':'⭐ PS Plus PS4'},
    {key:'free',label:lang==='ar'?'🎁 منتجات مجانية':'🎁 Free Products'}
  ];
  let innerHtml='';
  cats.forEach(c=>{
    const items=products.filter(p=>p.cat===c.key);
    if(!items.length)return;
    innerHtml+=`<div style="grid-column:1/-1;margin:8px 0 4px;font-family:'Tajawal',sans-serif;font-weight:900;font-size:1.1rem;color:var(--gold);border-bottom:1px solid rgba(245,200,66,.15);padding-bottom:8px;">${c.label}</div>`;
    innerHtml+=items.map(cardHTML).join('');
  });
  document.getElementById('cat-page-grid').innerHTML=innerHtml||`<div style="text-align:center;padding:60px;color:var(--muted)">${lang==='ar'?'لا توجد منتجات':'No products'}</div>`;
  const page=document.getElementById('cat-page');
  page.classList.add('open');page.scrollTop=0;
  lockScroll();
  setTimeout(observeAnimIn,100);
}

// ─── See All Products: open full-page category overlay with all non-game products
function openAllProducts(){
  const icon='🛍️';
  const label=lang==='ar'?'جميع المنتجات':'All Products';
  document.getElementById('cat-page-title').textContent=icon+' '+label;
  document.getElementById('cat-back-lbl').textContent=lang==='ar'?'رجوع':'Back';
  document.getElementById('cat-page-grid').innerHTML=products.map(cardHTML).join('');
  const page=document.getElementById('cat-page');
  page.classList.add('open');page.scrollTop=0;
  lockScroll();
  setTimeout(observeAnimIn,100);
}

// ═══ BACK BUTTON ═══
function goBack(){
  if(window.history.length>1){
    window.history.back();
  }else{
    window.location.href='index.html';
  }
}

// ═══ CAT PAGE ═══
function openCatPage(cat){
  // Clear any category bar filter first
  products.forEach(function(p){ p._catHidden=false; });
  // Reset category bar UI
  document.querySelectorAll('.cp-cat').forEach(function(b){ b.classList.remove('active'); });
  var allBtn=document.getElementById('cpcat-all');
  if(allBtn) allBtn.classList.add('active');
  // Re-render main grid without filter
  var grid=document.getElementById('prods-grid');
  if(grid){ grid.innerHTML=products.filter(function(p){return !p.hidden;}).map(cardHTML).join(''); }
  // Open category page
  const icon=CAT_ICONS[cat]||'📦';
  const label=lang==='ar'?(CATS_AR[cat]||cat):(CATS_EN[cat]||cat);
  document.getElementById('cat-page-title').textContent=icon+' '+label;
  document.getElementById('cat-back-lbl').textContent=lang==='ar'?'رجوع':'Back';
  const filtered=products.filter(p=>p.cat===cat&&!p.hidden);
  document.getElementById('cat-page-grid').innerHTML=
    filtered.length?filtered.map(cardHTML).join(''):
    `<div style="text-align:center;padding:60px;color:var(--muted)">${lang==='ar'?'لا توجد منتجات حالياً':'No products yet'}</div>`;
  const page=document.getElementById('cat-page');
  page.classList.add('open');page.scrollTop=0;
  lockScroll();
  setTimeout(observeAnimIn,100);
}
function closeCatPage(){
  const page=document.getElementById('cat-page');
  page.style.animation='fadePageOut .3s ease forwards';
  setTimeout(()=>{page.classList.remove('open');page.style.animation='';unlockScroll();},280);
}
function openSubPS(){document.getElementById('sub-ps').classList.add('open');}
function openSubPlus(){document.getElementById('sub-plus').classList.add('open');}
function closeSub(id){
  const box=document.querySelector('#'+id+' .sub-box');
  if(box)box.classList.add('closing-pop-out');
  const bg=document.getElementById(id);
  bg.classList.add('closing-fade');
  setTimeout(()=>{bg.classList.remove('open','closing-fade');if(box)box.classList.remove('closing-pop-out');},250);
}

// ═══ PRODUCT DETAIL PAGE LINK ═══
function openPM(pid){
  window.location.href = 'product-detail2.html?id=' + pid;
}
function openProductDetailPage(pid){
  window.open('product-detail2.html?id=' + pid, '_blank');
}
function closeProdModal(e){if(e.target===document.getElementById('prod-modal'))closePM();}
function closePM(){
  if(window._viewerTimer){clearInterval(window._viewerTimer);window._viewerTimer=null;}
  const sheet=document.querySelector('.pm-sheet');
  sheet.classList.add('closing-slide-down');
  const overlay=document.getElementById('prod-modal');
  overlay.style.backdropFilter='blur(0px)';
  setTimeout(()=>{overlay.classList.remove('open');overlay.style.backdropFilter='';sheet.classList.remove('closing-slide-down');unlockScroll();},280);
}
function buyNow(){
  closePM();
  if(!curProd) return;
  NxStore.setItem('checkout_product', JSON.stringify(curProd));
  setTimeout(()=>{ window.location.href = 'checkout.html?product=' + encodeURIComponent(curProd.id) + '&pay=paypal'; }, 200);
}
function addFromModal(){if(!curProd)return;addById(curProd.id);closePM();}

// (removed standalone checkout page helpers)

// ═══ CART ═══
function _saveCart(){
  try{
    NxStore.setItem(LS_CART,JSON.stringify(cart));
    // تحديث badge البوتوم ناف عند كل تغيير في السلة
    if(typeof window.updateBottomNavBadge==='function') window.updateBottomNavBadge();
  }catch(e){}
}
function _loadCart(){ 
  try{
    const r=NxStore.getItem(LS_CART);
    if(r){
      cart=JSON.parse(r);
      updateCount();
    }
  }catch(e){} 
  // Ensure products array exists if cart is not empty
  if(cart.length > 0 && (!products || !Array.isArray(products) || products.length === 0)){
    console.warn('⚠️ _loadCart: cart has items but products array empty, reloading...');
    // Restore products from localStorage backup if available
    const storedProducts = NxStore.getItem('LS_PRODUCTS');
    if(storedProducts){
      try{
        products = JSON.parse(storedProducts);
        window.products = products;
      }catch(e){}
    }
  }
}

function addById(pid){
  const p=products.find(x=>x.id===pid);if(!p)return;
  const e=cart.find(x=>x.id===pid);
  if(e)e.qty++;else cart.push({id:pid,qty:1});
  updateCount();
  _saveCart();
  // GA4 — add_to_cart
  try{if(window._gtagAddToCart){const _p=products.find(x=>x.id===pid);if(_p)window._gtagAddToCart(lang==='ar'?_p.name:(_p.nameEn||_p.name),_p.priceUSD,1);}}catch(ex){}
  // Bounce the cart button
  const cartBtn=document.getElementById('cart-btn');
  if(cartBtn){cartBtn.classList.remove('cart-bounce');void cartBtn.offsetWidth;cartBtn.classList.add('cart-bounce');setTimeout(()=>cartBtn.classList.remove('cart-bounce'),560);}
  showToast();
  // Show upsell after short delay
  setTimeout(()=>showUpsell(pid),800);
}
function buyDirect(pid){
  const p=products.find(x=>x.id===pid);
  if(!p) return;
  try{if(window._gtagBeginCheckout)window._gtagBeginCheckout(p.priceUSD,[{item_name:lang==='ar'?p.name:(p.nameEn||p.name),price:p.priceUSD}]);}catch(ex){}
  // فتح صفحة الدفع مباشرة
  curProd = p;
  NxStore.setItem('checkout_product', JSON.stringify(p));
  window.location.href = 'checkout.html?product=' + encodeURIComponent(pid) + '&pay=paypal';
}
function updateCount(){document.getElementById('cart-count').textContent=cart.reduce((s,i)=>s+i.qty,0);}
function showToast(msg){
  const t=document.getElementById('toast');
  if(!t) return;
  if(msg){
    try{
      const sp=t.querySelector('span[data-t]')||t.querySelector('span')||t;
      if(sp) sp.textContent=msg;
    }catch(e){}
  }
  t.classList.add('show');
  setTimeout(()=>{
    t.classList.remove('show');
    if(msg){const sp=t.querySelector('span[data-t]');if(sp)sp.setAttribute('data-t','added_cart');}
  },2500);
}
function openCart(){
  renderCart();
  // GA4 — view_cart
  try{if(window._gtagViewCart && products && Array.isArray(products)){const tot=cart.reduce((s,i)=>{const p=products.find(x=>x.id===i.id);return s+(p?p.priceUSD*i.qty:0);},0);const its=cart.map(i=>{const p=products.find(x=>x.id===i.id);return p?{item_name:lang==='ar'?p.name:(p.nameEn||p.name),price:p.priceUSD,quantity:i.qty}:{};});window._gtagViewCart(tot,its);}}catch(ex){}
  const panel=document.getElementById('cart-panel');
  const ov=document.getElementById('cart-ov');
  // Reset any leftover state
  if(panel){
    panel.classList.remove('closing');
    panel.style.transform='';
  }
  if(ov){
    ov.classList.remove('closing-fade');
    // Reset overlay animation so it replays
    ov.classList.remove('open');
    void ov.offsetWidth;
  }
  // Trigger animations
  if(panel) panel.classList.add('open');
  if(ov) ov.classList.add('open');
  if(panel || ov) lockScroll();
}
function closeCart(){
  const panel=document.getElementById('cart-panel');
  const ov=document.getElementById('cart-ov');
  // Slide out panel
  if(panel){
    panel.classList.remove('open');
    panel.classList.add('closing');
  }
  if(ov){
    ov.classList.add('closing-fade');
  }
  setTimeout(()=>{
    if(panel){
      panel.classList.remove('closing');
      panel.style.transform='translateX(110%)';
    }
    if(ov){
      ov.classList.remove('open','closing-fade');
    }
  },300);
  unlockScroll();
}
function renderCart(){
  const list=document.getElementById('cart-items');
  const ftr=document.getElementById('cart-ftr');
  const emp=document.getElementById('cart-empty');
  
  // Safety check: ensure list exists before accessing children
  if(!list) return;
  
  Array.from(list.children).forEach(c=>{if(c.id!=='cart-empty')c.remove();});
  
  // Defensive check: ensure products array exists
  if(!products || !Array.isArray(products)){
    console.warn('⚠️ renderCart: productos no cargados aún');
    // Still show cart items even if products not loaded
    if(!cart.length){
      emp.style.display='block';ftr.style.display='none';
      document.getElementById('ce-title').textContent=lang==='ar'?'السلة فارغة':'Cart is empty';
      return;
    }
    emp.style.display='none';ftr.style.display='block';
    // Render cart items without product data
    cart.forEach((ci,idx)=>{
      const d=document.createElement('div');
      d.className='ci cart-item-anim';
      d.style.animationDelay=(idx*70)+'ms';
      d.innerHTML=`<div class="ci-ic">📦</div>
        <div class="ci-inf"><div class="ci-nm">جاري تحميل...</div><div class="ci-pr">—</div>
          <div class="ci-qty"><button onclick="chgQty(${ci.id},-1)">−</button><span>${ci.qty}</span><button onclick="chgQty(${ci.id},1)">+</button></div>
        </div><button class="ci-rm" onclick="rmCart(${ci.id})">✕</button>`;
      list.appendChild(d);
    });
    return;
  }
  
  if(!cart.length){
    emp.style.display='block';ftr.style.display='none';
    // Clear bundle discounts when cart emptied
    window._bundleDiscounts=[];
    document.getElementById('ce-title').textContent=lang==='ar'?'السلة فارغة':'Cart is empty';
    document.getElementById('ce-sub').textContent=lang==='ar'?'أضف منتجات للبدء':'Add products to start';
    return;
  }
  emp.style.display='none';ftr.style.display='block';
  let total=0;
  cart.forEach((ci,idx)=>{
    const p=products ? products.find(x=>x.id===ci.id) : null;
    // If product not found, still display cart item with stored data or placeholder
    if(!p){
      const itemName = ci.name || (lang==='ar' ? 'منتج غير متوفر' : 'Unknown item');
      const price = typeof ci.priceUSD === 'number' ? fmt(ci.priceUSD) : '—';
      const quantity = Number(ci.qty || ci.quantity || 1);
      const icon = ci.icon || '📦';
      const d=document.createElement('div');
      d.className='ci cart-item-anim';
      d.style.animationDelay=(idx*70)+'ms';
      d.innerHTML=`<div class="ci-ic">${icon}</div>
        <div class="ci-inf"><div class="ci-nm">${itemName}</div><div class="ci-pr">${price}</div>
          <div class="ci-qty"><button onclick="chgQty(${ci.id},-1)">−</button><span>${quantity}</span><button onclick="chgQty(${ci.id},1)">+</button></div>
        </div><button class="ci-rm" onclick="rmCart(${ci.id})">✕</button>`;
      list.appendChild(d);
      return;
    }
    const name=lang==='en'?(p.nameEn||p.name):p.name;
    total+=p.priceUSD*ci.qty;
    const d=document.createElement('div');
    d.className='ci cart-item-anim';
    d.style.animationDelay=(idx*70)+'ms';
    d.innerHTML=`<div class="ci-ic">${p.icon}</div>
      <div class="ci-inf"><div class="ci-nm">${name}</div><div class="ci-pr">${fmt(p.priceUSD)}</div>
        <div class="ci-qty"><button onclick="chgQty(${ci.id},-1)">−</button><span>${ci.qty}</span><button onclick="chgQty(${ci.id},1)">+</button></div>
      </div><button class="ci-rm" onclick="rmCart(${ci.id})">✕</button>`;
    list.appendChild(d);
  });
  // Calculate bundle discount
  const cartIds=cart.map(c=>c.id);
  const bundles=window._bundleDiscounts||[];
  let bestDiscount=0;
  let bestBundle=null;
  bundles.forEach(b=>{
    if(b.ids.every(id=>cartIds.includes(id))&&b.discount>bestDiscount){
      bestDiscount=b.discount;bestBundle=b;
    }
  });
  const discountedTotal=bestBundle?total*(1-bestBundle.discount/100):total;
  // Show bundle discount row if applicable
  let discountRow=document.getElementById('cart-bundle-discount-row');
  if(bestBundle){
    if(!discountRow){
      discountRow=document.createElement('div');
      discountRow.id='cart-bundle-discount-row';
      discountRow.style.cssText='display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;padding:8px 10px;background:rgba(34,197,94,.07);border:1px dashed rgba(34,197,94,.3);border-radius:9px;animation:fdUp .25s ease';
      const ftrEl=document.getElementById('cart-ftr');
      ftrEl.insertBefore(discountRow,ftrEl.firstChild);
    }
    discountRow.innerHTML=`<span style="font-size:.78rem;color:var(--grn);font-weight:700">🎁 خصم ${bestBundle.title}</span><span style="font-size:.82rem;color:var(--grn);font-weight:900">−${bestBundle.discount}%</span>`;
    discountRow.style.display='flex';
  } else {
    if(discountRow)discountRow.style.display='none';
  }
  // Show original price crossed out if discount applied
  const totalEl=document.getElementById('cart-total-p');
  if(bestBundle){
    totalEl.innerHTML=`<span style="text-decoration:line-through;color:var(--muted);font-size:.9rem;font-weight:400;margin-left:6px">${fmt(total)}</span><span style="color:var(--gold)">${fmt(discountedTotal)}</span>`;
  } else {
    totalEl.innerHTML=`<span style="color:var(--gold)">${fmt(total)}</span>`;
  }
  document.getElementById('cart-total-lbl').textContent=lang==='ar'?'المجموع':'Total';
  document.getElementById('btn-checkout').textContent=lang==='ar'?`💳 إتمام الطلب — ${fmt(discountedTotal)}`:`💳 Checkout — ${fmt(discountedTotal)}`;
  document.getElementById('btn-clear').textContent=lang==='ar'?'🗑️ تفريغ':'🗑️ Clear';
  document.getElementById('cart-title').textContent=(lang==='ar'?'🛒 السلة':'🛒 Cart')+` (${cart.reduce((s,i)=>s+i.qty,0)})`;
  // Show item count summary under total
  const itemCount = cart.reduce((s,i)=>s+i.qty,0);
  const summaryId = 'cart-items-summary';
  let summaryEl = document.getElementById(summaryId);
  if(!summaryEl){
    summaryEl = document.createElement('div');
    summaryEl.id = summaryId;
    summaryEl.style.cssText='font-size:.72rem;color:var(--muted);text-align:center;margin-top:-4px;margin-bottom:6px;';
    const ftrEl = document.getElementById('cart-ftr');
    if(ftrEl) ftrEl.insertBefore(summaryEl, ftrEl.querySelector('#btn-checkout'));
  }
  summaryEl.textContent = `${itemCount} ${lang==='ar'?'منتج':'item'}${itemCount>1?(lang==='ar'?'':' items'):''} · ${bestBundle?lang==='ar'?'خصم الباقة مطبّق ✅':'Bundle discount applied ✅':''}`;
}
function chgQty(pid,d){const ci=cart.find(x=>x.id===pid);if(!ci)return;ci.qty+=d;if(ci.qty<=0)cart=cart.filter(x=>x.id!==pid);updateCount();_saveCart();renderCart();}
function rmCart(pid){cart=cart.filter(x=>x.id!==pid);updateCount();_saveCart();renderCart();}
function clearCart(){
  if(cart.length && !confirm(lang==='ar'?'تفريغ السلة؟':'Clear cart?'))return;
  cart=[];updateCount();_saveCart();renderCart();
}
function checkoutFromCart(){
  if(!cart || !cart.length){
    showToast(lang==='ar'?'السلة فارغة':'Cart is empty');
    return;
  }

  // تجهيز بيانات السلة
  var cartItems = cart.map(function(item){
    var prod = products.find(function(p){ return p.id === item.id; });
    var qty = Number(item.qty || item.quantity || 1);
    if(prod){
      return {
        id:       prod.id,
        name:     prod.name,
        icon:     prod.icon || '📦',
        desc:     prod.desc || '',
        priceUSD: prod.priceUSD || 0,
        quantity: qty
      };
    }
    return {
      id:       item.id,
      name:     item.name || (lang==='ar' ? 'منتج IPTV' : 'IPTV product'),
      icon:     item.icon || '📺',
      desc:     item.desc || '',
      priceUSD: Number(item.priceUSD || item.price || 0),
      quantity: qty
    };
  }).filter(function(i){ return i && i.priceUSD >= 0 && i.quantity > 0; });

  if(!cartItems.length){
    showToast('⚠️ لا توجد منتجات');
    return;
  }

  // حساب إجمالي عدد القطع (ليس فقط المنتجات المختلفة)
  var totalQty = cartItems.reduce(function(s,i){ return s + Number(i.quantity||1); }, 0);

  // منتج واحد بكمية 1 فقط — صفحة checkout المعتادة
  if(cartItems.length === 1 && totalQty === 1){
    try{ NxStore.removeItem('nx_cart_checkout'); }catch(e){}
    window.location.href = 'checkout.html?product=' + cartItems[0].id;
    return;
  }

  // أي شيء آخر (سلة متعددة أو كمية > 1) — وضع السلة الكامل
  try{
    NxStore.setItem('nx_cart_checkout', JSON.stringify(cartItems));
    NxStore.removeItem('checkout_product');
  }catch(e){}

  window._pendingCartItems = cartItems;
  try{ closeCart(); }catch(e){}
  window.location.href = 'checkout.html';
}

// ═══ CHECKOUT ═══
function openCO(){
  return; // disabled

  if(!curProd)return;
  window._benefitRef=null; // reset ref for each new checkout
  const name=lang==='en'?(curProd.nameEn||curProd.name):curProd.name;
  document.getElementById('co-icon').textContent=curProd.icon;
  document.getElementById('co-name').textContent=name;
  document.getElementById('co-price').textContent=fmt(curProd.priceUSD);
  // Breadcrumb (Home > Cart > Checkout)
  (function(){
    let bc=document.getElementById('co-breadcrumb');
    if(!bc){
      bc=document.createElement('div');
      bc.id='co-breadcrumb';
      bc.style.cssText='font-size:.8rem;color:var(--muted);margin-bottom:10px;display:flex;gap:5px;align-items:center;flex-wrap:wrap';
      bc.innerHTML='🏠 <a href="index.html" style="color:var(--txt);text-decoration:none;font-weight:700">الرئيسية</a> <span>›</span> <span>السلة</span> <span>›</span> <strong>الدفع</strong>';
      const steps=document.getElementById('co-steps');
      if(steps && steps.parentElement) steps.parentElement.insertBefore(bc, steps);
    }
  })();
  // Summary panel
  try{
    const sumProd=document.getElementById('co-sum-prod'); if(sumProd) sumProd.textContent=name;
    const sumPrice=document.getElementById('co-sum-price'); if(sumPrice) sumPrice.textContent=fmt(curProd.priceUSD);
    const sumPay=document.getElementById('co-sum-pay'); if(sumPay) sumPay.textContent=lang==='ar'?'— اختر طريقة الدفع':'— Choose payment';
    const sumEmail=document.getElementById('co-sum-email'); if(sumEmail) sumEmail.textContent='—';
    const sumPhone=document.getElementById('co-sum-phone'); if(sumPhone) sumPhone.textContent='—';
    const sumFinal=document.getElementById('co-sum-final'); if(sumFinal) sumFinal.textContent=fmt(curProd.priceUSD);
    const sd=document.getElementById('co-sum-discount-row'); if(sd) sd.style.display='none';
    const sc=document.getElementById('co-sum-coupon-row'); if(sc) sc.style.display='none';
    const sb=document.getElementById('co-sum-benefit-row'); if(sb) sb.style.display='none';
  }catch(e){}
  document.getElementById('co-main').style.display='block';
  document.getElementById('co-success').style.display='none';
  document.getElementById('co-bank-wrap').style.display='none';
  document.getElementById('benefit-info').classList.remove('show');
  if(document.getElementById('paypal-info'))document.getElementById('paypal-info').classList.remove('show');
  selPayMethod='';
  document.querySelectorAll('.pay-opt').forEach(o=>o.classList.remove('sel'));
  document.getElementById('co-email').value='';
  // Reset coupon
  removeCoupon();
  // Free product mode
  const isFree=curProd&&curProd.priceUSD===0;
  document.getElementById('co-pay-section').style.display=isFree?'none':'block';
  document.getElementById('co-coupon-wrap').style.display=isFree?'none':'block';
  document.getElementById('co-discount-row').style.display='none';
  document.getElementById('co-price-final-row').style.display='none';
  if(isFree){selPayMethod='free';}
  document.getElementById('co-title').textContent=lang==='ar'?(isFree?'احصل على المنتج مجاناً 🎁':'إتمام الطلب'):(isFree?'Get Free Product 🎁':'Complete Order');
  document.getElementById('co-sub').textContent=lang==='ar'?'أكمل بياناتك لإتمام الشراء':'Fill in your details';
  document.getElementById('co-email-lbl').textContent=lang==='ar'?'البريد الإلكتروني':'Email Address';
  document.getElementById('co-pay-lbl').textContent=lang==='ar'?'طريقة الدفع':'Payment Method';
  const btnTxt=isFree?(lang==='ar'?'📧 احصل عليه مجاناً':'📧 Get It Free'):(lang==='ar'?'💳 إتمام الدفع':'💳 Complete Payment');
  document.getElementById('btn-complete').textContent=btnTxt;
  document.getElementById('btn-back-co').textContent=lang==='ar'?'العودة للمتجر':'Back to Store';
  document.getElementById('benefit-msg').textContent=lang==='ar'?'للدفع عبر Benefit، تواصل معنا مباشرة على الواتساب:':'To pay via Benefit, contact us directly on WhatsApp:';
  document.getElementById('co-bank-msg').textContent=lang==='ar'?'للتحويل البنكي، تواصل معنا للحصول على تفاصيل الحساب:':'For bank transfer, contact us for account details:';
  const pmsg=document.getElementById('paypal-msg');if(pmsg)pmsg.textContent=lang==='ar'?'ادفع بأمان عبر PayPal بالضغط على الزر:':'Pay securely via PayPal:';
  const pnote=document.getElementById('paypal-note');if(pnote)pnote.textContent=lang==='ar'?'بعد إتمام الدفع، أرسل لنا إيصال PayPal على الواتساب لتفعيل طلبك.':'After payment, send us the PayPal receipt on WhatsApp to activate your order.';
  document.getElementById('co-bg').classList.add('open');
  
  // ── ADD REAL-TIME VALIDATION LISTENERS ──
  const emailInput=document.getElementById('co-email');
  const phoneInput=document.getElementById('co-phone');
  
  if(emailInput){
    emailInput.addEventListener('input',function(){
      validateEmailLive(this.value.trim());
    });
    emailInput.addEventListener('blur',function(){
      if(!this.value.trim()){
        setFieldState('co-email','','');
      }
    });
  }
  
  if(phoneInput){
    phoneInput.addEventListener('input',function(){
      validatePhoneLive(this.value.trim());
    });
    phoneInput.addEventListener('blur',function(){
      if(!this.value.trim()){
        setFieldState('co-phone','','');
      }
    });
  }
  
  // ── reCAPTCHA render on checkout open ──
  setTimeout(_updateCheckoutCaptcha, 200);
  // ── 5-MINUTE CODE RESERVATION ──
  startCodeReservation(curProd);
}
function closeCOandReview(){
  // Store the order email so review form accepts it
  const emailEl=document.getElementById('co-email');
  if(emailEl)window._lastOrderEmail=emailEl.value.trim().toLowerCase();
  closeCO();
  // Scroll to reviews and open form
  setTimeout(()=>{
    const reviewsSection=document.getElementById('reviews');
    if(reviewsSection)reviewsSection.scrollIntoView({behavior:'smooth',block:'start'});
    setTimeout(()=>{
      // Auto-fill name and email if available
      const rfName=document.getElementById('rf-name');
      const rfEmail=document.getElementById('rf-email');
      if(rfEmail&&window._lastOrderEmail)rfEmail.value=window._lastOrderEmail;
      // Open the review form
      const form=document.getElementById('review-form');
      if(form&&form.style.display==='none')toggleReviewForm();
      if(rfName)rfName.focus();
      // Show welcome message
      showToast(lang==='ar'?'😊 شكراً! شاركنا تجربتك':'😊 Thanks! Share your experience');
    },600);
  },350);
}
function closeCO(){
  releaseCodeReservation(); // Cancel any active 5-min reservation
  const box=document.querySelector('.co-box');
  box.classList.add('closing-pop-out');
  document.getElementById('co-bg').classList.add('closing-fade');
  setTimeout(()=>{
    document.getElementById('co-bg').classList.remove('open','closing-fade');
    box.classList.remove('closing-pop-out');
  },250);
}
function closeCoOnBg(e){if(e.target===document.getElementById('co-bg'))closeCO();}
function selPay(el,method){setCheckoutStep(2);
  document.querySelectorAll('.pay-opt').forEach(o=>o.classList.remove('sel'));
  el.classList.add('sel');selPayMethod=method;
  document.getElementById('benefit-info').classList.toggle('show',method==='benefit');
  document.getElementById('co-bank-wrap').style.display=method==='bank'?'block':'none';
  document.getElementById('paypal-info').classList.toggle('show',method==='paypal');
  const visaEl=document.getElementById('visa-info');
  if(visaEl)visaEl.style.display=method==='visa'?'block':'none';
  if(method==='benefit'){
    const {final}=calcFinalPrice();
    const amountBHD=(final*0.377).toFixed(3);
    // Show amount
    const amtEl=document.getElementById('benefit-amount-display');
    if(amtEl)amtEl.textContent=`(${amountBHD} BHD)`;
    // Generate a Benefit-specific reference number if not already generated for this session
    if(!window._benefitRef){
      const ts=Date.now().toString(36).toUpperCase().slice(-4);
      const rand=Math.floor(Math.random()*9000+1000);
      window._benefitRef=`BNF-${rand}-${ts}`;
      // Save to localStorage so tracker can find it even before order completes
      try{
        const sessions=JSON.parse(NxStore.getItem('nextor_bnf_sessions')||'[]');
        const _pName=curProd?(lang==='ar'?curProd.name:(curProd.nameEn||curProd.name)):'';
        const _pAmt=amountBHD||'';
        sessions.push({ref:window._benefitRef,ts:Date.now(),orderId:null,productName:_pName,amountBHD:_pAmt});
        NxStore.setItem('nextor_bnf_sessions',JSON.stringify(sessions.slice(-50)));
      }catch(e){}
    }
    const refEl=document.getElementById('benefit-ref-num');
    if(refEl)refEl.textContent=window._benefitRef;
    // Pre-build WhatsApp link with ref number
    const productName=curProd?(lang==='ar'?curProd.name:(curProd.nameEn||curProd.name)):'منتج';
    const email=document.getElementById('co-email')?.value||'—';
    const waMsg=`مرحباً 🇧🇭\nأريد تأكيد دفع Benefit Pay\n\nرقم الطلب: ${window._benefitRef}\nالمنتج: ${productName}\nالمبلغ: ${amountBHD} BHD\nالبريد: ${email}`;
    const waLink=document.getElementById('benefit-wa-link');
    if(waLink)waLink.href='https://wa.me/97333507769?text='+encodeURIComponent(waMsg);
  }
  // Summary: payment method
  try{
    const payLabels={benefit:'Benefit Pay',visa:'Visa / MC',paypal:'PayPal',bank:(lang==='ar'?'تحويل بنكي':'Bank Transfer'),free:(lang==='ar'?'مجاني':'Free')};
    const sumPay=document.getElementById('co-sum-pay');
    if(sumPay) sumPay.textContent=payLabels[method]||method;
    const sb=document.getElementById('co-sum-benefit-row');
    const sbv=document.getElementById('co-sum-benefit');
    if(method==='benefit' && window._benefitRef){
      if(sb) sb.style.display='flex';
      if(sbv) sbv.textContent=window._benefitRef;
    } else {
      if(sb) sb.style.display='none';
      if(sbv) sbv.textContent='—';
    }
  }catch(e){}
}

function copyBenefitRef(){
  const ref=window._benefitRef||document.getElementById('benefit-ref-num')?.textContent||'';
  if(!ref||ref==='—')return;
  navigator.clipboard?.writeText(ref).then(()=>showToast('✅ تم نسخ الرقم: '+ref)).catch(()=>{
    // Fallback
    const ta=document.createElement('textarea');ta.value=ref;document.body.appendChild(ta);ta.select();document.execCommand('copy');document.body.removeChild(ta);
    showToast('✅ تم نسخ الرقم: '+ref);
  });
}

function openBenefitPay(){
  if(!curProd)return;
  const {final}=calcFinalPrice();
  const amountBHD=(final*0.377).toFixed(3);
  const productName=lang==='ar'?curProd.name:(curProd.nameEn||curProd.name);
  const ref=window._benefitRef||'';
  // BenefitPay deep link with reference number in description
  const desc=`نكستور ${ref} - ${productName}`;
  const deepLink=`benefitpay://pay?amount=${amountBHD}&currency=BHD&description=${encodeURIComponent(desc)}&phone=97333507769`;
  const email=document.getElementById('co-email')?.value||'—';
  const waMsg=`مرحباً 🇧🇭\nأريد تأكيد دفع Benefit Pay\n\nرقم الطلب: ${ref}\nالمنتج: ${productName}\nالمبلغ: ${amountBHD} BHD\nالبريد: ${email}`;
  window.location.href=deepLink;
  setTimeout(()=>{
    if(document.hasFocus()){
      if(confirm('لم يُفتح تطبيق Benefit Pay تلقائياً.\nهل تريد إرسال تفاصيل الدفع عبر الواتساب؟')){
        window.open('https://wa.me/97333507769?text='+encodeURIComponent(waMsg),'_blank');
      }
    }
  },1500);
}
function fmtCard(inp){let v=inp.value.replace(/\D/g,'').slice(0,16);inp.value=v.replace(/(\d{4})/g,'$1 ').trim();}
function fmtExpiry(inp){let v=inp.value.replace(/\D/g,'').slice(0,4);if(v.length>2)v=v.slice(0,2)+'/'+v.slice(2);inp.value=v;}
function applyCoupon(){
  const inp=document.getElementById('co-coupon-inp');
  const msg=document.getElementById('co-coupon-msg');
  const code=inp.value.trim().toUpperCase();
  if(!code){msg.className='co-coupon-msg err';msg.textContent=lang==='ar'?'أدخل كود الخصم':'Enter coupon code';return;}
  const coupon=discountCodes.find(c=>c.code===code&&c.active!==false);
  if(!coupon){
    inp.className='co-coupon-inp invalid';
    msg.className='co-coupon-msg err';
    msg.textContent=lang==='ar'?'❌ الكود غير صالح':'❌ Invalid code';
    appliedCoupon=null;
    updateCouponDisplay();
    return;
  }
  // Check expiry date
  if(coupon.expiry){
    const today=new Date().toISOString().slice(0,10);
    if(today>coupon.expiry){
      inp.className='co-coupon-inp invalid';
      msg.className='co-coupon-msg err';
      msg.textContent=lang==='ar'?'❌ انتهت صلاحية هذا الكود':'❌ This coupon has expired';
      appliedCoupon=null;
      updateCouponDisplay();
      return;
    }
  }
  // Check max-uses limit
  if(coupon.maxUses!==null&&coupon.maxUses!==undefined&&Number(coupon.uses||0)>=Number(coupon.maxUses)){
    inp.className='co-coupon-inp invalid';
    msg.className='co-coupon-msg err';
    msg.textContent=lang==='ar'?'❌ هذا الكود وصل للحد الأقصى من الاستخدام':'❌ This code has reached its usage limit';
    appliedCoupon=null;
    updateCouponDisplay();
    return;
  }
  // Check per-user limit
  if(coupon.perUser){
    const userEmail=(document.getElementById('co-email')?.value||'').trim().toLowerCase();
    if(userEmail){
      const userUses=(coupon.userUses||{})[userEmail]||0;
      if(userUses>=coupon.perUser){
        inp.className='co-coupon-inp invalid';
        msg.className='co-coupon-msg err';
        msg.textContent=lang==='ar'?'❌ لقد استخدمت هذا الكود من قبل':'❌ You have already used this coupon';
        appliedCoupon=null;
        updateCouponDisplay();
        return;
      }
    }
  }
  appliedCoupon=coupon;
  try{if(window._gtagCoupon)window._gtagCoupon(coupon.code,coupon.value);}catch(ex){}
  inp.className='co-coupon-inp valid';
  const discStr=coupon.type==='percent'?coupon.value+'%':fmt(coupon.value);
  msg.className='co-coupon-msg ok';
  msg.textContent=(lang==='ar'?'✅ تم تطبيق الخصم: ':' ✅ Discount applied: ')+discStr;
  updateCouponDisplay();
}
function removeCoupon(){
  try{if(window.gtag)gtag('event','remove_coupon',{coupon:appliedCoupon?.code||''});}catch(ex){}
  appliedCoupon=null;
  const inp=document.getElementById('co-coupon-inp');
  const msg=document.getElementById('co-coupon-msg');
  if(inp){inp.value='';inp.className='co-coupon-inp';}
  if(msg){msg.className='co-coupon-msg';msg.textContent='';}
  updateCouponDisplay();
}
function calcFinalPrice(){
  if(!curProd)return{orig:0,discount:0,final:0};
  const orig=curProd.priceUSD;
  if(!appliedCoupon)return{orig,discount:0,final:orig};
  let discount=0;
  if(appliedCoupon.type==='percent') discount=orig*(appliedCoupon.value/100);
  else discount=Math.min(appliedCoupon.value,orig);
  const final=Math.max(0,orig-discount);
  return{orig,discount,final};
}
function updateCouponDisplay(){
  const {orig,discount,final}=calcFinalPrice();
  const discRow=document.getElementById('co-discount-row');
  const finalRow=document.getElementById('co-price-final-row');
  if(appliedCoupon&&discount>0){
    document.getElementById('co-discount-code-lbl').textContent=appliedCoupon.code;
    document.getElementById('co-discount-amount').textContent=fmt(discount);
    document.getElementById('co-final-price').textContent=fmt(final);
    document.getElementById('co-final-lbl').textContent=lang==='ar'?'السعر النهائي':'Final Price';
    if(discRow)discRow.style.display='flex';
    if(finalRow)finalRow.style.display='flex';
    // Update complete button
    const btn=document.getElementById('btn-complete');
    if(btn)btn.textContent=(lang==='ar'?'💳 إتمام الدفع ':'💳 Pay ')+fmt(final);
    // Summary panel
    try{
      const sd=document.getElementById('co-sum-discount-row'); if(sd) sd.style.display='flex';
      const sdisc=document.getElementById('co-sum-discount'); if(sdisc) sdisc.textContent='-'+fmt(discount);
      const sfinal=document.getElementById('co-sum-final'); if(sfinal) sfinal.textContent=fmt(final);
      const sc=document.getElementById('co-sum-coupon-row'); if(sc) sc.style.display='flex';
      const scv=document.getElementById('co-sum-coupon'); if(scv) scv.textContent=appliedCoupon.code||'—';
    }catch(e){}
  } else {
    if(discRow)discRow.style.display='none';
    if(finalRow)finalRow.style.display='none';
    const btn=document.getElementById('btn-complete');
    if(btn)btn.textContent=lang==='ar'?'💳 إتمام الدفع':'💳 Complete Payment';
    try{
      const sd=document.getElementById('co-sum-discount-row'); if(sd) sd.style.display='none';
      const sfinal=document.getElementById('co-sum-final'); if(sfinal) sfinal.textContent=fmt(orig);
      const sc=document.getElementById('co-sum-coupon-row'); if(sc) sc.style.display='none';
    }catch(e){}
  }
}

// ── ADVANCED VALIDATION FUNCTIONS ── 
// التحقق من البريد الإلكتروني
function validateEmail(email){
  const emailRegex=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// التحقق من رقم الهاتف
function validatePhone(phone){
  if(!phone) return {valid:true,msg:''};
  const phoneRegex=/^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,9}$/;
  return phoneRegex.test(phone)?{valid:true,msg:''}:{valid:false,msg:lang==='ar'?'رقم هاتف غير صحيح':'Invalid phone number'};
}

// تحديث حالة الحقل (خطأ/نجاح/تحذير)
function setFieldState(inputId,state,msg=''){
  const inp=document.getElementById(inputId);
  if(!inp) return;
  const container=inp.parentElement;
  container.classList.remove('has-error','has-success','has-warning');
  let hint=container.querySelector('.input-hint');
  if(!hint){
    hint=document.createElement('div');
    hint.className='input-hint';
    container.appendChild(hint);
  }
  hint.className='input-hint';
  hint.textContent='';
  if(state==='error'){
    container.classList.add('has-error');
    hint.className='input-hint hint-error';
    hint.innerHTML='❌ '+msg;
  }else if(state==='success'){
    container.classList.add('has-success');
    hint.className='input-hint hint-success';
    hint.innerHTML='✅ '+msg;
  }else if(state==='warning'){
    container.classList.add('has-warning');
    hint.className='input-hint hint-warning';
    hint.innerHTML='⚠️ '+msg;
  }else{
    container.classList.remove('has-error','has-success','has-warning');
  }
}

// Real-time validation للبريد الإلكتروني
function validateEmailLive(email){
  if(!email){
    setFieldState('co-email','','');
    return;
  }
  if(!validateEmail(email)){
    setFieldState('co-email','error',lang==='ar'?'صيغة البريد غير صحيحة':'Invalid email format');
  }else{
    setFieldState('co-email','success',lang==='ar'?'البريد صحيح':'Valid email');
  }
}

// Real-time validation للهاتف
function validatePhoneLive(phone){
  if(!phone){
    setFieldState('co-phone','','');
    return;
  }
  const {valid,msg}=validatePhone(phone);
  if(!valid){
    setFieldState('co-phone','error',msg);
  }else{
    setFieldState('co-phone','success',lang==='ar'?'رقم صحيح':'Valid phone');
  }
}

// Show loading state في الزر
function setButtonLoading(btnId,loading=true){
  const btn=document.getElementById(btnId);
  if(!btn) return;
  if(loading){
    btn.disabled=true;
    btn.style.opacity='0.6';
    btn.style.pointerEvents='none';
    btn.innerHTML='<span class="loader-spin"></span> '+
      (lang==='ar'?'جاري المعالجة...':'Processing...');
  }else{
    btn.disabled=false;
    btn.style.opacity='1';
    btn.style.pointerEvents='auto';
    btn.innerHTML='💳 '+
      (lang==='ar'?'إتمام الدفع':'Complete Payment');
  }
}

async function completeOrder(){
  const emailEl=document.getElementById('co-email');
  const email=emailEl.value.trim();
  
  // ── ADVANCED VALIDATION ──
  if(!email){
    setFieldState('co-email','error',lang==='ar'?'البريد الإلكتروني مطلوب':'Email is required');
    emailEl.focus();
    emailEl.classList.add('shake');
    setTimeout(()=>emailEl.classList.remove('shake'),350);
    return;
  }
  
  if(!validateEmail(email)){
    setFieldState('co-email','error',lang==='ar'?'صيغة البريد غير صحيحة (example@email.com)':'Invalid email format');
    emailEl.focus();
    emailEl.classList.add('shake');
    setTimeout(()=>emailEl.classList.remove('shake'),350);
    alert(lang==='ar'?'أدخل بريداً إلكترونياً صحيحاً':'Please enter a valid email address');
    return;
  }
  
  // ── PHONE VALIDATION (if provided) ──
  const phoneEl=document.getElementById('co-phone');
  const phone=phoneEl?.value.trim();
  if(phone){
    const {valid,msg}=validatePhone(phone);
    if(!valid){
      setFieldState('co-phone','error',msg);
      phoneEl.focus();
      alert(msg);
      return;
    }
  }
  
  // ── Show loading state ──
  setButtonLoading('btn-complete',true);
  
  // Reset error states for valid fields
  setFieldState('co-email','success',lang==='ar'?'تم التحقق ✓':'Verified ✓');
  if(phone){
    setFieldState('co-phone','success',lang==='ar'?'رقم صحيح ✓':'Valid ✓');
  }
  // ── reCAPTCHA v3 check ──
  const captchaOk = await _verifyCaptchaV3('checkout');
  if(!captchaOk){
    setButtonLoading('btn-complete',false);
    showToast(lang==='ar'?'⚠️ تعذّر التحقق الأمني. حدّث الصفحة وحاول مرة أخرى':'⚠️ Security check failed. Refresh and try again');
    return;
  }
  const isFree=curProd&&curProd.priceUSD===0;
  // ── BLOCK DUPLICATE FREE PRODUCT ORDERS ──
  if(isFree&&curProd){
    if(hasFreeOrderForProduct(email,curProd.id)){
      showToast(lang==='ar'?'⚠️ لقد حصلت على هذا المنتج المجاني مسبقاً بهذا البريد':'⚠️ You already claimed this free product with this email');
      setButtonLoading('btn-complete',false);
      return;
    }
  }
  // Check if product has codes (for non-free digital products)
  if(curProd && curProd.codes !== undefined && curProd.codes.length===0 && !isFree){
    if(!confirm(lang==='ar'?'⚠️ تنبيه: هذا المنتج لا يحتوي على أكواد استرداد حالياً. هل تريد المتابعة؟':'⚠️ Warning: No redemption codes available for this product. Continue anyway?')){
      setButtonLoading('btn-complete',false);
      return;
    }
  }
  if(!isFree){
    if(!selPayMethod){alert(lang==='ar'?'اختر طريقة الدفع':'Select a payment method');setButtonLoading('btn-complete',false);return;}
  }

  // ⚠️ أمان: PayPal لا يمر من هذا المسار إطلاقاً.
  // هذا الكود القديم كان يسجّل الطلب "مكتمل" ويعرض نجاح قبل أي تحقق دفع فعلي.
  // نحوّل العميل لصفحة checkout.html الآمنة (PayPal Smart Buttons + تحقق سعر حقيقي + تحقق دفع فعلي).
  if(!isFree && selPayMethod==='paypal'){
    try{
      const {final}=calcFinalPrice();
      const coProdPayload = curProd ? {
        id: curProd.id, name: (lang==='ar'?curProd.name:(curProd.nameEn||curProd.name)),
        priceUSD: final, desc: curProd.desc||curProd.descEn||'', icon: curProd.icon||'📦'
      } : null;
      if(coProdPayload){
        NxStore.setItem('nextor_co_product', JSON.stringify(coProdPayload));
        NxStore.setItem('nextor_co_email', email);
      }
    }catch(e){}
    setButtonLoading('btn-complete',false);
    window.location.href = 'checkout.html' + (curProd ? '?product='+encodeURIComponent(curProd.id) : '');
    return;
  }
  // Generate order ID OUTSIDE try (fixes ReferenceError scope bug)
  let orderId='ORD-000';
  let finalAmt=0;
  try{
    const {final,discount}=calcFinalPrice();
    finalAmt=final;
    orderId=getNextOrderId();
    purchasedEmails.add(email.toLowerCase());
    storeStats.orders.push({
      id:orderId,
      date:new Date().toISOString().slice(0,10),
      ts:Date.now(),
      product:curProd?(lang==='ar'?curProd.name:curProd.nameEn||curProd.name):'',
      productId:curProd?.id||null,
      origPrice:curProd?.priceUSD||0,
      finalPrice:final,
      discount:discount||0,
      coupon:appliedCoupon?.code||null,
      payMethod:selPayMethod,
      email:email.toLowerCase(),
      // ⚠️ لا نضع 'completed' هنا: هذا مسار الدفع اليدوي (Benefit/تحويل) بدون أي
      // تحقق آلي من وصول المبلغ فعلياً — الطلب يبقى "قيد المعالجة" لحد ما يراجعه
      // أحمد يدوياً ويضغط "✅ مكتمل" من لوحة الإدارة بعد التأكد من استلام الدفع.
      benefitRef:(selPayMethod==='benefit'&&window._benefitRef)?window._benefitRef:null,
      status:'pending'
    });
    // Link BNF session to this orderId in localStorage
    if(selPayMethod==='benefit'&&window._benefitRef){
      try{
        const sessions=JSON.parse(NxStore.getItem('nextor_bnf_sessions')||'[]');
        const sess=sessions.find(s=>s.ref===window._benefitRef);
        if(sess)sess.orderId=orderId;
        NxStore.setItem('nextor_bnf_sessions',JSON.stringify(sessions));
      }catch(e){}
    }
    if(storeStats.orders.length>5000)storeStats.orders=storeStats.orders.slice(-5000);
    saveStats();
    if(appliedCoupon){
      const c=discountCodes.find(x=>x.code===appliedCoupon.code);
      if(c){
        c.uses=(c.uses||0)+1;
        // Track per-user usage
        const userEmail=(document.getElementById('co-email')?.value||'').trim().toLowerCase();
        if(userEmail&&c.perUser){
          if(!c.userUses)c.userUses={};
          c.userUses[userEmail]=(c.userUses[userEmail]||0)+1;
        }
        saveCoupons();
      }
    }
    // GA4 purchase tracking
    try{if(window._gtagPurchase)window._gtagPurchase(orderId,final,curProd?(lang==='ar'?curProd.name:curProd.nameEn||curProd.name):'');}catch(e){}
    // Record free order to prevent duplicates
    if(isFree&&curProd){recordFreeOrder(email,curProd.id);}
    // Auto-increment soldCount
    if(curProd){
      const sp=products.find(x=>x.id===curProd.id);
      if(sp){
        sp.soldCount=(sp.soldCount||0)+1;
        // Auto-badge "الأكثر طلباً" when soldCount crosses threshold
        const BESTSELLER_THRESHOLD=10;
        if(sp.soldCount>=BESTSELLER_THRESHOLD&&(!sp.badge||sp.badge==='')){
          sp.badge='🔥 الأكثر طلباً';sp.badgeEn='🔥 Most Popular';
        }
        saveToStorage();
      }
    }
    // Notify admin of new order
    const pName=lang==='ar'?curProd?.name:(curProd?.nameEn||curProd?.name)||'—';
    const lastOrder=storeStats.orders[storeStats.orders.length-1];
    if(lastOrder){notifyAdminNewOrder({...lastOrder,redeem_code:curProd&&curProd.codes&&curProd.codes.length?curProd.codes[0]:''});}
    // 🔥 Firebase — حفظ الطلب في السحابة
    if(lastOrder && typeof window._fb_onOrderComplete === 'function'){
      window._fb_onOrderComplete({...lastOrder}).catch(()=>{});
    }
    // 📦 Auto-refresh طلباتي if user is logged in
    try{
      if(typeof _acctUser !== 'undefined' && _acctUser && typeof _showProfileView === 'function'){
        setTimeout(_showProfileView, 500);
      }
    }catch(e){}
    // Update daily sales ticker
    initDailySalesTicker();
  }catch(e){
    console.warn('Order record error:',e);
    setButtonLoading('btn-complete',false);
    alert(lang==='ar'?'حدث خطأ في معالجة الطلب. حاول مجدداً.':'An error occurred processing your order. Please try again.');
    return;
  }

  // Show loading state on button
  const btn=document.getElementById('btn-complete');
  if(btn){btn.disabled=true;btn.textContent='⏳ جاري المعالجة...';}

  // Transition to success screen — email sent INSIDE setTimeout with same orderId
  setTimeout(()=>{
    document.getElementById('co-main').style.display='none';
    document.getElementById('co-success').style.display='block';
    _resetCaptcha();
    fireConfetti();
    setTimeout(showReferralInSuccess, 800);
    const orderIdEl=document.getElementById('co-order-id-val');
    if(orderIdEl)orderIdEl.textContent=orderId;
    window._lastOrderId=orderId;
    // Save buyer email for review auto-fill
    window._lastOrderEmail=email.toLowerCase();
    window._lastOrderData={orderId,email:email.toLowerCase(),product:curProd?(lang==='ar'?curProd.name:curProd.nameEn||curProd.name):'',finalAmt,date:new Date().toISOString().slice(0,10)};
    // Reset button for future use
    if(btn){btn.disabled=false;btn.textContent='💳 إتمام الدفع';}
    // ── IMMEDIATE CODE REMOVAL & STOCK UPDATE ──
    // Remove code and update stock right away (don't wait for email success)
    if(curProd && curProd.codes && curProd.codes.length > 0){
      const _usedCode = curProd.codes[0];
      const _usedIdx  = curProd.codes.indexOf(_usedCode);
      if(_usedIdx > -1){
        curProd.codes.splice(_usedIdx, 1);
        // If stock is tracked (≥0), decrement it
        if(curProd.stock !== undefined && curProd.stock !== null && Number(curProd.stock) >= 0){
          curProd.stock = Math.max(0, Number(curProd.stock) - 1);
        }
        // If no codes remain, force stock to 0 so card shows نفذ المخزون
        if(curProd.codes.length === 0){
          curProd.stock = 0;
        }
        saveToStorage();
        // Re-render grid so the card immediately shows نفذ المخزون
        setTimeout(()=>{ try{ render(); applyT(); observeAnimIn(); initCardShine(); }catch(e){} }, 300);
        // Low stock notifications disabled
        // if(curProd.codes.length === 0){
        //   showToast('⚠️ تنبيه: نفدت أكواد منتج "'+curProd.name+'" — أضف أكواداً جديدة من لوحة الإدارة');
        // } else if(curProd.codes.length <= 2){
        //   showToast('⚠️ تبقى '+curProd.codes.length+' كود فقط لـ "'+curProd.name+'"');
        // }
      }
    }
    // Send email NOW — same orderId and finalAmt shown on screen
    sendConfirmationEmail(email, isFree, orderId, finalAmt);
    // Schedule review request email 24h later
    if(curProd){
      const pName=lang==='ar'?curProd.name:(curProd.nameEn||curProd.name);
      scheduleReviewEmail(email, pName, orderId);
    }
    // Open external payment links AFTER order is recorded
    if(selPayMethod==='benefit'||selPayMethod==='bank'){
      window.open('https://wa.me/97333507769','_blank');
    } else if(selPayMethod==='paypal'){
      // 🔒 (v13) لا يصل PayPal لهذا الفرع إلا لطلب مجاني (isFree): المدفوع يُحوَّل مبكراً لـ checkout.html الآمن.
      // الفرع القديم كان يفتح روابط "Buy Now" يدوية بلا تحقق سعر/دفع من السيرفر (ورابط paypal.me مشوّه)
      // ثم يحوّل لصفحة شكر بحالة "Completed" ثابتة وبريد العميل داخل الرابط. الطلب المجاني لا يحتاج دفعاً.
    } else if(selPayMethod==='visa'){
      // Use Stripe Payment Link if product has one, else WhatsApp
      const stripeLink = curProd?.stripeLink;
      if(stripeLink && stripeLink.startsWith('http')){
        // Add metadata to Stripe link
        const url = new URL(stripeLink);
        url.searchParams.set('client_reference_id', orderId);
        url.searchParams.set('prefilled_email', email);
        window.open(url.toString(), '_blank');
      } else {
        // Fallback: WhatsApp with card payment request
        const waMsg = `مرحباً 🛒\nأريد الدفع ببطاقة Visa/Mastercard\n\nرقم الطلب: ${orderId}\nالمنتج: ${curProd?(lang==='ar'?curProd.name:curProd.nameEn||curProd.name):''}\nالمبلغ: $${finalAmt.toFixed(2)}\nالبريد: ${email}`;
        window.open('https://wa.me/97333507769?text='+encodeURIComponent(waMsg),'_blank');
      }
    }
    // Fill success screen details
    const prodName=curProd?(lang==='ar'?curProd.name:(curProd.nameEn||curProd.name)):'—';
    const redeemCode=curProd&&curProd.codes&&curProd.codes.length?curProd.codes[0]:'';
    window._lastRedeemCode=redeemCode||null;
    const payLabels={'visa':'💳 Visa / Mastercard','paypal':'🅿️ PayPal','benefit':'🇧🇭 Benefit','bank':'🏛️ تحويل بنكي','free':'🎁 مجاني'};
    const el_prod=document.getElementById('co-suc-prod-name');
    const el_amt=document.getElementById('co-suc-amount');
    const el_pay=document.getElementById('co-suc-pay');
    const el_code=document.getElementById('co-suc-code');
    const el_code_row=document.getElementById('co-suc-code-row');
    const el_tick=document.getElementById('co-ok-tick');
    if(el_prod)el_prod.textContent=prodName;
    if(el_amt)el_amt.textContent=isFree?'مجاني 🎁':('$'+finalAmt.toFixed(2));
    if(el_pay)el_pay.textContent=payLabels[isFree?'free':selPayMethod]||selPayMethod;
    if(el_code&&el_code_row){
      if(redeemCode){el_code.textContent=redeemCode;el_code_row.style.display='flex';}
      else el_code_row.style.display='none';
    }
    if(isFree){
      if(el_tick)el_tick.textContent='🎁';
      document.getElementById('co-ok-title').textContent=lang==='ar'?'تم إرسال المنتج! 🎁':'Product Sent! 🎁';
      document.getElementById('co-ok-msg').textContent=lang==='ar'?'منتجك المجاني أُرسل على بريدك الإلكتروني. تحقق من صندوق الوارد!':'Your free product was sent to your email. Check your inbox!';
    } else {
      if(el_tick)el_tick.textContent='🎉';
      document.getElementById('co-ok-title').textContent=lang==='ar'?'تم الطلب بنجاح! 🎉':'Order Placed! 🎉';
      const payNote=selPayMethod==='paypal'?'\nبعد الدفع عبر PayPal، تواصل معنا على الواتساب لتفعيل طلبك.'
        :selPayMethod==='benefit'||selPayMethod==='bank'?'\nأرسل إيصال التحويل على الواتساب لتفعيل طلبك.':'';
      document.getElementById('co-ok-msg').textContent=lang==='ar'
        ?`شكراً! طلبك رقم ${orderId} استُلم.${payNote}`
        :`Thank you! Order #${orderId} received.`;
    }
    // ── Show Thank You Page ──
    setTimeout(()=>{
      const _tyLabels={'visa':'💳 Visa','paypal':'🅿️ PayPal','benefit':'🇧🇭 Benefit Pay','bank':'🏛️ تحويل بنكي','free':'🎁 مجاني'};
      showTYPage({
        orderId: orderId,
        product: curProd?(lang==='ar'?curProd.name:(curProd.nameEn||curProd.name)):'',
        amount: (document.getElementById('co-suc-amount')?.textContent)||'—',
        payLabel: _tyLabels[selPayMethod]||selPayMethod||'—',
        code: window._lastRedeemCode||null,
        benefitRef: selPayMethod==='benefit'?window._benefitRef:null,
        isFree: isFree
      });
    }, (selPayMethod==='visa'?1200:200) + 300);
  }, selPayMethod==='visa'?1200:200); // slight delay for visa to feel processed
}

function resendConfirmEmail(){
  const emailEl=document.getElementById('co-email');
  const email=emailEl?emailEl.value.trim():'';
  if(!email||!email.includes('@')){showToast('⚠️ البريد الإلكتروني غير موجود');return;}
  const btn=document.getElementById('btn-resend-email');
  if(btn){btn.disabled=true;btn.textContent='⏳ جاري الإرسال...';}
  const isFree=curProd&&curProd.priceUSD===0;
  sendConfirmationEmail(email, isFree, window._lastOrderId, null)
    .then?.(()=>{
      if(btn){btn.disabled=false;btn.textContent='✅ تم الإرسال!';}
      setTimeout(()=>{if(btn)btn.textContent='📧 إعادة إرسال الإيميل';},3000);
    })
    .catch?.(()=>{
      if(btn){btn.disabled=false;btn.textContent='❌ فشل — حاول مجدداً';}
      setTimeout(()=>{if(btn)btn.textContent='📧 إعادة إرسال الإيميل';},3000);
    });
  // sendConfirmationEmail doesn't return promise directly, so also show feedback via toast
  setTimeout(()=>{if(btn&&btn.disabled){btn.disabled=false;btn.textContent='📧 إعادة إرسال الإيميل';}},5000);
}
function copyOrderId(){
  const val=window._lastOrderId||document.getElementById('co-order-id-val')?.textContent;
  if(!val||val==='—')return;
  // Robust copy: try clipboard API first, fallback to execCommand
  function doFallback(){
    const ta=document.createElement('textarea');
    ta.value=val;ta.style.cssText='position:fixed;top:0;left:0;opacity:0;';
    document.body.appendChild(ta);ta.focus();ta.select();
    try{document.execCommand('copy');}catch(e){}
    document.body.removeChild(ta);
  }
  if(navigator.clipboard&&window.isSecureContext){
    navigator.clipboard.writeText(val).catch(doFallback);
  } else {
    doFallback();
  }
  const btn=document.querySelector('#co-order-id-box button');
  if(btn){
    const o=btn.textContent;
    btn.textContent='✅ تم النسخ!';
    btn.style.background='rgba(34,197,94,.2)';
    btn.style.borderColor='var(--grn)';
    btn.style.color='var(--grn)';
    setTimeout(()=>{
      btn.textContent=o;
      btn.style.background='';btn.style.borderColor='';btn.style.color='';
    },2500);
  }
}

// ═══ REVIEWS ═══
let rfStars=0;
// ── REVIEWS SLIDER ──
let _revIdx=0;
let _revAutoTimer=null;

function _getRevCards(){return document.querySelectorAll('#rev-track .rev-card');}

// ══ Reviews Auto-Scroll ══
function startReviewsAutoScroll(){
  var track = document.getElementById('rev-track');
  if(!track) return;
  var cards = track.querySelectorAll('.rev-card');
  if(cards.length < 1) return;
  if(window._revAutoTimer){ clearInterval(window._revAutoTimer); window._revAutoTimer=null; }
  track.style.transform=''; track.style.transition='none';
  if(!track._autoScrollReady){
    track._autoScrollReady=true;
    var clone=track.innerHTML;
    track.innerHTML=clone+clone;
    track.style.width='max-content';
  }
  track.classList.add('rev-track-auto');
  // Keep the review track running continuously even when the user hovers the area.
  // No pause listeners are attached here.
}


function _revVisibleCount(){
  const wrap=document.querySelector('.rev-slider-wrap');
  if(!wrap)return 3;
  const w=wrap.offsetWidth;
  return w<480?1:w<800?2:3;
}

function revUpdateSlider(){
  const track=document.getElementById('rev-track');
  const dots=document.getElementById('rev-dots');
  const cards=_getRevCards();
  if(!track||!cards.length)return;
  const vis=_revVisibleCount();
  const maxIdx=Math.max(0,cards.length-vis);
  _revIdx=Math.min(_revIdx,maxIdx);
  const cardW=cards[0].offsetWidth+18;
  track.style.transform=`translateX(${_revIdx*cardW*-1}px)`;
  // Dots
  if(dots){
    dots.innerHTML='';
    const dotCount=maxIdx+1;
    for(let i=0;i<=maxIdx;i++){
      const d=document.createElement('div');
      d.className='rev-dot'+(i===_revIdx?' active':'');
      d.onclick=(()=>{const idx=i;return()=>{_revIdx=idx;revUpdateSlider();};})();
      dots.appendChild(d);
    }
  }
}

function revSlide(dir){
  const cards=_getRevCards();
  const vis=_revVisibleCount();
  const maxIdx=Math.max(0,cards.length-vis);
  _revIdx=Math.max(0,Math.min(_revIdx+dir,maxIdx));
  revUpdateSlider();
  // Reset auto timer
  if(_revAutoTimer)clearInterval(_revAutoTimer);
  _revAutoTimer=setInterval(()=>{
    const max=Math.max(0,_getRevCards().length-_revVisibleCount());
    _revIdx=_revIdx>=max?0:_revIdx+1;
    revUpdateSlider();
  },4000);
}

function initRevSlider(){
  revUpdateSlider();
  if(_revAutoTimer)clearInterval(_revAutoTimer);
  _revAutoTimer=setInterval(()=>{
    const max=Math.max(0,_getRevCards().length-_revVisibleCount());
    _revIdx=_revIdx>=max?0:_revIdx+1;
    revUpdateSlider();
  },4000);
  // Touch + Mouse drag support
  const track=document.getElementById('rev-track');
  const wrap=document.querySelector('.rev-slider-wrap');
  if(track&&!track._swipeSet){
    track._swipeSet=true;
    let sx=0;
    // Touch
    track.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;},{passive:true});
    track.addEventListener('touchend',e=>{
      const dx=sx-e.changedTouches[0].clientX;
      if(Math.abs(dx)>40)revSlide(dx>0?1:-1);
    },{passive:true});
    // Mouse drag
    let mouseDown=false, mouseStartX=0, mouseDragging=false;
    track.addEventListener('mousedown',e=>{
      mouseDown=true; mouseStartX=e.clientX; mouseDragging=false;
      if(wrap)wrap.classList.add('dragging');
      track.style.transition='none';
    });
    window.addEventListener('mousemove',e=>{
      if(!mouseDown)return;
      if(Math.abs(e.clientX-mouseStartX)>6)mouseDragging=true;
    });
    window.addEventListener('mouseup',e=>{
      if(!mouseDown)return;
      mouseDown=false;
      if(wrap)wrap.classList.remove('dragging');
      track.style.transition='';
      if(mouseDragging){
        const dx=mouseStartX-e.clientX;
        if(Math.abs(dx)>50)revSlide(dx>0?1:-1);
      }
      mouseDragging=false;
    });
    // Prevent link/card clicks when dragging
    track.addEventListener('click',e=>{if(mouseDragging)e.stopPropagation();},{capture:true});
  }
}

// ═══ Auto-validate and cleanup reviews (remove non-buyers) ═══
function _validateReviews(reviews){
  return reviews.filter(r=>{
    try{
      if(!r.email) return true; // Keep if no email stored
      const em = (r.email||'').toLowerCase();
      const inOrders = (storeStats.orders||[]).some(o=>(o.email||'').toLowerCase()===em);
      const isVerified = purchasedEmails.has(em) || inOrders;
      return isVerified; // Keep only if buyer verified
    }catch(e){ return true; }
  });
}

function renderUserReviews(){
  const track=document.getElementById('rev-track');
  if(!track)return;
  // Auto-cleanup: remove non-buyers before rendering
  userReviews = _validateReviews(userReviews);
  saveReviews();
  let visibleReviews=userReviews.filter(rv=>!rv.fake);
  const path = window.location.pathname || '';
  const isIndexPage = path.endsWith('/') || path.endsWith('/index.html') || path.endsWith('\\index.html') || !!document.getElementById('prods-grid');
  if(!visibleReviews.length && isIndexPage && typeof FAKE_REVIEWS !== 'undefined'){
    const now=Date.now();
    visibleReviews = FAKE_REVIEWS.slice(0,8).map((rv,i)=>{
      const ts = now - ((i+1)*2*86400000);
      return {
        name:rv.name,
        initials:(rv.initials||rv.name?.charAt(0)||'؟').toUpperCase(),
        stars:rv.stars,
        txt:rv.txt,
        date:new Date(ts).toISOString().slice(0,10),
        ts,
        fake:true
      };
    });
  }
  // Build all cards fresh
  if(!visibleReviews.length){
    track.innerHTML='<div style="color:var(--muted);text-align:center;padding:40px;font-size:.9rem">لا توجد تقييمات بعد</div>';
    return;
  }
  track.innerHTML=[...visibleReviews].reverse().map((rv,i)=>{
    rv._idx=i;
    const stars='★'.repeat(rv.stars)+'☆'.repeat(5-rv.stars);
    const timeLabel=formatReviewTime(rv.ts);
    const initials=(rv.initials||rv.name?.charAt(0)||'؟').toUpperCase();
    const colors=['linear-gradient(135deg,#7C3AED,#4C1D95)','linear-gradient(135deg,#0891B2,#164E63)','linear-gradient(135deg,#059669,#064E3B)','linear-gradient(135deg,#D97706,#78350F)','linear-gradient(135deg,#DC2626,#7F1D1D)'];
    const colorIdx=(rv.name?.charCodeAt(0)||0)%colors.length;
    const shineDelay = ((rv._idx||0) * 0.6) % 3.5;
    const starsHtml = Array.from({length:5},(_,si)=>`<span class="rs" style="color:${si<rv.stars?'#f5c842':'rgba(255,255,255,.18)'};font-size:1rem">★</span>`).join('');
    return`<div class="rev-card anim-enter" style="animation-delay:${(rv._idx||0)*.07}s;--shine-delay:${shineDelay}s">
      <div class="rev-av-wrap" style="background:${colors[colorIdx]}">${initials}</div>
      <div class="rev-quote">❝</div>
      <div class="rev-name">${_nxEsc(rv.name)}</div>
      <div class="rev-stars">${starsHtml}</div>
      <div class="rev-txt">${_nxEsc(rv.txt)}</div>
      <div class="rev-date" style="display:flex;align-items:center;justify-content:center;gap:5px"><span style="display:inline-block;width:4px;height:4px;border-radius:50%;background:rgba(245,200,66,.4)"></span>${timeLabel}</div>
    </div>`;
  }).join('');
  _revIdx=0;
  setTimeout(initRevSlider,80);
}
function formatReviewTime(ts){
  if(!ts)return lang==='ar'?'الآن':'Just now';
  const diff=Math.floor((Date.now()-ts)/1000);
  if(diff<60)return lang==='ar'?'الآن':'Just now';
  if(diff<3600)return lang==='ar'?`منذ ${Math.floor(diff/60)} دقيقة`:`${Math.floor(diff/60)}m ago`;
  if(diff<86400)return lang==='ar'?`منذ ${Math.floor(diff/3600)} ساعة`:`${Math.floor(diff/3600)}h ago`;
  if(diff<604800)return lang==='ar'?`منذ ${Math.floor(diff/86400)} أيام`:`${Math.floor(diff/86400)}d ago`;
  return new Date(ts).toLocaleDateString(lang==='ar'?'ar-SA':'en-US');
}
function toggleReviewForm(){
  if(purchasedEmails.size===0){
    // Not a verified buyer - show purchase prompt
    const msg=lang==='ar'
      ?'يجب أن تكون مشترياً من المتجر لإضافة تقييم.\n\nأتمم عملية شراء أولاً ثم عد لإضافة تقييمك! 🛒'
      :'You must be a verified buyer to leave a review.\n\nComplete a purchase first, then come back to review! 🛒';
    alert(msg);
    return;
  }
  const f=document.getElementById('review-form');
  f.classList.toggle('open');
  if(f.classList.contains('open')){
    document.getElementById('rf-name-lbl').textContent=lang==='ar'?'اسمك':'Your Name';
    const rfe=document.getElementById('rf-email-lbl');if(rfe)rfe.textContent=lang==='ar'?'بريدك الإلكتروني (للتحقق من الشراء)':'Your Email (purchase verification)';
    document.getElementById('rf-txt-lbl').textContent=lang==='ar'?'تقييمك':'Your Review';
    document.getElementById('rf-rating-lbl').textContent=lang==='ar'?'التقييم':'Rating';
    document.getElementById('rf-submit-btn').textContent=lang==='ar'?'نشر التقييم':'Post Review';
    document.getElementById('rev-btn-lbl').textContent=lang==='ar'?'إخفاء النموذج':'Hide Form';
  } else {
    document.getElementById('rev-btn-lbl').textContent=lang==='ar'?'✍️ أضف تقييمك':'✍️ Add Your Review';
  }
}
function setStarRating(n){
  rfStars=n;
  for(let i=1;i<=5;i++){
    const s=document.getElementById('rs'+i);
    s.classList.toggle('on',i<=n);
  }
}
// ═══ Auto-validate and cleanup reviews (remove non-buyers) ═══
// ⚠️ ملاحظة صيانة: كانت هذي نسخة مكررة من _validateReviews() بمعامل ثاني
// (emails) غير مستخدم إطلاقاً بالمنطق الداخلي — حذفتها، النسخة الأصلية
// الأبسط (بمعامل واحد) موجودة أعلى بنفس الملف وهي المطابقة لموقع الاستدعاء الفعلي.

function submitReview(){
  const name=document.getElementById('rf-name').value.trim().slice(0,60);
  const email=(document.getElementById('rf-email')||{value:''}).value.trim().toLowerCase();
  const txt=document.getElementById('rf-txt').value.trim().slice(0,500);
  if(!name){alert(lang==='ar'?'أدخل اسمك':'Enter your name');return;}
  if(!email||!email.includes('@')){alert(lang==='ar'?'أدخل بريدك الإلكتروني':'Enter your email');return;}
  // Skip buyer check if email was auto-filled from a just-completed order
  // Also check persistent order history for returning buyers
  const emailInOrders=(storeStats.orders||[]).some(o=>(o.email||'').toLowerCase()===email);
  const isVerifiedBuyer=purchasedEmails.has(email)||window._lastOrderEmail===email||emailInOrders;
  if(!isVerifiedBuyer){
    alert(lang==='ar'?'البريد الإلكتروني غير مرتبط بأي طلب في متجرنا.\nيجب أن تكون مشترياً لإضافة تقييم.':'This email is not linked to any order.\nYou must be a verified buyer to review.');
    return;
  }
  if(!txt){alert(lang==='ar'?'اكتب تقييمك':'Write your review');return;}
  if(!rfStars){alert(lang==='ar'?'اختر تقييمك بالنجوم':'Select a star rating');return;}
  // Save review permanently
  const review={
    name, initials:name.charAt(0).toUpperCase(),
    stars:rfStars, txt, email,
    date:new Date().toISOString().slice(0,10),
    ts:Date.now()
  };
  userReviews.push(review);
  // Auto-cleanup: remove non-buyers
  userReviews = _validateReviews(userReviews);
  saveReviews();
  updateAboutStats();
  // Re-render all reviews (includes new one)
  renderUserReviews();
  // Scroll to the new review card
  const grid=document.getElementById('rev-grid');
  if(grid){
    const firstCard=grid.querySelector('.user-review-card');
    if(firstCard){firstCard.style.animation='fdUp .5s ease';firstCard.scrollIntoView({behavior:'smooth',block:'center'});}
  }
  // Reset form
  document.getElementById('rf-name').value='';
  const rfem=document.getElementById('rf-email');if(rfem)rfem.value='';
  document.getElementById('rf-txt').value='';
  rfStars=0;
  for(let i=1;i<=5;i++)document.getElementById('rs'+i).classList.remove('on');
  toggleReviewForm();
  showToast();
}

// ═══ NAV ═══
function goTo(hash){document.querySelector(hash)?.scrollIntoView({behavior:'smooth'});}
function toggleFaq(el){
  el.classList.toggle('open');
  const ans=el.querySelector('.faq-a');
  if(ans){
    if(el.classList.contains('open')){
      ans.style.maxHeight=ans.scrollHeight+'px';
      ans.style.padding='0 18px 16px';
    } else {
      ans.style.maxHeight='0';
      ans.style.padding='0 18px';
    }
  }
}

// ═══ ADMIN ═══
// ═══ ADMIN AUTH ═══
// 🔐 التحقق من هوية المشرف يتم بالكامل على السيرفر (netlify/functions/admin-login.js):
//   • كلمة المرور تُقارَن هناك بـ scrypt — لا يوجد أي هاش/سرّ بهذا الملف العام
//     (كان هنا SHA-256 غير مملّح لكلمة المرور، يُكسر offline بثواني).
//   • دخول Google يرسل توكن Firebase ID ويتحقق منه السيرفر (بريد موثَّق + ضمن قائمة المشرفين).
// هذه بوابة واجهة فقط؛ صلاحيات العمليات الفعلية تبقى بالسيرفر (x-admin-secret / claims / قواعد Firestore).
async function _nxAdminServerLogin(payload){
  try{
    const r = await fetch('/.netlify/functions/admin-login',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify(payload),
      cache:'no-store'
    });
    let data = {};
    try{ data = await r.json(); }catch(e){}
    return {status:r.status, ok:!!(r.ok && data && data.ok), data:data||{}};
  }catch(e){
    return {status:0, ok:false, data:{error:'network'}};
  }
}

function _nxAdminErrText(res){
  const code = res && res.data && res.data.error;
  if(res && res.status===429) return '🔒 محاولات كثيرة — انتظر قليلاً ثم حاول مجدداً';
  if(code==='password_login_not_configured') return '⚠️ دخول كلمة المرور غير مفعّل على السيرفر بعد — استخدم Google أو اضبط ADMIN_PASSWORD_HASH';
  if(code==='server_not_configured') return '⚠️ السيرفر غير مهيّأ (Firebase Admin)';
  if(code==='not_authorized') return '❌ هذا الحساب غير مصرح له بالدخول';
  if(code==='email_not_verified') return '❌ بريد الحساب غير موثَّق';
  if(res && res.status===0) return '⚠️ تعذّر الاتصال بالسيرفر، تحقق من الإنترنت';
  return '❌ بيانات الدخول غير صحيحة';
}

// بعد دخول Google ناجح (جلسة Firebase موجودة) نحمّل بيانات المشرفين (قواعد Firestore تسمح بها للمشرف فقط)
async function _nxRefreshAdminDataAfterLogin(){
  try{
    if(typeof window.fb_loadAllModData!=='function') return;
    const d = await window.fb_loadAllModData();
    if(!d) return;
    const SUPER = String(window.SUPER_ADMIN_EMAIL||'fiter2729@gmail.com').toLowerCase();
    if(d.permissions) NxStore.setItem('nx_admin_permissions', JSON.stringify(d.permissions));
    if(d.meta) NxStore.setItem('nx_admin_meta', JSON.stringify(d.meta));
    if(Array.isArray(d.list)){
      const merged = Array.from(new Set([SUPER].concat(d.list.map(function(e){return String(e).toLowerCase();}).filter(function(e){return e && e!==SUPER;}))));
      NxStore.setItem('nx_admin_list', JSON.stringify(merged));
      window._adminEmails = merged;
    }
  }catch(e){}
}

// واجهة ما بعد نجاح التحقق من السيرفر (مشتركة بين Google وكلمة المرور)
function _nxFinishAdminLogin(email, delayMs){
  window._currentAdminEmail = email;
  try{
    sessionStorage.setItem('nx_adm','1');
    sessionStorage.setItem('nx_adm_email',email);
    sessionStorage.setItem('nx_adm_time',Date.now().toString());
  }catch(e){}
  if(typeof window._recordAdminLogin==='function') window._recordAdminLogin(email);
  closeAdminLogin();
  const btn = document.getElementById('btn-admin-nav');
  if(btn){btn.classList.add('visible');btn.style.display='inline-flex';}
  const fli = document.getElementById('footer-lock-icon');
  const flt = document.getElementById('footer-lock-text');
  const fls = document.getElementById('footer-lock-sub');
  const isAr = (typeof lang==='undefined') || lang==='ar';
  if(fli) fli.textContent='🔓';
  if(flt) flt.textContent=isAr?'لوحة الإدارة (مفتوحة)':'Admin Panel (Unlocked)';
  if(fls) fls.textContent=isAr?'اضغط للدخول':'Click to enter';
  const openPanel = function(){
    const ov = document.getElementById('admin-ov');
    if(ov){ ov.classList.add('open'); renderAdmin(); }
  };
  if(delayMs) setTimeout(openPanel, delayMs); else openPanel();
}

// دخول بمستخدم Firebase (Google): نرسل توكنه للسيرفر ليتحقق من الهوية والصلاحية
async function _nxAdminLoginWithFirebaseUser(user, onError){
  let idToken = '';
  try{ idToken = await user.getIdToken(); }
  catch(e){ if(onError) onError('❌ تعذّر الحصول على توكن الحساب'); return false; }
  const res = await _nxAdminServerLogin({idToken:idToken});
  if(!res.ok){ if(onError) onError(_nxAdminErrText(res)); return false; }
  window._fbUser = user;
  await _nxRefreshAdminDataAfterLogin();
  _nxFinishAdminLogin(String(res.data.email||user.email).toLowerCase(), 300);
  return true;
}
let logoTapCount = 0, logoTapTimer = null;

function handleLogoTap(){
  logoTapCount++;
  clearTimeout(logoTapTimer);
  logoTapTimer = setTimeout(()=>{ logoTapCount=0; }, 800);
  if(logoTapCount >= 5){
    logoTapCount=0;
    showAdminLogin();
  }
}

function showAdminLogin(){
  document.getElementById('admin-login-bg').classList.add('open');
  setTimeout(()=>{
    const e=document.getElementById('admin-email'), p=document.getElementById('admin-pass');
    if(e) e.value='';
    if(p){ p.value=''; (e||p).focus(); }
  },100);
}

function closeAdminLogin(){
  const bg = document.getElementById('admin-login-bg');
  if(!bg) return;
  bg.classList.add('closing');
  setTimeout(function(){
    bg.classList.remove('open','closing');
  }, 300);
}

// تسجيل الدخول بـ Google للأدمن
async function adminGoogleLogin(){
  const errEl=document.getElementById('lerr');
  function showLoginErr(msg){
    if(errEl){errEl.textContent=msg;errEl.style.display='block';}
  }
  // Wait for Firebase
  let _gr=0;
  while(typeof window.fb_googleLogin!=='function'&&_gr<15){
    await new Promise(function(r){setTimeout(r,200);});_gr++;
  }
  if(typeof window.fb_googleLogin!=='function'){
    showLoginErr('⚠️ Firebase غير متصل، تحقق من الاتصال');
    return;
  }
  const btn=document.getElementById('btn-google-admin');
  if(btn){btn.disabled=true;btn.textContent='⏳ جاري التحقق...';}
  try{
    const result=await window.fb_googleLogin();
    // Redirect mode — الصفحة ستُعاد تحميلها تلقائياً
    if(result&&result.pending){
      if(btn){btn.textContent='⏳ جاري إعادة التوجيه...';}
      return;
    }
    // Error
    if(result&&result.error){
      showLoginErr('❌ '+result.error);
      return;
    }
    // Popup success — result.user موجود
    const user=result&&result.user ? result.user : window._fbUser;
    if(!user||!user.email){
      showLoginErr('❌ لم يتم التعرف على الحساب، حاول مرة أخرى');
      return;
    }
    // ✅ القرار للسيرفر: بريد موثَّق + ضمن قائمة المشرفين (لا قائمة بالمتصفح)
    await _nxAdminLoginWithFirebaseUser(user, showLoginErr);
  }catch(e){
    showLoginErr('❌ خطأ: '+(e.message||'حاول مرة أخرى'));
  }
  if(btn){
    btn.disabled=false;
    btn.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg> تسجيل الدخول بـ Google';
  }
}

// 🛡️ Security: brute-force protection
let _loginAttempts = 0;
let _loginLocked = false;
let _loginLockTimer = null;
const _MAX_ATTEMPTS = 5;
const _LOCK_SECONDS = 60;
function checkAdminPass(){
  if(_loginLocked){
    showToast('⏳ محاولات كثيرة — انتظر '+_LOCK_SECONDS+' ثانية');
    return;
  }
  const input = document.getElementById('admin-pass');
  const pass = input ? input.value : '';
  const emailInput = document.getElementById('admin-email');
  const email = (emailInput ? emailInput.value : '').trim().toLowerCase();
  const errEl = document.getElementById('lerr');
  const enterBtn = document.querySelector('.btn-admin-enter');

  function _showErr(msg, countAttempt){
    if(errEl){errEl.textContent=msg;errEl.style.opacity='1';errEl.classList.add('on');}
    if(countAttempt===false) return;
    _loginAttempts++;
    if(_loginAttempts>=_MAX_ATTEMPTS){
      _loginLocked=true;
      if(errEl){errEl.textContent='🔒 تم القفل لمدة '+_LOCK_SECONDS+' ثانية';}
      if(input) input.disabled=true;
      if(emailInput) emailInput.disabled=true;
      if(enterBtn) enterBtn.disabled=true;
      let sec=_LOCK_SECONDS;
      _loginLockTimer=setInterval(function(){
        sec--;
        if(errEl) errEl.textContent='🔒 انتظر '+sec+' ثانية...';
        if(sec<=0){
          clearInterval(_loginLockTimer);_loginLocked=false;_loginAttempts=0;
          if(input) input.disabled=false;
          if(emailInput) emailInput.disabled=false;
          if(enterBtn) enterBtn.disabled=false;
          if(errEl){errEl.textContent='';errEl.style.opacity='0';errEl.classList.remove('on');}
        }
      },1000);
    }
  }

  // البريد وكلمة المرور إلزاميان (تحقق شكلي فقط — القرار للسيرفر)
  if(!email){
    if(emailInput){emailInput.classList.add('admin-shake');setTimeout(function(){emailInput.classList.remove('admin-shake');},400);}
    _showErr('⚠️ أدخل البريد الإلكتروني أولاً');
    return;
  }
  if(!pass){ _showErr('⚠️ أدخل كلمة المرور'); return; }

  // ✅ التحقق من البريد وكلمة المرور على السيرفر (scrypt + حد معدّل) — لا هاش بالمتصفح
  if(enterBtn) enterBtn.disabled=true;
  _nxAdminServerLogin({email:email, password:pass}).then(function(res){
    if(enterBtn && !_loginLocked) enterBtn.disabled=false;
    if(res.ok){
      _loginAttempts = 0;
      if(input) input.value='';
      _nxFinishAdminLogin(String(res.data.email||email).toLowerCase(), 0);
    } else {
      if(input){
        input.classList.add('admin-shake');
        input.value='';
        setTimeout(function(){input.classList.remove('admin-shake');},400);
      }
      // أخطاء الشبكة/الإعداد لا تُحتسب كمحاولة خاطئة
      _showErr(_nxAdminErrText(res), !(res.status===0 || res.status===503));
    }
  });
}

function openAdmin(){
  if(window.location.protocol==='file:'){
    const warn=document.getElementById('file-protocol-warn');
    if(warn)warn.style.display='block';
  }
  // جلسة دخول سابقة تم التحقق منها من السيرفر بنفس التبويب (واجهة فقط — العمليات الحساسة تتحقق بالسيرفر)
  let sessionEmail='', hasSession=false;
  try{
    sessionEmail=sessionStorage.getItem('nx_adm_email')||'';
    hasSession=!!sessionEmail && sessionStorage.getItem('nx_adm')==='1';
  }catch(e){}

  if(hasSession){
    const email=sessionEmail.toLowerCase();
    window._currentAdminEmail=email;
    if(typeof window._recordAdminLogin==='function') window._recordAdminLogin(email);
    const btn=document.getElementById('btn-admin-nav');
    if(btn){btn.classList.add('visible');btn.style.display='inline-flex';}
    const ov=document.getElementById('admin-ov');
    const wo=ov.classList.contains('open');
    ov.classList.add('open');
    if(!wo)renderAdmin();
    return;
  }

  // مستخدم Google مسجّل دخولاً (مثلاً بعد إعادة التوجيه بالجوال): السيرفر يقرر إن كان مشرفاً
  const user=window._fbUser;
  if(user&&user.email&&typeof user.getIdToken==='function'){
    _nxAdminLoginWithFirebaseUser(user,null).then(function(ok){ if(!ok) showAdminLogin(); });
    return;
  }
  showAdminLogin();
}
// Alias so footer lock uses same logic

let _newSz='16:9';
function setNewSz(s){_newSz=s;[['nsz169','16:9'],['nsz11','1:1'],['nsz45','4:5']].forEach(([id,v])=>{const b=document.getElementById(id);if(!b)return;const a=v===s;b.style.borderColor=a?'var(--gold)':'rgba(255,255,255,.12)';b.style.background=a?'rgba(245,200,66,.15)':'var(--d4)';b.style.color=a?'var(--gold)':'var(--muted)';});}
function detectNewImageRatio(src, callback){if(!src||typeof callback!=='function')return;const img=new Image();img.onload=function(){const ratio=this.naturalWidth/this.naturalHeight;const rStr=this.naturalWidth+'/'+this.naturalHeight;if(typeof callback==='function')callback(rStr);};img.onerror=function(){if(typeof callback==='function')callback('16/9');};img.src=src;}
function applyAutoNewImgRatio(src){detectNewImageRatio(src,function(ratio){if(!ratio){return;}_newSz=ratio;setNewSz(ratio);});}
function setNewBadge(v){const inp=document.getElementById('new-badge');if(inp)inp.value=v;}
function setAdminBadge(pid,val){const p=products.find(x=>x.id===pid);if(p){p.badge=val;p.badgeEn=val;saveToStorage();}const inp=document.getElementById(`ap-badge-${pid}`);if(inp)inp.value=val;document.querySelectorAll(`[id^="bb-${pid}-"]`).forEach(b=>{const bv=b.id.replace(`bb-${pid}-`,'').replace(/_/g,' ');const a=bv===val;b.style.background=a?'rgba(245,200,66,.2)':'var(--d4)';b.style.borderColor=a?'var(--gold)':'rgba(255,255,255,.1)';b.style.color=a?'var(--gold)':'var(--muted)';});}
function setImgH(pid,val){
  const p=products.find(x=>x.id===pid);
  if(p){p.imgH=Number(val);saveToStorage();render();}
  const slider=document.getElementById('imgH-'+pid);
  const label=document.getElementById('imgH-val-'+pid);
  if(slider)slider.value=val;
  if(label)label.textContent=val+'px';
  // Update quick-select buttons
  [100,140,180,220,260,300].forEach(h=>{
    const b=document.querySelector(`[onclick="setImgH(${pid},${h})"]`);
    if(!b)return;
    const a=Number(val)===h;
    b.style.borderColor=a?'var(--gold)':'rgba(255,255,255,.1)';
    b.style.background=a?'rgba(245,200,66,.15)':'var(--d4)';
    b.style.color=a?'var(--gold)':'var(--muted)';
  });
}
function setImgSize(pid,s){const p=products.find(x=>x.id===pid);if(p){p.imgSize=s;saveToStorage();render();}[['sz169','16:9'],['sz11','1:1'],['sz45','4:5']].forEach(([id,v])=>{const b=document.getElementById(`${id}-${pid}`);if(!b)return;const a=v===s;b.style.borderColor=a?'var(--gold)':'rgba(255,255,255,.12)';b.style.background=a?'rgba(245,200,66,.15)':'var(--d4)';b.style.color=a?'var(--gold)':'var(--muted)';});}
function previewAdminImg(pid){const url=document.getElementById(`ap-img-${pid}`)?.value.trim();if(!url)return;const th=document.getElementById(`ap-thumb-${pid}`);const prv=document.getElementById(`ap-prv-${pid}`);if(th)th.src=url;if(prv)prv.style.display='';const p=products.find(x=>x.id===pid);if(p){detectNewImageRatio(url,function(ratio){if(ratio){p.imgSize=ratio;saveToStorage();render();}});applyAutoNewImgRatio(url);} }
// ✅ Import image file for existing product — uploads to Cloudinary immediately
// ⚠️ ملاحظة صيانة: كان فيه نسختان بنفس الاسم بهذا الملف (النسخة القديمة كانت
// ميتة تماماً — JS يستخدم دائماً آخر تعريف — لكنها كانت تحتوي منطق حذف
// الصورة القديمة من Cloudinary قبل رفع الجديدة، وهذا المنطق ما كان موجود
// بالنسخة الحية الفعلية! يعني كل استبدال صورة منتج كان يترك الصورة القديمة
// معلّقة على Cloudinary للأبد (تسرّب تخزين صامت). دمجت المنطقين هنا بنسخة واحدة.
async function importAdminImg(a,b){
  let input, pid;
  if(a && typeof a.files !== 'undefined' && b !== undefined){
    input = a; pid = b;
  } else if(b && typeof b.files !== 'undefined' && a !== undefined){
    input = b; pid = a;
  } else {
    return;
  }
  pid = Number(pid);
  const file = input.files[0]; if(!file) return;
  const p = products.find(x=>x.id===pid);
  const oldImg = p ? p.img : '';
  const r = new FileReader();
  r.onload=async function(e){
    const b64=e.target.result;
    const th=document.getElementById(`ap-thumb-${pid}`);
    const prv=document.getElementById(`ap-prv-${pid}`);
    const inp=document.getElementById(`ap-img-${pid}`);
    if(th)th.src=b64;if(prv)prv.style.display='';if(inp)inp.value=b64;
    applyAutoNewImgRatio(b64);
    showToast('⏳ جاري رفع الصورة للسحابة...');

    // ✅ حذف الصورة القديمة من Cloudinary قبل رفع الجديدة (مُستعاد من النسخة الميتة)
    if(oldImg && oldImg.includes('cloudinary')){
      try{
        if(typeof window.fb_deleteProductImage === 'function'){
          await window.fb_deleteProductImage(oldImg);
        }
      }catch(ex){
        console.warn('[ImageMgmt] ⚠️ فشل حذف الصورة القديمة (غير حرج):', ex.message);
      }
    }

    if(typeof window.fb_uploadProductImage==='function'){
      try{
        const url=await window.fb_uploadProductImage(pid,b64);
        if(url){
          if(inp)inp.value=url;
          if(th)th.src=url;
          applyAutoNewImgRatio(url);
          if(p){
            p.img = url;
            p.imgSize='16:9';
            saveToStorage();
            render();
            detectNewImageRatio(url,function(ratio){if(ratio){p.imgSize=ratio;saveToStorage();render();}});
            if(typeof saveProduct==='function'){
              // حفظ الصورة تلقائياً على المنتج واستمرارية التغيير
              saveProduct(pid);
            }
          }
          showToast('✅ صورة المنتج رُفعت — محفوظة للأبد');
        } else {showToast('⚠️ تعذّر الرفع للسحابة — الصورة مؤقتة');}
      }catch(ex){showToast('⚠️ خطأ في الرفع: '+ex.message);}
    }
  };
  r.readAsDataURL(file);
}
function clearAdminImg(pid){const p=products.find(x=>x.id===pid);if(p){p.img='';saveToStorage();}document.getElementById(`ap-thumb-${pid}`)?.setAttribute('src','');const prv=document.getElementById(`ap-prv-${pid}`);if(prv)prv.style.display='none';document.getElementById(`ap-img-${pid}`)?.setAttribute('value','');render();}
function importNewImg(input){
  const file=input.files[0];if(!file)return;
  const r=new FileReader();
  r.onload=async function(e){
    const b64=e.target.result;
    document.getElementById('new-img').value=b64;
    const th=document.getElementById('new-img-thumb');
    const prv=document.getElementById('new-img-prv');
    if(th)th.src=b64;if(prv)prv.style.display='';
    applyAutoNewImgRatio(b64);
    // ✅ رفع فوري لـ Cloudinary لحفظ الصورة للأبد
    if(typeof window.fb_uploadProductImage==='function'){
      showToast('⏳ جاري رفع الصورة للسحابة...');
      try{
        const url=await window.fb_uploadProductImage('new',b64);
        if(url){
          document.getElementById('new-img').value=url;
          if(th)th.src=url;
          applyAutoNewImgRatio(url);
          showToast('✅ تم رفع الصورة — محفوظة للأبد');
        }
      }catch(ex){showToast('⚠️ فشل رفع الصورة للسحابة — محفوظة محلياً مؤقتاً');}
    }
  };
  r.readAsDataURL(file);
}
function clearNewImg(){document.getElementById('new-img').value='';const p=document.getElementById('new-img-prv');const t=document.getElementById('new-img-thumb');if(p)p.style.display='none';if(t)t.src='';}
function resetStorage(){
  if(!confirm('استعادة المنتجات الافتراضية؟ سيتم حذف جميع التعديلات.'))return;
  if(!confirm('🔴 تأكيد أخير: سيتم حذف كل تعديلاتك على المنتجات. متأكد؟'))return;
  // Remove all storage keys
  NxStore.keys(LS_KEY).forEach(k=>NxStore.removeItem(k));
  products=[...DEFAULT_PRODUCTS].map(p=>({...p}));
  render();renderAdmin();showToast();
}
function exportPermanentSave(ev){
  const btn=ev?.currentTarget||ev?.target;
  if(btn){btn.textContent='⏳ جارٍ التصدير...';btn.disabled=true;}

  // Markers in the source file
  const PROD_S='const DEFAULT_PRODUCTS=[';
  const PROD_E='];\n\n// \u2550\u2550\u2550 LOCALSTORAGE';
  const COUP_S='// \u2550\u2550\u2550 DEFAULT_COUPONS_START \u2550\u2550\u2550';
  const COUP_E='// \u2550\u2550\u2550 DEFAULT_COUPONS_END \u2550\u2550\u2550';

  function doExport(src){
    let out=src;

    // 1. Replace products
    const pi=out.indexOf(PROD_S), pe=out.indexOf(PROD_E);
    if(pi!==-1&&pe!==-1){
      out=out.slice(0,pi)+'const DEFAULT_PRODUCTS='+JSON.stringify(products,null,0)+out.slice(pe);
    }

    // 2. Embed coupons as inline data comment so site loads them
    // Inject after products block
    const COUP_INJECT='// \u2550\u2550\u2550 SAVED_COUPONS \u2550\u2550\u2550\nconst SAVED_DISCOUNT_CODES='+JSON.stringify(discountCodes,null,0)+';\n// \u2550\u2550\u2550 END_SAVED_COUPONS \u2550\u2550\u2550';
    const COUP_OLD=/\/\/ \u2550\u2550\u2550 SAVED_COUPONS \u2550\u2550\u2550[\s\S]*?\/\/ \u2550\u2550\u2550 END_SAVED_COUPONS \u2550\u2550\u2550\n?/;
    if(COUP_OLD.test(out)){
      out=out.replace(COUP_OLD, COUP_INJECT+'\n');
    } else {
      // Insert after DEFAULT_PRODUCTS line
      const afterProd=out.indexOf(PROD_E);
      if(afterProd!==-1) out=out.slice(0,afterProd)+out.slice(afterProd).replace('\n','\n'+COUP_INJECT+'\n');
    }

    // 3. Download as index.html
    const blob=new Blob([out],{type:'text/html;charset=utf-8'});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.href=url; a.download='index.html';
    document.body.appendChild(a); a.click();
    setTimeout(()=>{URL.revokeObjectURL(url);a.remove();},1000);
    if(btn){
      btn.textContent='✅ تم تحميل index.html';
      btn.disabled=false;
      setTimeout(()=>{btn.textContent='💾 حفظ نهائي';},4000);
    }
    // Show instructions toast
    showExportToast();
  }

  fetch(window.location.href)
    .then(r=>r.text()).then(doExport)
    .catch(()=>{
      // fallback: use current DOM
      doExport(document.documentElement.outerHTML);
    });
}

function showExportToast(){
  let t=document.getElementById('export-toast');
  if(!t){
    t=document.createElement('div');
    t.id='export-toast';
    t.style.cssText='position:fixed;bottom:24px;left:50%;transform:translateX(-50%);z-index:9999;background:rgba(18,18,26,.97);border:1px solid rgba(34,197,94,.35);border-radius:14px;padding:16px 24px;font-size:.84rem;color:#e8e8f0;box-shadow:0 8px 32px rgba(0,0,0,.6);text-align:center;line-height:1.7;max-width:360px;width:90%;';
    document.body.appendChild(t);
  }
  t.innerHTML='✅ <strong style="color:#22c55e">تم تحميل index.html</strong><br><span style="color:#8888aa;font-size:.78rem">ارفع الملف على Netlify لتطبيق التغييرات</span>';
  t.style.opacity='1';
  t.style.display='block';
  clearTimeout(t._t);
  t._t=setTimeout(()=>{t.style.opacity='0';setTimeout(()=>t.style.display='none',300);},6000);
}
function toggleCouponValueLabel(){
  const type=document.getElementById('nc-type')?.value;
  const lbl=document.getElementById('nc-val-lbl');
  if(lbl)lbl.textContent=type==='percent'?'قيمة الخصم (%)':'قيمة الخصم ($)';
  const inp=document.getElementById('nc-value');
  if(inp){inp.placeholder=type==='percent'?'مثال: 20':'مثال: 5.00';inp.max=type==='percent'?'100':'9999';}
}
function addDiscountCode(){
  const code=document.getElementById('nc-code')?.value.trim().toUpperCase();
  const type=document.getElementById('nc-type')?.value||'percent';
  const value=parseFloat(document.getElementById('nc-value')?.value)||0;
  const active = true; // new coupons should be active immediately
  const maxUsesRaw=document.getElementById('nc-maxuses')?.value.trim();
  const maxUses=maxUsesRaw?parseInt(maxUsesRaw):null;
  const perUserRaw=document.getElementById('nc-peruser')?.value.trim();
  const perUser=perUserRaw?parseInt(perUserRaw):null;
  const expiryRaw=document.getElementById('nc-expiry')?.value.trim();
  const expiry=expiryRaw||null; // 'YYYY-MM-DD' or null
  if(!code){alert('أدخل كود الخصم');return;}
  if(value<=0){alert('أدخل قيمة الخصم');return;}
  if(discountCodes.find(c=>c.code===code)){alert('هذا الكود موجود بالفعل!');return;}
  discountCodes.push({code,type,value,active,uses:0,maxUses,perUser,expiry,userUses:{}});
  saveCoupons();
  if(typeof _logAdminAudit==='function') _logAdminAudit('coupon_added','إضافة كود خصم: '+code);
  ['nc-code','nc-value','nc-maxuses','nc-peruser','nc-expiry'].forEach(id=>{const el=document.getElementById(id);if(el)el.value='';});
  renderDiscountCodes();
  showToast();
}
function deleteDiscountCode(idx){
  if(!confirm('حذف هذا الكود؟'))return;
  const removed=discountCodes[idx];
  discountCodes.splice(idx,1);
  saveCoupons();renderDiscountCodes();
  if(typeof _logAdminAudit==='function' && removed) _logAdminAudit('coupon_deleted','حذف كود خصم: '+removed.code);
}
function toggleDiscountActive(idx){
  discountCodes[idx].active=!discountCodes[idx].active;
  saveCoupons();renderDiscountCodes();
}
function editDiscountCode(idx,field,val){
  if(field==='value')discountCodes[idx].value=parseFloat(val)||0;
  else if(field==='code')discountCodes[idx].code=val.toUpperCase();
  saveCoupons();
}
function renderDiscountCodes(){
  const el=document.getElementById('discount-codes-list');
  if(!el)return;
  if(!discountCodes.length){
    el.innerHTML='<div class="acard" style="text-align:center;color:var(--muted);padding:30px">لا توجد أكواد خصم بعد. أضف كوداً من الأعلى.</div>';
    return;
  }
  const today=new Date().toISOString().slice(0,10);
  el.innerHTML=discountCodes.map((c,i)=>{
    const usedOf=c.maxUses!=null?`${c.uses||0}/${c.maxUses}`:`${c.uses||0}`;
    const limitReached=c.maxUses!=null&&(c.uses||0)>=c.maxUses;
    const isExpired=c.expiry&&today>c.expiry;
    const statusOk=c.active&&!limitReached&&!isExpired;
    const expiryInfo=c.expiry?`<span style="color:${isExpired?'var(--red)':'var(--muted)'};font-size:.72rem">⏰ ${isExpired?'انتهى: ':'ينتهي: '}${c.expiry}</span>`:'';
    const perUserInfo=c.perUser?`<span style="color:var(--muted);font-size:.72rem">👤 ${c.perUser}/مستخدم</span>`:'';
    return`<div class="acard" style="margin-bottom:10px;border-color:${statusOk?'rgba(34,197,94,.25)':'rgba(255,255,255,.06)'}">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;flex:1">
          <span style="font-family:monospace;font-size:1.05rem;font-weight:900;color:var(--gold);letter-spacing:2px;background:rgba(245,200,66,.1);padding:5px 13px;border-radius:8px">${c.code}</span>
          <span style="background:${c.type==='percent'?'rgba(124,58,237,.2)':'rgba(34,197,94,.15)'};color:${c.type==='percent'?'var(--ac2)':'var(--grn)'};padding:3px 10px;border-radius:6px;font-size:.75rem;font-weight:700">${c.value}${c.type==='percent'?'%':'$'} خصم</span>
          <span style="background:${statusOk?'rgba(34,197,94,.12)':'rgba(255,255,255,.06)'};color:${statusOk?'var(--grn)':'var(--muted)'};padding:3px 10px;border-radius:6px;font-size:.75rem;font-weight:700">${isExpired?'🗓️ منتهي':limitReached?'🚫 استُنفد':c.active?'✅ مفعّل':'⏸️ معطّل'}</span>
          <span style="color:${limitReached?'var(--red)':'var(--muted)'};font-size:.72rem">استُخدم: ${usedOf}${c.maxUses!=null?` (حد: ${c.maxUses})`:''}</span>
          ${expiryInfo}${perUserInfo}
        </div>
        <div style="display:flex;gap:6px;flex-shrink:0">
          <button onclick="toggleDiscountActive(${i})" style="background:${c.active?'rgba(255,200,0,.1)':'rgba(34,197,94,.1)'};border:1px solid ${c.active?'rgba(255,200,0,.3)':'rgba(34,197,94,.3)'};color:${c.active?'#ffc800':'var(--grn)'};padding:5px 11px;border-radius:7px;font-size:.75rem;cursor:pointer;font-family:'Cairo',sans-serif">${c.active?'⏸️ تعطيل':'✅ تفعيل'}</button>
          <button onclick="deleteDiscountCode(${i})" style="background:rgba(239,68,68,.1);border:1px solid rgba(239,68,68,.3);color:var(--red);padding:5px 11px;border-radius:7px;font-size:.75rem;cursor:pointer;font-family:'Cairo',sans-serif">🗑️ حذف</button>
        </div>
      </div>
    </div>`;
  }).join('');
}
function clearAllStats(){
  if(!confirm('مسح جميع الإحصائيات والطلبات؟ هذا لا يمكن التراجع عنه.'))return;
  if(!confirm('🔴 تأكيد أخير: سيتم مسح كل البيانات نهائياً. متأكد؟'))return;
  storeStats={orders:[],visits:[]};
  saveStats();
  renderStats();
}
// EmailJS config
const LS_EMAIL_CFG='nextor_email_cfg';
let emailCfg={pubkey:'',service:'',templateOrder:'',templateFree:'',storeName:'نكستور',adminEmail:''};
var _cardMinW=250;
function applyCardMinW(w){
  _cardMinW=Number(w)||250;
  // Set grid directly on all prods-grids (CSS var not reliable in minmax)
  document.querySelectorAll('.prods-grid').forEach(function(g){
    g.style.gridTemplateColumns='repeat(auto-fill,minmax('+_cardMinW+'px,1fr))';
  });
  try{NxStore.setItem('nx_card_min_w',_cardMinW);}catch(e){}
}
(function(){
  try{
    var s=NxStore.getItem('nx_card_min_w');
    if(s){
      _cardMinW=parseInt(s)||250;
      // Apply after DOM ready
      if(document.readyState==='loading'){
        document.addEventListener('DOMContentLoaded',function(){applyCardMinW(_cardMinW);});
      } else {
        applyCardMinW(_cardMinW);
      }
    }
  }catch(e){}
})();

function initCardSizeAdmin(){
  const slider=document.getElementById('cardW-slider');
  const lbl=document.getElementById('cardW-lbl');
  if(slider){slider.value=_cardMinW;if(lbl)lbl.textContent=_cardMinW;}
}

(function(){try{const r=NxStore.getItem(LS_EMAIL_CFG);if(r)emailCfg=JSON.parse(r);}catch(e){};})();

function saveEmailConfig(){
  emailCfg.pubkey=(document.getElementById('ejs-pubkey')?.value||'').trim();
  emailCfg.service=(document.getElementById('ejs-service')?.value||'').trim();
  emailCfg.templateOrder=(document.getElementById('ejs-template-order')?.value||'').trim();
  emailCfg.templateFree=(document.getElementById('ejs-template-free')?.value||'').trim();
  emailCfg.storeName=(document.getElementById('ejs-storename')?.value||'').trim()||'نكستور';
  emailCfg.adminEmail=(document.getElementById('ejs-admin-email')?.value||'').trim();
  NxStore.setItem(LS_EMAIL_CFG,JSON.stringify(emailCfg));
  if(typeof window.fb_syncAllSettings==='function') window.fb_syncAllSettings();
  // Init EmailJS with new key
  if(emailCfg.pubkey&&window.emailjs){
    try{emailjs.init({publicKey: emailCfg.pubkey});}catch(e){}
  }
  const st=document.getElementById('ejs-status');
  // Show what is configured and what is missing
  const missing=[];
  if(!emailCfg.pubkey)missing.push('Public Key');
  if(!emailCfg.service)missing.push('Service ID');
  if(!emailCfg.templateOrder)missing.push('Template ID (طلب عادي)');
  if(st){
    st.className='';
    if(missing.length===0){
      st.innerHTML='✅ <b>تم الحفظ!</b> كل البيانات مكتملة — أدخل إيميلك واضغط <b>📤 إرسال</b> للاختبار';
      st.style.color='var(--grn)';
    } else {
      st.innerHTML='⚠️ <b>تم الحفظ</b> — ينقص: <span style="color:var(--red)">'+missing.join(' / ')+'</span>';
      st.style.color='var(--gold)';
    }
    setTimeout(()=>{if(st.innerHTML.includes('تم الحفظ'))st.innerHTML='';},6000);
  }
  showToast();
}

function populateEmailForm(){
  const f=(id,val)=>{const el=document.getElementById(id);if(el)el.value=val||'';};
  f('ejs-pubkey',emailCfg.pubkey);
  f('ejs-service',emailCfg.service);
  f('ejs-template-order',emailCfg.templateOrder);
  f('ejs-template-free',emailCfg.templateFree);
  f('ejs-storename',emailCfg.storeName||'نكستور');
  f('ejs-admin-email',emailCfg.adminEmail||'');
}

function testEmail(){testEmailDialog();}
function testEmailDialog(){
  const st=document.getElementById('ejs-status');
  // Read from inline input — no prompt()
  const emailInp=document.getElementById('ejs-test-email');
  const email=(emailInp?emailInp.value.trim():'');
  // Validate config
  if(!emailCfg.pubkey||!emailCfg.service||!emailCfg.templateOrder){
    if(st){st.innerHTML='❌ <b>البيانات ناقصة!</b><br>تأكد من إدخال: Public Key + Service ID + Template ID ثم اضغط 💾 حفظ.';st.style.color='var(--red)';}
    if(emailInp){emailInp.style.borderColor='rgba(255,255,255,.1)';}
    return;
  }
  // Validate email
  if(!email||!email.includes('@')||!email.includes('.')){
    if(st){st.innerHTML='⚠️ أدخل بريدك الإلكتروني في الحقل أعلاه أولاً';st.style.color='var(--gold)';}
    if(emailInp){emailInp.style.borderColor='rgba(245,200,66,.6)';emailInp.focus();}
    return;
  }
  const testBtn=document.getElementById('ejs-test-btn');
  if(testBtn){testBtn.disabled=true;testBtn.textContent='⏳ جاري...';}
  if(emailInp)emailInp.style.borderColor='rgba(245,200,66,.3)';
  if(st){st.className='ejs-checking';st.innerHTML='⏳ جاري الإرسال إلى <b>'+email+'</b> ...<br><small style="color:var(--muted)">template: '+emailCfg.templateOrder+'</small>';st.style.color='var(--gold)';}
  sendEmailJS(email,{
    product_name:'اختبار نكستور ✅',
    order_id:'TEST-'+Date.now().toString(36).toUpperCase().slice(-4),
    amount:'$9.99',
    redeem_code:'NEXTOR-TEST',
    store_name:emailCfg.storeName||'نكستور',
    is_free:false,
    message:'هذا إيميل اختباري تلقائي من متجر نكستور. إذا وصلك هذا فالإيميل يعمل بشكل صحيح ✅'
  }).then(resp=>{
    const testBtnS=document.getElementById('ejs-test-btn');
    if(testBtnS){testBtnS.disabled=false;testBtnS.textContent='📤 إرسال';}
    if(st){
      st.className='';
      st.innerHTML='✅ <b>تم الإرسال بنجاح!</b><br>تحقق من صندوق وارد: <b style="color:var(--gold)">'+email+'</b><br><small style="color:var(--muted)">إذا لم يصل خلال دقيقة تحقق من Spam / Junk</small>';
      st.style.color='var(--grn)';
    }
  }).catch(err=>{
    const msg=err?.text||err?.message||JSON.stringify(err)||'خطأ';
    if(st){
      st.className='';
      let tip='';
      if(msg.includes('400'))tip='<br>💡 في القالب: Settings → To Email = <code>{{to_email}}</code>';
      else if(msg.includes('401'))tip='<br>💡 Public Key غلط — راجعه من Account → API Keys';
      else if(msg.includes('403'))tip='<br>💡 <b>افتح <a href="https://dashboard.emailjs.com/admin/account/security" target="_blank" style="color:var(--gold)">EmailJS → Account → Security</a> → API Settings → أزل ✅ من "Use Private Key" → Save</b>';
      else if(msg.includes('404'))tip='<br>💡 Service ID أو Template ID غلط';
      else tip='<br>💡 <b>الحل الأكثر شيوعاً:</b> <a href="https://dashboard.emailjs.com/admin/account/security" target="_blank" style="color:var(--gold)">EmailJS → Account → Security → API Settings → أوقف "Use Private Key"</a>';
      const testBtnE=document.getElementById('ejs-test-btn');
      if(testBtnE){testBtnE.disabled=false;testBtnE.textContent='📤 إرسال';}
      st.innerHTML='❌ <b>فشل الإرسال:</b><br><code style="font-size:.75rem;color:var(--red)">'+msg+'</code>'+tip;
      st.style.color='var(--red)';
    }
  });
}

// ── EmailJS sender (robust) ──
let _ejsInitKey='';
function _getErrText(err){
  if(!err)return'خطأ غير معروف';
  if(typeof err==='string')return err;
  if(err.text&&typeof err.text==='string')return err.text;
  if(err.message&&typeof err.message==='string')return err.message;
  if(err.status)return'HTTP '+err.status;
  try{const s=JSON.stringify(err);if(s&&s!=='{}')return s;}catch(e){}
  return'خطأ غير معروف — افتح Console (F12) لمزيد من التفاصيل';
}
function sendEmailJS(toEmail, params){
  return new Promise((resolve,reject)=>{
    // ── Validate config ──
    const pk=(emailCfg.pubkey||'').trim();
    const svc=(emailCfg.service||'').trim();
    const tplOrder=(emailCfg.templateOrder||'').trim();
    const tplFree=(emailCfg.templateFree||'').trim();
    const templateId=params.is_free?(tplFree||tplOrder):tplOrder;
    if(!pk){reject({text:'❌ Public Key مفقود — أدخله في لوحة الإدارة واضغط حفظ'});return;}
    if(!svc){reject({text:'❌ Service ID مفقود — أدخله في لوحة الإدارة واضغط حفظ'});return;}
    if(!templateId){reject({text:'❌ Template ID مفقود — أدخله في لوحة الإدارة واضغط حفظ'});return;}
    if(!window.emailjs){reject({text:"❌ مكتبة EmailJS لم تُحمَّل — أعد تحميل الصفحة"});return;}
    // ── No SDK init needed — using REST API directly ──
    // ── Build payload ──
    const payload={
      to_email:toEmail.trim(),
      product_name:params.product_name||'',
      order_id:params.order_id||'',
      amount:params.amount||'',
      redeem_code:params.redeem_code||'—',
      store_name:params.store_name||emailCfg.storeName||'نكستور',
      message:params.message||''
    };
    // Verify to_email is NOT the admin email
    if(payload.to_email === 'storenextor@gmail.com' || payload.to_email === emailCfg.pubkey){
      console.warn('[EmailJS] ⚠️ WARNING: to_email is the admin/sender email — customer email not being passed correctly!');
    }
    // ── EmailJS SDK (handles CORS internally via form submission) ──
    let done=false;
    const timer=setTimeout(()=>{
      if(!done){done=true;reject({text:'❌ انتهت مهلة الإرسال (15 ثانية)'});}
    },15000);

    // Re-init with latest key every time to ensure fresh state
    try{
      emailjs.init({publicKey:pk, blockHeadless:false});
    }catch(e){}

    emailjs.send(svc, templateId, payload)
      .then(resp=>{
        if(done)return; done=true; clearTimeout(timer);
        resolve(resp);
      })
      .catch(err=>{
        if(done)return; done=true; clearTimeout(timer);
        const code=Number(err?.status||0);
        const raw=String(err?.text||err?.message||JSON.stringify(err)||'');
        console.error('[EmailJS] ✗ code='+code,'raw='+raw);
        if(code===400)      reject({text:'❌ 400 — في القالب: Settings → To Email = {{to_email}}'});
        else if(code===401) reject({text:'❌ 401 — Public Key غلط — راجعه من Account → API Keys'});
        else if(code===403) reject({text:'❌ 403 — أوقف "Use Private Key" من EmailJS → Account → Security → API Settings'});
        else if(code===404) reject({text:'❌ 404 — Service ID أو Template ID غلط'});
        else if(code===422) reject({text:'❌ 422 — أضف {{to_email}} في متغيرات القالب'});
        else                reject({text:'❌ '+(raw||'خطأ '+code)});
      });
  });
}

function sendConfirmationEmail(email, isFree, orderId, finalAmt){
  // Use passed orderId/amount (same as shown on screen) — fallback if called standalone
  if(!orderId)orderId='ORD-'+Date.now().toString(36).toUpperCase().slice(-6);
  // ✅ FIX: function now returns the promise so callers (.then/.catch) work correctly
  const prod=curProd?(lang==='ar'?curProd.name:(curProd.nameEn||curProd.name)):'المنتج';
  const code=curProd&&curProd.codes&&curProd.codes.length?curProd.codes[0]:'';
  const final=finalAmt!=null?finalAmt:(()=>{try{return calcFinalPrice().final;}catch(e){return curProd?.priceUSD||0;}})();
  const sName=emailCfg.storeName||'نكستور';

  const params={
    product_name:prod,
    order_id:orderId,
    amount:isFree?'مجاني 🎁':fmt(final),
    redeem_code:code||'—',
    store_name:sName,
    is_free:isFree,
    message:isFree
      ?`شكراً لك! منتجك المجاني جاهز.${code?' كود الاسترداد: '+code:''}`
      :selPayMethod==='paypal'
        ?`تم استلام طلبك رقم ${orderId}. بعد إتمام الدفع عبر PayPal، تواصل معنا على الواتساب لتفعيل طلبك.${code?' كود الاسترداد: '+code:''}`
        :selPayMethod==='benefit'||selPayMethod==='bank'
          ?`تم استلام طلبك رقم ${orderId}. بعد إتمام التحويل، أرسل لنا إيصال الدفع على الواتساب لتفعيل طلبك.${code?' كود الاسترداد: '+code:''}`
          :`شكراً لشرائك! طلبك رقم ${orderId} تم استلامه.${code?' كود الاسترداد: '+code:''}`
  };

  // Try EmailJS first
  return sendEmailJS(email, params)
    .then(()=>{
      // Update notice on screen — show success
      const noticeEl=document.getElementById('co-email-notice');
      if(noticeEl){
        noticeEl.style.background='rgba(34,197,94,.07)';
        noticeEl.style.borderColor='rgba(34,197,94,.25)';
        noticeEl.innerHTML='✅ تم إرسال تفاصيل الطلب على بريدك الإلكتروني';
        noticeEl.style.color='var(--grn)';
      }
      // Code removal is now handled immediately in completeOrder() — no duplicate removal needed here
    })
    .catch(err=>{
      const errMsg=err?.text||err?.message||JSON.stringify(err)||'خطأ غير معروف';
      console.error('[EmailJS] Failed:',errMsg);
      // Show toast with error so admin sees it
      // Don't show technical email errors to customer via toast
      // Update notice — hide technical details from customer
      const noticeElErr=document.getElementById('co-email-notice');
      if(noticeElErr){
        noticeElErr.style.background='rgba(245,200,66,.07)';
        noticeElErr.style.borderColor='rgba(245,200,66,.2)';
        noticeElErr.innerHTML='📧 إذا لم يصلك إيميل، اضغط <b style="cursor:pointer;color:var(--gold);text-decoration:underline" onclick="resendConfirmEmail()">إعادة إرسال</b>';
        noticeElErr.style.color='var(--muted)';
      }
      // Log error only to console (not shown to customer)
      console.error('[Email Error for admin]:', errMsg);
      // Fallback mailto
      try{
        const subject=encodeURIComponent(`${sName} - ${isFree?'منتجك المجاني جاهز':'تأكيد طلبك #'+orderId}`);
        const body=encodeURIComponent(
          `مرحباً،\n\n`+
          (isFree?`منتجك المجاني "${prod}" جاهز!\n`:`تم استلام طلبك!\nالمنتج: ${prod}\nالمبلغ: $${typeof final==='number'?final.toFixed(2):final}\n`)+
          (code?`كود الاسترداد: ${code}\n`:'')+
          `\nشكراً لثقتك بـ ${sName}.`
        );
        window.open(`mailto:${email}?subject=${subject}&body=${body}`,'_blank');
      }catch(e2){}
    });}
// ═══ SEARCH ═══
function closeSearch(){
  const wrap = document.getElementById('search-wrap');
  if(wrap) wrap.classList.remove('mobile-open');

  const results = document.getElementById('search-results');
  if(results){
    results.classList.remove('open');
    results.style.display = 'none';
  }

  const clearBtn = document.getElementById('search-clear');
  if(clearBtn) clearBtn.style.display = 'none';
}

function initSearch(){
  document.addEventListener('click',e=>{
    if(!e.target.closest('#search-wrap') && !e.target.closest('#search-icon-mobile'))closeSearch();
  });
  // استعادة آخر بحث عند التركيز
  var inp = document.getElementById('search-inp');
  if(inp){
    inp.addEventListener('focus', function(){
      if(!this.value){
        var last = '';
        try{ last = NxStore.getItem('nextor_last_search')||''; }catch(e){}
        if(last){
          var hint = document.getElementById('search-last-hint');
          if(!hint){
            hint = document.createElement('div');
            hint.id = 'search-last-hint';
            hint.style.cssText = 'padding:8px 14px;color:var(--muted);font-size:.78rem;display:flex;align-items:center;gap:6px;cursor:pointer;border-bottom:1px solid rgba(255,255,255,.05)';
            hint.innerHTML = '🕐 <span>آخر بحث: <strong style="color:var(--txt)">'+last+'</strong></span><span style="margin-right:auto;color:var(--gold);font-size:.7rem">استعادة</span>';
            hint.addEventListener('click', function(){
              var i = document.getElementById('search-inp');
              if(i){ i.value = last; if(typeof handleSearch === 'function') handleSearch(last); }
            });
          }
          var res = document.getElementById('search-results');
          if(res && !res.classList.contains('open')){
            res.innerHTML = '';
            res.appendChild(hint);
            res.classList.add('open');
          }
        }
      }
    });
  }
}

// ═══ FILTER / SORT ═══
function applyFilters(){
  const sort=document.getElementById('sort-select')?.value||'';
  const cat=document.getElementById('cat-filter')?.value||'';
  const maxPrice=parseFloat(document.getElementById('price-filter')?.value||100);
  const searchQ=(document.getElementById('prod-search')?.value||'').trim().toLowerCase();
  let filtered=[...products];
  if(cat)filtered=filtered.filter(p=>p.cat===cat);
  filtered=filtered.filter(p=>p.priceUSD<=maxPrice);
  if(searchQ)filtered=filtered.filter(p=>
    (p.name||'').toLowerCase().includes(searchQ) ||
    (p.nameEn||'').toLowerCase().includes(searchQ) ||
    (p.desc||'').toLowerCase().includes(searchQ) ||
    (p.descEn||'').toLowerCase().includes(searchQ)
  );
  if(sort==='price-asc')filtered.sort((a,b)=>a.priceUSD-b.priceUSD);
  else if(sort==='price-desc')filtered.sort((a,b)=>b.priceUSD-a.priceUSD);
  else if(sort==='name-asc')filtered.sort((a,b)=>(a.name||'').localeCompare(b.name||'','ar'));
  else if(sort==='discount')filtered.sort((a,b)=>(b.oldPriceUSD-b.priceUSD)-(a.oldPriceUSD-a.priceUSD));
  const grid=document.getElementById('prods-grid');
  const noRes=document.getElementById('no-results');
  const countEl=document.getElementById('prod-result-count');
  if(countEl)countEl.textContent=filtered.length;
  if(!filtered.length){
    if(grid){grid.style.opacity='0';grid.style.transform='translateY(8px)';setTimeout(()=>{grid.innerHTML='';grid.style.opacity='1';grid.style.transform='';},200);}
    if(noRes){noRes.style.display='block';noRes.style.animation='fdUp .3s ease';}
  } else {
    if(noRes)noRes.style.display='none';
    if(grid){
      grid.style.opacity='0';grid.style.transform='translateY(10px)';
      grid.style.transition='opacity .25s ease,transform .25s ease';
      setTimeout(()=>{
        grid.innerHTML=filtered.map(cardHTML).join('');
        observeAnimIn();
        grid.style.opacity='1';grid.style.transform='translateY(0)';
      },180);
    }
  }
}
function resetFilters(){
  const s=document.getElementById('sort-select');if(s)s.value='';
  const c=document.getElementById('cat-filter');if(c)c.value='';
  const p=document.getElementById('price-filter');if(p){p.value=100;document.getElementById('price-val').textContent='100$';}
  const q=document.getElementById('prod-search');if(q)q.value='';
  render();
  document.getElementById('no-results').style.display='none';
}

// ═══ WISHLIST ═══
function toggleWish(pid){
  const wasIn=wishlist.has(pid);
  if(wasIn)wishlist.delete(pid);
  else wishlist.add(pid);
  try{NxStore.setItem(LS_WISH,JSON.stringify([...wishlist]));}catch(e){}
  updateWishBadge();
  render();applyFilters();
  // If wishlist page is open, refresh it
  if(document.getElementById('wish-page').style.display==='flex') openWishlistPage();
  showToast(wasIn?(lang==='ar'?'💔 أُزيل من المفضلة':'💔 Removed from wishlist'):(lang==='ar'?'♥ أُضيف للمفضلة':'♥ Added to wishlist'));
}

function updateWishBadge(){
  const count=wishlist.size;
  const navBadge=document.getElementById('nav-wish-badge');
  const drawerBadge=document.getElementById('drawer-wish-badge');
  if(navBadge){navBadge.textContent=count||'';navBadge.style.display=count?'inline':'none';}
  if(drawerBadge){drawerBadge.textContent=count||'';drawerBadge.style.display=count?'inline':'none';}
}

// ═══ BACK TO TOP ═══
function bttClick(){
  const btn=document.getElementById('back-to-top');
  if(btn){
    // ✅ أنيميشن Ripple عند الضغط
    const oldRipple=btn.querySelector('.btt-ripple');
    if(oldRipple) oldRipple.remove();
    const ripple=document.createElement('span');
    ripple.className='btt-ripple';
    btn.appendChild(ripple);
    setTimeout(()=>ripple.remove(),600);
    btn.classList.remove('btt-clicking');
    void btn.offsetWidth;
    btn.classList.add('btt-clicking');
    setTimeout(()=>btn.classList.remove('btt-clicking'),400);
  }
  // Smooth scroll with easing
  const start=window.scrollY;
  const duration=600;
  const startTime=performance.now();
  function ease(t){return t<.5?4*t*t*t:(t-1)*(2*t-2)*(2*t-2)+1;}
  function scrollStep(now){
    const elapsed=now-startTime;
    const progress=Math.min(elapsed/duration,1);
    window.scrollTo(0,start*(1-ease(progress)));
    if(progress<1)requestAnimationFrame(scrollStep);
  }
  requestAnimationFrame(scrollStep);
}
window.bttClick = bttClick;
window.openCart = openCart;;
function initBackToTop(){
  const btn=document.getElementById('back-to-top');
  let visible=false;
  _nxRegisterScrollFx(function(){
    if(!btn)return;
    const should=window.scrollY>400;
    if(should&&!visible){
      visible=true;
      btn.style.display='flex';
      void btn.offsetWidth;
      btn.classList.remove('hiding');
      btn.classList.add('showing');
    } else if(!should&&visible){
      visible=false;
      btn.classList.remove('showing');
      btn.classList.add('hiding');
      setTimeout(()=>{btn.style.display='none';btn.classList.remove('hiding');},280);
    }
  });
}

// ═══ LIVE VISITORS ═══
function initLiveVisitors(){
  const el=document.getElementById('live-visitors');
  const cnt=document.getElementById('live-count');
  const lbl=document.getElementById('live-lbl');
  if(!el)return;
  // Simulate realistic visitor count based on time
  function updateCount(){
    const base=Math.floor(3+Math.random()*12);
    const val=base+Math.floor(Math.sin(Date.now()/60000)*3);
    if(cnt)cnt.textContent=Math.max(1,val);
    if(lbl)lbl.textContent=lang==='ar'?'متصل الآن':'online now';
  }
  updateCount();
  el.style.display='block';
  setInterval(updateCount,15000);
}

// ═══ COOKIE CONSENT ═══
// ⚠️ NxStore.getItem() يقرأ من ذاكرة مؤقتة (cache) ما تمتلئ إلا بعد اتصال
// Firestore فعلياً (عملية غير متزامنة) — يعني فحص الموافقة فور تحميل
// الصفحة كان أحياناً يرجّع null حتى لزائر وافق مسبقاً، فيظهر له الشريط
// من جديد كل زيارة. نكتب أيضاً بـ localStorage الحقيقي (متزامن ومتوفر
// فوراً) كمرآة موثوقة لهذا الفحص المبكر تحديداً.
function _nxCookieChoice(){
  try{ var ls = localStorage.getItem('nextor_cookies'); if(ls) return ls; }catch(e){}
  try{ return NxStore.getItem('nextor_cookies'); }catch(e){ return null; }
}
function initCookieConsent(){
  const accepted=_nxCookieChoice();
  if(!accepted){
    setTimeout(()=>{
      const b=document.getElementById('cookie-banner');
      if(b){b.style.display='flex';requestAnimationFrame(()=>requestAnimationFrame(()=>{b.style.transform='translateY(0)';}));}
    },2000);
  }
}
function hideCookieBanner(){
  const b=document.getElementById('cookie-banner');
  if(!b)return;
  b.style.transform='translateY(100%)';
  setTimeout(()=>b.style.display='none',450);
}
function acceptCookies(){
  try{ localStorage.setItem('nextor_cookies','1'); }catch(e){}
  NxStore.setItem('nextor_cookies','1');
  try{ window.dispatchEvent(new CustomEvent('nx:cookie-consent',{detail:'accept'})); }catch(e){}
  // Flash green border on accept
  const b=document.getElementById('cookie-banner');
  if(b){b.style.borderTopColor='var(--grn)';setTimeout(()=>hideCookieBanner(),300);}
}
function declineCookies(){
  try{ localStorage.setItem('nextor_cookies','0'); }catch(e){}
  NxStore.setItem('nextor_cookies','0');
  try{ window.dispatchEvent(new CustomEvent('nx:cookie-consent',{detail:'decline'})); }catch(e){}
  hideCookieBanner();
}

// ═══ RECENTLY VIEWED ═══
function addToRecentlyViewed(pid){
  recentlyViewed=recentlyViewed.filter(id=>id!==pid);
  recentlyViewed.unshift(pid);
  if(recentlyViewed.length>8)recentlyViewed=recentlyViewed.slice(0,8);
  try{NxStore.setItem(LS_RECENT,JSON.stringify(recentlyViewed));}catch(e){}
  renderRecentlyViewed();
}
function initRecentlyViewed(){renderRecentlyViewed();}
function renderRecentlyViewed(){
  const sec=document.getElementById('recently-viewed-sec');
  const grid=document.getElementById('recently-viewed-grid');
  if(!sec||!grid)return;
  const items=recentlyViewed.map(id=>products.find(p=>p.id===id)).filter(Boolean);
  if(items.length<1){sec.style.display='none';return;}
  sec.style.display='block';
  grid.innerHTML=items.map(cardHTML).join('');
  observeAnimIn();
}

// ═══ RELATED PRODUCTS ═══
function renderRelatedProducts(p){
  const rel=getRelatedProducts(p.id);
  const box=document.getElementById('pm-related');
  const grid=document.getElementById('pm-related-grid');
  if(!box||!grid)return;
  if(!rel.length){box.style.display='none';return;}
  box.style.display='block';
  grid.innerHTML=rel.map((rp,i)=>`
    <div onclick="closePM();setTimeout(()=>openPM(${rp.id}),300)"
      style="min-width:160px;max-width:172px;background:linear-gradient(160deg,rgba(255,255,255,.05),rgba(255,255,255,.02));border:1px solid rgba(245,200,66,.15);border-radius:18px;padding:${rp.img?'0':'16px 12px 14px'};cursor:pointer;transition:all .25s cubic-bezier(.34,1.25,.64,1);flex-shrink:0;animation:fdUp .4s ease both;animation-delay:${i*.07}s;position:relative;overflow:hidden;"
      onmouseover="this.style.borderColor='rgba(245,200,66,.5)';this.style.transform='translateY(-6px) scale(1.03)';this.style.boxShadow='0 14px 40px rgba(0,0,0,.5),0 0 20px rgba(245,200,66,.07)'"
      onmouseout="this.style.borderColor='rgba(245,200,66,.15)';this.style.transform='';this.style.boxShadow=''">
      ${rp.img
        ? `<div style="height:90px;overflow:hidden;border-radius:18px 18px 0 0;margin-bottom:10px"><img src="${rp.img}" alt="${rp.name}" style="width:100%;height:100%;object-fit:cover" onerror="this.parentElement.innerHTML='<div style=\\'font-size:2.2rem;text-align:center;padding:18px\\'>${rp.icon}</div>'"></div><div style="padding:0 12px 14px">`
        : `<div style="font-size:2.2rem;text-align:center;margin-bottom:10px;filter:drop-shadow(0 3px 8px rgba(0,0,0,.4))">${rp.icon}</div><div>`
      }
      <div style="font-size:.78rem;font-weight:800;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--txt)">${lang==='ar'?rp.name:(rp.nameEn||rp.name)}</div>
      <div style="font-size:.82rem;color:var(--gold);text-align:center;font-family:'Tajawal',sans-serif;font-weight:900;margin:6px 0 12px">${fmt(rp.priceUSD)}</div>
      <div style="display:flex;gap:5px">
        <button onclick="event.stopPropagation();addById(${rp.id})"
          style="flex:1;background:var(--gold);border:none;color:#0a0a0f;padding:7px 6px;border-radius:9px;font-weight:900;font-size:.68rem;cursor:pointer;font-family:'Cairo',sans-serif;transition:all .18s"
          onmouseover="this.style.background='var(--gold2)';this.style.transform='scale(1.04)'"
          onmouseout="this.style.background='var(--gold)';this.style.transform=''">+ سلة</button>
        <button onclick="event.stopPropagation();closePM();setTimeout(()=>openPM(${rp.id}),300)"
          style="flex:1;background:rgba(245,200,66,.1);border:1px solid rgba(245,200,66,.35);color:var(--gold);padding:7px 6px;border-radius:9px;font-weight:800;font-size:.68rem;cursor:pointer;font-family:'Cairo',sans-serif;transition:all .18s"
          onmouseover="this.style.background='rgba(245,200,66,.2)'"
          onmouseout="this.style.background='rgba(245,200,66,.1)'">عرض</button>
      </div>
      </div>
    </div>`).join('');
}

// ═══ STICKY BAR FOR PRODUCT MODAL ═══
let _stickyQty = 1;

function incQty(){ _stickyQty++; document.getElementById('pm-sticky-qty').value = _stickyQty; }
function decQty(){ if(_stickyQty > 1) _stickyQty--; document.getElementById('pm-sticky-qty').value = _stickyQty; }

function addFromStickyBar(){
  if(!curProd) return;
  const qty = _stickyQty;
  for(let i=0; i < qty; i++) addById(curProd.id);
  _stickyQty = 1;
  showToast(lang==='ar' ? `✅ تم إضافة (${qty})` : `✅ Added (${qty})`);
}

function buyFromStickyBar(){
  if(!curProd) return;
  const qty = _stickyQty;
  for(let i=0; i < qty; i++) addById(curProd.id);
  closePM();
  setTimeout(() => openCO(), 320);
  _stickyQty = 1;
}

function updateStickyBar(product){
  const bar = document.getElementById('pm-sticky-bar');
  if(!bar) return;
  if(!product || product.stock === 0){
    bar.style.display = 'none';
    return;
  }
  bar.style.display = 'block';
  const name = lang === 'ar' ? product.name : (product.nameEn || product.name);
  const price = fmt(product.priceUSD);
  document.getElementById('pm-sticky-name').textContent = name;
  document.getElementById('pm-sticky-price').textContent = price;
  _stickyQty = 1;
  document.getElementById('pm-sticky-qty').value = '1';
}

function renderSuggestedProducts(currentProduct){
  const grid=document.getElementById('pm-suggested-grid');
  if(!grid || !currentProduct) return;
  let suggested = products.filter(p => p.id !== currentProduct.id && !p.hidden && p.stock !== 0).sort(() => Math.random() - 0.5).slice(0, 4);
  const box = document.getElementById('pm-suggested');
  if(suggested.length === 0){
    if(box) box.style.display = 'none';
    return;
  }
  if(box) box.style.display = 'block';
  grid.innerHTML = suggested.map((p, i) => {
    const name = lang === 'ar' ? p.name : (p.nameEn || p.name);
    const price = fmt(p.priceUSD);
    const bgColor = p.bg || 'var(--d3)';
    const idLit = typeof p.id === 'string' ? "'"+p.id.replace(/'/g,"\\'")+"'" : p.id; // انظر نفس الملاحظة بـ cardHTML أعلاه — معرّفات IPTV نصية
    return `<div style="min-width:160px;background:var(--d3);border:1px solid rgba(255,255,255,.08);border-radius:12px;padding:12px;cursor:pointer;transition:all .2s;flex-shrink:0" onclick="closePM();setTimeout(()=>openPM(${idLit}),300)" onmouseover="this.style.borderColor='rgba(245,200,66,.4)';this.style.transform='translateY(-3px)'" onmouseout="this.style.borderColor='rgba(255,255,255,.08)';this.style.transform=''">
      <div style="width:100%;aspect-ratio:1;background:${bgColor};border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:2.2rem;margin-bottom:8px;overflow:hidden">${p.img ? `<img src="${p.img}" alt="${name}" loading="lazy" style="width:100%;height:100%;object-fit:cover">` : p.icon}</div>
      <div style="font-weight:700;font-size:.78rem;color:var(--txt);margin-bottom:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${name}</div>
      <div style="color:var(--gold);font-weight:800;font-size:.82rem;margin-bottom:8px">${price}</div>
      <button onclick="event.stopPropagation();addById(${idLit})" style="width:100%;background:var(--gold);color:var(--d1);border:none;padding:6px;border-radius:6px;font-weight:700;font-size:.75rem;cursor:pointer;font-family:'Cairo',sans-serif">+ أضف</button>
    </div>`;
  }).join('');
}

function renderAdminOrders(){
  const el=document.getElementById('admin-orders-container');
  if(!el)return;
  const orders=[...(storeStats.orders||[])].reverse();
  if(!orders.length){
    el.innerHTML='<div class="acard" style="text-align:center;padding:40px;color:var(--muted)">لا توجد طلبات بعد 📋</div>';
    return;
  }
  const payL={'visa':'💳 Visa','paypal':'🅿️ PayPal','benefit':'🇧🇭 Benefit','bank':'🏛️ بنك','free':'🎁 مجاني','paypal_cart':'🅿️ PayPal'};
  const totalBHD = orders.reduce((s,o)=>s+(Number(o.amountBHD||o.totalBHD||0)),0);
  el.innerHTML=`
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin-bottom:18px">
    <div style="background:var(--d3);border:1px solid rgba(245,200,66,.15);border-radius:12px;padding:14px;text-align:center">
      <div style="font-weight:900;font-size:1.4rem;color:var(--gold)">${orders.length}</div>
      <div style="font-size:.72rem;color:var(--muted)">إجمالي الطلبات</div>
    </div>
    <div style="background:var(--d3);border:1px solid rgba(34,197,94,.15);border-radius:12px;padding:14px;text-align:center">
      <div style="font-weight:900;font-size:1.2rem;color:var(--grn)">${totalBHD.toFixed(3)} د.ب</div>
      <div style="font-size:.72rem;color:var(--muted)">إجمالي الإيرادات</div>
    </div>
    <div style="background:var(--d3);border:1px solid rgba(168,85,247,.15);border-radius:12px;padding:14px;text-align:center">
      <div style="font-weight:900;font-size:1.4rem;color:var(--ac2)">${new Set(orders.map(o=>o.email)).size}</div>
      <div style="font-size:.72rem;color:var(--muted)">عملاء فريدون</div>
    </div>
    <div style="background:var(--d3);border:1px solid rgba(34,197,94,.15);border-radius:12px;padding:14px;text-align:center">
      <div style="font-weight:900;font-size:1.4rem;color:var(--grn)">${orders.filter(o=>o.status==='completed'||o.status==='delivered').length}</div>
      <div style="font-size:.72rem;color:var(--muted)">مكتملة</div>
    </div>
    <div style="background:var(--d3);border:1px solid rgba(239,68,68,.2);border-radius:12px;padding:14px;text-align:center" id="orders-refund-req-stat">
      <div style="font-weight:900;font-size:1.4rem;color:var(--red)">—</div>
      <div style="font-size:.72rem;color:var(--muted)">🔔 طلبات استرداد معلّقة</div>
    </div>
  </div>
  <div style="display:flex;justify-content:flex-end;margin-bottom:8px">
    <button onclick="deleteAllOrders()" style="background:rgba(239,68,68,.1);border:1px solid rgba(239,68,68,.3);color:var(--red);padding:6px 16px;border-radius:8px;font-weight:700;font-size:.78rem;cursor:pointer;font-family:'Cairo',sans-serif;transition:all .2s" onmouseover="this.style.background='rgba(239,68,68,.2)'" onmouseout="this.style.background='rgba(239,68,68,.1)'">🗑️ حذف جميع الطلبات</button>
  </div>
  <div style="overflow-x:auto">
    <table style="width:100%;border-collapse:collapse;font-size:.8rem;min-width:600px">
      <thead>
        <tr style="background:var(--d3);border-bottom:2px solid rgba(245,200,66,.2)">
          <th style="padding:10px 12px;text-align:right;color:var(--gold);font-weight:700">رقم الطلب</th>
          <th style="padding:10px 12px;text-align:right;color:var(--gold);font-weight:700">الوقت</th>
          <th style="padding:10px 12px;text-align:right;color:var(--gold);font-weight:700">المنتج</th>
          <th style="padding:10px 12px;text-align:right;color:var(--gold);font-weight:700">📧 البريد</th>
          <th style="padding:10px 12px;text-align:right;color:var(--gold);font-weight:700">📱 الهاتف</th>
          <th style="padding:10px 12px;text-align:right;color:var(--gold);font-weight:700">الدفع</th>
          <th style="padding:10px 12px;text-align:right;color:var(--gold);font-weight:700">المبلغ</th>
          <th style="padding:10px 12px;text-align:right;color:var(--gold);font-weight:700">الحالة</th>
          <th style="padding:10px 12px;text-align:right;color:var(--gold);font-weight:700">إجراء</th>
        </tr>
      </thead>
      <tbody>
        ${orders.slice(0,100).map((o,i)=>`
          <tr data-order-id="${o.id}" style="border-bottom:1px solid rgba(255,255,255,.04);${i%2===0?'background:rgba(255,255,255,.015)':''}">
            <td style="padding:9px 12px;font-family:monospace;font-size:.7rem;color:var(--gold)">${(o.id||'—').slice(0,16)}</td>
            <td style="padding:9px 12px;white-space:nowrap;font-size:.75rem">${o.createdAt ? new Date(o.createdAt).toLocaleString('ar-BH',{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit'}) : (o.date||'—')}</td>
            <td style="padding:9px 12px;max-width:140px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700">${_nxEsc(o.product||o.productName||'—')}</td>
            <td style="padding:9px 12px;color:var(--muted);direction:ltr;font-size:.73rem">${_nxEsc(o.email||'—')}</td>
            <td style="padding:9px 12px;direction:ltr;font-size:.8rem;color:var(--grn);font-weight:700">${_nxEsc(o.phone||o.whatsapp||'—')}</td>
            <td style="padding:9px 12px">${payL[o.payMethod]||o.payMethod||'—'}</td>
            <td style="padding:9px 12px;color:var(--gold);font-weight:700">${o.amountBHD ? o.amountBHD+' د.ب' : ((o.finalPrice||0)*0.377).toFixed(3)+' د.ب'}</td>
            <td style="padding:6px 8px">
              <select onchange="updateOrderStatus('${o.id}',this.value)" style="background:var(--d3);border:1px solid rgba(255,255,255,.1);color:var(--txt);border-radius:6px;padding:3px 6px;font-size:.72rem;cursor:pointer;font-family:'Cairo',sans-serif">
                <option value="pending" ${(o.status||'delivered')==='pending'?'selected':''}>⏳ قيد المعالجة</option>
                <option value="processing" ${(o.status||'delivered')==='processing'?'selected':''}>⚙️ جارٍ التجهيز</option>
                <option value="delivered" ${['delivered','completed'].includes(o.status||'delivered')?'selected':''}>✅ مكتمل</option>
                <option value="partial_refund" ${(o.status||'delivered')==='partial_refund'?'selected':''}>🟣 استرداد جزئي</option>
                <option value="refunded" ${(o.status||'delivered')==='refunded'?'selected':''}>↩️ مُسترد</option>
                <option value="cancelled" ${(o.status||'delivered')==='cancelled'?'selected':''}>❌ ملغى</option>
              </select>
            </td>
            <td style="padding:6px 8px;text-align:center;white-space:nowrap">
              ${(o.phone||o.whatsapp) ? `<a href="https://wa.me/${(o.phone||o.whatsapp||'').replace(/[^0-9]/g,'')}?text=` + encodeURIComponent('مرحباً، بخصوص طلبك رقم: ') + `${o.id||''}" target="_blank" style="background:rgba(37,211,102,.12);border:1px solid rgba(37,211,102,.25);color:#4ade80;width:26px;height:26px;border-radius:6px;cursor:pointer;font-size:.78rem;display:inline-flex;align-items:center;justify-content:center;text-decoration:none;margin-left:3px">📱</a>` : ''}
              ${(o.payMethod==='paypal'||o.payMethod==='paypal_cart') && o.status!=='refunded' && o.status!=='cancelled' ? `<button onclick="mrfOpenRefundModal('${o.id}')" title="استرداد المبلغ عبر PayPal"
                style="background:rgba(239,68,68,.1);border:1px solid rgba(239,68,68,.3);color:var(--red);width:26px;height:26px;border-radius:6px;cursor:pointer;font-size:.72rem;margin-left:3px">↩️</button>` : ''}
              <button onclick="mrfOpenOrderDetail('${o.id}')" title="تفاصيل الطلب والاسترداد"
                style="background:rgba(96,165,250,.1);border:1px solid rgba(96,165,250,.25);color:#60a5fa;width:26px;height:26px;border-radius:6px;cursor:pointer;font-size:.72rem;margin-left:3px">🔍</button>
              <button onclick="deleteOrder('${o.id}')" title="حذف"
                style="background:rgba(239,68,68,.1);border:1px solid rgba(239,68,68,.25);color:var(--red);width:26px;height:26px;border-radius:6px;cursor:pointer;font-size:.75rem">🗑️</button>
            </td>
          </tr>`).join('')}
      </tbody>
    </table>
  </div>
  ${orders.length>100?`<div style="text-align:center;padding:10px;color:var(--muted);font-size:.78rem">يُعرض أحدث 100 طلب</div>`:''}`;
  mrfMarkOrdersWithPendingRequests();
}
// ═══ SCROLL PROGRESS ═══
// ── استرداد طلب PayPal من لوحة الإدارة الرئيسية — نظام احترافي ──
const MRF_REASONS = ['Customer request','Duplicate payment','Fraud','Product unavailable','Payment error','Accidental purchase','Other'];
const MRF_REASON_AR = {'Customer request':'طلب العميل','Duplicate payment':'دفعة مكررة','Fraud':'احتيال','Product unavailable':'المنتج غير متوفر','Payment error':'خطأ في الدفع','Accidental purchase':'شراء عن طريق الخطأ','Other':'أخرى'};
const MRF_STATUS_AR = {pending:{l:'قيد الانتظار',c:'#eab308',d:'🟡'},processing:{l:'قيد المعالجة',c:'#3b82f6',d:'🔵'},completed:{l:'مكتمل',c:'#22c55e',d:'🟢'},failed:{l:'فشل',c:'#ef4444',d:'🔴'},cancelled:{l:'ملغى',c:'#6b7280',d:'⚫'}};
const MRF_THRESHOLD = 500;

function mrfSecret(){
  var s = sessionStorage.getItem('nx_admin_secret') || '';
  if(!s){ s = prompt('أدخل ADMIN_SECRET:') || ''; if(s) sessionStorage.setItem('nx_admin_secret', s); }
  return s;
}

window.mrfOpenRefundModal = function(orderId){
  var secret = mrfSecret();
  if(!secret) return;
  var o = (storeStats.orders||[]).find(x=>x.id===orderId);
  if(!o){ _adminToast('تعذّر إيجاد بيانات الطلب','error'); return; }

  var totalPaid = parseFloat(o.amountBHD||o.totalBHD||0)||0;
  var currency = o.currency||'BHD';
  var already = parseFloat(o.refundAmount||0)||0;
  var remaining = +(totalPaid-already).toFixed(3);

  document.getElementById('mrf-modal')&&document.getElementById('mrf-modal').remove();
  var modal = document.createElement('div');
  modal.className='modal-bg show'; modal.id='mrf-modal';
  modal.innerHTML = '<div class="modal" style="max-width:460px">'+
    '<div class="modal-header"><h3>↩ استرداد الطلب</h3><button class="modal-close" onclick="this.closest(\'.modal-bg\').remove()">✕</button></div>'+
    '<div style="padding:20px;max-height:75vh;overflow-y:auto">'+
      '<div style="background:var(--d3);border-radius:10px;padding:14px;margin-bottom:16px;font-size:.82rem">'+
        '<div style="display:flex;justify-content:space-between;padding:4px 0"><span style="color:var(--muted)">رقم الطلب</span><span style="font-family:monospace;color:var(--gold);font-weight:700">'+o.id+'</span></div>'+
        '<div style="display:flex;justify-content:space-between;padding:4px 0"><span style="color:var(--muted)">العميل</span><span>'+(o.email||'—')+'</span></div>'+
        '<div style="display:flex;justify-content:space-between;padding:4px 0"><span style="color:var(--muted)">المبلغ المدفوع</span><span style="font-weight:700">'+totalPaid.toFixed(3)+' '+currency+'</span></div>'+
        (already>0?'<div style="display:flex;justify-content:space-between;padding:4px 0"><span style="color:var(--muted)">المتبقي</span><span style="color:#a78bfa;font-weight:700">'+remaining+' '+currency+'</span></div>':'')+
      '</div>'+
      '<div class="form-group"><label class="form-label">نوع الاسترداد</label>'+
        '<div style="display:flex;gap:16px;margin-top:4px">'+
          '<label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-size:.85rem"><input type="radio" name="mrf-type" value="full" checked onchange="mrfToggleAmount()"> كامل</label>'+
          '<label style="display:flex;align-items:center;gap:6px;cursor:pointer;font-size:.85rem"><input type="radio" name="mrf-type" value="partial" onchange="mrfToggleAmount()"> جزئي</label>'+
        '</div></div>'+
      '<div class="form-group" id="mrf-amount-group" style="display:none"><label class="form-label">المبلغ (الحد الأقصى '+remaining+' '+currency+')</label>'+
        '<input class="form-input" type="number" id="mrf-amount" step="0.001" max="'+remaining+'" min="0.001" placeholder="0.000"></div>'+
      '<div class="form-group"><label class="form-label">السبب</label>'+
        '<select class="form-input" id="mrf-reason" onchange="document.getElementById(\'mrf-reason-other-g\').style.display=this.value===\'Other\'?\'block\':\'none\'">'+
          MRF_REASONS.map(r=>'<option value="'+r+'">'+MRF_REASON_AR[r]+'</option>').join('')+
        '</select></div>'+
      '<div class="form-group" id="mrf-reason-other-g" style="display:none"><label class="form-label">حدد السبب</label><input class="form-input" type="text" id="mrf-reason-other" placeholder="اكتب السبب..."></div>'+
      '<div class="form-group"><label class="form-label">ملاحظة إدارية (داخلية)</label><textarea class="form-input" id="mrf-note" style="min-height:60px;resize:vertical" placeholder="ملاحظة داخلية..."></textarea></div>'+
      '<div class="form-group"><label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-size:.85rem"><input type="checkbox" id="mrf-notify" checked style="accent-color:var(--gold)"> إشعار العميل بالبريد</label></div>'+
      '<div class="form-group"><label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-size:.85rem"><input type="checkbox" id="mrf-return-codes" style="accent-color:var(--gold)"> إرجاع الكود الرقمي المُسلَّم للمخزون (إن وُجد)</label></div>'+
      '<div id="mrf-threshold-g" style="display:none" class="form-group"><label class="form-label" style="color:#ef4444">⚠ المبلغ ≥ '+MRF_THRESHOLD+' — أعد إدخال ADMIN_SECRET للتأكيد</label><input class="form-input" type="password" id="mrf-confirm-secret" placeholder="ADMIN_SECRET"></div>'+
      '<div style="background:rgba(245,200,66,.06);border:1px solid rgba(245,200,66,.15);border-radius:8px;padding:10px 12px;font-size:.75rem;color:var(--muted)">التقدير الزمني للوصول: 3–5 أيام عمل</div>'+
    '</div>'+
    '<div style="padding:14px 20px;display:flex;gap:10px;border-top:1px solid rgba(255,255,255,.06)">'+
      '<button class="admin-btn-secondary" style="flex:1;padding:10px;border-radius:10px" onclick="this.closest(\'.modal-bg\').remove()">إلغاء</button>'+
      '<button class="btn-submit" style="flex:1" onclick="mrfConfirmStep(\''+o.id+'\')">استرداد</button>'+
    '</div></div>';
  document.body.appendChild(modal);
  var amtEl = document.getElementById('mrf-amount');
  if(amtEl) amtEl.addEventListener('input', mrfCheckThreshold);
};

window.mrfToggleAmount = function(){
  var partial = document.querySelector('input[name="mrf-type"]:checked').value==='partial';
  document.getElementById('mrf-amount-group').style.display = partial?'block':'none';
  mrfCheckThreshold();
};
function mrfCheckThreshold(){
  var type = document.querySelector('input[name="mrf-type"]:checked').value;
  var amt = type==='partial' ? parseFloat((document.getElementById('mrf-amount')||{}).value||0) : Infinity;
  var g = document.getElementById('mrf-threshold-g');
  if(g) g.style.display = amt>=MRF_THRESHOLD ? 'block':'none';
}

window.mrfConfirmStep = function(orderId){
  var o = (storeStats.orders||[]).find(x=>x.id===orderId);
  var type = document.querySelector('input[name="mrf-type"]:checked').value;
  var totalPaid = parseFloat(o.amountBHD||o.totalBHD||0)||0;
  var already = parseFloat(o.refundAmount||0)||0;
  var remaining = +(totalPaid-already).toFixed(3);
  var amount = type==='partial' ? parseFloat((document.getElementById('mrf-amount')||{}).value||0) : remaining;
  var currency = o.currency||'BHD';

  if(type==='partial' && (!amount||amount<=0)){ _adminToast('أدخل مبلغاً صحيحاً','error'); return; }
  if(amount>remaining+0.001){ _adminToast('المبلغ يتجاوز المتبقي ('+remaining+' '+currency+')','error'); return; }
  var reason = document.getElementById('mrf-reason').value;
  if(reason==='Other' && !document.getElementById('mrf-reason-other').value.trim()){ _adminToast('يرجى تحديد السبب','error'); return; }
  if(amount>=MRF_THRESHOLD && !document.getElementById('mrf-confirm-secret').value.trim()){ _adminToast('يرجى إدخال ADMIN_SECRET للتأكيد','error'); return; }

  document.getElementById('mrf-confirm-modal')&&document.getElementById('mrf-confirm-modal').remove();
  var modal=document.createElement('div');
  modal.className='modal-bg show'; modal.id='mrf-confirm-modal';
  modal.innerHTML='<div class="modal" style="max-width:380px">'+
    '<div class="modal-header"><h3>⚠ هل أنت متأكد؟</h3><button class="modal-close" onclick="this.closest(\'.modal-bg\').remove()">✕</button></div>'+
    '<div style="padding:20px;text-align:center">'+
      '<p style="color:var(--muted);margin-bottom:8px">أنت على وشك استرداد</p>'+
      '<p style="font-size:1.6rem;font-weight:900;color:#ef4444;margin-bottom:8px">'+amount.toFixed(3)+' '+currency+'</p>'+
      '<p style="color:var(--muted);margin-bottom:4px">إلى</p>'+
      '<p style="font-weight:700;margin-bottom:16px">'+(o.email||'العميل')+'</p>'+
      '<p style="font-size:.78rem;color:#ef4444">لا يمكن التراجع عن هذا الإجراء.</p>'+
    '</div>'+
    '<div style="padding:14px 20px;display:flex;gap:10px;border-top:1px solid rgba(255,255,255,.06)">'+
      '<button class="admin-btn-secondary" style="flex:1;padding:10px;border-radius:10px" onclick="this.closest(\'.modal-bg\').remove()">إلغاء</button>'+
      '<button class="btn-submit" style="flex:1;background:#ef4444" id="mrf-confirm-btn" onclick="mrfExecute(\''+orderId+'\')">تأكيد الاسترداد</button>'+
    '</div></div>';
  document.body.appendChild(modal);
};

window.mrfExecute = async function(orderId){
  var secret = sessionStorage.getItem('nx_admin_secret')||'';
  var btn = document.getElementById('mrf-confirm-btn');
  if(btn){ btn.disabled=true; btn.innerHTML='<span style="display:inline-block;width:13px;height:13px;border:2px solid rgba(255,255,255,.3);border-top-color:#fff;border-radius:50%;animation:spin .7s linear infinite;margin-inline-end:6px;vertical-align:middle"></span> جارِ الاسترداد...'; }

  var type = document.querySelector('input[name="mrf-type"]:checked').value;
  var reason = document.getElementById('mrf-reason').value;
  var reasonOther = (document.getElementById('mrf-reason-other')||{}).value||'';
  var adminNote = (document.getElementById('mrf-note')||{}).value||'';
  var notify = (document.getElementById('mrf-notify')||{}).checked;
  var returnCodes = (document.getElementById('mrf-return-codes')||{}).checked;
  var amount = type==='partial' ? parseFloat((document.getElementById('mrf-amount')||{}).value||0) : undefined;
  var confirmSecret = (document.getElementById('mrf-confirm-secret')||{}).value||'';

  try{
    const r = await fetch('/.netlify/functions/paypal-refund', {
      method:'POST',
      headers:{'Content-Type':'application/json','x-admin-secret':secret},
      body: JSON.stringify({orderId, refundType:type, amount, reason, reasonOther, adminNote, notifyCustomer:notify, returnCodes, requestedBy:'admin', confirmSecret})
    });
    const d = await r.json();
    if(r.ok && d.success){
      _adminToast('✅ تم الاسترداد بنجاح | '+(d.refundId||'').slice(0,14)+(d.codesReturned?(' | تم إرجاع '+d.codesReturned+' كود للمخزون'):''),'success');
      document.getElementById('mrf-confirm-modal')&&document.getElementById('mrf-confirm-modal').remove();
      document.getElementById('mrf-modal')&&document.getElementById('mrf-modal').remove();
      var order = (storeStats.orders||[]).find(o=>o.id===orderId);
      if(order){ order.status=d.orderStatus; order.refundAmount=d.totalRefunded; }
      if(typeof renderAdminOrders==='function') renderAdminOrders();
      if(document.getElementById('atab-refunds')&&document.getElementById('atab-refunds').classList.contains('active')) loadRefundsSectionMain();
    } else if(r.status===428){
      _adminToast('⚠ '+(d.message||'يتطلب تأكيداً إضافياً'),'error');
      document.getElementById('mrf-threshold-g').style.display='block';
      document.getElementById('mrf-confirm-modal')&&document.getElementById('mrf-confirm-modal').remove();
    } else {
      _adminToast('❌ فشل الاسترداد: '+(d.error||'خطأ غير معروف'),'error');
      if(btn){ btn.disabled=false; btn.textContent='تأكيد الاسترداد'; }
    }
  }catch(e){
    _adminToast('❌ خطأ: '+e.message,'error');
    if(btn){ btn.disabled=false; btn.textContent='تأكيد الاسترداد'; }
  }
};

// ── تفاصيل الطلب: معلومات الاسترداد + Timeline + Activity Log + Notes ──
window.mrfOpenOrderDetail = async function(orderId){
  var secret = mrfSecret();
  if(!secret) return;
  document.getElementById('mrf-detail-modal')&&document.getElementById('mrf-detail-modal').remove();
  var modal=document.createElement('div');
  modal.className='modal-bg show'; modal.id='mrf-detail-modal';
  modal.innerHTML='<div class="modal" style="max-width:640px">'+
    '<div class="modal-header"><h3>📦 تفاصيل الطلب</h3><button class="modal-close" onclick="this.closest(\'.modal-bg\').remove()">✕</button></div>'+
    '<div style="padding:20px;max-height:75vh;overflow-y:auto" id="mrf-detail-body"><div style="text-align:center;padding:40px;color:var(--muted)">جارٍ التحميل...</div></div></div>';
  document.body.appendChild(modal);

  try{
    const r = await fetch('/.netlify/functions/order-detail?orderId='+encodeURIComponent(orderId), {headers:{'x-admin-secret':secret}});
    const d = await r.json();
    var body = document.getElementById('mrf-detail-body');
    if(!r.ok){ body.innerHTML='<div style="color:#ef4444;text-align:center;padding:20px">'+(d.error||'خطأ')+'</div>'; return; }
    mrfRenderOrderDetail(d);
  }catch(e){
    document.getElementById('mrf-detail-body').innerHTML='<div style="color:#ef4444;text-align:center;padding:20px">خطأ: '+e.message+'</div>';
  }
};

function mrfRenderOrderDetail(d){
  var order=d.order, refunds=d.refunds||[], timeline=d.timeline||[], activity=d.activity||[], notes=d.notes||[], summary=d.summary||{}, eligibility=d.eligibility||{}, risk=d.risk||{};
  var body = document.getElementById('mrf-detail-body');
  if(!body) return;

  var badges = '';
  if(risk.highRisk) badges += '<span class="abadge" style="background:rgba(239,68,68,.12);color:#ef4444;margin-inline-end:6px">⚠ عميل عالي المخاطر ('+risk.count+' استرداد)</span>';
  if(eligibility.codesDelivered) badges += '<span class="abadge" style="background:rgba(245,158,11,.12);color:#f59e0b;margin-inline-end:6px">🔑 تم تسليم كود</span>';
  if(eligibility.withinWindow===false) badges += '<span class="abadge" style="background:rgba(239,68,68,.12);color:#ef4444;margin-inline-end:6px">⏰ خارج نافذة الاسترداد</span>';
  if(!badges) badges = '<span class="abadge" style="background:rgba(34,197,94,.12);color:#22c55e">✅ مؤهل للاسترداد بدون تحفظات</span>';

  var refundCards = refunds.length ? refunds.map(function(rf){
    var st = MRF_STATUS_AR[rf.status]||{l:rf.status,c:'#aaa',d:'⚪'};
    return '<div style="background:var(--d3);border-radius:10px;padding:14px;margin-bottom:10px;font-size:.8rem">'+
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">'+
        '<span style="font-weight:700;color:var(--gold)">Refund ID: '+rf.refundId+'</span>'+
        '<span style="color:'+st.c+';font-weight:700">'+st.d+' '+st.l+'</span></div>'+
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;color:var(--muted)">'+
        '<div>المبلغ: <b style="color:var(--txt)">'+(parseFloat(rf.refundAmount)||0).toFixed(3)+' '+(rf.currency||'')+'</b></div>'+
        '<div>النوع: <b style="color:var(--txt)">'+(rf.refundType==='partial'?'جزئي':'كامل')+'</b></div>'+
        '<div>السبب: <b style="color:var(--txt)">'+(MRF_REASON_AR[rf.reason]||rf.reason||'—')+'</b></div>'+
        '<div>بواسطة: <b style="color:var(--txt)">'+(rf.requestedBy||'—')+'</b></div>'+
        '<div>التاريخ: <b style="color:var(--txt)">'+(rf.completedAt?new Date(rf.completedAt).toLocaleString('ar-BH',{dateStyle:'short',timeStyle:'short'}):'—')+'</b></div>'+
        '<div>PayPal Txn: <b style="color:var(--txt);font-family:monospace">'+((rf.paypalRefundId||'—').slice(0,16))+'</b></div></div>'+
      (rf.adminNote?'<div style="margin-top:8px;padding-top:8px;border-top:1px solid rgba(255,255,255,.06);color:var(--muted);font-size:.75rem">📝 '+rf.adminNote+'</div>':'')+
    '</div>';
  }).join('') : '<div style="color:var(--muted);font-size:.82rem;padding:8px 0">لا توجد عمليات استرداد لهذا الطلب</div>';

  var historyTotals = refunds.length ? '<div style="display:flex;gap:14px;margin-top:10px;font-size:.82rem;flex-wrap:wrap">'+
    '<div>إجمالي المدفوع: <b style="color:var(--gold)">'+summary.totalPaid+' '+(order.currency||'')+'</b></div>'+
    '<div>المُسترَدّ: <b style="color:#ef4444">'+summary.totalRefunded+' '+(order.currency||'')+'</b></div>'+
    '<div>المتبقي: <b style="color:#22c55e">'+summary.remaining+' '+(order.currency||'')+'</b></div></div>' : '';

  var timelineHtml = timeline.length ? timeline.map(function(t,i){
    return '<div style="display:flex;gap:10px;align-items:flex-start">'+
      '<div style="display:flex;flex-direction:column;align-items:center"><div style="width:8px;height:8px;border-radius:50%;background:var(--gold)"></div>'+
      (i<timeline.length-1?'<div style="width:2px;flex:1;background:rgba(255,255,255,.1);min-height:18px"></div>':'')+'</div>'+
      '<div style="padding-bottom:14px"><div style="font-size:.82rem;font-weight:700">'+t.label+'</div>'+
      '<div style="font-size:.72rem;color:var(--muted)">'+(t.at?new Date(t.at).toLocaleString('ar-BH',{dateStyle:'short',timeStyle:'short'}):'')+'</div></div></div>';
  }).join('') : '<div style="color:var(--muted);font-size:.82rem">لا يوجد سجل زمني بعد</div>';

  var activityHtml = activity.length ? activity.map(function(a){
    return '<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.05);font-size:.78rem">'+
      '<span>'+(a.admin||'—')+' — <b>'+(a.action||'')+'</b>'+(a.amount?(' — '+a.amount+' '+(a.currency||'')):'')+'</span>'+
      '<span style="color:var(--muted)">'+(a.at?new Date(a.at).toLocaleString('ar-BH',{dateStyle:'short',timeStyle:'short'}):'')+'</span></div>';
  }).join('') : '<div style="color:var(--muted);font-size:.82rem">لا يوجد نشاط مسجّل</div>';

  var notesHtml = notes.length ? notes.map(function(n){
    return '<div style="background:var(--d3);border-radius:8px;padding:10px 12px;margin-bottom:8px;font-size:.8rem">'+
      '<div>'+n.note+'</div><div style="color:var(--muted);font-size:.7rem;margin-top:4px">'+(n.author||'admin')+' · '+(n.at?new Date(n.at).toLocaleString('ar-BH',{dateStyle:'short',timeStyle:'short'}):'')+'</div></div>';
  }).join('') : '<div style="color:var(--muted);font-size:.82rem">لا توجد ملاحظات</div>';

  var receiptBtn = '';
  if(refunds.length){
    window._mrfReceiptData = window._mrfReceiptData || {};
    window._mrfReceiptData[order.id] = { order: order, refund: refunds[0], summary: summary };
    receiptBtn = '<button class="admin-btn-secondary" style="width:100%;margin-top:14px;padding:10px;border-radius:10px" onclick="mrfPrintReceipt(\''+order.id+'\')">🖨 طباعة إيصال الاسترداد</button>';
  }

  body.innerHTML = '<div style="margin-bottom:14px">'+badges+'</div>'+
    '<div style="font-weight:900;color:var(--gold);margin-bottom:10px">💳 معلومات الاسترداد</div>'+refundCards+historyTotals+
    '<div style="font-weight:900;color:var(--gold);margin:20px 0 10px">🕒 السجل الزمني</div><div>'+timelineHtml+'</div>'+
    '<div style="font-weight:900;color:var(--gold);margin:20px 0 10px">📋 سجل النشاط</div><div>'+activityHtml+'</div>'+
    '<div style="font-weight:900;color:var(--gold);margin:20px 0 10px">📝 ملاحظات (داخلية — لا تظهر للعميل)</div><div>'+notesHtml+'</div>'+
    '<div style="display:flex;gap:8px;margin-top:8px"><input class="form-input" id="mrf-new-note" placeholder="أضف ملاحظة..." style="flex:1">'+
    '<button class="admin-btn-secondary" style="padding:10px 16px;border-radius:10px" onclick="mrfSubmitNote(\''+order.id+'\')">➕ إضافة</button></div>'+
    receiptBtn;
}

// ── إيصال استرداد قابل للطباعة (بديل PDF خفيف — يعتمد على طباعة المتصفح) ──
window.mrfPrintReceipt = function(orderId){
  var data = (window._mrfReceiptData||{})[orderId];
  if(!data) return;
  var o = data.order, rf = data.refund, s = data.summary;
  var w = window.open('', '_blank', 'width=480,height=700');
  if(!w) { _adminToast('يرجى السماح بالنوافذ المنبثقة للطباعة','error'); return; }
  w.document.write('<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="UTF-8"><title>إيصال استرداد '+(rf.refundId||'')+'</title>'+
    '<style>body{font-family:Tahoma,Arial,sans-serif;padding:30px;color:#111}h1{font-size:1.3rem;border-bottom:2px solid #f5c842;padding-bottom:10px}'+
    'table{width:100%;border-collapse:collapse;margin-top:16px}td{padding:8px 4px;border-bottom:1px solid #eee;font-size:.92rem}td:first-child{color:#666;width:45%}'+
    '.tot{font-weight:900;font-size:1.05rem;color:#111}@media print{button{display:none}}</style></head><body>'+
    '<h1>🔄 إيصال استرداد — نكستور</h1>'+
    '<table>'+
      '<tr><td>رقم الطلب</td><td>'+(o.id||'')+'</td></tr>'+
      '<tr><td>العميل</td><td>'+(o.email||'')+'</td></tr>'+
      '<tr><td>رقم الاسترداد</td><td>'+(rf.refundId||'')+'</td></tr>'+
      '<tr><td>PayPal Refund ID</td><td>'+(rf.paypalRefundId||'—')+'</td></tr>'+
      '<tr><td>نوع الاسترداد</td><td>'+(rf.refundType==='partial'?'جزئي':'كامل')+'</td></tr>'+
      '<tr><td>السبب</td><td>'+(rf.reason||'—')+'</td></tr>'+
      '<tr><td>المبلغ المُسترَدّ</td><td class="tot">'+(parseFloat(rf.refundAmount)||0).toFixed(3)+' '+(rf.currency||'')+'</td></tr>'+
      '<tr><td>إجمالي المدفوع</td><td>'+(s.totalPaid||0)+' '+(o.currency||'')+'</td></tr>'+
      '<tr><td>المتبقي</td><td>'+(s.remaining||0)+' '+(o.currency||'')+'</td></tr>'+
      '<tr><td>التاريخ</td><td>'+(rf.completedAt?new Date(rf.completedAt).toLocaleString('ar-BH'):'')+'</td></tr>'+
    '</table>'+
    '<button onclick="window.print()" style="margin-top:24px;padding:10px 20px;background:#f5c842;border:none;border-radius:8px;cursor:pointer;font-weight:800">🖨 طباعة</button>'+
    '</body></html>');
  w.document.close();
};

window.mrfSubmitNote = async function(orderId){
  var secret = sessionStorage.getItem('nx_admin_secret')||'';
  var input = document.getElementById('mrf-new-note');
  var note = input?input.value.trim():'';
  if(!note) return;
  try{
    const r = await fetch('/.netlify/functions/add-order-note', {
      method:'POST', headers:{'Content-Type':'application/json','x-admin-secret':secret},
      body: JSON.stringify({orderId, note, author:'admin'})
    });
    const d = await r.json();
    if(r.ok && d.success){ _adminToast('✅ تمت إضافة الملاحظة','success'); mrfOpenOrderDetail(orderId); }
    else { _adminToast('❌ '+(d.error||'فشل الإضافة'),'error'); }
  }catch(e){ _adminToast('❌ خطأ: '+e.message,'error'); }
};

// ── قسم "الاسترداد" المستقل: التحليلات + السجل الكامل ──
var _mrfListAll = [];

window.loadRefundsSectionMain = async function(){
  var secret = mrfSecret();
  if(!secret) return;
  mrfqRequestNotifPermission();
  await Promise.all([mrfLoadAnalytics(), loadRefundsListMain(), mrfLoadAlerts(), mrfLoadRequests(), mrfLoadAdminsList()]);
};

async function mrfLoadAnalytics(){
  var secret = sessionStorage.getItem('nx_admin_secret')||'';
  if(!secret) return;
  try{
    const r = await fetch('/.netlify/functions/admin-stats?refunds=1', {headers:{'x-admin-secret':secret}});
    const s = await r.json().catch(function(){ return {}; });
    if(!r.ok || s.error) throw new Error(s.error || ('HTTP '+r.status));
    document.getElementById('mrf-today-count').textContent = s.todayCount ?? '—';
    document.getElementById('mrf-month-count').textContent = s.monthCount ?? '—';
    document.getElementById('mrf-total').textContent = (s.totalRefunded??0).toFixed(3)+' د.ب';
    document.getElementById('mrf-rate').textContent = (s.refundRate??0)+'%';
    document.getElementById('mrf-avg').textContent = (s.averageRefund??0).toFixed(3)+' د.ب';
    document.getElementById('mrf-top-reason').textContent = MRF_REASON_AR[s.topReason]||s.topReason||'—';
  }catch(e){
    console.error('[mrfLoadAnalytics:refunds]', e);
    ['mrf-today-count','mrf-month-count','mrf-total','mrf-rate','mrf-avg','mrf-top-reason'].forEach(function(id){
      var el = document.getElementById(id); if(el) el.textContent = '⚠️ خطأ';
    });
  }

  // ── التحليلات الشاملة (قُمع الطلبات الكامل) ──
  try{
    const r2 = await fetch('/.netlify/functions/admin-stats?refundFunnel=1', {headers:{'x-admin-secret':secret}});
    const f = await r2.json().catch(function(){ return null; });
    if(!r2.ok || !f || f.error) throw new Error((f&&f.error) || ('HTTP '+r2.status));
    document.getElementById('mrf-approval-rate').textContent = (f.approvalRate??0)+'%';
    document.getElementById('mrf-rejection-rate').textContent = (f.rejectionRate??0)+'%';
    document.getElementById('mrf-avg-process-time').textContent = (f.avgProcessingHours??0)+' ساعة';
    document.getElementById('mrf-total-requests').textContent = f.totalRequests??'—';

    document.getElementById('mrf-top-reasons-list').innerHTML = (f.topReasons||[]).map(function(x){
      return '<div style="display:flex;justify-content:space-between;padding:3px 0;border-bottom:1px solid rgba(255,255,255,.05)"><span>'+(MRF_REASON_AR[x.reason]||x.reason)+'</span><span style="color:var(--gold);font-weight:700">'+x.count+'</span></div>';
    }).join('') || '<div style="color:var(--muted)">لا توجد بيانات</div>';

    document.getElementById('mrf-top-countries-list').innerHTML = (f.topCountries||[]).map(function(x){
      return '<div style="display:flex;justify-content:space-between;padding:3px 0;border-bottom:1px solid rgba(255,255,255,.05)"><span>'+x.country+'</span><span style="color:var(--gold);font-weight:700">'+x.count+'</span></div>';
    }).join('') || '<div style="color:var(--muted)">لا توجد بيانات كافية</div>';

    document.getElementById('mrf-payment-methods-list').innerHTML = (f.topPaymentMethods||[]).map(function(x){
      return '<span style="display:inline-block;background:var(--d3);border-radius:20px;padding:5px 14px;margin:0 6px 6px 0"><b style="color:var(--gold)">'+x.method+'</b>: '+x.count+'</span>';
    }).join('') || '<div style="color:var(--muted)">لا توجد بيانات</div>';

    var losses = f.monthlyLosses||[];
    var maxLoss = Math.max(1, ...losses.map(function(x){return x.total;}));
    document.getElementById('mrf-monthly-losses-chart').innerHTML = losses.map(function(x){
      var h = Math.max(4, Math.round((x.total/maxLoss)*70));
      return '<div style="flex:1;text-align:center"><div style="background:linear-gradient(180deg,var(--gold),rgba(245,200,66,.3));border-radius:4px 4px 0 0;height:'+h+'px" title="'+x.total+'"></div><div style="font-size:.62rem;color:var(--muted);margin-top:3px">'+x.month.slice(5)+'</div></div>';
    }).join('') || '<div style="color:var(--muted);font-size:.8rem">لا توجد بيانات كافية بعد</div>';
  }catch(e){
    console.error('[mrfLoadAnalytics:funnel]', e);
    ['mrf-approval-rate','mrf-rejection-rate','mrf-avg-process-time','mrf-total-requests'].forEach(function(id){
      var el = document.getElementById(id); if(el) el.textContent = '⚠️';
    });
    var msg = '<div style="color:#ef4444">تعذّر التحميل: '+mrfEsc(e.message||'')+'</div>';
    var elR = document.getElementById('mrf-top-reasons-list'); if(elR) elR.innerHTML = msg;
    var elC = document.getElementById('mrf-top-countries-list'); if(elC) elC.innerHTML = msg;
  }
}

// ── تنبيهات ذكية: منتجات بنسبة استرداد مرتفعة ─────────────────
async function mrfLoadAlerts(){
  var secret = sessionStorage.getItem('nx_admin_secret')||'';
  if(!secret) return;
  var box = document.getElementById('mrf-alerts-box');
  if(!box) return;
  try{
    const r = await fetch('/.netlify/functions/admin-stats?refundAlerts=1&threshold=15', {headers:{'x-admin-secret':secret}});
    const d = await r.json();
    if(!d.flagged || !d.flagged.length){ box.style.display='none'; box.innerHTML=''; return; }
    box.style.display='block';
    box.innerHTML = '<div class="acard" style="border:1px solid rgba(239,68,68,.3);background:rgba(239,68,68,.05)">'+
      '<div style="font-weight:900;color:#ef4444;margin-bottom:10px">⚠ تنبيه: منتجات بنسبة استرداد مرتفعة (≥ '+d.threshold+'%)</div>'+
      d.flagged.map(function(f){
        return '<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.05);font-size:.85rem">'+
          '<span>'+f.product+'</span><span style="color:#ef4444;font-weight:800">'+f.rate+'% ('+f.refundCount+' من '+f.orderCount+')</span></div>';
      }).join('')+
      '</div>';
  }catch(e){}
}

// ── طلبات استرداد العملاء الذاتية (بانتظار المراجعة) ──────────
var _mrfRequestsAll = [];
var _mrfRequestsAllFull = [];
var MRF_STATUS_META = {
  new:               { label:'جديد',               color:'#60a5fa' },
  waiting_customer:   { label:'بانتظار رد العميل',    color:'#f59e0b' },
  under_review:       { label:'قيد المراجعة',        color:'#a78bfa' },
  evidence_received:  { label:'تم استلام الأدلة',     color:'#2dd4bf' },
  approved:           { label:'تمت الموافقة',        color:'#4ade80' },
  refund_processing:  { label:'جارٍ تنفيذ الاسترداد',  color:'#facc15' },
  refund_completed:   { label:'تم الاسترداد',        color:'#22c55e' },
  rejected:           { label:'مرفوض',               color:'#ef4444' },
  closed:             { label:'مغلق',                color:'#6b7280' },
  pending_review:     { label:'جديد',               color:'#60a5fa' },
};
// ── تحديث مشترك لعدد طلبات الاسترداد المعلّقة — يظهر بتبويب الاسترداد، تبويب الطلبات، والشارة العلوية ──
var _mrfqSeenIds = null;
function mrfqNotifyNewRequests(current){
  if(_mrfqSeenIds === null){
    // أول تحميل — بس نسجّل الموجود، بدون إشعارات (تفادي إزعاج عند فتح الصفحة أول مرة)
    _mrfqSeenIds = new Set(current.map(function(r){ return r.requestId; }));
    return;
  }
  var fresh = current.filter(function(r){ return !_mrfqSeenIds.has(r.requestId); });
  fresh.forEach(function(rq){
    _mrfqSeenIds.add(rq.requestId);
    var isHighValue = Number(rq.amount||0) >= 20;
    var isUrgent = rq.riskFlag || isHighValue;
    var msg = (isUrgent?'🚨 ':'🔔 ')+'طلب استرداد جديد'+(isHighValue?' (قيمة عالية: '+rq.amount+' '+rq.currency+')':'')+' — '+rq.orderId;
    _adminToast(msg, isUrgent?'error':'info');
    if(typeof Notification!=='undefined' && Notification.permission==='granted'){
      try{ new Notification('نكستور — طلب استرداد جديد', {body: rq.orderId+' — '+rq.email, icon:'/logo.png'}); }catch(e){}
    }
  });
}
window.mrfqRequestNotifPermission = function(){
  if(typeof Notification!=='undefined' && Notification.permission==='default') Notification.requestPermission();
};

async function mrfRefreshPendingCount(){
  var secret = sessionStorage.getItem('nx_admin_secret')||'';
  if(!secret) return _mrfRequestsAll||[];
  var OPEN_STATUSES = ['new','waiting_customer','under_review','evidence_received','pending_review'];
  const r = await fetch('/.netlify/functions/admin-stats?refundRequests=1&limit=200', {headers:{'x-admin-secret':secret}});
  const d = await r.json().catch(function(){ return {}; });
  if(!r.ok || d.error){ throw new Error(d.error || ('HTTP '+r.status+' من admin-stats')); }
  _mrfRequestsAllFull = d.requests||[]; // كل الطلبات (لأرشيف/بحث لاحقاً)
  _mrfRequestsAll = _mrfRequestsAllFull.filter(function(rq){ return OPEN_STATUSES.includes(rq.status); });

  mrfqNotifyNewRequests(_mrfRequestsAll);

  var count = _mrfRequestsAll.length;

  // شارة داخل تبويب الاسترداد
  var badge = document.getElementById('mrf-req-count-badge');
  if(badge) badge.textContent = count + ' بانتظار المراجعة';

  // شارة على زر تبويب "🔄 الاسترداد" نفسه (تظهر بدون الحاجة لفتح التبويب)
  var tabBtn = document.querySelector('button[onclick*="atab-refunds"]');
  if(tabBtn){
    var tb = document.getElementById('mrf-tab-badge');
    if(count>0){
      if(!tb){
        tb = document.createElement('span');
        tb.id = 'mrf-tab-badge';
        tb.style.cssText = 'background:#fff;color:#ef4444;font-size:.62rem;font-weight:900;padding:1px 6px;border-radius:10px;margin-left:5px;vertical-align:middle';
        tabBtn.appendChild(tb);
      }
      tb.textContent = count;
    } else if(tb){ tb.remove(); }
  }

  // بطاقة إحصائية بتبويب الطلبات
  var statCard = document.getElementById('orders-refund-req-stat');
  if(statCard){
    var val = statCard.querySelector('div');
    if(val) val.textContent = count;
  }

  return _mrfRequestsAll;
}

// ── تمييز صفوف الطلبات اللي عليها طلب استرداد معلّق داخل جدول "الطلبات" ──
async function mrfMarkOrdersWithPendingRequests(){
  var reqs;
  try{ reqs = await mrfRefreshPendingCount(); }catch(e){ console.error('[mrfMarkOrdersWithPendingRequests]', e.message); return; }
  reqs.forEach(function(rq){
    var row = document.querySelector('tr[data-order-id="'+rq.orderId+'"]');
    if(row && !row.querySelector('.mrf-pending-badge')){
      row.style.background = 'rgba(239,68,68,.07)';
      var firstCell = row.querySelector('td');
      if(firstCell){
        var tag = document.createElement('div');
        tag.className = 'mrf-pending-badge';
        tag.style.cssText = 'background:#ef4444;color:#fff;font-size:.6rem;font-weight:800;padding:2px 6px;border-radius:6px;margin-top:4px;display:inline-block;white-space:nowrap';
        tag.textContent = '🔔 طلب استرداد';
        firstCell.appendChild(tag);
      }
    }
  });
}

// ── تحديث تلقائي لعدد طلبات الاسترداد المعلّقة — فقط لو جلسة أدمن فعلية (مو لكل زوار الموقع) ──
if (typeof window !== 'undefined') {
  window.addEventListener('load', function(){
    if (!sessionStorage.getItem('nx_admin_secret')) return; // زائر عادي — ما فيه داعي حتى نحاول
    setTimeout(function(){ if (typeof mrfRefreshPendingCount === 'function') mrfRefreshPendingCount().catch(function(e){ console.error('[mrfRefreshPendingCount:auto]', e.message); }); }, 1500);
    setInterval(function(){
      if (!sessionStorage.getItem('nx_admin_secret')) return; // خرج الأدمن من الجلسة أثناء التصفح
      if (typeof mrfRefreshPendingCount === 'function') mrfRefreshPendingCount().catch(function(e){ console.error('[mrfRefreshPendingCount:auto]', e.message); });
    }, 90000);
  });
}

var MRFQ_FILTERS = [
  {id:'all', label:'الكل'},
  {id:'today', label:'اليوم'},
  {id:'yesterday', label:'أمس'},
  {id:'week', label:'هذا الأسبوع'},
  {id:'month', label:'هذا الشهر'},
  {id:'high_value', label:'💰 قيمة عالية'},
  {id:'fraud_risk', label:'⚠️ مخاطر عالية'},
];
var _mrfqActiveFilter = 'all';

function mrfqRenderChips(){
  var box = document.getElementById('mrfq-filter-chips');
  if(!box) return;
  box.innerHTML = MRFQ_FILTERS.map(function(f){
    var active = f.id===_mrfqActiveFilter;
    return '<button onclick="mrfqSetFilter(\''+f.id+'\')" style="padding:6px 14px;border-radius:20px;font-size:.76rem;font-weight:700;cursor:pointer;background:'+(active?'var(--gold)':'var(--d3)')+';color:'+(active?'#0a0a0f':'var(--txt)')+';border:1px solid '+(active?'var(--gold)':'rgba(255,255,255,.1)')+'">'+f.label+'</button>';
  }).join('');
}
window.mrfqSetFilter = function(id){ _mrfqActiveFilter = id; mrfqApplyFilters(); };

window.mrfqApplyFilters = function(){
  var q = (document.getElementById('mrfq-search')||{}).value||'';
  mrfRenderRequestsList(q, _mrfqActiveFilter);
};

function mrfqMatchesFilter(rq, filter){
  var now = new Date(), created = new Date(rq.createdAt);
  if(filter==='today') return created.toDateString()===now.toDateString();
  if(filter==='yesterday'){ var y=new Date(now); y.setDate(y.getDate()-1); return created.toDateString()===y.toDateString(); }
  if(filter==='week'){ var w=new Date(now); w.setDate(w.getDate()-7); return created>=w; }
  if(filter==='month'){ var m=new Date(now); m.setMonth(m.getMonth()-1); return created>=m; }
  if(filter==='high_value') return Number(rq.amount||0) >= 20; // عتبة "قيمة عالية" — قابلة للتعديل
  if(filter==='fraud_risk') return !!rq.riskFlag;
  return true; // 'all'
}

function mrfRenderRequestsList(query, filter){
  var list = document.getElementById('mrf-requests-list');
  if(!list) return;
  var q = (query||'').trim().toLowerCase();
  var items = _mrfRequestsAll.filter(function(rq){
    if(filter && filter!=='all' && !mrfqMatchesFilter(rq, filter)) return false;
    if(q){
      var hay = ((rq.orderId||'')+' '+(rq.email||'')+' '+(rq.reason||'')+' '+(rq.details||'')).toLowerCase();
      if(!hay.includes(q)) return false;
    }
    return true;
  });
  if(!items.length){ list.innerHTML='<div style="text-align:center;padding:16px;color:var(--muted);font-size:.85rem">لا توجد نتائج مطابقة</div>'; return; }
  list.innerHTML = items.map(function(rq){
    var sm = MRF_STATUS_META[rq.status] || {label:rq.status, color:'#888'};
    return '<div style="background:var(--d3);border-radius:10px;padding:14px;margin-bottom:10px;font-size:.82rem">'+
      '<div style="cursor:pointer" onclick="mrfOpenRefundDetail(\''+rq.requestId+'\')">'+
        '<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px">'+
          '<span style="font-family:monospace;color:var(--gold);font-weight:700">'+rq.orderId+'</span>'+
          '<span style="background:'+sm.color+'22;color:'+sm.color+';border:1px solid '+sm.color+'55;border-radius:20px;padding:2px 10px;font-size:.72rem;font-weight:700">'+sm.label+'</span>'+
          '<span style="color:var(--muted)">'+(rq.amount||0).toFixed(3)+' '+(rq.currency||'')+'</span>'+
        '</div>'+
        '<div style="color:var(--muted);margin-bottom:6px">'+rq.email+' — '+(MRF_REASON_AR[rq.reason]||rq.reason)+(rq.details?(' — "'+rq.details.slice(0,80)+'"'):'')+'</div>'+
        (rq.riskFlag?'<div style="color:#ef4444;font-size:.75rem;margin-bottom:6px">⚠ عميل عالي المخاطر (طلبات استرداد متكررة)</div>':'')+
        (rq.codesDelivered?'<div style="color:#f59e0b;font-size:.75rem;margin-bottom:6px">🔑 تم تسليم كود لهذا الطلب</div>':'')+
      '</div>'+
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">'+
        mrfQuickBtn('📂 التفاصيل', "mrfOpenRefundDetail('"+rq.requestId+"')")+
        (['new','waiting_customer','under_review','evidence_received','pending_review'].includes(rq.status) ? (
          mrfQuickBtn('✅', "mrfQuickApprove('"+rq.requestId+"')", '#22c55e') +
          mrfQuickBtn('❌', "mrfQuickReject('"+rq.requestId+"')", '#ef4444') +
          mrfQuickBtn('📋', "mrfRequestInfo('"+rq.requestId+"')", '#f59e0b')
        ) : '')+
        mrfQuickBtn('📋 نسخ الرقم', "mrfCopyOrderId('"+rq.orderId+"')")+
      '</div>'+
    '</div>';
  }).join('');
}
function mrfQuickBtn(label, onclick, color){
  return '<button class="admin-btn-secondary" style="padding:6px 10px;border-radius:7px;font-size:.74rem'+(color?';color:'+color+';border-color:'+color+'55':'')+'" onclick="event.stopPropagation();'+onclick+'">'+label+'</button>';
}
window.mrfCopyOrderId = function(orderId){
  navigator.clipboard.writeText(orderId).then(function(){ _adminToast('📋 تم نسخ رقم الطلب','success'); });
};
var _mrfInFlight = {};
window.mrfQuickApprove = async function(requestId){
  if(_mrfInFlight[requestId]) return; // منع تكرار الإرسال (كان يسبب 409 بالضغط المزدوج)
  if(!confirm('موافقة سريعة (استرداد كامل 100٪)؟ لمزيد من الخيارات افتح التفاصيل.')) return;
  _mrfInFlight[requestId] = true;
  var secret = sessionStorage.getItem('nx_admin_secret')||'';
  try{
    const r = await fetch('/.netlify/functions/refund-request-review', {
      method:'POST', headers:{'Content-Type':'application/json','x-admin-secret':secret},
      body: JSON.stringify({ requestId, action:'approve', resolutionType:'refund', percentage:100 })
    });
    const d = await r.json().catch(function(){ return {}; });
    if(r.status===428){ _adminToast('🔒 المبلغ يحتاج موافقة مزدوجة — افتح التفاصيل لإدخال كلمة المرور','error'); return; }
    if(r.ok){ _adminToast('✅ تمت الموافقة','success'); mrfLoadRequests(); }
    else { _adminToast('❌ '+(r.status===409?'الطلب اتغيّرت حالته بالفعل — '+(d.error||''):(d.error||'فشل')),'error'); mrfLoadRequests(); }
  }catch(e){ _adminToast('❌ خطأ بالاتصال: '+e.message,'error'); }
  finally{ delete _mrfInFlight[requestId]; }
};
window.mrfQuickReject = async function(requestId){
  if(_mrfInFlight[requestId]) return; // منع تكرار الإرسال (كان يسبب 409 بالضغط المزدوج)
  var note = prompt('سبب الرفض (اختياري):','')||'';
  if(!confirm('تأكيد رفض الطلب؟')) return;
  _mrfInFlight[requestId] = true;
  var secret = sessionStorage.getItem('nx_admin_secret')||'';
  try{
    const r = await fetch('/.netlify/functions/refund-request-review', {
      method:'POST', headers:{'Content-Type':'application/json','x-admin-secret':secret},
      body: JSON.stringify({ requestId, action:'reject', reviewNote:note })
    });
    const d = await r.json().catch(function(){ return {}; });
    if(r.ok){ _adminToast('❌ تم الرفض','success'); mrfLoadRequests(); }
    else { _adminToast('❌ '+(r.status===409?'الطلب اتغيّرت حالته بالفعل — '+(d.error||''):(d.error||'فشل الرفض')),'error'); mrfLoadRequests(); }
  }catch(e){ _adminToast('❌ خطأ بالاتصال: '+e.message,'error'); }
  finally{ delete _mrfInFlight[requestId]; }
};

async function mrfLoadRequests(){
  var secret = sessionStorage.getItem('nx_admin_secret')||'';
  if(!secret) return;
  var list = document.getElementById('mrf-requests-list');
  if(!list) return;
  try{
    await mrfRefreshPendingCount();
    mrfqRenderChips();
    if(!_mrfRequestsAll.length){ list.innerHTML='<div style="text-align:center;padding:16px;color:var(--muted);font-size:.85rem">لا توجد طلبات مفتوحة 🎉</div>'; return; }
    mrfRenderRequestsList((document.getElementById('mrfq-search')||{}).value||'', _mrfqActiveFilter);
  }catch(e){
    console.error('[mrfLoadRequests]', e);
    list.innerHTML = '<div style="text-align:center;padding:16px;color:#ef4444;font-size:.85rem">⚠️ تعذّر تحميل طلبات الاسترداد: '+mrfEsc(e.message||'خطأ غير معروف')+'</div>';
  }
}

// ═══════════════════════════════════════════════════════════════
// ── نافذة تفاصيل طلب الاسترداد الكاملة (Timeline + محادثة + ملفات) ──
// ═══════════════════════════════════════════════════════════════
var _mrfDetailCurrent = null;

window.mrfOpenRefundDetail = async function(requestId){
  var secret = sessionStorage.getItem('nx_admin_secret')||'';
  if(!secret) return;
  var modal = document.getElementById('mrf-detail-modal');
  var body  = document.getElementById('mrf-detail-body');
  if(!modal || !body) return;
  modal.style.display = 'flex';
  body.innerHTML = '<div style="text-align:center;padding:40px;color:var(--muted)">جارٍ التحميل…</div>';
  try{
    const [r, r2] = await Promise.all([
      fetch('/.netlify/functions/refund-request-detail?requestId='+encodeURIComponent(requestId), {headers:{'x-admin-secret':secret}}),
      fetch('/.netlify/functions/refund-ai-recommend?requestId='+encodeURIComponent(requestId), {headers:{'x-admin-secret':secret}}).catch(function(){return null;}),
    ]);
    const d = await r.json();
    if(!r.ok || !d.success){ body.innerHTML = '<div style="color:#ef4444;padding:20px">تعذّر تحميل التفاصيل: '+(d.error||'')+'</div>'; return; }
    if(r2 && r2.ok){ try{ d.ai = await r2.json(); }catch(e){} }
    _mrfDetailCurrent = d;
    mrfRenderRefundDetail(d);
  }catch(e){ body.innerHTML = '<div style="color:#ef4444;padding:20px">خطأ: '+e.message+'</div>'; }
};

window.mrfCloseDetail = function(){
  var modal = document.getElementById('mrf-detail-modal');
  if(modal) modal.style.display = 'none';
  _mrfDetailCurrent = null;
};

function mrfRenderRefundDetail(d){
  var rq = d.request, order = d.order||{}, hist = d.customerHistory||{};
  var sm = MRF_STATUS_META[rq.status] || {label:rq.status, color:'#888'};
  var body = document.getElementById('mrf-detail-body');

  var RESOLUTION_AR = {refund:'استرداد نقدي', replacement:'استبدال', store_credit:'رصيد بالمتجر', coupon:'كوبون خصم', support:'دعم فني'};

  var html = '';

  // ── رأس النافذة: رقم الطلب + الحالة ──
  html += '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:16px;padding-bottom:16px;border-bottom:1px solid rgba(255,255,255,.08)">'+
    '<div><div style="font-family:monospace;color:var(--gold);font-weight:700;font-size:1.05rem">'+rq.requestId+'</div><div style="color:var(--muted);font-size:.78rem">الطلب: '+rq.orderId+'</div></div>'+
    '<span style="background:'+sm.color+'22;color:'+sm.color+';border:1px solid '+sm.color+'55;border-radius:20px;padding:4px 14px;font-size:.8rem;font-weight:700">'+sm.label+'</span>'+
  '</div>';

  // ── معلومات العميل ──
  html += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:16px">';
  html += '<div style="background:var(--d3);border-radius:10px;padding:14px">'+
    '<div style="color:var(--gold);font-weight:700;margin-bottom:8px;font-size:.85rem">👤 معلومات العميل</div>'+
    mrfRow('الإيميل', rq.email) + mrfRow('واتساب/جهاز', rq.device||'—') + mrfRow('المتصفح', rq.browser||'—') +
    mrfRow('IP', rq.ip||'—') + mrfRow('الدولة', rq.country||'—') +
    '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px;padding-top:10px;border-top:1px solid rgba(255,255,255,.06)">'+
      mrfStat('الطلبات', hist.ordersCount) + mrfStat('الاستردادات', hist.refundsCount) + mrfStat('مكتملة', hist.completedCount) + mrfStat('ملغاة', hist.cancelledCount) +
      mrfStat('إجمالي الصرف', (hist.totalSpentBHD||0).toFixed(3)+' BHD') +
    '</div>'+
  '</div>';

  // ── معلومات الطلب والاسترداد ──
  html += '<div style="background:var(--d3);border-radius:10px;padding:14px">'+
    '<div style="color:var(--gold);font-weight:700;margin-bottom:8px;font-size:.85rem">🛍️ معلومات الطلب والاسترداد</div>'+
    mrfRow('المنتج', order.productName||'—') + mrfRow('طريقة الدفع', order.payMethod||'PayPal') +
    mrfRow('حالة الدفع', order.status||'—') + mrfRow('المبلغ', (rq.amount||0).toFixed(3)+' '+(rq.currency||'')) +
    mrfRow('السبب', MRF_REASON_AR[rq.reason]||rq.reason) + mrfRow('نوع الحل المطلوب', RESOLUTION_AR[rq.resolutionType]||'استرداد') +
    (rq.riskFlag?'<div style="color:#ef4444;font-size:.78rem;margin-top:6px">⚠ عميل عالي المخاطر</div>':'') +
    (rq.codesDelivered?'<div style="color:#f59e0b;font-size:.78rem;margin-top:6px">🔑 تم تسليم الكود مسبقاً</div>':'') +
  '</div>';
  html += '</div>';

  // ── درجة الاحتيال ──
  var fraud = d.fraud || {score:0, level:'low', reasons:[]};
  var fraudColor = fraud.level==='high' ? '#ef4444' : fraud.level==='medium' ? '#f59e0b' : '#22c55e';
  html += '<div style="background:var(--d3);border-radius:10px;padding:14px;margin-bottom:16px;border:1px solid '+fraudColor+'33">'+
    '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">'+
      '<span style="color:var(--gold);font-weight:700;font-size:.85rem">🕵️ درجة الاحتيال (Fraud Score)</span>'+
      '<span style="color:'+fraudColor+';font-weight:800;font-size:1.1rem">'+fraud.score+'%</span>'+
    '</div>'+
    '<div style="background:rgba(255,255,255,.08);border-radius:6px;height:6px;overflow:hidden;margin-bottom:8px">'+
      '<div style="background:'+fraudColor+';height:100%;width:'+fraud.score+'%"></div>'+
    '</div>'+
    '<ul style="margin:0;padding-inline-start:18px;font-size:.76rem;color:var(--muted)">'+
      fraud.reasons.map(function(r){ return '<li>'+mrfEsc(r)+'</li>'; }).join('')+
    '</ul>'+
  '</div>';

  // ── الملفات المرفقة ──
  if((rq.files||[]).length){
    html += '<div style="margin-bottom:16px"><div style="color:var(--gold);font-weight:700;margin-bottom:8px;font-size:.85rem">📎 الملفات المرفقة</div><div style="display:flex;gap:8px;flex-wrap:wrap">';
    rq.files.forEach(function(f){
      var isImg = /\.(jpg|jpeg|png|webp|gif)$/i.test(f.url);
      html += '<a href="'+f.url+'" target="_blank" style="display:block;width:80px;height:80px;border-radius:8px;overflow:hidden;background:var(--d3);border:1px solid rgba(255,255,255,.1)">'+
        (isImg ? '<img src="'+f.url+'" alt="مرفق" style="width:100%;height:100%;object-fit:cover">' : '<div style="display:flex;align-items:center;justify-content:center;height:100%;font-size:1.5rem">📄</div>')+
      '</a>';
    });
    html += '</div></div>';
  }

  // ── Timeline ──
  html += '<div style="margin-bottom:16px"><div style="color:var(--gold);font-weight:700;margin-bottom:8px;font-size:.85rem">🕓 السجل الزمني</div><div style="background:var(--d3);border-radius:10px;padding:14px;max-height:180px;overflow-y:auto">';
  (rq.timeline||[]).slice().reverse().forEach(function(ev){
    html += '<div style="display:flex;gap:10px;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.05);font-size:.78rem">'+
      '<span style="color:var(--muted);white-space:nowrap;font-family:monospace">'+mrfTime(ev.ts)+'</span>'+
      '<span>'+ev.event+(ev.actorName?' <span style="color:var(--muted)">— '+ev.actorName+'</span>':'')+'</span>'+
    '</div>';
  });
  html += '</div></div>';

  // ── المحادثة ──
  html += '<div style="margin-bottom:16px"><div style="color:var(--gold);font-weight:700;margin-bottom:8px;font-size:.85rem">💬 المحادثة</div><div id="mrf-chat-box" style="background:var(--d3);border-radius:10px;padding:14px;max-height:220px;overflow-y:auto;margin-bottom:8px">';
  if(!(rq.messages||[]).length){ html += '<div style="color:var(--muted);font-size:.8rem;text-align:center">لا توجد رسائل بعد</div>'; }
  (rq.messages||[]).forEach(function(m){
    var isAdmin = m.from === 'admin';
    html += '<div style="display:flex;'+(isAdmin?'justify-content:flex-end':'justify-content:flex-start')+';margin-bottom:8px">'+
      '<div style="max-width:75%;background:'+(isAdmin?'rgba(245,200,66,.12)':'rgba(255,255,255,.06)')+';border-radius:10px;padding:8px 12px;font-size:.8rem">'+
        '<div style="color:'+(isAdmin?'var(--gold)':'#60a5fa')+';font-weight:700;font-size:.72rem;margin-bottom:3px">'+(isAdmin?'🛠️ الأدمن':'👤 العميل')+' — '+mrfTime(m.ts)+'</div>'+
        '<div style="white-space:pre-wrap;word-wrap:break-word">'+mrfEsc(m.text)+'</div>'+
      '</div></div>';
  });
  html += '</div>';
  html += '<div style="display:flex;gap:8px">'+
    '<input id="mrf-chat-input" placeholder="اكتب رداً للعميل..." style="flex:1;background:var(--d3);border:1px solid rgba(255,255,255,.1);border-radius:8px;padding:8px 12px;color:var(--txt);font-size:.82rem">'+
    '<button class="admin-btn-secondary" style="padding:8px 12px;border-radius:8px" title="إرفاق ملف" onclick="document.getElementById(\'mrf-file-input\').click()">📎</button>'+
    '<input type="file" id="mrf-file-input" accept="image/*,video/*,.pdf,.zip" style="display:none" onchange="mrfUploadFile(\''+rq.requestId+'\',this.files[0])">'+
    '<button class="admin-btn-secondary" style="padding:8px 16px;border-radius:8px" onclick="mrfSendChat(\''+rq.requestId+'\')">إرسال</button>'+
  '</div></div>';

  // ── نموذج الموافقة (نوع الحل + نسبة الاسترداد) ──
  var openStatuses = ['new','waiting_customer','under_review','evidence_received','pending_review'];
  if(openStatuses.includes(rq.status)){
    if(d.ai && d.ai.success){
      var recAr = {approve:'موافقة ✅', reject:'رفض ❌', manual_review:'مراجعة يدوية 🤔'}[d.ai.recommendation]||d.ai.recommendation;
      var recColor = d.ai.recommendation==='approve' ? '#22c55e' : d.ai.recommendation==='reject' ? '#ef4444' : '#f59e0b';
      html += '<div style="background:var(--d3);border-radius:10px;padding:14px;margin-bottom:12px;border:1px solid '+recColor+'33">'+
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">'+
          '<span style="color:var(--gold);font-weight:700;font-size:.85rem">🤖 توصية آلية</span>'+
          '<span style="background:'+recColor+'22;color:'+recColor+';border-radius:20px;padding:3px 12px;font-size:.78rem;font-weight:700">'+recAr+' — ثقة '+d.ai.confidence+'٪</span>'+
        '</div>'+
        '<ul style="margin:0;padding-inline-start:18px;font-size:.76rem;color:var(--muted)">'+
          d.ai.reasons.map(function(r){ return '<li>'+mrfEsc(r)+'</li>'; }).join('')+
        '</ul>'+
        '<div style="color:var(--muted);font-size:.68rem;margin-top:8px;font-style:italic">⚠️ توصية استرشادية فقط بناءً على قواعد واضحة — القرار النهائي دايماً للأدمن</div>'+
      '</div>';
    }
    if(rq.ruleFlag === 'auto_approve_eligible'){
      html += '<div style="background:rgba(34,197,94,.08);border:1px solid rgba(34,197,94,.3);border-radius:8px;padding:10px;margin-bottom:12px;font-size:.78rem;color:#22c55e">💡 هذا الطلب يستوفي شروط القبول التلقائي (محرك القواعد) — يحتاج تأكيدك بضغطة واحدة</div>';
    }
    html += '<div style="background:var(--d3);border-radius:10px;padding:14px;margin-bottom:12px">'+
      '<div style="color:var(--gold);font-weight:700;margin-bottom:10px;font-size:.85rem">⚖️ اتخاذ قرار</div>'+
      '<div style="margin-bottom:10px"><label style="color:var(--muted);font-size:.76rem;display:block;margin-bottom:5px">نوع الحل</label>'+
        '<select id="mrf-resolution-select" style="width:100%;background:var(--d2);border:1px solid rgba(255,255,255,.1);border-radius:8px;padding:8px;color:var(--txt);font-size:.82rem">'+
          '<option value="refund"'+(rq.resolutionType==='refund'?' selected':'')+'>💰 استرداد نقدي</option>'+
          '<option value="replacement"'+(rq.resolutionType==='replacement'?' selected':'')+'>🔄 استبدال المنتج</option>'+
          '<option value="store_credit"'+(rq.resolutionType==='store_credit'?' selected':'')+'>🎁 رصيد بالمتجر</option>'+
          '<option value="coupon"'+(rq.resolutionType==='coupon'?' selected':'')+'>🏷️ كوبون خصم</option>'+
          '<option value="support"'+(rq.resolutionType==='support'?' selected':'')+'>🛠️ دعم فني (بدون استرداد)</option>'+
        '</select></div>'+
      '<div id="mrf-percentage-row" style="margin-bottom:10px">'+
        '<label style="color:var(--muted);font-size:.76rem;display:block;margin-bottom:5px">نسبة الاسترداد</label>'+
        '<div style="display:flex;gap:6px;flex-wrap:wrap">'+
          [10,25,50,75,100].map(function(p){
            return '<button type="button" class="mrf-pct-btn" data-pct="'+p+'" onclick="mrfSelectPct(this)" style="flex:1;min-width:50px;padding:8px 4px;border-radius:8px;font-size:.78rem;font-weight:700;cursor:pointer;background:'+(p===100?'rgba(245,200,66,.15)':'var(--d2)')+';color:'+(p===100?'var(--gold)':'var(--txt)')+';border:1px solid '+(p===100?'var(--gold)':'rgba(255,255,255,.1)')+'">'+p+'%</button>';
          }).join('')+
        '</div>'+
        '<div style="color:var(--muted);font-size:.72rem;margin-top:4px">المبلغ: <span id="mrf-pct-amount">'+(rq.amount||0).toFixed(3)+'</span> '+(rq.currency||'')+'</div>'+
      '</div>'+
      '<textarea id="mrf-review-note" placeholder="ملاحظة المراجعة (اختياري)..." style="width:100%;background:var(--d2);border:1px solid rgba(255,255,255,.1);border-radius:8px;padding:8px;color:var(--txt);font-size:.8rem;min-height:50px;margin-bottom:10px"></textarea>'+
      (rq.amount >= (d.approvalThreshold||500) ? (
        '<div style="background:rgba(239,68,68,.08);border:1px solid rgba(239,68,68,.3);border-radius:8px;padding:10px;margin-bottom:10px">'+
          '<div style="color:#ef4444;font-size:.78rem;font-weight:700;margin-bottom:6px">⚠️ المبلغ يتجاوز '+(d.approvalThreshold||500)+' '+(rq.currency||'')+' — يحتاج موافقة مزدوجة (كلمة مرور Super Admin)</div>'+
          '<input type="password" id="mrf-confirm-secret" placeholder="كلمة مرور Super Admin للتأكيد" style="width:100%;background:var(--d2);border:1px solid rgba(239,68,68,.3);border-radius:6px;padding:7px;color:var(--txt);font-size:.8rem">'+
        '</div>'
      ) : '')+
      '<div style="display:flex;gap:8px">'+
        mrfActionBtn('✅ موافقة وتنفيذ', 'rgba(34,197,94,.12)', '#22c55e', "mrfReviewRequest('"+rq.requestId+"','approve')")+
        mrfActionBtn('❌ رفض', 'rgba(239,68,68,.12)', '#ef4444', "mrfReviewRequest('"+rq.requestId+"','reject')")+
      '</div>'+
    '</div>';
  }

  // ── أزرار الإجراءات الثانوية ──
  html += '<div style="display:flex;gap:8px;flex-wrap:wrap;padding-top:12px;border-top:1px solid rgba(255,255,255,.08)">';
  if(openStatuses.includes(rq.status)){
    html += mrfActionBtn('📋 طلب معلومات إضافية', 'rgba(245,158,11,.12)', '#f59e0b', "mrfRequestInfo('"+rq.requestId+"')");
    if(rq.status !== 'under_review') html += mrfActionBtn('🔍 قيد المراجعة', 'rgba(167,139,250,.12)', '#a78bfa', "mrfSetStatus('"+rq.requestId+"','under_review')");
  }
  if(!['closed','refund_completed'].includes(rq.status)){
    html += mrfActionBtn('🔒 إغلاق الطلب', 'rgba(107,114,128,.12)', '#6b7280', "mrfSetStatus('"+rq.requestId+"','closed')");
  }
  html += '</div>';

  body.innerHTML = html;
  window._mrfSelectedPct = 100;
}

window.mrfSelectPct = function(btn){
  document.querySelectorAll('.mrf-pct-btn').forEach(function(b){
    b.style.background = 'var(--d2)'; b.style.color = 'var(--txt)'; b.style.borderColor = 'rgba(255,255,255,.1)';
  });
  btn.style.background = 'rgba(245,200,66,.15)'; btn.style.color = 'var(--gold)'; btn.style.borderColor = 'var(--gold)';
  window._mrfSelectedPct = Number(btn.dataset.pct);
  var rq = _mrfDetailCurrent && _mrfDetailCurrent.request;
  if(rq) document.getElementById('mrf-pct-amount').textContent = ((rq.amount||0) * window._mrfSelectedPct/100).toFixed(3);
};

function mrfRow(label, val){
  return '<div style="display:flex;justify-content:space-between;padding:3px 0;font-size:.8rem"><span style="color:var(--muted)">'+label+'</span><span>'+mrfEsc(String(val||'—'))+'</span></div>';
}
function mrfStat(label, val){
  return '<div style="text-align:center"><div style="font-weight:700;color:var(--gold)">'+val+'</div><div style="color:var(--muted);font-size:.68rem">'+label+'</div></div>';
}
function mrfActionBtn(label, bg, color, onclick){
  return '<button class="admin-btn-secondary" style="padding:8px 14px;border-radius:8px;font-size:.78rem;background:'+bg+';color:'+color+';border-color:'+color+'55" onclick="'+onclick+'">'+label+'</button>';
}
function mrfTime(iso){
  try{ return new Date(iso).toLocaleString('ar-BH',{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit'}); }catch(e){ return iso||''; }
}
function mrfEsc(s){
  var d = document.createElement('div'); d.textContent = s; return d.innerHTML;
}

window.mrfSendChat = async function(requestId){
  var input = document.getElementById('mrf-chat-input');
  var text = (input.value||'').trim();
  if(!text) return;
  var secret = sessionStorage.getItem('nx_admin_secret')||'';
  input.disabled = true;
  try{
    const r = await fetch('/.netlify/functions/refund-request-message', {
      method:'POST', headers:{'Content-Type':'application/json','x-admin-secret':secret},
      body: JSON.stringify({ requestId, actorType:'admin', action:'message', text })
    });
    const d = await r.json();
    if(r.ok && d.success){ input.value=''; mrfRenderRefundDetail({request:d.request, order:_mrfDetailCurrent.order, customerHistory:_mrfDetailCurrent.customerHistory}); mrfLoadRequests(); }
    else _adminToast('❌ '+(d.error||'فشل الإرسال'),'error');
  }catch(e){ _adminToast('❌ خطأ: '+e.message,'error'); }
  input.disabled = false;
};

window.mrfUploadFile = async function(requestId, file){
  if(!file) return;
  var secret = sessionStorage.getItem('nx_admin_secret')||'';
  _adminToast('⏳ جارٍ رفع الملف...','info');
  try{
    var isVideo = file.type.startsWith('video/');
    var resourceType = isVideo ? 'video' : (file.type==='application/pdf'||file.name.endsWith('.zip') ? 'raw' : 'image');
    var fd = new FormData();
    fd.append('file', file);
    fd.append('upload_preset', 'nextor_uploads');
    var upRes = await fetch('https://api.cloudinary.com/v1_1/dbjceyldd/'+resourceType+'/upload', { method:'POST', body: fd });
    var upData = await upRes.json();
    if(!upData.secure_url) throw new Error('فشل الرفع لـCloudinary');

    const r = await fetch('/.netlify/functions/refund-request-message', {
      method:'POST', headers:{'Content-Type':'application/json','x-admin-secret':secret},
      body: JSON.stringify({ requestId, actorType:'admin', action:'file', fileUrl: upData.secure_url, fileType: resourceType, fileName: file.name })
    });
    const d = await r.json();
    if(r.ok && d.success){ _adminToast('✅ تم رفع الملف','success'); mrfOpenRefundDetail(requestId); mrfLoadRequests(); }
    else _adminToast('❌ '+(d.error||'فشل التسجيل'),'error');
  }catch(e){ _adminToast('❌ خطأ: '+e.message,'error'); }
};

window.mrfRequestInfo = async function(requestId){
  var text = prompt('ما المعلومات الإضافية المطلوبة من العميل؟');
  if(!text || !text.trim()) return;
  var secret = sessionStorage.getItem('nx_admin_secret')||'';
  try{
    const r = await fetch('/.netlify/functions/refund-request-message', {
      method:'POST', headers:{'Content-Type':'application/json','x-admin-secret':secret},
      body: JSON.stringify({ requestId, actorType:'admin', action:'request_info', text: text.trim() })
    });
    const d = await r.json();
    if(r.ok && d.success){ _adminToast('📋 تم إرسال طلب المعلومات','success'); mrfOpenRefundDetail(requestId); mrfLoadRequests(); }
    else _adminToast('❌ '+(d.error||'فشل الإرسال'),'error');
  }catch(e){ _adminToast('❌ خطأ: '+e.message,'error'); }
};

window.mrfSetStatus = async function(requestId, status){
  if(!confirm('تأكيد تغيير الحالة؟')) return;
  var secret = sessionStorage.getItem('nx_admin_secret')||'';
  try{
    const r = await fetch('/.netlify/functions/refund-request-message', {
      method:'POST', headers:{'Content-Type':'application/json','x-admin-secret':secret},
      body: JSON.stringify({ requestId, actorType:'admin', action:'status', status })
    });
    const d = await r.json();
    if(r.ok && d.success){ _adminToast('✅ تم تحديث الحالة','success'); mrfOpenRefundDetail(requestId); mrfLoadRequests(); }
    else _adminToast('❌ '+(d.error||'فشل التحديث'),'error');
  }catch(e){ _adminToast('❌ خطأ: '+e.message,'error'); }
};

window.mrfReviewRequest = async function(requestId, action){
  var secret = sessionStorage.getItem('nx_admin_secret')||'';
  var noteEl = document.getElementById('mrf-review-note');
  var note = noteEl ? (noteEl.value||'').trim() : '';
  var resolutionSelect = document.getElementById('mrf-resolution-select');
  var resolutionType = resolutionSelect ? resolutionSelect.value : 'refund';
  var pct = window._mrfSelectedPct || 100;
  var confirmEl = document.getElementById('mrf-confirm-secret');
  var confirmSecret = confirmEl ? confirmEl.value : '';
  if(action==='reject' && !note){ note = prompt('سبب الرفض (اختياري):','') || ''; }
  var confirmMsg = action==='approve'
    ? (resolutionType==='refund' ? 'تأكيد الموافقة وتنفيذ استرداد '+pct+'٪؟' : 'تأكيد الموافقة بحل: '+resolutionSelect.options[resolutionSelect.selectedIndex].text+'؟')
    : 'تأكيد رفض الطلب؟';
  if(!confirm(confirmMsg)) return;
  try{
    const r = await fetch('/.netlify/functions/refund-request-review', {
      method:'POST', headers:{'Content-Type':'application/json','x-admin-secret':secret},
      body: JSON.stringify({ requestId, action, reviewNote:note, resolutionType, percentage: pct, confirmSecret })
    });
    const d = await r.json();
    if(r.status===428){
      _adminToast('🔒 المبلغ كبير — أدخل كلمة مرور Super Admin بالحقل الظاهر وأعد المحاولة','error');
      return;
    }
    if(r.ok && (d.success || d.status)){
      _adminToast(action==='approve' ? '✅ تمت الموافقة' : '❌ تم رفض الطلب','success');
      mrfLoadRequests(); mrfLoadAnalytics(); loadRefundsListMain();
      if(typeof renderAdminOrders==='function') renderAdminOrders();
      if(_mrfDetailCurrent && _mrfDetailCurrent.request && _mrfDetailCurrent.request.requestId===requestId) mrfOpenRefundDetail(requestId);
    } else {
      _adminToast('❌ '+(d.error||d.message||'فشل الإجراء'),'error');
    }
  }catch(e){ _adminToast('❌ خطأ: '+e.message,'error'); }
};

// ── إدارة رموز وصول المشرفين (RBAC) ────────────────────────────
async function mrfLoadAdminsList(){
  var secret = sessionStorage.getItem('nx_admin_secret')||'';
  var box = document.getElementById('mrf-admins-list');
  if(!secret || !box) return;
  try{
    const r = await fetch('/.netlify/functions/admin-manage?list=1', {headers:{'x-admin-secret':secret}});
    if(r.status===401){ box.innerHTML='<div style="color:var(--muted)">🔒 متاح لـ Super Admin فقط</div>'; return; }
    const d = await r.json();
    var admins = d.admins||[];
    if(!admins.length){ box.innerHTML='<div style="color:var(--muted);padding:8px 0">لا يوجد مشرفون بعد</div>'; return; }
    var ROLE_AR = {super_admin:'مسؤول رئيسي',manager:'مدير',support:'دعم',moderator:'مشرف'};
    box.innerHTML = admins.map(function(a){
      return '<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.05)">'+
        '<div><b>'+a.email+'</b> <span style="color:var(--muted)">— '+(ROLE_AR[a.role]||a.role)+'</span> '+(a.active?'<span style="color:#22c55e">●</span>':'<span style="color:#ef4444">●</span>')+'</div>'+
        '<div style="display:flex;gap:6px">'+
          '<button onclick="mrfRegenAdminToken(\''+a.id+'\')" title="توليد رمز جديد" style="background:rgba(96,165,250,.1);border:1px solid rgba(96,165,250,.25);color:#60a5fa;padding:4px 8px;border-radius:6px;cursor:pointer;font-size:.7rem">🔄</button>'+
          '<button onclick="mrfDeleteAdminToken(\''+a.id+'\')" title="حذف" style="background:rgba(239,68,68,.1);border:1px solid rgba(239,68,68,.25);color:#ef4444;padding:4px 8px;border-radius:6px;cursor:pointer;font-size:.7rem">🗑️</button>'+
        '</div></div>';
    }).join('');
  }catch(e){ box.innerHTML='<div style="color:var(--muted)">تعذّر التحميل</div>'; }
}

window.mrfShowCreateAdminToken = function(){
  var email = prompt('البريد الإلكتروني للمشرف الجديد:');
  if(!email) return;
  var role = prompt('الدور (super_admin / manager / support / moderator):','manager');
  if(!role) return;
  mrfCreateAdminToken(email.trim(), role.trim());
};

async function mrfCreateAdminToken(email, role){
  var secret = sessionStorage.getItem('nx_admin_secret')||'';
  try{
    const r = await fetch('/.netlify/functions/admin-manage', {
      method:'POST', headers:{'Content-Type':'application/json','x-admin-secret':secret},
      body: JSON.stringify({ action:'create', email, role })
    });
    const d = await r.json();
    if(r.ok && d.success){
      prompt('✅ تم إنشاء المشرف. انسخ الرمز الآن (لن يظهر مجدداً):', d.token);
      mrfLoadAdminsList();
    } else { _adminToast('❌ '+(d.error||'فشل الإنشاء'),'error'); }
  }catch(e){ _adminToast('❌ خطأ: '+e.message,'error'); }
}

window.mrfRegenAdminToken = async function(id){
  if(!confirm('توليد رمز جديد؟ الرمز القديم سيتوقف عن العمل فوراً.')) return;
  var secret = sessionStorage.getItem('nx_admin_secret')||'';
  try{
    const r = await fetch('/.netlify/functions/admin-manage', {
      method:'POST', headers:{'Content-Type':'application/json','x-admin-secret':secret},
      body: JSON.stringify({ action:'regenerate', id })
    });
    const d = await r.json();
    if(r.ok && d.success){ prompt('✅ الرمز الجديد (انسخه الآن):', d.token); }
    else { _adminToast('❌ '+(d.error||'فشل'),'error'); }
  }catch(e){ _adminToast('❌ خطأ: '+e.message,'error'); }
};

window.mrfDeleteAdminToken = async function(id){
  if(!confirm('حذف هذا المشرف نهائياً؟')) return;
  var secret = sessionStorage.getItem('nx_admin_secret')||'';
  try{
    const r = await fetch('/.netlify/functions/admin-manage', {
      method:'POST', headers:{'Content-Type':'application/json','x-admin-secret':secret},
      body: JSON.stringify({ action:'delete', id })
    });
    const d = await r.json();
    if(r.ok && d.success){ _adminToast('✅ تم الحذف','success'); mrfLoadAdminsList(); }
    else { _adminToast('❌ '+(d.error||'فشل'),'error'); }
  }catch(e){ _adminToast('❌ خطأ: '+e.message,'error'); }
};

// ── تصدير محاسبي CSV ────────────────────────────────────────
window.mrfExportCSV = function(){
  if(!_mrfListAll.length){ _adminToast('لا توجد بيانات للتصدير','error'); return; }
  var rows = [['Refund ID','Order ID','Customer','Amount','Currency','Type','Reason','Status','Requested At','Completed At','PayPal Refund ID']];
  _mrfListAll.forEach(function(rf){
    rows.push([rf.refundId,rf.orderId,rf.customerEmail,rf.refundAmount,rf.currency,rf.refundType,rf.reason,rf.status,rf.requestedAt,rf.completedAt||'',rf.paypalRefundId||'']);
  });
  var csv = rows.map(function(row){
    return row.map(function(cell){ return '"'+String(cell??'').replace(/"/g,'""')+'"'; }).join(',');
  }).join('\n');
  var blob = new Blob(['\uFEFF'+csv], {type:'text/csv;charset=utf-8'});
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url; a.download = 'refunds-export-'+new Date().toISOString().slice(0,10)+'.csv';
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
  _adminToast('✅ تم تصدير '+_mrfListAll.length+' سجل','success');
};

window.loadRefundsListMain = async function(){
  var secret = sessionStorage.getItem('nx_admin_secret')||'';
  if(!secret) return;
  var status = (document.getElementById('mrf-status-filter')||{}).value||'';
  var tbody = document.getElementById('mrf-tbody');
  if(!tbody) return;
  tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;padding:24px;color:var(--muted)">جارٍ التحميل…</td></tr>';
  try{
    var url = '/.netlify/functions/admin-stats?refundsList=1&limit=200'+(status?'&status='+status:'');
    const r = await fetch(url, {headers:{'x-admin-secret':secret}});
    const d = await r.json();
    _mrfListAll = d.refunds||[];
    renderRefundsListMain();
  }catch(e){
    tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;padding:20px;color:#ef4444">خطأ: '+e.message+'</td></tr>';
  }
};

window.renderRefundsListMain = function(){
  var tbody = document.getElementById('mrf-tbody');
  if(!tbody) return;
  var q = ((document.getElementById('mrf-search')||{}).value||'').trim().toLowerCase();
  var list = q ? _mrfListAll.filter(function(rf){ return (rf.orderId||'').toLowerCase().includes(q) || (rf.customerEmail||'').toLowerCase().includes(q); }) : _mrfListAll;

  if(!list.length){
    tbody.innerHTML='<tr><td colspan="9" style="text-align:center;padding:24px;color:var(--muted)">لا توجد عمليات استرداد</td></tr>';
    document.getElementById('mrf-meta').textContent='';
    return;
  }

  tbody.innerHTML = list.map(function(rf){
    var st = MRF_STATUS_AR[rf.status]||{l:rf.status,c:'#aaa',d:'⚪'};
    var dateStr = (rf.completedAt||rf.requestedAt) ? (function(){ try{ return new Date(rf.completedAt||rf.requestedAt).toLocaleString('ar-BH',{dateStyle:'short',timeStyle:'short'}); }catch(e){ return ''; } })() : '—';
    return '<tr>'+
      '<td style="font-family:monospace;font-size:.75rem;color:var(--gold)">'+((rf.refundId||'').slice(0,14))+'…</td>'+
      '<td style="font-family:monospace;font-size:.75rem">'+((rf.orderId||'').slice(0,16))+'…</td>'+
      '<td style="color:var(--muted);font-size:.8rem">'+((rf.customerEmail||'—').slice(0,22))+'</td>'+
      '<td style="font-weight:700">'+((parseFloat(rf.refundAmount)||0).toFixed(3))+' '+(rf.currency||'')+'</td>'+
      '<td style="font-size:.78rem">'+(rf.refundType==='partial'?'جزئي':'كامل')+'</td>'+
      '<td style="font-size:.78rem">'+(MRF_REASON_AR[rf.reason]||rf.reason||'—')+'</td>'+
      '<td style="color:var(--muted);font-size:.76rem">'+dateStr+'</td>'+
      '<td style="color:'+st.c+';font-weight:700;font-size:.78rem">'+st.d+' '+st.l+'</td>'+
      '<td style="text-align:center"><button onclick="mrfOpenOrderDetail(\''+rf.orderId+'\')" style="background:rgba(96,165,250,.1);border:1px solid rgba(96,165,250,.25);color:#60a5fa;padding:5px 10px;border-radius:7px;cursor:pointer;font-size:.72rem;font-weight:700;font-family:Cairo,sans-serif">🔍 عرض</button></td>'+
    '</tr>';
  }).join('');
  document.getElementById('mrf-meta').textContent = 'إجمالي النتائج: '+list.length+' عملية استرداد';
};

(function(){
  const bar=document.getElementById('scroll-progress');
  _nxRegisterScrollFx(function(){
    if(!bar)return;
    const pct=window.scrollY/(document.documentElement.scrollHeight-window.innerHeight);
    bar.style.transform='scaleX('+(1-Math.max(0,Math.min(1,pct)))+')';
    // Nav shrink removed to keep navbar stable on scroll
  });
})();

// ═══ KEYBOARD SHORTCUT "/" opens search ═══
document.addEventListener('keydown',e=>{
  if(e.key==='/'&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)){
    e.preventDefault();
    const inp=document.getElementById('search-inp');
    if(inp){inp.focus();inp.select();}
  }
  if(e.key==='Escape'){
    closeSearch();
    document.getElementById('upsell-bg').style.display='none';
    }
});

// ═══ CHECKOUT STEPS ═══
function setCheckoutStep(n){
  [1,2,3].forEach(i=>{
    const el=document.getElementById('cstep-'+i);
    const line=document.querySelectorAll('.co-step-line')[i-1];
    if(!el)return;
    el.classList.toggle('active',i===n);
    el.classList.toggle('done',i<n);
    if(line)line.classList.toggle('done',i<n);
  });
}

// ═══ PRODUCT SHARE ═══
function shareProductWA(){
  if(!curProd)return;
  const name=lang==='ar'?curProd.name:(curProd.nameEn||curProd.name);
  const price=fmt(curProd.priceUSD);
  const url=window.location.href.split('?')[0];
  const msg=`🛍️ *${name}*\n💰 السعر: ${price} فقط!\n\n✅ تسليم فوري | ضمان ذهبي 7 أيام\n\n🔗 نكستور: ${url}`;
  window.open('https://wa.me/?text='+encodeURIComponent(msg),'_blank');
}
function shareProductIG(){
  if(!curProd)return;
  const name=lang==='ar'?curProd.name:(curProd.nameEn||curProd.name);
  const price=fmt(curProd.priceUSD);
  const url=window.location.href.split('?')[0];
  const caption=`🛍️ ${name} — ${price} فقط في نكستور!\n✅ تسليم فوري | ضمان ذهبي\n🔗 ${url}\n\n#نكستور #متجر_رقمي #اشتراكات #العاب`;
  // Copy caption then open Instagram
  if(navigator.clipboard&&window.isSecureContext){
    navigator.clipboard.writeText(caption).then(()=>{
      showToast('📋 تم نسخ النص — افتح انستغرام والصقه!');
      setTimeout(()=>window.open('https://www.instagram.com/','_blank'),600);
    }).catch(()=>fallbackCopy(caption));
  } else {
    fallbackCopy(caption);
    setTimeout(()=>window.open('https://www.instagram.com/','_blank'),600);
  }
}
function shareProduct(){
  if(!curProd)return;
  const name=lang==='ar'?curProd.name:(curProd.nameEn||curProd.name);
  const url=window.location.href.split('?')[0]+'?product='+curProd.id;
  const text='🛍️ '+name+' — '+fmt(curProd.priceUSD)+' فقط في نكستور! '+url;
  if(navigator.share){
    navigator.share({title:'نكستور — '+name,text,url})
      .then(()=>showToast('✅ تمت المشاركة'))
      .catch(err=>{if(err.name!=='AbortError') copyShareFallback(text,url);});
  } else {
    copyShareFallback(text,url);
  }
}
function copyShareFallback(text, url){
  const copyText=url||window.location.href;
  if(navigator.clipboard&&window.isSecureContext){
    navigator.clipboard.writeText(copyText)
      .then(()=>showToast('📋 تم نسخ الرابط — شاركه مع أصدقائك!'))
      .catch(()=>fallbackCopy(copyText));
  } else {
    fallbackCopy(copyText);
  }
}
function fallbackCopy(text){
  const ta=document.createElement('textarea');
  ta.value=text;ta.style.cssText='position:fixed;top:0;opacity:0;';
  document.body.appendChild(ta);ta.focus();ta.select();
  try{document.execCommand('copy');showToast('📋 تم نسخ الرابط!');}catch(e){showToast('⚠️ لا يمكن النسخ تلقائياً');}
  document.body.removeChild(ta);
}
function toggleWishFromModal(){
  if(!curProd)return;
  toggleWish(curProd.id);
  const btn=document.getElementById('pm-wish-btn');
  if(btn){
    const inW=wishlist.has(curProd.id);
    btn.textContent=inW?'♥ مفضلة':'♡ مفضلة';
    btn.style.color=inW?'var(--red)':'var(--muted)';
    btn.style.borderColor=inW?'rgba(239,68,68,.4)':'rgba(255,255,255,.1)';
  }
}

// ═══ FLASH SALE ═══
const LS_FLASH='nextor_flash';
function initFlashSale(){
  try{
    const fs=JSON.parse(NxStore.getItem(LS_FLASH)||'null');
    if(!fs||!fs.active||Date.now()>fs.endTime)return;
    const banner=document.getElementById('flash-sale-banner');
    const txt=document.getElementById('flash-sale-txt');
    if(banner)banner.style.display='block';
    if(txt&&fs.text)txt.textContent=fs.text;
    function tick(){
      const left=Math.max(0,fs.endTime-Date.now());
      const h=Math.floor(left/3600000),m=Math.floor((left%3600000)/60000),s=Math.floor((left%60000)/1000);
      const el=document.getElementById('flash-countdown');
      if(el)el.textContent=`${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
      if(left>0)setTimeout(tick,1000);
      else if(banner)banner.style.display='none';
    }
    tick();
  }catch(e){}
}

// ═══ NEWSLETTER ═══
const LS_NL='nextor_newsletter';
let nlSubscribers=[];
(function(){try{nlSubscribers=JSON.parse(NxStore.getItem(LS_NL)||'[]');}catch(e){}})();
function subscribeNewsletter(){
  const emailEl=document.getElementById('nl-email');
  const email=emailEl?.value.trim();
  const msg=document.getElementById('nl-msg');
  const btn=document.getElementById('nl-btn');
  if(!email||!email.includes('@')){
    if(msg){msg.textContent='أدخل بريداً صحيحاً';msg.style.color='var(--red)';}
    return;
  }
  if(nlSubscribers.includes(email)){
    if(msg){msg.textContent='أنت مشترك بالفعل ✅';msg.style.color='var(--grn)';}
    return;
  }
  // Save subscriber
  nlSubscribers.push(email);
  try{NxStore.setItem(LS_NL,JSON.stringify(nlSubscribers));}catch(e){}
  if(msg){msg.textContent='⏳ جاري الاشتراك...';msg.style.color='var(--gold)';}
  if(btn){btn.disabled=true;btn.textContent='⏳';}
  // Send welcome email via EmailJS
  if(emailCfg.pubkey&&emailCfg.service&&emailCfg.templateOrder&&window.emailjs){
    sendEmailJS(email,{
      product_name:'مرحباً في نشرة نكستور! 🎉',
      order_id:'NEWSLETTER',
      amount:'مجاناً',
      redeem_code:'WELCOME10',
      store_name:emailCfg.storeName||'نكستور',
      is_free:true,
      message:'شكراً لاشتراكك في نشرة نكستور البريدية! ستصلك أحدث العروض والخصومات الحصرية. كهدية ترحيبية، استخدم كود الخصم WELCOME10 للحصول على خصم 10% على طلبك القادم 🎁'
    }).then(()=>{
      if(msg){msg.textContent='✅ تم الاشتراك! تحقق من بريدك';msg.style.color='var(--grn)';}
    }).catch(()=>{
      if(msg){msg.textContent='✅ تم الاشتراك بنجاح!';msg.style.color='var(--grn)';}
    });
  } else {
    if(msg){msg.textContent='✅ تم الاشتراك بنجاح! شكراً لك';msg.style.color='var(--grn)';}
  }
  if(btn){btn.disabled=false;btn.textContent='تم ✅';}
  if(emailEl)emailEl.value='';
  // Add WELCOME10 coupon automatically
  const existing=discountCodes.find(d=>d.code==='WELCOME10');
  if(!existing){
    discountCodes.push({code:'WELCOME10',type:'percent',value:10,active:true,uses:0,maxUses:9999});
    saveCoupons();
  }
  showToast('🎉 مرحباً! كود خصم WELCOME10 جاهز لك');
}

// ═══ SEND NEWSLETTER BROADCAST (from admin) ═══
function sendNewsletterBroadcast(subject, messageText){
  // Validate inputs
  const subj=(subject||'').trim();
  const msg=(messageText||'').trim();
  if(!subj){showToast('⚠️ أدخل عنوان الرسالة');return;}
  if(!msg){showToast('⚠️ أدخل نص الرسالة');return;}
  // Validate email config
  if(!emailCfg.pubkey||!emailCfg.service||!emailCfg.templateOrder){
    showToast('⚠️ اضبط إعدادات الإيميل أولاً في تبويب الإيميل');return;
  }
  if(!window.emailjs){
    showToast('⚠️ مكتبة EmailJS غير محملة — أعد تحميل الصفحة');return;
  }
  // Get subscribers
  const subs=[...nlSubscribers];
  if(!subs.length){showToast('⚠️ لا يوجد مشتركون بعد');return;}
  // Update button state
  const btn=document.querySelector('[onclick*="sendNewsletterBroadcast"]');
  if(btn){btn.disabled=true;btn.textContent='⏳ جاري الإرسال...';}
  showToast('⏳ جاري الإرسال لـ '+subs.length+' مشترك...');
  let sent=0, failed=0;
  const total=subs.length;
  subs.forEach((email,i)=>{
    setTimeout(()=>{
      sendEmailJS(email,{
        product_name:subj,
        order_id:'NEWSLETTER',
        amount:'',
        redeem_code:'',
        store_name:emailCfg.storeName||'نكستور',
        is_free:true,
        message:msg
      }).then(()=>{
        sent++;
        if(sent+failed===total){
          if(btn){btn.disabled=false;btn.textContent='📤 إرسال للمشتركين';}
          showToast('✅ تم الإرسال لـ '+sent+' من '+total+(failed?' ('+failed+' فشل)':''));
        }
      }).catch(()=>{
        failed++;
        if(sent+failed===total){
          if(btn){btn.disabled=false;btn.textContent='📤 إرسال للمشتركين';}
          showToast(sent>0?'✅ أُرسل لـ '+sent+' من '+total:'❌ فشل الإرسال — تحقق من إعدادات الإيميل');
        }
      });
    },i*600);
  });
}

// ═══ UPSELL ═══
async function showUpsell(pid){
  if(window._upsellShownThisSession)return; // only once per session
  const p=products.find(x=>x.id===pid);
  if(!p)return;
  const el=document.getElementById('upsell-items');
  if(!el)return;
  window._upsellShownThisSession=true;

  // Show upsell panel immediately with loading state
  el.innerHTML='<div style="text-align:center;padding:24px;color:var(--muted);font-size:.85rem">🤖 جارٍ تحضير توصيات ذكية...</div>';
  const bg=document.getElementById('upsell-bg');
  if(bg){bg.style.display='flex';bg.style.animation='upsellBgIn .25s ease';}

  // Try AI recommendations first
  var aiRecs = null;
  if(typeof nxGetRecommendations === 'function'){
    try{
      aiRecs = await nxGetRecommendations({ product: p, query: '' });
    }catch(e){}
  }

  var rel = (aiRecs && aiRecs.length) ? aiRecs : getUpsellProducts(pid);
  if(!rel.length){
    if(bg)bg.style.display='none';
    window._upsellShownThisSession=false;
    return;
  }

  var isAI = !!(aiRecs && aiRecs.length);
  el.innerHTML=(isAI ? '<div style="font-size:.7rem;color:var(--gold);margin-bottom:8px;text-align:center">✨ توصيات بالذكاء الاصطناعي</div>' : '')
    +rel.map((rp,i)=>`
    <div class="upsell-card-anim" style="display:flex;flex-direction:column;gap:8px;background:var(--d3);border:1px solid rgba(255,255,255,.07);border-radius:12px;padding:12px;cursor:pointer;transition:border-color .2s,box-shadow .2s;animation-delay:${i*.08}s"
      onmouseover="this.style.borderColor='rgba(245,200,66,.3)';this.style.boxShadow='0 4px 20px rgba(245,200,66,.1)'" onmouseout="this.style.borderColor='rgba(255,255,255,.07)';this.style.boxShadow='none'">
      <div style="display:flex;align-items:center;gap:12px">
        <span style="font-size:2rem">${rp.icon||'🛒'}</span>
        <div style="flex:1;min-width:0">
          <div style="font-size:.84rem;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${lang==='ar'?rp.name:(rp.nameEn||rp.name)}</div>
          <div style="font-size:.78rem;color:var(--gold);font-family:'Tajawal',sans-serif;font-weight:700">${fmt(rp.priceUSD)}</div>
          ${rp.aiReason ? `<div style="font-size:.7rem;color:var(--muted);margin-top:2px">${rp.aiReason}</div>` : ''}
        </div>
      </div>
      <div style="display:flex;gap:8px">
        <button onclick="event.stopPropagation();addById(${rp.id});this.closest('.rp-card').style.display='none'" style="flex:1;background:var(--gold);color:var(--d1);border:none;padding:8px 12px;border-radius:8px;font-size:.76rem;font-weight:700;cursor:pointer;font-family:'Cairo',sans-serif;white-space:nowrap">+ أضف للسلة</button>
        <button onclick="event.stopPropagation();this.closest('.rp-card').style.display='none';openPM(${rp.id})" style="flex:1;background:rgba(245,200,66,.15);border:1px solid var(--gold);color:var(--gold);padding:8px 12px;border-radius:8px;font-size:.76rem;font-weight:700;cursor:pointer;font-family:'Cairo',sans-serif">شراء</button>
      </div>
    </div>`).join('');
}
function closeUpsell(e){if(e.target===document.getElementById('upsell-bg'))document.getElementById('upsell-bg').style.display='none';}



// ══════════════════════════════════════════════
// 📦 تبويب إدارة الأكواد
// ══════════════════════════════════════════════
function renderCodesTab() {
  const container = document.getElementById('atab-codes-mgmt');
  if (!container) return;
  if (!isSuperAdmin()) { container.innerHTML = '<div style="padding:40px;text-align:center;color:var(--muted)">🔒 للمسؤول الرئيسي فقط</div>'; return; }

  const prods = (window.products || []).filter(p => !p.hidden);

  container.innerHTML = `
  <div style="padding:20px">
    <h3 style="margin:0 0 20px;color:var(--txt)">📦 إدارة مخزون الأكواد</h3>

    <!-- إضافة أكواد -->
    <div style="background:var(--d2);border-radius:14px;padding:20px;margin-bottom:20px">
      <div style="font-weight:800;font-size:.95rem;margin-bottom:14px;color:var(--txt)">➕ إضافة أكواد لمنتج</div>
      <div style="display:grid;gap:12px">
        <div>
          <label style="font-size:.8rem;color:var(--muted);font-weight:700;display:block;margin-bottom:6px">المنتج</label>
          <select id="codes-product-sel" style="width:100%;padding:10px;border:1px solid rgba(255,255,255,.1);border-radius:10px;background:var(--d3);color:var(--txt);font-family:'Cairo',sans-serif">
            <option value="">— اختر المنتج —</option>
            ${prods.map(p => `<option value="${p.id}">${p.icon||''} ${p.name}</option>`).join('')}
          </select>
        </div>
        <div>
          <label style="font-size:.8rem;color:var(--muted);font-weight:700;display:block;margin-bottom:6px">الأكواد (كود في كل سطر)</label>
          <textarea id="codes-input" rows="6" placeholder="CODE-XXXX-XXXX&#10;CODE-YYYY-YYYY&#10;CODE-ZZZZ-ZZZZ" style="width:100%;padding:10px;border:1px solid rgba(255,255,255,.1);border-radius:10px;background:var(--d3);color:var(--txt);font-family:monospace;font-size:.85rem;resize:vertical;box-sizing:border-box;direction:ltr"></textarea>
        </div>
        <button onclick="adminAddCodes()" style="background:var(--gold);color:var(--d1);border:none;padding:11px;border-radius:10px;font-weight:800;cursor:pointer;font-family:'Cairo',sans-serif">
          ➕ إضافة الأكواد
        </button>
        <div id="codes-add-result" style="display:none;padding:10px 14px;border-radius:10px;font-size:.85rem;font-weight:700"></div>
      </div>
    </div>

    <!-- مخزون المنتجات -->
    <div style="background:var(--d2);border-radius:14px;padding:20px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
        <div style="font-weight:800;font-size:.95rem;color:var(--txt)">📊 مخزون الأكواد</div>
        <button onclick="adminRefreshStock()" style="background:rgba(245,200,66,.1);border:1px solid rgba(245,200,66,.3);color:var(--gold);padding:7px 14px;border-radius:8px;font-size:.8rem;font-weight:700;cursor:pointer;font-family:'Cairo',sans-serif">🔄 تحديث</button>
      </div>
      <div id="codes-stock-list">
        <div style="text-align:center;color:var(--muted);padding:20px;font-size:.85rem">اضغط "تحديث" لعرض المخزون</div>
      </div>
    </div>
  </div>`;
}

async function adminAddCodes() {
  const productId = document.getElementById('codes-product-sel')?.value;
  const raw       = document.getElementById('codes-input')?.value || '';
  const resultEl  = document.getElementById('codes-add-result');

  if (!productId) { showToast('⚠️ اختر منتجاً أولاً'); return; }
  const codes = raw.split('\n').map(c => c.trim()).filter(c => c.length > 2);
  if (!codes.length) { showToast('⚠️ أدخل أكواداً'); return; }

  resultEl.style.display = 'none';

  try {
    // 🚨 (فحص أمني) كان هنا سر إدارة حقيقي مكتوب صراحة بالكود العام —
    // أي زائر يفتح DevTools يقدر يشوفه ويسحب أكواد منتجات مجاناً. الحين
    // نقرأه من sessionStorage (نفس نمط باقي دوال الإدارة) ونرسله عبر هيدر.
    var secret = sessionStorage.getItem('nx_admin_secret') || '';
    const resp = await fetch('/.netlify/functions/manage-codes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-secret': secret },
      body: JSON.stringify({
        action:   'add',
        productId: String(productId),
        codes
      })
    });
    const data = await resp.json();
    resultEl.style.display = 'block';
    if (data.success) {
      resultEl.style.background = 'rgba(34,197,94,.1)';
      resultEl.style.border     = '1px solid rgba(34,197,94,.3)';
      resultEl.style.color      = '#4ade80';
      resultEl.textContent      = `✅ تمت الإضافة: ${data.added} كود جديد` + (data.duplicates ? ` (${data.duplicates} مكررة تجاهلت)` : '');
      document.getElementById('codes-input').value = '';
    } else {
      resultEl.style.background = 'rgba(239,68,68,.1)';
      resultEl.style.border     = '1px solid rgba(239,68,68,.3)';
      resultEl.style.color      = '#f87171';
      resultEl.textContent      = '❌ ' + (data.error || 'خطأ في الإضافة');
    }
  } catch(e) {
    resultEl.style.display = 'block';
    resultEl.style.background = 'rgba(239,68,68,.1)';
    resultEl.style.border     = '1px solid rgba(239,68,68,.3)';
    resultEl.style.color      = '#f87171';
    resultEl.textContent      = '❌ خطأ في الاتصال: ' + e.message;
  }
}

async function adminRefreshStock() {
  const list = document.getElementById('codes-stock-list');
  if (!list) return;
  list.innerHTML = '<div style="text-align:center;color:var(--muted);padding:20px">⏳ جارٍ التحميل...</div>';

  var secret = sessionStorage.getItem('nx_admin_secret') || '';
  const prods = (window.products || []).filter(p => !p.hidden);
  const rows = [];

  for (const prod of prods.slice(0, 30)) {
    try {
      const resp = await fetch('/.netlify/functions/manage-codes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-secret': secret },
        body: JSON.stringify({ action: 'stock', productId: String(prod.id) })
      });
      const data = await resp.json();
      const available = data.available || 0;
      const color = available === 0 ? '#f87171' : available < 5 ? '#f59e0b' : '#4ade80';
      rows.push(`
        <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-bottom:1px solid rgba(255,255,255,.05)">
          <div style="display:flex;align-items:center;gap:10px">
            <span style="font-size:1.2rem">${prod.icon||'📦'}</span>
            <span style="font-size:.85rem;font-weight:700;color:var(--txt)">${prod.name}</span>
          </div>
          <div style="display:flex;align-items:center;gap:12px">
            <span style="background:${color === '#4ade80' ? 'rgba(34,197,94,.1)' : color === '#f59e0b' ? 'rgba(245,158,11,.1)' : 'rgba(239,68,68,.1)'};color:${color};padding:4px 12px;border-radius:20px;font-size:.8rem;font-weight:800">${available} كود متاح</span>
          </div>
        </div>`);
    } catch(e) {
      rows.push(`<div style="padding:10px 14px;font-size:.8rem;color:var(--muted)">${prod.icon||'📦'} ${prod.name} — خطأ</div>`);
    }
  }

  list.innerHTML = rows.join('') || '<div style="text-align:center;color:var(--muted);padding:20px">لا توجد منتجات</div>';
}


// ═══ EXIT INTENT ═══
let exitShown=false;
function saveFlashSale(){
  const txt=document.getElementById('fs-text')?.value||'عرض محدود الوقت!';
  const hours=parseFloat(document.getElementById('fs-hours')?.value||2);
  const active=document.getElementById('fs-active')?.checked!==false;
  const fs={active,text:txt,endTime:Date.now()+hours*3600000};
  try{NxStore.setItem(LS_FLASH,JSON.stringify(fs));}catch(e){}
  if(typeof window.fb_syncAllSettings==='function') window.fb_syncAllSettings();
  initFlashSale();
  showToast();
}
function stopFlashSale(){
  try{NxStore.removeItem(LS_FLASH);}catch(e){}
  const b=document.getElementById('flash-sale-banner');
  if(b)b.style.display='none';
  showToast();
}

// ═══ ADMIN: CUSTOMERS LIST ═══
function renderAdminCustomers(){
  const el=document.getElementById('admin-customers-list');
  if(!el)return;
  const orders=storeStats.orders||[];
  const custMap={};
  orders.forEach(o=>{
    if(!o.email)return;
    if(!custMap[o.email])custMap[o.email]={email:o.email,orders:0,spent:0,last:o.date};
    custMap[o.email].orders++;
    custMap[o.email].spent+=(o.finalPrice||0);
    if(o.date>custMap[o.email].last)custMap[o.email].last=o.date;
  });
  const custs=Object.values(custMap).sort((a,b)=>b.spent-a.spent);
  if(!custs.length){el.innerHTML='<div class="acard" style="text-align:center;padding:30px;color:var(--muted)">لا يوجد عملاء بعد 👥</div>';return;}
  el.innerHTML=`<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:.82rem;min-width:400px">
    <thead><tr style="background:var(--d3);border-bottom:2px solid rgba(245,200,66,.2)">
      <th style="padding:10px 12px;text-align:right;color:var(--gold)">البريد</th>
      <th style="padding:10px 12px;text-align:right;color:var(--gold)">الطلبات</th>
      <th style="padding:10px 12px;text-align:right;color:var(--gold)">الإجمالي</th>
      <th style="padding:10px 12px;text-align:right;color:var(--gold)">آخر طلب</th>
    </tr></thead><tbody>
    ${custs.map((c,i)=>`<tr style="border-bottom:1px solid rgba(255,255,255,.04);${i%2===0?'background:rgba(255,255,255,.015)':''}">
      <td style="padding:9px 12px;direction:ltr;color:var(--muted);font-size:.78rem">${_nxEsc(c.email)}</td>
      <td style="padding:9px 12px;text-align:center;color:var(--gold);font-weight:700">${c.orders}</td>
      <td style="padding:9px 12px;color:var(--grn);font-family:'Tajawal',sans-serif;font-weight:700">$${c.spent.toFixed(2)}</td>
      <td style="padding:9px 12px;color:var(--muted);font-size:.76rem">${c.last||'—'}</td>
    </tr>`).join('')}
    </tbody></table></div>`;
}

// ═══ ADMIN: EXPORT CSV ═══
function exportOrdersCSV(){
  const orders=storeStats.orders||[];
  if(!orders.length){alert('لا توجد طلبات للتصدير');return;}
  const rows=[['رقم الطلب','التاريخ','المنتج','البريد','الدفع','الخصم','المبلغ']];
  orders.forEach(o=>rows.push([o.id||'',o.date||'',o.product||'',o.email||'',o.payMethod||'',o.coupon||'',`$${(o.finalPrice||0).toFixed(2)}`]));
  const csv=rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\n');
  const blob=new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;a.download='nextor_orders.csv';
  document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(url);a.remove();},1000);
}

// ═══ ADMIN: DUPLICATE PRODUCT ═══
function dupProduct(pid){
  const p=products.find(x=>x.id===pid);if(!p)return;
  const newId=Math.max(...products.map(x=>x.id))+1;
  const copy={...p,id:newId,name:(lang==='ar'?'نسخة - ':' Copy - ')+p.name,nameEn:'Copy - '+(p.nameEn||p.name),codes:[]};
  products.push(copy);
  saveToStorage();
  _nxSaveProductCache(copy);
  if(typeof window.fb_saveOneProduct==='function'){
    window.fb_saveOneProduct(copy).catch(function(e){});
  }
  _nxServerSaveProduct(copy); // ✅ حفظ دائم وموثوق عبر السيرفر (Admin SDK)
  render();renderAdmin();
  showToast();
}

// ── تمرير سلس للكاروسيلات الأفقية بالجوال عبر أسهم يمين/يسار ──
function nxCarouselScroll(elId, dir){
  var el = document.getElementById(elId);
  if(!el) return;
  var amt = Math.max(el.clientWidth * 0.82, 160);
  el.scrollBy({ left: dir * amt, behavior: 'smooth' });
}
window.nxCarouselScroll = nxCarouselScroll;

function _nxSaveProductCache(product){
  if(!product||product.id===undefined||product.id===null) return;
  try{ NxStore.setItem('nx_product_'+product.id, JSON.stringify(product)); }catch(e){}
}
function _nxRemoveProductCache(pid){
  try{ NxStore.removeItem('nx_product_'+pid); }catch(e){}
}
// ── حفظ/حذف المنتج بشكل دائم عبر السيرفر (Admin SDK) ──
// ⚠️ لا تعتمد على fb_saveOneProduct/fb_deleteProduct وحدهم لأنهم يكتبون مباشرة
// من المتصفح على Firestore، وهذا يتطلب Firebase Auth حقيقي (تسجيل الدخول بكلمة
// السر بلوحة الإدارة ما يسوي Firebase Auth، فتفشل هذي الكتابات بصمت). استدعاء
// manage-products.js من هنا يضمن إن الحذف/الإضافة يصير دائم على كل الأجهزة.
async function _nxServerSaveProduct(product){
  if(!product||product.id===undefined||product.id===null) return;
  var secret = mrfSecret();
  if(!secret) return;
  try{
    await fetch('/.netlify/functions/manage-products', {
      method:'POST', headers:{'Content-Type':'application/json','x-admin-secret':secret},
      body: JSON.stringify({ action:'save', id:String(product.id), data: product })
    });
  }catch(e){ console.warn('_nxServerSaveProduct:', e.message); }
}
async function _nxServerDeleteProduct(pid){
  var secret = mrfSecret();
  if(!secret) return;
  try{
    await fetch('/.netlify/functions/manage-products', {
      method:'POST', headers:{'Content-Type':'application/json','x-admin-secret':secret},
      body: JSON.stringify({ action:'delete', id:String(pid) })
    });
  }catch(e){ console.warn('_nxServerDeleteProduct:', e.message); }
}
function _nxCacheCheckoutProduct(product){
  if(!product||product.id===undefined||product.id===null) return;
  try{ NxStore.setItem('checkout_product', JSON.stringify(product)); }catch(e){}
}

// ═══ ARIA + ACCESSIBILITY ═══
document.addEventListener('DOMContentLoaded',()=>{
  document.querySelectorAll('button:not([aria-label])').forEach(b=>{
    if(b.textContent.trim()==='✕')b.setAttribute('aria-label','إغلاق');
    if(b.textContent.includes('🛒'))b.setAttribute('aria-label','السلة');
  });
});

function toggleRamadanBanner(show){
  const wrap=document.getElementById('ramadan-banner-wrap');
  if(wrap)wrap.style.display=show?'block':'none';
  try{NxStore.setItem('nextor_ramadan_banner',show?'1':'0');}catch(e){}
  const st=document.getElementById('ramadan-status');
  if(st){st.textContent=show?'✅ البانر ظاهر':'🙈 البانر مخفي';st.style.color=show?'var(--grn)':'var(--muted)';}
}

// ═══ RAMADAN BANNER IMPORT IMAGE ═══
function importRamadanImg(input){
  const file=input.files[0];if(!file)return;
  const reader=new FileReader();
  reader.onload=async function(e){
    const url=e.target.result;
    document.getElementById('ramadan-img-url').value='';
    const prv=document.getElementById('ramadan-img-preview');
    const thumb=document.getElementById('ramadan-img-thumb');
    prv.style.display='block';thumb.src=url;
    // Store preview source immediately
    window._ramadanImgData=url;

    if(typeof window.fb_uploadAdminImage==='function'){
      showToast('⏳ جاري رفع صورة رمضان للأبد...');
      try{
        const uploadedUrl = await window.fb_uploadAdminImage('ramadan', url);
        if(uploadedUrl){
          window._ramadanImgData = uploadedUrl;
          if(thumb) thumb.src = uploadedUrl;
          showToast('✅ تم حفظ صورة رمضان للأبد');
        } else {
          showToast('⚠️ لم يتم حفظ الصورة للأبد، ستُعرض محلياً فقط');
        }
      }catch(ex){
        showToast('⚠️ فشل رفع صورة رمضان: '+ex.message);
      }
    }
  };
  reader.readAsDataURL(file);
}
function previewRamadanUrl(val){
  if(!val){return;}
  const prv=document.getElementById('ramadan-img-preview');
  const thumb=document.getElementById('ramadan-img-thumb');
  prv.style.display='block';thumb.src=val;
  window._ramadanImgData=val;
}
function clearRamadanImg(){
  window._ramadanImgData=null;
  document.getElementById('ramadan-img-url').value='';
  const prv=document.getElementById('ramadan-img-preview');
  prv.style.display='none';
  document.getElementById('ramadan-img-thumb').src='';
}
function applyRamadanImg(){
  const urlInput=document.getElementById('ramadan-img-url').value.trim();
  const src=window._ramadanImgData||urlInput;
  if(!src){
    const st=document.getElementById('ramadan-status');
    if(st){st.textContent='⚠️ لم يتم اختيار صورة';st.style.color='var(--red)';}
    return;
  }
  const wrap=document.getElementById('ramadan-banner-wrap');
  if(wrap){
    // تحسين الأداء: استخدام CDN بدلاً من data URLs الكبيرة
    const imgSrc = src.startsWith('data:') ? src : src; // يمكن تحسين هذا لاحقاً لرفع الصور إلى CDN
    wrap.innerHTML=`<a href="javascript:void(0)" onclick="document.getElementById('products').scrollIntoView({behavior:'smooth'});return false;" style="display:block;width:100%;line-height:0;overflow:hidden;"><img src="${imgSrc}" alt="بانر رمضان" style="width:100%;height:auto;display:block;object-fit:cover;" loading="lazy"></a>`;
    wrap.style.display='block';
    try{NxStore.setItem('nextor_ramadan_img',src);}catch(e){}
  }
  const st=document.getElementById('ramadan-status');
  if(st){st.textContent='✅ تم تطبيق الصورة على البانر الرمضاني';st.style.color='var(--grn)';}
}

// ═══ MARQUEE BOTTOM IMAGE ═══
function importMqImg(input){
  const file=input.files[0];if(!file)return;
  const reader=new FileReader();
  reader.onload=async function(e){
    const url=e.target.result;
    document.getElementById('mq-img-url').value='';
    const prv=document.getElementById('mq-img-preview');
    const thumb=document.getElementById('mq-img-thumb');
    prv.style.display='block';thumb.src=url;
    window._mqImgData = url;

    if(typeof window.fb_uploadAdminImage==='function'){
      showToast('⏳ جاري رفع صورة الشريط السفلي للأبد...');
      try{
        const uploadedUrl = await window.fb_uploadAdminImage('marquee', url);
        if(uploadedUrl){
          window._mqImgData = uploadedUrl;
          if(thumb) thumb.src = uploadedUrl;
          showToast('✅ تم حفظ صورة الشريط السفلي للأبد');
        } else {
          showToast('⚠️ لم يتم حفظ الصورة للأبد، ستُعرض محلياً فقط');
        }
      }catch(ex){
        showToast('⚠️ فشل رفع صورة الشريط السفلي: '+ex.message);
      }
    }
  };
  reader.readAsDataURL(file);
}
function previewMqUrl(val){
  if(!val)return;
  const prv=document.getElementById('mq-img-preview');
  const thumb=document.getElementById('mq-img-thumb');
  prv.style.display='block';thumb.src=val;
  window._mqImgData=val;
}
function clearMqImg(){
  window._mqImgData=null;
  document.getElementById('mq-img-url').value='';
  document.getElementById('mq-img-preview').style.display='none';
  document.getElementById('mq-img-thumb').src='';
  hideMqImg();
}
function applyMqImg(){
  const urlInput=document.getElementById('mq-img-url').value.trim();
  const src=window._mqImgData||urlInput;
  if(!src){
    const st=document.getElementById('mq-img-status');
    if(st){st.textContent='⚠️ لم يتم اختيار صورة';st.style.color='var(--red)';}
    return;
  }
  const wrap=document.getElementById('marquee-bottom-img-wrap');
  const img=document.getElementById('marquee-bottom-img');
  if(wrap&&img){img.src=src;wrap.style.display='block';}
  try{NxStore.setItem('nextor_mq_img',src);}catch(e){}
  const st=document.getElementById('mq-img-status');
  if(st){st.textContent='✅ تم تطبيق الصورة أسفل الـ Marquee';st.style.color='var(--grn)';}
}
function hideMqImg(){
  const wrap=document.getElementById('marquee-bottom-img-wrap');
  if(wrap)wrap.style.display='none';
  try{NxStore.removeItem('nextor_mq_img');}catch(e){}
  const st=document.getElementById('mq-img-status');
  if(st){st.textContent='🙈 الصورة مخفية';st.style.color='var(--muted)';}
}
// Restore saved marquee image on load
(function(){
  try{
    const s=NxStore.getItem('nextor_mq_img');
    if(s){const w=document.getElementById('marquee-bottom-img-wrap');const i=document.getElementById('marquee-bottom-img');if(w&&i){i.src=s;w.style.display='block';}}
  }catch(e){}
})();
// Apply saved banner state
(function(){
  try{
    const v=NxStore.getItem('nextor_ramadan_banner');
    if(v==='0'){const w=document.getElementById('ramadan-banner-wrap');if(w)w.style.display='none';}
    // Restore custom ramadan banner image if saved
    const savedImg=NxStore.getItem('nextor_ramadan_img');
    if(savedImg){
      const wrap=document.getElementById('ramadan-banner-wrap');
      if(wrap&&wrap.style.display!=='none'){
        wrap.innerHTML=`<a href="javascript:void(0)" onclick="document.getElementById('products').scrollIntoView({behavior:'smooth'});return false;" style="display:block;width:100%;line-height:0;overflow:hidden;"><img src="${savedImg}" alt="بانر" style="width:100%;height:auto;display:block;object-fit:cover;"></a>`;
      }
    }
  }catch(e){}
})();
function showOutOfStockMsg(pid){
  if(pid!==undefined){
    openWaitlistModal(pid);
  } else {
    showToast(lang==='ar'?'عذراً، هذا المنتج نفذ من المخزون حالياً 😔':'Sorry, this product is out of stock!');
  }
}
function footerAdminClick(){openAdmin();}
function closeAdmin(){const ov=document.getElementById('admin-ov');ov.classList.add('closing');setTimeout(()=>{ov.classList.remove('open','closing');},300);}
function switchTab(id,btn){
  document.querySelectorAll('.asec').forEach(s=>s.classList.remove('active'));
  document.querySelectorAll('.atab').forEach(b=>b.classList.remove('active'));
  const target = document.getElementById(id);
  if(target) target.classList.add('active');
  if(btn) btn.classList.add('active');
  if(id==='atab-stats') renderStats();
  if(id==='atab-analytics') renderAnalytics();
  if(id==='atab-reviews') renderAdminReviews();
  if(id==='atab-email-cfg'){ populateEmailForm(); setTimeout(checkEmailJSStatus,200); }
  if(id==='atab-codes') renderAdminCodes();
  if(id==='atab-prods') renderAdminProds();
  if(id==='atab-flash'){ const si=document.getElementById('stripe-pk-inp'); if(si)si.value=stripePK||''; const ss=document.getElementById('stripe-status'); if(ss&&stripePK){ ss.textContent='✅ Stripe مفعّل: '+stripePK.slice(0,12)+'...'; ss.style.color='var(--grn)'; } renderBundlesAdmin(); }
  if(id==='atab-orders'){ renderAdminOrders(); const b=document.getElementById('nx-orders-badge'); if(b) b.remove(); try{ NxStore.setItem('nx_last_seen_orders',String(typeof storeStats!=='undefined'&&storeStats.orders?storeStats.orders.length:0)); }catch(e){} }
  if(id==='atab-payments') renderAdminPayments();
  if(id==='atab-flash'){ const nb=document.getElementById('nl-count-badge'); if(nb) nb.textContent=nlSubscribers.length+' مشترك'; }
  if(id==='atab-upsell'){ setUpsellMode(upsellCfg.mode||'auto'); }
  if(id==='atab-daily-deals') renderDailyDealsAdmin();
  if(id==='atab-pd-control') initPdControlAdmin&&initPdControlAdmin();
  if(id==='atab-fx') nxInitFXAdmin();
  if(id==='atab-store-badges') _updateBadgeUI();
  if(id==='atab-progress-bar') initProgressBarAdmin();
  if(id==='atab-backup'){ updateLastBackupTime(); }
  if(id==='atab-admins'){ renderAdminsTab(); }
  if(id==='atab-codes-mgmt'){ renderCodesTab(); }
  if(id==='atab-marketing'){ setTimeout(function(){ if(typeof renderMarketingTab==='function') renderMarketingTab(); }, 50); }
  if(id==='atab-bundles-mgmt'){ setTimeout(function(){ if(typeof renderBundlesTab==='function') renderBundlesTab(); }, 50); }
  if(id==='atab-audit'){ renderAuditTab(); }
  if(id==='atab-renewals'){ renderRenewalsTab(); }
  if(id==='atab-suppliers'){ renderSuppliersTab(); }
  if(id==='atab-tickets'){ renderTicketsTab(); }
  if(id==='atab-abandoned'){ loadAbandonedCarts(); }
  if(id==='atab-invoices'){ renderInvoicesTab(); }
  if(id==='atab-flags'){ renderFlagsTab(); }
  if(id==='atab-payhealth'){ renderPayHealthTab(); }
}

// ══ تحكم في صفحة تفاصيل المنتج ══
function initPdControlAdmin(){
  const sel = document.getElementById('pd-ctrl-pid');
  if(!sel) return;
  sel.innerHTML = '<option value="">— اختر منتج —</option>' +
    products.filter(p=>!p.hidden).map(p=>
      '<option value="'+p.id+'">'+(p.icon||'')+" "+p.name+'</option>'
    ).join('');
}
function loadPdControl(pid){
  const form = document.getElementById('pd-ctrl-form');
  if(!form) return;
  if(!pid){ form.style.display='none'; return; }
  const p = products.find(x=>x.id===Number(pid));
  if(!p){ form.style.display='none'; return; }
  form.style.display='block';
  const g = id => document.getElementById(id);
  if(g('pd-ctrl-longdesc')) g('pd-ctrl-longdesc').value = p.longDesc||p.desc||'';
  if(g('pd-ctrl-features')) g('pd-ctrl-features').value = (p.features||[]).join('\n');
  if(g('pd-ctrl-steps'))    g('pd-ctrl-steps').value    = (p.steps||[]).join('\n');
  if(g('pd-ctrl-stripe'))   g('pd-ctrl-stripe').value   = p.stripeLink||'';
  if(g('pd-ctrl-paypal'))   g('pd-ctrl-paypal').value   = p.paypalLink||'';
}
function savePdControl(){
  const pid = Number(document.getElementById('pd-ctrl-pid')?.value);
  if(!pid){ alert('اختر منتجاً أولاً'); return; }
  const p = products.find(x=>x.id===pid);
  if(!p) return;
  const g = id => document.getElementById(id);
  p.longDesc    = g('pd-ctrl-longdesc')?.value.trim()||p.desc;
  p.features    = (g('pd-ctrl-features')?.value||'').split('\n').filter(s=>s.trim());
  p.steps       = (g('pd-ctrl-steps')?.value||'').split('\n').filter(s=>s.trim());
  p.stripeLink  = g('pd-ctrl-stripe')?.value.trim()||'';
  p.paypalLink  = g('pd-ctrl-paypal')?.value.trim()||'';
  saveToStorage();
  _nxSaveProductCache(p);
  if(typeof window.fb_saveOneProduct==='function'){
    window.fb_saveOneProduct(p).catch(e=>console.warn(e));
  }
  const msg = document.getElementById('pd-ctrl-msg');
  if(msg){ msg.textContent='✅ تم الحفظ بنجاح — صفحة '+p.name+' حُدِّثت'; msg.style.display='block'; setTimeout(()=>msg.style.display='none',3000); }
  showAdminSaveToast('✅ تم حفظ تفاصيل صفحة '+p.name);
}
function renderAdmin(){
  renderAdminProds();
  renderAdminCodes();
  renderDiscountCodes();
  renderStats();
  renderAdminReviews();
  renderAdminOrders();
  renderAdminCustomers();
  renderAdminPayments();
  // ✅ تطبيق واجهة الدور (مسؤول/مشرف) بعد تحميل لوحة الإدارة
  setTimeout(function(){
    if(typeof window._applyRoleUI === 'function') window._applyRoleUI();
  }, 400);
}
function renderAdminReviews(){
  const el=document.getElementById('admin-reviews-list');
  if(!el)return;
  renderFakeReviewsGrid();
  if(!userReviews.length){
    el.innerHTML='<div class="acard" style="text-align:center;padding:30px;color:var(--muted)">لا توجد تقييمات بعد 💬</div>';
    return;
  }
  el.innerHTML=[...userReviews].reverse().map((rv,ri)=>{
    const realIdx=userReviews.length-1-ri;
    const stars='★'.repeat(rv.stars)+'☆'.repeat(5-rv.stars);
    const fakeBadge=rv.fake?`<span style="background:rgba(245,200,66,.1);border:1px solid rgba(245,200,66,.25);color:var(--gold);font-size:.62rem;padding:1px 6px;border-radius:4px;font-weight:700">وهمي</span>`:'<span style="background:rgba(34,197,94,.1);border:1px solid rgba(34,197,94,.25);color:var(--grn);font-size:.62rem;padding:1px 6px;border-radius:4px;font-weight:700">حقيقي</span>';
    return`<div class="acard" style="margin-bottom:10px;display:flex;align-items:flex-start;gap:14px">
      <div style="width:40px;height:40px;border-radius:50%;background:linear-gradient(135deg,var(--ac),var(--ac2));display:flex;align-items:center;justify-content:center;font-size:.95rem;font-weight:900;color:#fff;flex-shrink:0">${rv.initials}</div>
      <div style="flex:1;min-width:0">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;flex-wrap:wrap">
          <span style="font-weight:700;font-size:.88rem">${_nxEsc(rv.name)}</span>
          ${fakeBadge}
          <span style="color:var(--gold);font-size:.82rem">${stars}</span>
          <span style="color:var(--muted);font-size:.72rem">${rv.date||''}</span>
        </div>
        <div style="color:var(--muted);font-size:.84rem;line-height:1.6">${_nxEsc(rv.txt)}</div>
      </div>
      <button onclick="deleteReview(${realIdx})" style="background:rgba(239,68,68,.12);border:1px solid rgba(239,68,68,.3);color:var(--red);padding:5px 11px;border-radius:7px;font-size:.75rem;cursor:pointer;white-space:nowrap;flex-shrink:0;font-family:'Cairo',sans-serif">🗑️ حذف</button>
    </div>`;
  }).join('');
}

// ✅ إدارة طرق الدفع
function renderAdminPayments(){
  const el=document.getElementById('admin-payments-section');
  if(!el)return;
  
  let paymentMethods={};
  try{
    paymentMethods=JSON.parse(NxStore.getItem('nextor_payment_methods')||'{}');
  }catch(e){}
  
  let html=`<div style="display:grid;gap:15px">
    <!-- Benefit Payment Method -->
    <div class="acard" style="padding:15px">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px">
        <span style="font-size:1.3rem">💰</span>
        <span style="font-weight:700;font-size:.95rem">Benefit / PayPal</span>
      </div>
      <div style="display:grid;gap:8px;margin-bottom:10px">
        <label style="font-size:.8rem;color:var(--muted)">رقم حساب Benefit</label>
        <input type="text" id="adm-benefit-account" value="${paymentMethods.benefit?.account||''}" placeholder="نقطة تحويل Benefit" style="width:100%;background:var(--d3);border:1px solid rgba(255,255,255,.1);color:var(--txt);padding:8px 10px;border-radius:8px;font-size:.85rem;font-family:monospace">
      </div>
      <button onclick="savePaymentMethod('benefit')" style="width:100%;background:rgba(245,200,66,.15);border:1px solid rgba(245,200,66,.3);color:var(--gold);padding:8px;border-radius:8px;font-weight:700;cursor:pointer;font-size:.85rem;font-family:'Cairo',sans-serif">💾 حفظ Benefit</button>
    </div>
    
    <!-- Bank Payment Method -->
    <div class="acard" style="padding:15px">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px">
        <span style="font-size:1.3rem">🏦</span>
        <span style="font-weight:700;font-size:.95rem">التحويل البنكي</span>
      </div>
      <div style="display:grid;gap:8px;margin-bottom:10px">
        <label style="font-size:.8rem;color:var(--muted)">اسم البنك</label>
        <input type="text" id="adm-bank-name" value="${paymentMethods.bank?.name||'Bank'}" style="width:100%;background:var(--d3);border:1px solid rgba(255,255,255,.1);color:var(--txt);padding:8px 10px;border-radius:8px;font-size:.85rem">
        
        <label style="font-size:.8rem;color:var(--muted);margin-top:6px">رقم IBAN</label>
        <input type="text" id="adm-bank-iban" value="${paymentMethods.bank?.iban||''}" placeholder="BH29BMAG..." style="width:100%;background:var(--d3);border:1px solid rgba(255,255,255,.1);color:var(--txt);padding:8px 10px;border-radius:8px;font-size:.85rem;font-family:monospace">
        
        <label style="font-size:.8rem;color:var(--muted);margin-top:6px">اسم المستفيد</label>
        <input type="text" id="adm-bank-holder" value="${paymentMethods.bank?.holder||'Nextor Store'}" style="width:100%;background:var(--d3);border:1px solid rgba(255,255,255,.1);color:var(--txt);padding:8px 10px;border-radius:8px;font-size:.85rem">
      </div>
      <button onclick="savePaymentMethod('bank')" style="width:100%;background:rgba(34,197,94,.15);border:1px solid rgba(34,197,94,.3);color:var(--grn);padding:8px;border-radius:8px;font-weight:700;cursor:pointer;font-size:.85rem;font-family:'Cairo',sans-serif">💾 حفظ البنك</button>
    </div>
    
    <!-- PayPal Info -->
    <div class="acard" style="padding:15px;background:rgba(0,112,243,.08);border:1px solid rgba(0,112,243,.2)">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">
        <span style="font-size:1.3rem">💳</span>
        <span style="font-weight:700;font-size:.95rem;color:#0070f3">PayPal</span>
      </div>
      <p style="font-size:.82rem;color:var(--muted);margin:0">حساب PayPal مدمج تلقائياً: <strong style="color:#0070f3">a7med092@paypal.com</strong></p>
      <p style="font-size:.75rem;color:var(--muted);margin:6px 0 0">سيتم فتح رابط الدفع المباشر عند اختيار PayPal من قبل المشتري.</p>
    </div>
  </div>`;
  
  el.innerHTML=html;
}

function savePaymentMethod(method){
  let paymentMethods={};
  try{
    paymentMethods=JSON.parse(NxStore.getItem('nextor_payment_methods')||'{}');
  }catch(e){}
  
  if(method==='benefit'){
    paymentMethods.benefit={
      account:document.getElementById('adm-benefit-account')?.value||''
    };
  } else if(method==='bank'){
    paymentMethods.bank={
      name:document.getElementById('adm-bank-name')?.value||'Bank',
      iban:document.getElementById('adm-bank-iban')?.value||'',
      holder:document.getElementById('adm-bank-holder')?.value||'Nextor Store'
    };
  }
  
  try{
    NxStore.setItem('nextor_payment_methods',JSON.stringify(paymentMethods));
    showToast(`✅ تم حفظ بيانات ${method==='benefit'?'Benefit':'البنك'}`);
    
    // حاول الحفظ في Firebase أيضاً
    if(typeof window.fb_savePaymentMethods==='function'){
      window.fb_savePaymentMethods(paymentMethods).catch(e=>console.warn('fb_savePaymentMethods failed',e));
    }
  }catch(e){
    console.error('Error saving payment method:',e);
  }
}

function deleteReview(idx){
  if(!confirm('حذف هذا التقييم نهائياً؟'))return;
  userReviews.splice(idx,1);
  saveReviews();
  renderAdminReviews();
  renderUserReviews();
  setTimeout(initRevSlider,100);
  showToast();
}

// ── FAKE REVIEWS BANK ──
const FAKE_REVIEWS=[
  {name:'أحمد الزهراني',   stars:5, txt:'ما شاء الله، أسرع متجر جربته. الكود وصل قبل ما أغمض عيني!'},
  {name:'محمد العتيبي',    stars:5, txt:'اشتريت PS Plus وجاء الكود فوري. سعر ما يتكلم، شكراً نكستور!'},
  {name:'عبدالله الشمري',  stars:5, txt:'تجربة ممتازة من أول مرة. المتجر موثوق ١٠٠٪'},
  {name:'خالد الدوسري',    stars:5, txt:'دايم أشتري من نكستور، ما خذلني أبدًا. ضمان ذهبي حقيقي'},
  {name:'سعود البقمي',     stars:5, txt:'أنصح كل الجيمرز! الأسعار أرخص من السوق بكثير'},
  {name:'فيصل المطيري',    stars:5, txt:'الدعم سريع جداً، ردوا علي خلال دقيقتين. خدمة خمس نجوم'},
  {name:'راشد القحطاني',   stars:5, txt:'اشتريت كود PS5 والحين ألعب. تسليم فوري ما في كلام!'},
  {name:'ناصر الغامدي',    stars:4, txt:'ممتاز، السعر كويس والتسليم كان خلال دقيقة واحدة بالضبط'},
  {name:'عمر الحربي',      stars:5, txt:'ثقة عالية وتعامل راقي. هذا المتجر يستاهل أكثر من ٥ نجوم'},
  {name:'يوسف السبيعي',    stars:5, txt:'أفضل تجربة شراء رقمي في حياتي. صادق مو مبالغ'},
  {name:'سارة المالكي',    stars:5, txt:'اشتريت لأخوي هدية وفرح جداً! الكود شغال مية بالمية'},
  {name:'نورة العسيري',    stars:5, txt:'متجر محترم ومضمون. وصلني كل شيء صح وبدون مشاكل'},
  {name:'ريم الجهني',      stars:5, txt:'سعيدة بالشراء! سرعة في التسليم وسعر حلو. رح أرجع ثاني'},
  {name:'هنوف الزهراني',   stars:4, txt:'تجربة كويسة، بس الموقع يحتاج تطوير بسيط. بالكل ممتاز'},
  {name:'Khalid Al-Rashidi', stars:5, txt:'Best digital store in Bahrain, super fast delivery and great prices!'},
  {name:'Ali Hassan',       stars:5, txt:'Ordered PS Plus and got the code instantly. 100% legit store'},
  {name:'Sara Mohammed',    stars:5, txt:'Amazing service! Got my code in seconds. Highly recommend'},
  {name:'Ahmed Omar',       stars:5, txt:'Cheapest and fastest. Will definitely buy again from Nextor'},
  {name:'بدر الرشيدي',     stars:5, txt:'اشتريت Spider-Man 2 وشغلت فوري. مشكور نكستور!'},
  {name:'وليد الحمدان',    stars:5, txt:'الجيمرز يثقوا فيه! كل مرة أطلب يوصلني في لحظة. 🔥'},
];

function renderFakeReviewsGrid(){
  const el=document.getElementById('fake-reviews-grid');
  if(!el)return;
  el.innerHTML=FAKE_REVIEWS.map((rv,i)=>{
    const already=userReviews.some(r=>r.name===rv.name);
    return`<div style="background:var(--d3);border:1px solid rgba(255,255,255,.07);border-radius:10px;padding:10px 12px;display:flex;align-items:center;justify-content:space-between;gap:8px">
      <div style="min-width:0">
        <div style="font-weight:700;font-size:.82rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${rv.name}</div>
        <div style="font-size:.72rem;color:var(--gold)">${'★'.repeat(rv.stars)}</div>
      </div>
      <button onclick="addFakeReview(${i})" ${already?'disabled':''} style="background:${already?'rgba(34,197,94,.1)':'rgba(245,200,66,.15)'};border:1px solid ${already?'rgba(34,197,94,.3)':'rgba(245,200,66,.3)'};color:${already?'var(--grn)':'var(--gold)'};padding:4px 10px;border-radius:6px;font-size:.74rem;font-weight:700;cursor:${already?'default':'pointer'};font-family:'Cairo',sans-serif;white-space:nowrap;flex-shrink:0">${already?'✓ مضاف':'+ إضافة'}</button>
    </div>`;
  }).join('');
}

function addFakeReview(idx){
  const rv=FAKE_REVIEWS[idx];
  if(!rv)return;
  if(userReviews.some(r=>r.name===rv.name)){showToast('هذا العميل مضاف بالفعل');return;}
  const now=Date.now()-Math.floor(Math.random()*7*24*3600*1000); // random date within last week
  userReviews.push({
    name:rv.name,
    initials:rv.name.charAt(0).toUpperCase(),
    stars:rv.stars,
    txt:rv.txt,
    date:new Date(now).toISOString().slice(0,10),
    ts:now,
    fake:true
  });
  saveReviews();
  renderAdminReviews();
  renderFakeReviewsGrid();
  renderUserReviews();
  updateAboutStats();
  setTimeout(initRevSlider,100);
  showToast('✅ تم إضافة '+rv.name);
}

function addAllFakeReviews(){
  let added=0;
  FAKE_REVIEWS.forEach((rv,i)=>{
    if(userReviews.some(r=>r.name===rv.name))return;
    const now=Date.now()-Math.floor(Math.random()*14*24*3600*1000);
    userReviews.push({
      name:rv.name,
      initials:rv.name.charAt(0).toUpperCase(),
      stars:rv.stars,
      txt:rv.txt,
      date:new Date(now).toISOString().slice(0,10),
      ts:now,
      fake:true
    });
    added++;
  });
  saveReviews();
  renderAdminReviews();
  renderFakeReviewsGrid();
  renderUserReviews();
  updateAboutStats();
  setTimeout(initRevSlider,100);
  showToast('✅ تم إضافة '+added+' تقييم');
}

function clearAllReviews(){
  if(!userReviews.length){showToast('لا توجد تقييمات');return;}
  if(!confirm('حذف جميع التقييمات ('+userReviews.length+') نهائياً؟'))return;
  userReviews=[];
  saveReviews();
  renderAdminReviews();
  renderFakeReviewsGrid();
  renderUserReviews();
  setTimeout(initRevSlider,100);
  showToast('✅ تم حذف جميع التقييمات');
}
function renderStats(){
  const el=document.getElementById('stats-container');
  if(!el)return;
  const now=new Date();
  const todayStr=now.toISOString().slice(0,10);
  const orders=storeStats.orders||[];
  const visits=storeStats.visits||[];

  // --- KPIs ---
  const totalOrders=orders.length;
  const totalRevenue=orders.reduce((s,o)=>s+(o.finalPrice||o.origPrice||0),0);
  const avgOrder=totalOrders?totalRevenue/totalOrders:0;
  const uniqueCustomers=new Set(orders.map(o=>o.email)).size;

  // Today
  const todayOrders=orders.filter(o=>o.date===todayStr);
  const todayRevenue=todayOrders.reduce((s,o)=>s+(o.finalPrice||o.origPrice||0),0);
  const todayVisits=visits.filter(v=>v.date===todayStr).length;

  // Last 7 days
  const days7=[...Array(7)].map((_,i)=>{
    const d=new Date(now); d.setDate(d.getDate()-i);
    return d.toISOString().slice(0,10);
  }).reverse();
  const chartData=days7.map(d=>({
    date:d,
    label:new Date(d).toLocaleDateString('ar-SA',{weekday:'short',month:'numeric',day:'numeric'}),
    orders:orders.filter(o=>o.date===d).length,
    revenue:orders.filter(o=>o.date===d).reduce((s,o)=>s+(o.finalPrice||o.origPrice||0),0),
    visits:visits.filter(v=>v.date===d).length
  }));

  // Top products
  const prodCount={};
  orders.forEach(o=>{if(o.product)prodCount[o.product]=(prodCount[o.product]||0)+1;});
  const topProds=Object.entries(prodCount).sort((a,b)=>b[1]-a[1]).slice(0,5);

  // Payment methods
  const payCount={};
  orders.forEach(o=>{payCount[o.payMethod]=(payCount[o.payMethod]||0)+1;});

  // --- Recent orders ---
  const recentOrders=orders.slice(-20).reverse();

  // Max for chart scale
  const maxVisits=Math.max(...chartData.map(d=>d.visits),1);
  const maxOrders=Math.max(...chartData.map(d=>d.orders),1);
  const maxRev=Math.max(...chartData.map(d=>d.revenue),1);

  const barColor='rgba(245,200,66,.75)';
  const barColor2='rgba(124,58,237,.7)';
  const barColor3='rgba(34,197,94,.7)';

  function bar(val,max,color){
    const pct=Math.max(4,Math.round((val/max)*100));
    return `<div style="display:flex;align-items:flex-end;gap:0;height:60px;width:100%">
      <div style="width:100%;height:${pct}%;background:${color};border-radius:4px 4px 0 0;transition:height .4s;position:relative;" title="${val}">
        ${val>0?`<span style="position:absolute;top:-18px;left:50%;transform:translateX(-50%);font-size:.65rem;color:var(--txt);white-space:nowrap">${val}</span>`:''}
      </div></div>`;
  }

  const payLabels={'visa':'💳 Visa','paypal':'🅿️ PayPal','benefit':'🇧🇭 Benefit','bank':'🏛️ بنك',''   :'غير محدد'};

  el.innerHTML=`
  <!-- KPI CARDS -->
  <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px;margin-bottom:20px">
    ${[
      {icon:'🛒',label:'إجمالي الطلبات',val:totalOrders,sub:'منذ البداية',color:'var(--gold)'},
      {icon:'💰',label:'إجمالي الإيرادات',val:'$'+totalRevenue.toFixed(2),sub:'منذ البداية',color:'var(--grn)'},
      {icon:'👥',label:'العملاء الفريدون',val:uniqueCustomers,sub:'بريد مختلف',color:'var(--ac2)'},
      {icon:'📈',label:'متوسط قيمة الطلب',val:'$'+avgOrder.toFixed(2),sub:'لكل طلب',color:'#f97316'},
      {icon:'📅',label:'طلبات اليوم',val:todayOrders.length,sub:'$'+todayRevenue.toFixed(2)+' اليوم',color:'var(--gold)'},
      {icon:'👁️',label:'زيارات اليوم',val:todayVisits,sub:'هذا الجلسات',color:'var(--ac2)'},
    ].map(k=>`<div style="background:var(--d3);border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:16px 14px">
      <div style="font-size:1.6rem;margin-bottom:6px">${k.icon}</div>
      <div style="font-family:'Tajawal',sans-serif;font-weight:900;font-size:1.35rem;color:${k.color};margin-bottom:3px">${k.val}</div>
      <div style="font-size:.72rem;color:var(--muted);font-weight:600">${k.label}</div>
      <div style="font-size:.68rem;color:rgba(255,255,255,.3);margin-top:2px">${k.sub}</div>
    </div>`).join('')}
  </div>

  <!-- CHARTS ROW -->
  <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;margin-bottom:20px">
    <!-- Visits chart -->
    <div style="background:var(--d3);border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:16px">
      <div style="font-weight:700;font-size:.82rem;margin-bottom:4px">👁️ الزيارات اليومية</div>
      <div style="font-size:.7rem;color:var(--muted);margin-bottom:14px">آخر 7 أيام</div>
      <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;align-items:end;height:80px">
        ${chartData.map(d=>`<div style="display:flex;flex-direction:column;align-items:center;gap:2px;height:100%">
          ${bar(d.visits,maxVisits,barColor2)}
          <div style="font-size:.58rem;color:var(--muted);writing-mode:vertical-rl;transform:rotate(180deg);white-space:nowrap">${d.label}</div>
        </div>`).join('')}
      </div>
    </div>
    <!-- Orders chart -->
    <div style="background:var(--d3);border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:16px">
      <div style="font-weight:700;font-size:.82rem;margin-bottom:4px">🛒 الطلبات اليومية</div>
      <div style="font-size:.7rem;color:var(--muted);margin-bottom:14px">آخر 7 أيام</div>
      <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;align-items:end;height:80px">
        ${chartData.map(d=>`<div style="display:flex;flex-direction:column;align-items:center;gap:2px;height:100%">
          ${bar(d.orders,maxOrders,barColor)}
          <div style="font-size:.58rem;color:var(--muted);writing-mode:vertical-rl;transform:rotate(180deg);white-space:nowrap">${d.label}</div>
        </div>`).join('')}
      </div>
    </div>
    <!-- Revenue chart -->
    <div style="background:var(--d3);border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:16px">
      <div style="font-weight:700;font-size:.82rem;margin-bottom:4px">💵 الإيرادات اليومية</div>
      <div style="font-size:.7rem;color:var(--muted);margin-bottom:14px">آخر 7 أيام</div>
      <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;align-items:end;height:80px">
        ${chartData.map(d=>`<div style="display:flex;flex-direction:column;align-items:center;gap:2px;height:100%">
          ${bar(d.revenue,maxRev,barColor3)}
          <div style="font-size:.58rem;color:var(--muted);writing-mode:vertical-rl;transform:rotate(180deg);white-space:nowrap">${d.label}</div>
        </div>`).join('')}
      </div>
    </div>
  </div>

  <!-- TOP PRODUCTS + PAYMENT METHODS -->
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:20px">
    <div style="background:var(--d3);border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:16px">
      <div style="font-weight:700;font-size:.85rem;margin-bottom:14px">🏆 أكثر المنتجات مبيعاً</div>
      ${topProds.length?topProds.map(([name,count],i)=>`
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:9px">
          <span style="background:rgba(245,200,66,.15);color:var(--gold);width:22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:.72rem;font-weight:900;flex-shrink:0">${i+1}</span>
          <span style="flex:1;font-size:.8rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${name}</span>
          <span style="background:var(--d4);color:var(--gold);padding:2px 9px;border-radius:5px;font-size:.75rem;font-weight:700">${count}</span>
        </div>`).join('')
      :'<div style="color:var(--muted);font-size:.8rem;text-align:center;padding:20px">لا توجد طلبات بعد</div>'}
    </div>
    <div style="background:var(--d3);border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:16px">
      <div style="font-weight:700;font-size:.85rem;margin-bottom:14px">💳 طرق الدفع</div>
      ${Object.keys(payCount).length?Object.entries(payCount).sort((a,b)=>b[1]-a[1]).map(([method,count])=>{
        const pct=Math.round((count/totalOrders)*100);
        return `<div style="margin-bottom:10px">
          <div style="display:flex;justify-content:space-between;margin-bottom:3px">
            <span style="font-size:.78rem">${payLabels[method]||method}</span>
            <span style="font-size:.78rem;color:var(--gold);font-weight:700">${count} (${pct}%)</span>
          </div>
          <div style="background:var(--d4);border-radius:4px;height:6px;overflow:hidden">
            <div style="width:${pct}%;height:100%;background:var(--gold);border-radius:4px;transition:width .4s"></div>
          </div>
        </div>`;
      }).join('')
      :'<div style="color:var(--muted);font-size:.8rem;text-align:center;padding:20px">لا توجد طلبات بعد</div>'}
    </div>
  </div>

  <!-- RECENT ORDERS TABLE -->
  <div style="background:var(--d3);border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:16px;margin-bottom:16px">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px">
      <div style="font-weight:700;font-size:.85rem">📋 آخر الطلبات</div>
      <button onclick="clearAllStats()" style="background:rgba(239,68,68,.1);border:1px solid rgba(239,68,68,.25);color:var(--red);padding:4px 12px;border-radius:6px;font-size:.72rem;cursor:pointer;font-family:'Cairo',sans-serif">🗑️ مسح الكل</button>
    </div>
    ${recentOrders.length?`
    <div style="overflow-x:auto">
      <table style="width:100%;border-collapse:collapse;font-size:.78rem">
        <thead>
          <tr style="border-bottom:1px solid rgba(255,255,255,.1)">
            <th style="text-align:right;padding:6px 8px;color:var(--muted);font-weight:600">#</th>
            <th style="text-align:right;padding:6px 8px;color:var(--muted);font-weight:600">التاريخ</th>
            <th style="text-align:right;padding:6px 8px;color:var(--muted);font-weight:600">المنتج</th>
            <th style="text-align:right;padding:6px 8px;color:var(--muted);font-weight:600">البريد</th>
            <th style="text-align:right;padding:6px 8px;color:var(--muted);font-weight:600">الدفع</th>
            <th style="text-align:right;padding:6px 8px;color:var(--muted);font-weight:600">الخصم</th>
            <th style="text-align:right;padding:6px 8px;color:var(--muted);font-weight:600">المبلغ</th>
          </tr>
        </thead>
        <tbody>
          ${recentOrders.map((o,i)=>`<tr style="border-bottom:1px solid rgba(255,255,255,.04);${i%2===0?'background:rgba(255,255,255,.02)':''}">
            <td style="padding:7px 8px;color:var(--muted);font-size:.7rem">${o.id||'-'}</td>
            <td style="padding:7px 8px;white-space:nowrap">${o.date||'-'}</td>
            <td style="padding:7px 8px;max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${_nxEsc(o.product||'-')}</td>
            <td style="padding:7px 8px;color:var(--muted);direction:ltr">${_nxEsc(o.email||'-')}</td>
            <td style="padding:7px 8px">${payLabels[o.payMethod]||o.payMethod||'-'}</td>
            <td style="padding:7px 8px;color:var(--grn)">${o.coupon?'🏷️ '+o.coupon:'-'}</td>
            <td style="padding:7px 8px;color:var(--gold);font-family:'Tajawal',sans-serif;font-weight:700">$${(o.finalPrice||o.origPrice||0).toFixed(2)}</td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>`
    :'<div style="text-align:center;padding:30px;color:var(--muted)">لا توجد طلبات بعد 🛒</div>'}
  </div>

  <!-- RESET STATS NOTE -->
  <div style="font-size:.72rem;color:rgba(255,255,255,.25);text-align:center">
    الإحصائيات محفوظة محلياً على هذا الجهاز • آخر تحديث: ${new Date().toLocaleString('ar-SA')}
  </div>`;
}
window.szStyle = function(p, ratio){
  const current = p.imgSize || '16:9';
  const active = current === ratio;
  return `border-color:${active ? 'var(--gold)' : 'rgba(255,255,255,.12)'};background:${active ? 'rgba(245,200,66,.15)' : 'var(--d4)'};color:${active ? 'var(--gold)' : 'var(--muted)'};`;
}
function renderAdminProds(){
  const BADGES=[{v:'جديد',l:'🆕 جديد'},{v:'الأكثر مبيعاً',l:'🔥 الأكثر مبيعياً'},{v:'الأكثر طلباً',l:'⭐ الأكثر طلباً'},{v:'خصم',l:'💥 خصم'},{v:'حصري',l:'👑 حصري'},{v:'مجاني',l:'🎁 مجاني'}];
  const CATS=[{v:'ps5',l:'🔵 PS5'},{v:'ps4',l:'🔷 PS4'},{v:'pc',l:'💻 PC/Steam'},{v:'ai',l:'🤖 AI'},{v:'free',l:'🎁 مجاني'},{v:'plus5',l:'⭐ Plus PS5'},{v:'plus4',l:'⭐ Plus PS4'}];
  const grid=document.getElementById('admin-prods-grid');
  if(!grid)return;
  const search = ((document.getElementById('prods-search')||{}).value || '').trim().toLowerCase();
  const catFilter = ((document.getElementById('prods-cat-filter')||{}).value || '').trim().toLowerCase();
  const status = ((document.getElementById('prods-status-filter')||{}).value || '').trim();
  const allProds = Array.isArray(products) ? products : [];
  const filteredProds = allProds.filter(function(p) {
    const name = (p.name||'').toLowerCase();
    const nameEn = (p.nameEn||'').toLowerCase();
    const desc = (p.desc||'').toLowerCase();
    const badge = (p.badge||'').toLowerCase();
    const category = (p.cat||p.category||'').toLowerCase();
    const idValue = String(p.id||'').toLowerCase();
    const matchSearch = !search || name.includes(search) || nameEn.includes(search) || desc.includes(search) || badge.includes(search) || category.includes(search) || idValue.includes(search);
    const matchCat = !catFilter || category.includes(catFilter);
    const codes = Array.isArray(p.codes) ? p.codes : [];
    const avail = codes.filter(function(c){ return !c.used && c.status !== 'used'; }).length;
    const matchStatus = !status ||
      (status === 'visible' && !p.hidden) ||
      (status === 'hidden'  && p.hidden) ||
      (status === 'low'     && avail < 3);
    return matchSearch && matchCat && matchStatus;
  });
  const hiddenCount = allProds.filter(function(p){ return p.hidden; }).length;
  const lowStockCount = allProds.filter(function(p){
    const codes = Array.isArray(p.codes) ? p.codes : [];
    return codes.filter(function(c){ return !c.used && c.status !== 'used'; }).length < 3;
  }).length;
  var bar = document.getElementById('prods-count-bar');
  if(bar) bar.textContent = 'يعرض ' + filteredProds.length + ' من ' + allProds.length + ' منتجات • مخفي: ' + hiddenCount + ' • منخفض المخزون: ' + lowStockCount;
  const prods = filteredProds;
  if(prods.length===0){
    grid.innerHTML = '<div class="acard" style="text-align:center;padding:24px;color:var(--muted)">لا توجد منتجات مطابقة للبحث الحالية.</div>';
    return;
  }
  grid.innerHTML=prods.map(raw=>{
    const p = {
      id:'', name:'', nameEn:'', desc:'', longDesc:'', priceUSD:0, oldPriceUSD:0,
      badge:'', badgeEn:'', cat:'', icon:'📦', bg:'bg-ai', img:'', img2:'', video:'',
      imgSize:'16:9', imgH:180, stock:-1, hidden:false,
      codes:[], steps:[], stepsEn:[], stripeLink:'', paypalLink:'',
      ...raw
    };
    p.codes = Array.isArray(p.codes) ? p.codes : [];
    p.steps = Array.isArray(p.steps) ? p.steps : [];
    p.stepsEn = Array.isArray(p.stepsEn) ? p.stepsEn : [];
    const catSel=CATS.map(o=>`<option value="${o.v}"${o.v===p.cat?' selected':''}>${o.l}</option>`).join('');
    const badgeBtns=BADGES.map(o=>{const a=p.badge===o.v;return`<button type="button" onclick="setAdminBadge(${p.id},'${o.v}')" id="bb-${p.id}-${o.v.replace(/\s/g,'_')}" style="background:${a?'rgba(245,200,66,.2)':'var(--d4)'};border:1px solid ${a?'var(--gold)':'rgba(255,255,255,.1)'};color:${a?'var(--gold)':'var(--muted)'};padding:5px 10px;border-radius:7px;font-size:.75rem;font-weight:700;cursor:pointer;transition:all .2s">${o.l}</button>`;}).join('');
    const prvStyle=p.img?'':'display:none';
    return`<div class="acard" style="${p.hidden?'border-color:rgba(245,200,66,.2);opacity:.75;':''}">
      <h4 id="ahdr-${p.id}" style="display:flex;align-items:center;gap:8px">${p.icon} ${p.name}${p.hidden?'<span style="font-size:.68rem;background:rgba(245,200,66,.15);color:var(--gold);padding:2px 8px;border-radius:10px;font-weight:600">مخفي</span>':''}</h4>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:9px">
        <div class="afield"><label>اسم عربي</label><input value="${p.name||''}" id="ap-name-${p.id}"></div>
        <div class="afield"><label>اسم إنجليزي</label><input value="${p.nameEn||p.name||''}" id="ap-nameen-${p.id}"></div>
      </div>
      <div class="afield"><label>وصف قصير</label><textarea id="ap-desc-${p.id}">${p.desc||''}</textarea></div>
      <div class="afield"><label>وصف مفصّل</label><textarea id="ap-longdesc-${p.id}" style="min-height:70px">${p.longDesc||p.desc||''}</textarea></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:9px">
        <div class="afield"><label>السعر (USD)</label><input type="number" step="0.01" value="${p.priceUSD}" id="ap-price-${p.id}"></div>
        <div class="afield"><label>السعر القديم (USD)</label><input type="number" step="0.01" value="${p.oldPriceUSD||0}" id="ap-oldprice-${p.id}"></div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:9px">
        <div class="afield"><label>القسم</label><select id="ap-cat-${p.id}">${catSel}</select></div>
        <div class="afield"><label>أيقونة Emoji</label><input value="${p.icon||'📦'}" id="ap-icon-${p.id}" style="font-size:1.2rem;text-align:center"></div>
      </div>
      <div class="afield">
        <label>🏷️ الوسم</label>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:7px">${badgeBtns}
          <button type="button" onclick="setAdminBadge(${p.id},'')" style="background:var(--d4);border:1px solid rgba(255,255,255,.1);color:var(--muted);padding:5px 9px;border-radius:7px;font-size:.75rem;cursor:pointer">✕</button>
        </div>
        <input value="${p.badge||''}" id="ap-badge-${p.id}" placeholder="أو اكتب وسماً مخصصاً...">
      </div>
      <div class="afield">
        <label>🖼️ صورة المنتج</label>
        <div style="border:1px solid rgba(245,200,66,.15);border-radius:10px;padding:11px;background:rgba(245,200,66,.03)">
          <div id="ap-prv-${p.id}" style="${prvStyle};margin-bottom:9px">
            <img src="${p.img||''}" id="ap-thumb-${p.id}" style="width:100%;max-height:130px;object-fit:cover;border-radius:8px;border:1px solid rgba(255,255,255,.1)" onerror="this.parentElement.style.display='none'">
            <button type="button" onclick="clearAdminImg(${_qid(p.id)})" style="margin-top:5px;width:100%;background:rgba(239,68,68,.12);border:1px solid rgba(239,68,68,.3);color:var(--red);padding:4px 8px;border-radius:6px;font-size:.74rem;cursor:pointer">✕ إزالة الصورة</button>
          </div>
          <label style="display:flex;align-items:center;justify-content:center;gap:6px;background:var(--ac);color:#fff;padding:8px 12px;border-radius:8px;font-weight:700;font-size:.8rem;cursor:pointer;margin-bottom:7px">
            📁 استيراد صورة من الجهاز
            <input type="file" accept="image/*" style="display:none" onchange="importAdminImg(this,${p.id})">
          </label>
          <div style="display:flex;gap:7px;margin-bottom:9px">
            <input type="url" value="${p.img&&p.img.startsWith('data:')?'':p.img||''}" id="ap-img-${p.id}" placeholder="أو رابط URL..." style="flex:1;background:var(--d4);border:1px solid rgba(255,255,255,.1);border-radius:8px;padding:7px 10px;color:var(--txt);font-size:1rem;outline:none">
            <button type="button" onclick="previewAdminImg(${_qid(p.id)})" style="background:var(--d4);border:1px solid rgba(255,255,255,.15);color:var(--muted);padding:7px 10px;border-radius:8px;font-size:.78rem;cursor:pointer">👁️</button>
            <label style="background:rgba(245,200,66,.12);border:1px solid rgba(245,200,66,.3);color:var(--gold);padding:7px 10px;border-radius:8px;font-size:.78rem;cursor:pointer;white-space:nowrap">
              📁 رفع
              <input type="file" accept="image/*" style="display:none" onchange="importAdminImg(${p.id},this)">
            </label>
          </div>
          <div style="font-size:.73rem;color:var(--muted);font-weight:700;margin-bottom:6px">📐 نسبة عرض الصورة في الوصف</div>
          <div style="display:flex;gap:6px">
            <button type="button" onclick="setImgSize(${p.id},'16:9')" id="sz169-${p.id}" style="flex:1;padding:7px 5px;border-radius:8px;font-weight:700;font-size:.75rem;cursor:pointer;transition:all .2s;${typeof window.szStyle==='function'?window.szStyle(p,'16:9'):''}">🖥️ 1920×1080<br><small style="opacity:.7">16:9 — افتراضي</small></button>
            <button type="button" onclick="setImgSize(${p.id},'1:1')" id="sz11-${p.id}" style="flex:1;padding:7px 5px;border-radius:8px;font-weight:700;font-size:.75rem;cursor:pointer;transition:all .2s;${typeof window.szStyle==='function'?window.szStyle(p,'1:1'):''}">⬛ 1080×1080<br><small style="opacity:.7">مربع 1:1</small></button>
            <button type="button" onclick="setImgSize(${p.id},'4:5')" id="sz45-${p.id}" style="flex:1;padding:7px 5px;border-radius:8px;font-weight:700;font-size:.75rem;cursor:pointer;transition:all .2s;${typeof window.szStyle==='function'?window.szStyle(p,'4:5'):''}">📱 1080×1350<br><small style="opacity:.7">طولي 4:5</small></button>
          </div>
        </div>
      </div>
      <div class="afield">
        <label>📐 ارتفاع الصورة في البطاقة (<span id="imgH-val-${p.id}">${p.imgH||180}</span> px)</label>
        <div style="display:flex;align-items:center;gap:10px">
          <input type="range" min="100" max="360" step="10" value="${p.imgH||180}"
            id="imgH-${p.id}"
            oninput="setImgH(${p.id},this.valueAsNumber)"
            style="flex:1;accent-color:var(--gold)">
        </div>
        <div style="display:flex;gap:6px;margin-top:6px">
          <button type="button" onclick="setImgH(${p.id},100)" style="flex:1;padding:4px 2px;border-radius:6px;font-size:.7rem;font-weight:700;cursor:pointer;border:1px solid rgba(255,255,255,.1);background:var(--d4);color:var(--muted)">100</button>
          <button type="button" onclick="setImgH(${p.id},140)" style="flex:1;padding:4px 2px;border-radius:6px;font-size:.7rem;font-weight:700;cursor:pointer;border:1px solid rgba(255,255,255,.1);background:var(--d4);color:var(--muted)">140</button>
          <button type="button" onclick="setImgH(${p.id},180)" style="flex:1;padding:4px 2px;border-radius:6px;font-size:.7rem;font-weight:700;cursor:pointer;border:1px solid rgba(255,255,255,.1);background:var(--d4);color:var(--muted)">180</button>
          <button type="button" onclick="setImgH(${p.id},220)" style="flex:1;padding:4px 2px;border-radius:6px;font-size:.7rem;font-weight:700;cursor:pointer;border:1px solid rgba(255,255,255,.1);background:var(--d4);color:var(--muted)">220</button>
          <button type="button" onclick="setImgH(${p.id},260)" style="flex:1;padding:4px 2px;border-radius:6px;font-size:.7rem;font-weight:700;cursor:pointer;border:1px solid rgba(255,255,255,.1);background:var(--d4);color:var(--muted)">260</button>
          <button type="button" onclick="setImgH(${p.id},300)" style="flex:1;padding:4px 2px;border-radius:6px;font-size:.7rem;font-weight:700;cursor:pointer;border:1px solid rgba(255,255,255,.1);background:var(--d4);color:var(--muted)">300</button>
        </div>
      </div>
      <div class="afield">
        <label>📦 الكمية المتاحة</label>
        <div style="display:flex;gap:8px;align-items:center">
          <input type="number" min="-1" value="${p.stock===undefined?-1:p.stock}" id="ap-stock-${p.id}" style="width:100px" placeholder="-1 = غير محدود">
          <span style="font-size:.72rem;color:var(--muted)">-1 = غير محدود</span>
          <span style="font-size:.72rem;padding:2px 8px;border-radius:5px;background:${p.stock===0?'rgba(239,68,68,.15)':p.stock>0&&p.stock<=5?'rgba(245,200,66,.15)':'rgba(34,197,94,.1)'};color:${p.stock===0?'var(--red)':p.stock>0&&p.stock<=5?'var(--gold)':'var(--grn)'}">
            ${p.stock===0?'نفذ':p.stock>0&&p.stock<=5?'محدود':'متوفر'}
          </span>
        </div>
      </div>
      <div class="afield"><label>خطوات الشراء (سطر لكل خطوة)</label><textarea id="ap-steps-${p.id}" style="min-height:65px">${(p.steps||[]).join('\n')}</textarea></div>
      <div style="border:1px solid rgba(124,58,237,.2);border-radius:10px;padding:12px;margin-bottom:10px;background:rgba(124,58,237,.04)">
        <div style="font-weight:700;font-size:.78rem;color:var(--ac2);margin-bottom:6px">💳 Stripe Payment Link</div>
        <input type="url" id="ap-stripe-${p.id}" value="${p.stripeLink||''}" placeholder="https://buy.stripe.com/xxxx" style="width:100%;background:var(--d4);border:1px solid rgba(255,255,255,.1);border-radius:8px;padding:7px 10px;color:var(--txt);font-size:1rem;outline:none;box-sizing:border-box;font-family:monospace">
        <div style="font-size:.7rem;color:var(--muted);margin-top:5px">${p.stripeLink?'<span style=\"color:var(--grn)\">✅ مربوط — الفيزا ستفتح Stripe مباشرة</span>':'⬜ فارغ — سيستخدم الفورم العادي'}</div>
        <label style="font-size:.75rem;color:var(--muted);display:block;margin-top:10px;margin-bottom:4px">🅿️ رابط PayPal الخاص بهذا المنتج (اختياري)</label>
        <input type="url" id="ap-paypal-${p.id}" value="${p.paypalLink||''}" placeholder="https://paypal.me/اسمك أو رابط زر PayPal" style="width:100%;background:var(--d4);border:1px solid rgba(255,255,255,.1);border-radius:8px;padding:7px 10px;color:var(--txt);font-size:1rem;outline:none;box-sizing:border-box;font-family:monospace">
        <div style="font-size:.7rem;color:var(--muted);margin-top:5px">${p.paypalLink?'<span style=\"color:var(--grn)\">✅ مربوط — PayPal سيفتح مباشرة لهذا المنتج</span>':'⬜ فارغ — سيستخدم رابط PayPal العام'}</div>
      </div>
      <div class="aactions">
        <button class="btn-save" onclick="saveProduct(${_qid(p.id)})">💾 حفظ</button>
        <button type="button" onclick="openProductDetailPage(${_qid(p.id)})" style="background:rgba(56,189,248,.12);border:1px solid rgba(56,189,248,.25);color:#38bdf8;padding:7px 12px;border-radius:8px;font-size:.78rem;cursor:pointer;font-family:'Cairo',sans-serif">🔗 صفحة المنتج</button>
        <button type="button" onclick="adminOpenProductCheckout(${_qid(p.id)})" style="background:rgba(34,197,94,.12);border:1px solid rgba(34,197,94,.25);color:var(--grn);padding:7px 12px;border-radius:8px;font-size:.78rem;cursor:pointer;font-family:'Cairo',sans-serif">🛒 صفحة الدفع</button>
        <button type="button" onclick="adminCopyProductDetailLink(${_qid(p.id)})" style="background:rgba(249,115,22,.12);border:1px solid rgba(249,115,22,.25);color:#f97316;padding:7px 12px;border-radius:8px;font-size:.78rem;cursor:pointer;font-family:'Cairo',sans-serif">📋 نسخ رابط</button>
        <button type="button" onclick="adminSyncProduct(${_qid(p.id)})" style="background:rgba(59,130,246,.12);border:1px solid rgba(59,130,246,.25);color:#3b82f6;padding:7px 12px;border-radius:8px;font-size:.78rem;cursor:pointer;font-family:'Cairo',sans-serif">🔁 مزامنة</button>
        <span style="font-size:.72rem;padding:4px 10px;border-radius:6px;font-weight:700;${p.codes.length===0?'background:rgba(239,68,68,.15);color:var(--red)':p.codes.length<=2?'background:rgba(245,200,66,.12);color:var(--gold)':'background:rgba(34,197,94,.1);color:var(--grn)'}">${p.codes.length===0?'⚠️ لا يوجد كود':p.codes.length+' كود متبقٍ'}</span>
        <button onclick="dupProduct(${_qid(p.id)})" style="background:rgba(124,58,237,.15);border:1px solid rgba(124,58,237,.3);color:var(--ac2);padding:7px 12px;border-radius:8px;font-size:.78rem;cursor:pointer;font-family:'Cairo',sans-serif">📋 نسخ</button>
        <button onclick="toggleProductVisibility(${_qid(p.id)})" id="vis-btn-${p.id}" style="background:${p.hidden?'rgba(245,200,66,.12)':'rgba(34,197,94,.1)'};border:1px solid ${p.hidden?'rgba(245,200,66,.3)':'rgba(34,197,94,.3)'};color:${p.hidden?'var(--gold)':'var(--grn)'};padding:7px 12px;border-radius:8px;font-size:.78rem;cursor:pointer;font-family:'Cairo',sans-serif">${p.hidden?'👁️ إظهار':'🙈 إخفاء'}</button>
        <button class="btn-del" onclick="delProduct(${_qid(p.id)})">🗑️ حذف</button>
      </div>
    </div>`;
  }).join('');
}
function renderAdminCodes(){
  const grid = document.getElementById('admin-codes-grid');
  if(!grid) return;
  grid.innerHTML=products.map(p=>{
    const codes = Array.isArray(p.codes) ? p.codes : [];
    const codeItems=codes.length
      ? codes.map((c,i)=>`
          <div class="code-item" id="citem-${p.id}-${i}">
            <input type="text" value="${c}" id="cv-${p.id}-${i}"
              style="flex:1;background:var(--d4);border:1px solid rgba(255,255,255,.1);border-radius:6px;padding:5px 9px;color:var(--gold);font-size:1rem;font-family:monospace;outline:none;"
              onchange="editCode(${p.id},${i},this.value)">
            <button class="code-rm" onclick="rmCode(${p.id},${i})" title="حذف">🗑️</button>
          </div>`).join('')
      : `<div style="color:var(--muted);font-size:.8rem;padding:8px;text-align:center">لا توجد أكواد بعد</div>`;
    return`<div class="acard">
      <h4>${p.icon} ${p.name} <span style="font-size:.72rem;color:var(--muted);font-weight:400">(${codes.length} كود)</span></h4>
      <div style="display:flex;gap:7px;margin-bottom:10px">
        <input type="text" id="code-inp-${p.id}" placeholder="أدخل كود جديد..."
          style="flex:1;background:var(--d4);border:1px solid rgba(255,255,255,.1);border-radius:8px;padding:8px 11px;color:var(--txt);font-size:1rem;outline:none;font-family:monospace"
          onkeydown="if(event.key==='Enter')addCode(${_qid(p.id)})">
        <button class="btn-save" onclick="addCode(${_qid(p.id)})">➕ إضافة</button>
      </div>
      <div style="margin-bottom:8px;display:flex;gap:6px;align-items:center">
        <span style="font-size:.72rem;color:var(--muted);font-weight:700">الأكواد المضافة:</span>
        ${codes.length?`<button onclick="clearAllCodes(${_qid(p.id)})" style="background:rgba(239,68,68,.1);border:1px solid rgba(239,68,68,.25);color:var(--red);padding:2px 8px;border-radius:5px;font-size:.7rem;cursor:pointer;font-family:'Cairo',sans-serif">🗑️ حذف الكل</button>`:''}
      </div>
      <div class="codes-list" id="codes-${p.id}">${codeItems}</div>
    </div>`;
  }).join('');
}

// ══ مزامنة كاملة مع Firebase ══
function syncAllToFirebase(){
  if(typeof window.fb_saveAllProducts !== 'function'){
    showToast('Firebase غير متصل');
    return;
  }
  showToast('⏳ جاري المزامنة...');
  window.fb_saveAllProducts(products)
    .then(function(){
      showToast('✅ تمت المزامنة مع Firebase — الجوال سيحدث تلقائياً');
    })
    .catch(function(e){
      showToast('❌ فشل: ' + (e.message||'تحقق من Firebase'));
    });
}

// ══ إشعار المسؤول بتعديلات المشرفين ══
function _notifyModeratorChange(modEmail, changeDesc){
  try{
    const pending = JSON.parse(NxStore.getItem('nx_pending_mod_changes')||'[]');
    pending.push({mod: modEmail, desc: changeDesc, ts: Date.now()});
    NxStore.setItem('nx_pending_mod_changes', JSON.stringify(pending.slice(-50)));
    // If Firebase available, save to Firestore for super admin to review
    if(typeof window.fb_notifyMod === 'function'){
      window.fb_notifyMod({mod: modEmail, desc: changeDesc, ts: Date.now()});
    }
    // Show badge on admin panel
    _updateModPendingBadge();
  }catch(e){}
}
function _updateModPendingBadge(){
  try{
    const pending = JSON.parse(NxStore.getItem('nx_pending_mod_changes')||'[]');
    const count = pending.length;
    let badge = document.getElementById('nx-mod-pending-badge');
    if(!badge){
      badge = document.createElement('span');
      badge.id = 'nx-mod-pending-badge';
      badge.style.cssText='position:fixed;top:12px;left:12px;z-index:9999;background:var(--red,#ef4444);color:#fff;font-size:.72rem;font-weight:900;padding:4px 10px;border-radius:20px;box-shadow:0 2px 12px rgba(239,68,68,.5);cursor:pointer;font-family:Cairo,sans-serif;display:none;';
      badge.onclick = function(){ switchTab&&switchTab('atab-accounts',null); openAdmin&&openAdmin(); };
      document.body.appendChild(badge);
    }
    if(count>0){
      badge.textContent = '⏳ '+count+' تعديل بانتظار موافقة المسؤول';
      badge.style.display='block';
    } else {
      badge.style.display='none';
    }
  }catch(e){}
}
// Init badge on load
setTimeout(_updateModPendingBadge, 2000);

function saveProduct(pid){
  const p=products.find(x=>x.id===pid);if(!p)return;
  const curEmail=(window._currentAdminEmail||'').toLowerCase();
  const SUPER='fiter2729@gmail.com';
  const isMod = curEmail && curEmail !== SUPER && (window._adminEmails||[]).includes(curEmail);

  // ── المشرف: أرسل للموافقة ولا تطبّق مباشرة ──
  if(isMod){
    const g=id=>document.getElementById(id);
    const before={
      name:p.name, desc:p.desc, priceUSD:p.priceUSD,
      oldPriceUSD:p.oldPriceUSD, cat:p.cat, badge:p.badge,
      img:p.img, stock:p.stock
    };
    const after={
      name:g(`ap-name-${pid}`)?.value||p.name,
      desc:g(`ap-desc-${pid}`)?.value||p.desc,
      priceUSD:parseFloat(g(`ap-price-${pid}`)?.value)||0,
      oldPriceUSD:parseFloat(g(`ap-oldprice-${pid}`)?.value)||0,
      cat:g(`ap-cat-${pid}`)?.value||p.cat,
      badge:g(`ap-badge-${pid}`)?.value||'',
      img:g(`ap-img-${pid}`)?.value||p.img,
      stock:parseInt(g(`ap-stock-${pid}`)?.value)||p.stock
    };
    const change={
      type:'product_edit',
      label:'تعديل منتج: '+(p.name||pid),
      productId:pid, before, after,
      submittedBy:curEmail
    };
    _notifyModeratorChange(curEmail,'تعديل منتج: '+(p.name||pid));
    if(typeof window.fb_submitPendingChange==='function'){
      window.fb_submitPendingChange(change).then(function(){
        if(typeof showToast==='function') showToast('📨 تم إرسال التعديل — بانتظار موافقة المسؤول');
        if(typeof showSupervisorPendingNotice==='function') showSupervisorPendingNotice();
      });
    } else {
      if(typeof showToast==='function') showToast('⏳ تم إرسال التعديل للمسؤول');
    }
    // لا تطبّق التغيير مباشرة
    return;
  }

  // ── المسؤول الرئيسي: طبّق مباشرة ──
  const g=id=>document.getElementById(id);
  const oldImg=p.img;
  p.name=g(`ap-name-${pid}`)?.value||p.name;
  p.nameEn=g(`ap-nameen-${pid}`)?.value||p.name;
  p.desc=g(`ap-desc-${pid}`)?.value||p.desc;
  p.longDesc=g(`ap-longdesc-${pid}`)?.value||p.desc;
  p.priceUSD=parseFloat(g(`ap-price-${pid}`)?.value)||0;
  p.oldPriceUSD=parseFloat(g(`ap-oldprice-${pid}`)?.value)||0;
  p.cat=g(`ap-cat-${pid}`)?.value||p.cat;
  p.icon=g(`ap-icon-${pid}`)?.value||p.icon;
  p.badge=g(`ap-badge-${pid}`)?.value||''; p.badgeEn=p.badge;
  const imgUrl=g(`ap-img-${pid}`)?.value||'';
  if(imgUrl&&!imgUrl.startsWith('data:'))p.img=imgUrl;
  p.steps=(g(`ap-steps-${pid}`)?.value||'').split('\n').filter(s=>s.trim());
  const stockVal=parseInt(g(`ap-stock-${pid}`)?.value);
  p.stock=isNaN(stockVal)?-1:stockVal;
  p.stepsEn=p.steps;
  p.stripeLink=(g(`ap-stripe-${pid}`)?.value||'').trim();
  p.paypalLink=(g(`ap-paypal-${pid}`)?.value||'').trim();
  saveToStorage();
  _nxSaveProductCache(p);
  render();
  // حفظ الصورة الجديدة دائماً
  if(p.img && p.img!==oldImg && typeof window._recordImagePermanently==='function'){
    window._recordImagePermanently(p.img,'صورة منتج: '+p.name);
  }
  if(typeof window.fb_saveOneProduct==='function'){
    window.fb_saveOneProduct(p).catch(function(e){console.warn('FB sync:',e.message);});
  }
  _nxServerSaveProduct(p); // ✅ حفظ دائم وموثوق عبر السيرفر (Admin SDK)
  const hdr=document.getElementById(`ahdr-${pid}`);
  if(hdr)hdr.textContent=p.icon+' '+p.name;
  const card=hdr?.closest('.acard');
  if(card){card.style.borderColor='var(--grn)';card.style.transition='border-color .3s';setTimeout(()=>{card.style.borderColor='';},1400);}
  showToast();
}
function _getAdminProductId(el){
  if(!el) return null;
  const id = el.id || '';
  const m = id.match(/ap-[^-]+-(\d+)$/);
  if(m) return Number(m[1]);
  const onclick = el.getAttribute && el.getAttribute('onclick');
  if(onclick){
    const n = onclick.match(/saveProduct\((\d+)\)/);
    if(n) return Number(n[1]);
  }
  return null;
}
function _scheduleAdminProductSave(pid){
  if(typeof saveProduct !== 'function' || !pid) return;
  window._adminProductSaveTimers = window._adminProductSaveTimers || {};
  if(window._adminProductSaveTimers[pid]) clearTimeout(window._adminProductSaveTimers[pid]);
  window._adminProductSaveTimers[pid] = setTimeout(() => {
    saveProduct(pid);
    delete window._adminProductSaveTimers[pid];
  }, 900);
}
function _scheduleAdminGenericSave(){
  if(typeof saveToStorage !== 'function') return;
  if(window._adminGenericSaveTimer) clearTimeout(window._adminGenericSaveTimer);
  window._adminGenericSaveTimer = setTimeout(() => {
    saveToStorage();
  }, 900);
}
document.addEventListener('input', function(e){
  const target = e.target;
  if(!(target instanceof HTMLElement)) return;
  if(!target.closest('.admin-panel') && !target.closest('#admin-ov')) return;
  const pid = _getAdminProductId(target);
  if(pid){
    _scheduleAdminProductSave(pid);
  } else {
    _scheduleAdminGenericSave();
  }
}, true);
document.addEventListener('change', function(e){
  const target = e.target;
  if(!(target instanceof HTMLElement)) return;
  if(!target.closest('.admin-panel') && !target.closest('#admin-ov')) return;
  const pid = _getAdminProductId(target);
  if(pid){
    _scheduleAdminProductSave(pid);
  } else {
    _scheduleAdminGenericSave();
  }
}, true);
function delProduct(pid){if(confirm(lang==='ar'?'حذف المنتج؟':'Delete product?')){products=products.filter(x=>x.id!==pid);
  // 🗑️ تسجيل الحذف بشكل دائم — يمنع رجوع المنتج بعد إعادة التحميل أو على أجهزة أخرى
  if(typeof window.addDeletedId==='function') window.addDeletedId(pid);
  saveToStorage();
  _nxRemoveProductCache(pid);
  try{
    const saved = JSON.parse(NxStore.getItem('checkout_product')||'null');
    if(saved && String(saved.id)===String(pid)) NxStore.removeItem('checkout_product');
  }catch(e){}
  if(typeof window.fb_deleteProduct==='function'){
    window.fb_deleteProduct(pid).catch(function(e){});
  }
  _nxServerDeleteProduct(pid); // ✅ حذف دائم وموثوق عبر السيرفر (Admin SDK)
  render();renderAdmin();}}
function addCode(pid){
  const inp=document.getElementById(`code-inp-${pid}`);
  const v=inp.value.trim();if(!v)return;
  const p=products.find(x=>x.id===pid);if(!p)return;
  p.codes.push(v);inp.value='';
  saveToStorage();
  _nxSaveProductCache(p);
  renderAdminCodes();
  // 🔥 Sync codes to Firebase
  if(typeof window.fb_saveCodes==='function'){
    window.fb_saveCodes(String(pid), p.codes).catch(()=>{});
  }
  // Flash the new code
  setTimeout(()=>{
    const last=document.getElementById(`citem-${pid}-${p.codes.length-1}`);
    if(last){last.style.borderColor='var(--grn)';setTimeout(()=>last.style.borderColor='',1200);}
  },50);
}
function rmCode(pid,idx){
  const p=products.find(x=>x.id===pid);if(!p)return;
  p.codes.splice(idx,1);saveToStorage();
  _nxSaveProductCache(p);
  renderAdminCodes();
  // 🔥 Sync codes to Firebase
  if(typeof window.fb_saveCodes==='function'){
    window.fb_saveCodes(String(pid), p.codes).catch(()=>{});
  }
}
function editCode(pid,idx,val){
  const p=products.find(x=>x.id===pid);if(!p)return;
  p.codes[idx]=val.trim();saveToStorage();
}
function clearAllCodes(pid){
  if(!confirm('حذف جميع الأكواد لهذا المنتج؟'))return;
  const p=products.find(x=>x.id===pid);if(!p)return;
  p.codes=[];saveToStorage();
  _nxSaveProductCache(p);
  renderAdminCodes();
}
function toEmbedURL(url){
  // Convert YouTube watch URL to embed
  const ytMatch=url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if(ytMatch) return 'https://www.youtube.com/embed/'+ytMatch[1];
  // Convert Vimeo
  const vmMatch=url.match(/vimeo\.com\/(\d+)/);
  if(vmMatch) return 'https://player.vimeo.com/video/'+vmMatch[1];
  return url;
}
function previewNewMedia(){
  const img=document.getElementById('new-img').value.trim();
  const img2=document.getElementById('new-img2').value.trim();
  const rawVid=document.getElementById('new-video').value.trim();
  const vid=rawVid?toEmbedURL(rawVid):'';
  if(vid&&vid!==rawVid) document.getElementById('new-video').value=vid; // auto-fix embed URL
  if(img){ applyAutoNewImgRatio(img); }
  const pv=document.getElementById('new-media-preview');
  pv.innerHTML='';
  if(img) pv.innerHTML+=`<img src="${img}" style="width:130px;height:85px;object-fit:cover;border-radius:8px;border:1px solid rgba(255,255,255,.1);" onerror="this.src='';this.style.display='none'">`;
  if(img2) pv.innerHTML+=`<img src="${img2}" style="width:130px;height:85px;object-fit:cover;border-radius:8px;border:1px solid rgba(255,255,255,.1);" onerror="this.src='';this.style.display='none'">`;
  if(vid) pv.innerHTML+=`<iframe src="${vid}" style="width:220px;height:125px;border-radius:8px;border:none;" allowfullscreen></iframe>`;
  if(!img&&!img2&&!vid) pv.innerHTML='<span style="color:var(--muted);font-size:.8rem">أدخل رابط صورة أو فيديو أولاً</span>';
}

function addNewProduct(){
  const curEmail=(window._currentAdminEmail||'').toLowerCase();
  const SUPER='fiter2729@gmail.com';
  const isMod = curEmail && curEmail !== SUPER && (window._adminEmails||[]).includes(curEmail);

  const name=document.getElementById('new-name').value.trim();
  const price=parseFloat(document.getElementById('new-price').value)||0;
  const img=(document.getElementById('new-img')||{value:''}).value.trim();
  const img2=(document.getElementById('new-img2')||{value:''}).value.trim();
  const desc=document.getElementById('new-desc').value.trim();

  if(!name){alert(lang==='ar'?'أدخل اسم المنتج':'Enter product name');return;}

  // ── المشرف: أرسل للموافقة ──
  if(isMod){
    const change={
      type:'product_add',
      label:'إضافة منتج جديد: '+name,
      before:null,
      after:{name, priceUSD:price, desc, img, img2},
      submittedBy:curEmail
    };
    _notifyModeratorChange(curEmail,'إضافة منتج جديد: '+name);
    if(typeof window.fb_submitPendingChange==='function'){
      window.fb_submitPendingChange(change).then(function(){
        if(typeof showToast==='function') showToast('📨 طلب إضافة منتج أُرسل — بانتظار موافقة المسؤول');
        if(typeof showSupervisorPendingNotice==='function') showSupervisorPendingNotice();
      });
    } else {
      if(typeof showToast==='function') showToast('⏳ تم إرسال الطلب للمسؤول');
    }
    return;
  }

  // ── المسؤول الرئيسي: أضف مباشرة ──
  const nameEn=(document.getElementById('new-name-en')||{value:''}).value.trim()||name;
  const longDesc=(document.getElementById('new-longdesc')||{value:''}).value.trim()||desc;
  const longDescEn=(document.getElementById('new-longdesc-en')||{value:''}).value.trim()||desc;
  const oldPrice=parseFloat((document.getElementById('new-old-price')||{value:'0'}).value)||0;
  const cat=document.getElementById('new-cat').value;
  const badge=document.getElementById('new-badge').value.trim();
  const video=(document.getElementById('new-video')||{value:''}).value.trim();
  const bgMap={ps5:'bg-ps',ps4:'bg-ps',pc:'bg-steam',ai:'bg-ai',free:'bg-free',plus5:'bg-plus',plus4:'bg-plus',game:'bg-game',streaming:'bg-netflix'};
  const icMap={ps5:'🔵',ps4:'🔷',pc:'💻',ai:'🤖',free:'🎁',plus5:'⭐',plus4:'⭐',game:'🕹️',streaming:'🎬'};
  const newId=Math.max(...products.map(p=>p.id))+1;
  const stripeLink=(document.getElementById('new-stripe-link')||{value:''}).value.trim();
  products.push({
    id:newId,imgSize:_newSz||'16:9',imgH:Number(document.getElementById('new-imgH')?.value||180),
    name,nameEn:nameEn||name,
    desc,descEn:desc,
    longDesc:longDesc||desc,longDescEn:longDescEn||longDesc||desc,
    steps:[],stepsEn:[],
    priceUSD:price,oldPriceUSD:oldPrice,
    badge,badgeEn:badge,cat,
    icon:icMap[cat]||'📦',bg:bgMap[cat]||'bg-ai',
    codes:[],img:img||'',img2:img2||'',video:video||'',
    stripeLink:stripeLink||'',
    paypalLink:(document.getElementById('new-paypal-link')||{value:''}).value.trim()||''
  });
  ['new-name','new-name-en','new-desc','new-longdesc','new-longdesc-en','new-price','new-old-price','new-badge','new-img','new-img2','new-video']
    .forEach(id=>{const el=document.getElementById(id);if(el)el.value='';});
  document.getElementById('new-media-preview').innerHTML='';
  clearNewImg();
  // حفظ الصور
  if(img && typeof window._recordImagePermanently==='function') window._recordImagePermanently(img,'صورة منتج جديد: '+name);
  if(img2 && typeof window._recordImagePermanently==='function') window._recordImagePermanently(img2,'صورة إضافية: '+name);
  saveToStorage();render();renderAdmin();
  
  // مزامنة المنتج الجديد إلى Firebase إن كان متاحاً
  const productForDetail = products.find(p => p.id === newId);
  if(productForDetail && typeof window.fb_saveOneProduct==='function'){
    window.fb_saveOneProduct(productForDetail).catch(function(e){
      console.warn('fb_saveOneProduct failed:', e.message);
    });
  }
  if(productForDetail) _nxServerSaveProduct(productForDetail); // ✅ حفظ دائم وموثوق عبر السيرفر (Admin SDK)
  if(productForDetail){
    _nxSaveProductCache(productForDetail);
    _nxCacheCheckoutProduct(productForDetail);
  }

  // ✅ إنشاء روابط الدفع التلقائية للمنتج الجديد
  const checkoutUrl = location.origin + '/checkout.html?product=' + newId;
  const detailUrl   = location.origin + '/product-detail2.html?id=' + newId;
  const buyUrl      = location.origin + '/checkout.html?product=' + newId + '&buy=1';

  // عرض نافذة روابط المنتج الجديد
  const prodModal = document.createElement('div');
  prodModal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.8);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;backdrop-filter:blur(6px)';
  prodModal.innerHTML = `
    <div style="background:var(--d1);border:1px solid rgba(245,200,66,.25);border-radius:20px;padding:28px;max-width:500px;width:100%;animation:pop .4s cubic-bezier(.34,1.25,.64,1)">
      <div style="text-align:center;margin-bottom:20px">
        <div style="font-size:2.5rem;margin-bottom:8px">✅</div>
        <h3 style="margin:0 0 4px;color:var(--gold);font-size:1.2rem">تمت إضافة المنتج!</h3>
        <p style="margin:0;color:var(--muted);font-size:.85rem">${name} — معرّف: #${newId}</p>
      </div>

      <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:20px">
        <div style="background:var(--d2);border-radius:12px;padding:14px">
          <div style="font-size:.72rem;color:var(--muted);font-weight:700;margin-bottom:6px;text-transform:uppercase;letter-spacing:.05em">🛒 رابط صفحة الدفع المباشر</div>
          <div style="display:flex;align-items:center;gap:8px">
            <input readonly value="${checkoutUrl}" style="flex:1;background:var(--d3);border:1px solid rgba(255,255,255,.08);color:var(--txt);padding:8px 12px;border-radius:8px;font-size:.78rem;direction:ltr;font-family:monospace;outline:none">
            <button onclick="navigator.clipboard.writeText('${checkoutUrl}');this.textContent='✓ نُسخ'" style="background:var(--gold);color:var(--d1);border:none;padding:8px 14px;border-radius:8px;font-weight:800;cursor:pointer;font-family:'Cairo',sans-serif;font-size:.78rem;white-space:nowrap">📋 نسخ</button>
          </div>
        </div>
        <div style="background:var(--d2);border-radius:12px;padding:14px">
          <div style="font-size:.72rem;color:var(--muted);font-weight:700;margin-bottom:6px;text-transform:uppercase;letter-spacing:.05em">🔍 رابط صفحة المنتج</div>
          <div style="display:flex;align-items:center;gap:8px">
            <input readonly value="${detailUrl}" style="flex:1;background:var(--d3);border:1px solid rgba(255,255,255,.08);color:var(--txt);padding:8px 12px;border-radius:8px;font-size:.78rem;direction:ltr;font-family:monospace;outline:none">
            <button onclick="navigator.clipboard.writeText('${detailUrl}');this.textContent='✓ نُسخ'" style="background:rgba(245,200,66,.15);border:1px solid rgba(245,200,66,.3);color:var(--gold);padding:8px 14px;border-radius:8px;font-weight:800;cursor:pointer;font-family:'Cairo',sans-serif;font-size:.78rem;white-space:nowrap">📋 نسخ</button>
          </div>
        </div>
        <div style="background:rgba(37,211,102,.06);border:1px solid rgba(37,211,102,.2);border-radius:12px;padding:12px">
          <div style="font-size:.72rem;color:rgba(74,222,128,.8);font-weight:700;margin-bottom:6px">📱 رابط واتساب (أرسله للعميل مباشرة)</div>
          <div style="display:flex;align-items:center;gap:8px">
            <input readonly value="اشترِ ${name} الآن: ${checkoutUrl}" style="flex:1;background:rgba(0,0,0,.2);border:1px solid rgba(37,211,102,.15);color:var(--txt);padding:8px 12px;border-radius:8px;font-size:.78rem;font-family:'Cairo',sans-serif;outline:none">
            <button onclick="navigator.clipboard.writeText('اشترِ ${name} الآن: ${checkoutUrl}');this.textContent='✓ نُسخ'" style="background:rgba(37,211,102,.2);border:1px solid rgba(37,211,102,.4);color:#4ade80;padding:8px 14px;border-radius:8px;font-weight:800;cursor:pointer;font-family:'Cairo',sans-serif;font-size:.78rem;white-space:nowrap">📋 نسخ</button>
          </div>
        </div>
      </div>

      <div style="display:flex;gap:10px">
        <button onclick="window.open('${detailUrl}','_blank')" style="flex:1;background:rgba(245,200,66,.1);border:1px solid rgba(245,200,66,.3);color:var(--gold);padding:11px;border-radius:10px;font-weight:700;cursor:pointer;font-family:'Cairo',sans-serif;font-size:.88rem">🔍 فتح صفحة المنتج</button>
        <button onclick="window.open('${checkoutUrl}','_blank')" style="flex:1;background:var(--gold);color:var(--d1);border:none;padding:11px;border-radius:10px;font-weight:800;cursor:pointer;font-family:'Cairo',sans-serif;font-size:.88rem">🛒 فتح صفحة الدفع</button>
      </div>
      <button onclick="this.closest('div').parentElement.remove()" style="width:100%;margin-top:10px;background:rgba(255,255,255,.05);color:var(--muted);border:1px solid rgba(255,255,255,.08);padding:10px;border-radius:10px;font-weight:700;cursor:pointer;font-family:'Cairo',sans-serif;font-size:.85rem">إغلاق</button>
    </div>`;
  document.body.appendChild(prodModal);
}


// ═══ POLICY MODAL ═══
const POLICIES = {
  "warranty": {
    "ar": {
      "title": "🏆 الضمان الذهبي",
      "content": `
<div style="background:linear-gradient(135deg,rgba(245,200,66,.08),rgba(245,200,66,.03));border:1.5px solid rgba(245,200,66,.2);border-radius:12px;padding:14px 18px;margin-bottom:18px;display:flex;align-items:flex-start;gap:12px">
  <span style="font-size:1.8rem;flex-shrink:0">🏆</span>
  <div>
    <div style="font-weight:900;font-size:1rem;color:var(--gold);font-family:'Tajawal',sans-serif;margin-bottom:4px">ضمان ذهبي — راحة بالك أولاً</div>
    <div style="font-size:.84rem">كل منتج في نكستور محمي بضمان ذهبي كامل. إذا لم تكن راضياً، نحن هنا.</div>
  </div>
</div>

<h3>ماذا يعني الضمان الذهبي؟</h3>
<p>نكستور يتعهد بأن كل كود أو اشتراك رقمي تشتريه سيعمل بشكل مثالي. في حال حدث أي خلل، نقف إلى جانبك بشكل كامل حتى تُحل المشكلة.</p>

<h3>ما الذي يشمله الضمان؟</h3>
<ul>
  <li><strong>كود لا يعمل أو منتهي الصلاحية</strong> — نستبدله فوراً بكود جديد صالح بدون أي إجراءات معقدة.</li>
  <li><strong>كود مكرر أو مستخدم مسبقاً</strong> — نتحمل المسؤولية الكاملة ونستبدله فوراً أو نرد مبلغك.</li>
  <li><strong>منتج لم يُسلَّم</strong> — إذا مضت 60 دقيقة دون استلام رسالتك، نرسل بديلاً فوراً.</li>
  <li><strong>خطأ في نوع المنتج</strong> — إذا استلمت منتجاً مختلفاً عما طلبته، نصلح الأمر على الفور.</li>
  <li><strong>مشكلة تقنية مثبتة</strong> — إذا كانت هناك مشكلة في المنتج من طرفنا، نضمن الاستبدال أو الاسترداد.</li>
</ul>

<h3>مدة الضمان</h3>
<p>الضمان ساري لمدة <strong>7 أيام كاملة</strong> من تاريخ الشراء. بعد هذه المدة، لا يمكننا ضمان حالة المنتج.</p>

<h3>كيف تطالب بالضمان؟</h3>
<p>الأمر بسيط جداً — تواصل معنا عبر الواتساب وأرسل:</p>
<ul>
  <li>رقم طلبك (مثال: NXT-...)</li>
  <li>وصف المشكلة</li>
  <li>لقطة شاشة إذا أمكن</li>
</ul>
<p>سنرد خلال <strong>2-4 ساعات</strong> ونحل المشكلة فوراً.</p>

<h3>ما الذي لا يشمله الضمان؟</h3>
<ul>
  <li>الأكواد التي تم استخدامها بالفعل وتأكّد عملها.</li>
  <li>المشكلات الناتجة عن حساب PlayStation أو خدمات خارجية.</li>
  <li>الطلبات التي تجاوزت 7 أيام دون إبلاغ.</li>
  <li>المنتجات المجانية.</li>
</ul>

<div style="background:rgba(34,197,94,.07);border:1px solid rgba(34,197,94,.2);border-radius:10px;padding:12px 16px;margin-top:16px;font-size:.83rem">
  📱 <strong>للتواصل الفوري:</strong> واتساب <a href="https://wa.me/97333507769" style="color:var(--gold)">97333507769</a><br>
  📸 انستغرام: <a href="https://instagram.com/nextorsto" style="color:var(--gold)">@nextorsto</a>
</div>`
    },
    "en": {
      "title": "🏆 Golden Warranty",
      "content": `
<div style="background:linear-gradient(135deg,rgba(245,200,66,.08),rgba(245,200,66,.03));border:1.5px solid rgba(245,200,66,.2);border-radius:12px;padding:14px 18px;margin-bottom:18px;display:flex;align-items:flex-start;gap:12px">
  <span style="font-size:1.8rem;flex-shrink:0">🏆</span>
  <div>
    <div style="font-weight:900;font-size:1rem;color:var(--gold);font-family:'Tajawal',sans-serif;margin-bottom:4px">Golden Warranty — Your peace of mind matters</div>
    <div style="font-size:.84rem">Every Nextor product is protected by our full Golden Warranty. Not satisfied? We've got you covered.</div>
  </div>
</div>
<h3>What does the Golden Warranty mean?</h3>
<p>Nextor guarantees that every digital code or subscription you purchase will work perfectly. If any issue arises, we stand fully behind our products until it's resolved.</p>
<h3>What is covered?</h3>
<ul>
  <li><strong>Non-working or expired code</strong> — Immediately replaced with a valid code at no extra cost.</li>
  <li><strong>Duplicate or already-used code</strong> — Full replacement or refund, no questions asked.</li>
  <li><strong>Product not delivered</strong> — If 60 minutes pass without receiving your order, we resend immediately.</li>
  <li><strong>Wrong product received</strong> — We fix it instantly.</li>
</ul>
<h3>Warranty Period</h3>
<p>Warranty is valid for <strong>7 full days</strong> from the date of purchase.</p>
<h3>How to claim?</h3>
<p>Contact us via WhatsApp with your order number, issue description, and a screenshot if possible. We respond within <strong>2-4 hours</strong>.</p>
<div style="background:rgba(34,197,94,.07);border:1px solid rgba(34,197,94,.2);border-radius:10px;padding:12px 16px;margin-top:16px;font-size:.83rem">
  📱 <strong>WhatsApp:</strong> <a href="https://wa.me/97333507769" style="color:var(--gold)">97333507769</a> | 📸 Instagram: <a href="https://instagram.com/nextorsto" style="color:var(--gold)">@nextorsto</a>
</div>`
    }
  },
  "refund": {
    "ar": {
      "title": "💸 سياسة الاسترداد",
      "content": `
<div style="background:linear-gradient(135deg,rgba(34,197,94,.08),rgba(34,197,94,.03));border:1.5px solid rgba(34,197,94,.2);border-radius:12px;padding:14px 18px;margin-bottom:18px;display:flex;align-items:flex-start;gap:12px">
  <span style="font-size:1.8rem;flex-shrink:0">💸</span>
  <div>
    <div style="font-weight:900;font-size:1rem;color:var(--grn);font-family:'Tajawal',sans-serif;margin-bottom:4px">رضاك حقك — لا تقلق</div>
    <div style="font-size:.84rem">سياسة الاسترداد في نكستور واضحة وعادلة. نحن نؤمن أن العميل الراضي أهم من أي عملية بيع.</div>
  </div>
</div>

<h3>متى يحق لك الاسترداد الكامل؟</h3>
<ul>
  <li>المنتج أو الكود لا يعمل وتعذّر علينا الاستبدال خلال <strong>24 ساعة</strong>.</li>
  <li>استلمت كوداً مكرراً أو مستخدماً مسبقاً.</li>
  <li>المنتج لم يُسلَّم خلال 60 دقيقة من إتمام الدفع دون سبب مقبول.</li>
  <li>استلمت منتجاً مختلفاً تماماً عما طلبته.</li>
  <li>خطأ في الفوترة أو تكرار عملية الشراء.</li>
</ul>

<h3>الحالات التي لا يُطبَّق فيها الاسترداد</h3>
<ul>
  <li>الكود تم استخدامه بعد استلامه وعمل بشكل صحيح.</li>
  <li>تغيير الرأي بعد استلام منتج سليم وصالح.</li>
  <li>الطلبات التي مضى عليها أكثر من <strong>7 أيام</strong> دون إبلاغ.</li>
  <li>المشتريات بسبب إدخال بيانات خاطئة من قِبَل المشتري (مثل اختيار المنطقة الخاطئة).</li>
  <li>المنتجات المجانية.</li>
</ul>

<h3>آلية الاسترداد</h3>
<p>بعد الموافقة على طلب الاسترداد:</p>
<ul>
  <li><strong>Benefit / تحويل بنكي:</strong> يُرد المبلغ خلال 3-5 أيام عمل.</li>
  <li><strong>PayPal:</strong> يُرد خلال 5-7 أيام عمل.</li>
  <li><strong>Visa / Mastercard:</strong> يُرد حسب سياسة البنك (7-14 يوم).</li>
</ul>

<h3>كيف تطلب الاسترداد؟</h3>
<p>أرسل لنا عبر الواتساب:</p>
<ul>
  <li>رقم الطلب</li>
  <li>سبب الاسترداد</li>
  <li>لقطة شاشة للمشكلة (إن وُجدت)</li>
</ul>

<div style="background:rgba(245,200,66,.07);border:1px solid rgba(245,200,66,.2);border-radius:10px;padding:12px 16px;margin-top:16px;font-size:.83rem">
  📱 <strong>واتساب:</strong> <a href="https://wa.me/97333507769" style="color:var(--gold)">97333507769</a><br>
  ⏱️ وقت الاستجابة: خلال 2-4 ساعات في أوقات العمل
</div>`
    },
    "en": {
      "title": "💸 Refund Policy",
      "content": `
<div style="background:linear-gradient(135deg,rgba(34,197,94,.08),rgba(34,197,94,.03));border:1.5px solid rgba(34,197,94,.2);border-radius:12px;padding:14px 18px;margin-bottom:18px;display:flex;align-items:flex-start;gap:12px">
  <span style="font-size:1.8rem;flex-shrink:0">💸</span>
  <div>
    <div style="font-weight:900;font-size:1rem;color:var(--grn);font-family:'Tajawal',sans-serif;margin-bottom:4px">Your satisfaction is your right</div>
    <div style="font-size:.84rem">Our refund policy is clear and fair. A happy customer matters more than any sale.</div>
  </div>
</div>
<h3>When are you eligible for a full refund?</h3>
<ul>
  <li>Product/code doesn't work and we couldn't replace it within <strong>24 hours</strong>.</li>
  <li>You received a duplicate or already-used code.</li>
  <li>Product not delivered within 60 minutes of payment.</li>
  <li>You received a completely different product than ordered.</li>
  <li>Billing error or duplicate charge.</li>
</ul>
<h3>Non-refundable cases</h3>
<ul>
  <li>Code was used after delivery and worked correctly.</li>
  <li>Change of mind after receiving a valid product.</li>
  <li>Purchases older than <strong>7 days</strong> without reporting.</li>
  <li>Errors due to incorrect information entered by the buyer.</li>
</ul>
<h3>Refund Timeline</h3>
<ul>
  <li><strong>Benefit/Bank Transfer:</strong> 3-5 business days.</li>
  <li><strong>PayPal:</strong> 5-7 business days.</li>
  <li><strong>Visa/Mastercard:</strong> 7-14 business days (bank policy).</li>
</ul>
<div style="background:rgba(245,200,66,.07);border:1px solid rgba(245,200,66,.2);border-radius:10px;padding:12px 16px;margin-top:16px;font-size:.83rem">
  📱 <strong>WhatsApp:</strong> <a href="https://wa.me/97333507769" style="color:var(--gold)">97333507769</a> — Response within 2-4 hours
</div>`
    }
  },
  "terms": {
    "ar": {
      "title": "📋 الشروط والأحكام",
      "content": `
<div style="background:linear-gradient(135deg,rgba(124,58,237,.08),rgba(124,58,237,.03));border:1.5px solid rgba(124,58,237,.2);border-radius:12px;padding:14px 18px;margin-bottom:18px;display:flex;align-items:flex-start;gap:12px">
  <span style="font-size:1.8rem;flex-shrink:0">📋</span>
  <div>
    <div style="font-weight:900;font-size:1rem;color:var(--ac2);font-family:'Tajawal',sans-serif;margin-bottom:4px">اقرأ قبل الشراء — شفافية كاملة</div>
    <div style="font-size:.84rem">نؤمن بالوضوح والشفافية. هذه الشروط تحمي حقوقك وحقوقنا معاً.</div>
  </div>
</div>

<h3>١. القبول بالشروط</h3>
<p>باستخدامك لمتجر نكستور أو إتمام أي عملية شراء، فإنك توافق على هذه الشروط والأحكام كاملةً. إذا كنت لا توافق، يُرجى الامتناع عن الاستخدام.</p>

<h3>٢. المنتجات والخدمات</h3>
<ul>
  <li>جميع المنتجات <strong>رقمية حصراً</strong> وتُسلَّم إلكترونياً عبر البريد أو مباشرةً على الموقع.</li>
  <li>الأسعار بالدولار الأمريكي (USD) وقد تتغير دون إشعار مسبق.</li>
  <li><strong>يُحظر</strong> إعادة بيع المنتجات المشتراة أو مشاركتها تجارياً.</li>
  <li>التسليم الفوري هو الهدف — معظم الطلبات تُنجز في أقل من دقيقة.</li>
</ul>

<h3>٣. المسؤولية والالتزامات</h3>
<ul>
  <li>نكستور غير مسؤول عن أي خسائر ناتجة عن <strong>سوء استخدام</strong> المنتجات أو الأكواد.</li>
  <li>المستخدم مسؤول عن <strong>حفظ بيانات حسابه</strong> وعدم مشاركتها مع أطراف أخرى.</li>
  <li>مشاكل من طرف المنصات الخارجية (PlayStation, Steam, إلخ) خارجة عن نطاق مسؤوليتنا.</li>
  <li>في حال أي نزاع، يُحاول الطرفان الحل الودي أولاً عبر التواصل المباشر.</li>
</ul>

<h3>٤. الدفع والأمان</h3>
<ul>
  <li>جميع طرق الدفع المتاحة معتمدة وآمنة.</li>
  <li>لا نحتفظ ببيانات بطاقاتك الائتمانية — المعالجة تتم عبر بوابات آمنة مستقلة.</li>
  <li>في حال اشتباه بعملية احتيال، نحتفظ بحق تعليق الطلب حتى التحقق.</li>
</ul>

<h3>٥. الخصوصية وحماية البيانات</h3>
<ul>
  <li>نجمع فقط البيانات الضرورية لإتمام طلبك (الاسم، البريد الإلكتروني، تفاصيل الطلب).</li>
  <li><strong>لا نبيع</strong> ولا نشارك بياناتك مع أي طرف ثالث لأغراض تسويقية.</li>
  <li>البيانات تُحفظ لأغراض خدمة العملاء والمحاسبة فقط.</li>
  <li>يمكنك طلب حذف بياناتك في أي وقت عبر التواصل معنا.</li>
</ul>

<h3>٦. الملكية الفكرية</h3>
<p>جميع محتويات الموقع (الشعارات، التصميمات، النصوص) هي ملك حصري لنكستور ولا يجوز نسخها أو استخدامها دون إذن كتابي.</p>

<h3>٧. تعديل الشروط</h3>
<p>يحق لنكستور تعديل هذه الشروط في أي وقت. ستُنشر التعديلات على الموقع وسيُعدّ استمرارك في الاستخدام موافقةً ضمنية عليها.</p>

<h3>٨. الاختصاص القضائي</h3>
<p>تخضع هذه الشروط لقوانين مملكة البحرين، وأي نزاع يُحسم وفق أنظمتها القانونية.</p>

<div style="background:rgba(245,200,66,.07);border:1px solid rgba(245,200,66,.2);border-radius:10px;padding:12px 16px;margin-top:16px;font-size:.83rem">
  📱 واتساب: <a href="https://wa.me/97333507769" style="color:var(--gold)">97333507769</a><br>
  📸 انستغرام: <a href="https://instagram.com/nextorsto" style="color:var(--gold)">@nextorsto</a><br>
  🌐 الموقع: <a href="https://nextorstore.netlify.app" style="color:var(--gold)">nextorstore.netlify.app</a><br>
  📅 آخر تحديث: يناير 2025
</div>`
    },
    "en": {
      "title": "📋 Terms & Conditions",
      "content": `
<div style="background:linear-gradient(135deg,rgba(124,58,237,.08),rgba(124,58,237,.03));border:1.5px solid rgba(124,58,237,.2);border-radius:12px;padding:14px 18px;margin-bottom:18px;display:flex;align-items:flex-start;gap:12px">
  <span style="font-size:1.8rem;flex-shrink:0">📋</span>
  <div>
    <div style="font-weight:900;font-size:1rem;color:var(--ac2);font-family:'Tajawal',sans-serif;margin-bottom:4px">Read before purchasing — Full transparency</div>
    <div style="font-size:.84rem">We believe in clarity. These terms protect both your rights and ours.</div>
  </div>
</div>
<h3>1. Acceptance of Terms</h3>
<p>By using Nextor or completing any purchase, you agree to these terms in full.</p>
<h3>2. Products & Services</h3>
<ul>
  <li>All products are <strong>digital only</strong>, delivered electronically.</li>
  <li>Prices are in USD and may change without prior notice.</li>
  <li><strong>Reselling</strong> purchased products commercially is strictly prohibited.</li>
</ul>
<h3>3. Liability</h3>
<ul>
  <li>Nextor is not responsible for losses from misuse of products or codes.</li>
  <li>Users are responsible for keeping their account data safe.</li>
  <li>Issues from third-party platforms (PlayStation, Steam, etc.) are outside our responsibility.</li>
</ul>
<h3>4. Privacy</h3>
<ul>
  <li>We collect only data necessary to complete your order.</li>
  <li>We <strong>never sell</strong> your data to third parties.</li>
  <li>You may request data deletion at any time.</li>
</ul>
<h3>5. Jurisdiction</h3>
<p>These terms are governed by the laws of the Kingdom of Bahrain.</p>
<div style="background:rgba(245,200,66,.07);border:1px solid rgba(245,200,66,.2);border-radius:10px;padding:12px 16px;margin-top:16px;font-size:.83rem">
  📱 <a href="https://wa.me/97333507769" style="color:var(--gold)">97333507769</a> | 📸 <a href="https://instagram.com/nextorsto" style="color:var(--gold)">@nextorsto</a> | Last updated: January 2025
</div>`
    }
  }
};

// ── POLICIES FULL PAGE ──
let _curPolicyTab='warranty';

// ⚠️ ملاحظة صيانة: حذفت نسخة قديمة ميتة من openPolicy() كانت تنقّل مباشرة
// لصفحات ثابتة (refund.html/terms.html/warranty.html) — النسخة الحية الفعلية
// (بالأسفل بنفس الملف) تستدعي openPolicyPage() اللي تبني نافذة منبثقة كاملة
// بمحتوى كل سياسة، وهذي هي اللي فعلياً تشتغل دائماً (آخر تعريف بالملف يفوز).

function openPoliciesPage(key){
  key = key || 'warranty';
  if(key==='refund') window.location.href='refund.html';
  else if(key==='terms') window.location.href='terms.html';
  else window.location.href='warranty.html';
}

function switchPolicyTab(key){
  _curPolicyTab=key;
  _renderPolicyTab(key);
  ['warranty','refund','terms'].forEach(t=>{
    const btn=document.getElementById('pol-tab-'+t);
    if(btn)btn.classList.toggle('active',t===key);
  });
  // Scroll body back to top
  const body=document.getElementById('pol-page-body');
  if(body)body.scrollTop=0;
  document.getElementById('policies-page').scrollTop=0;
}

function _renderPolicyTab(key){
  const data=POLICIES[key];if(!data)return;
  const d=data[lang]||data.ar;
  const body=document.getElementById('pol-page-body');
  if(body){
    body.style.animation='none';
    void body.offsetWidth;
    body.innerHTML=d.content;
    body.style.animation='fdUp .28s ease both';
  }
  // Update page title
  const titleEl=document.getElementById('pol-page-title');
  if(titleEl)titleEl.textContent=d.title;
}

function closePoliciesPage(){
  const inner=document.getElementById('policies-page-inner');
  if(inner){
    inner.style.animation='pageSlideOut .28s ease forwards';
    setTimeout(()=>{
      document.getElementById('policies-page').style.display='none';
      inner.style.animation='';
    },280);
  } else {
    document.getElementById('policies-page').style.display='none';
  }
  unlockScroll();
}

function closePolicy(){
  const bg=document.getElementById('policy-bg');
  if(!bg)return;
  bg.classList.remove('open');
  bg.style.display='none';
  unlockScroll();
}

function closePolicyOnBg(e){if(e.target===document.getElementById('policy-bg'))closePolicy();}

// ═══ PRODUCT DETAIL PAGE HELPERS ═══
// Helper to set element text or value
function _pdSet(id, val){
  const el = document.getElementById(id);
  if (!el) return;
  if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
    el.value = val;
  } else {
    el.textContent = val;
  }
}

// Helper to get element
function _pdEl(id){
  return document.getElementById(id);
}

// ═══ SCROLL ANIMATIONS ═══
function observeAnimIn(){
  const els=document.querySelectorAll('.anim-in:not(.visible)');
  if(!els.length)return;
  const io=new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target);}
    });
  },{threshold:.12});
  els.forEach(el=>io.observe(el));
}

// ═══ INIT ═══
document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
  const href=a.getAttribute('href');
  if(!href||href==='#')return;
  try{const tgt=document.querySelector(href);if(tgt){e.preventDefault();tgt.scrollIntoView({behavior:'smooth'});}}catch(err){}
}));

// Drawer outside click handled by overlay onclick

// Cat card ripple effect
document.addEventListener('click', function(e){
  const card = e.target.closest('.cat-card');
  if(!card) return;
  const ripple = document.createElement('div');
  ripple.className = 'cat-ripple';
  const rect = card.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  ripple.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX-rect.left-size/2}px;top:${e.clientY-rect.top-size/2}px;`;
  card.appendChild(ripple);
  setTimeout(()=>ripple.remove(), 700);
});


// ═══ SESSION TIMER ═══
(function(){
  const MINS = 10;
  let total = MINS * 60;
  // Elements are before script, so getElementById works here
  const bar = document.getElementById('timer-bar');
  const mEl = document.getElementById('t-min');
  const sEl = document.getElementById('t-sec');
  if(!bar || !mEl || !sEl) return; // safety check
  
  function updateTimer(){
    if(total <= 0){
      bar.classList.remove('show');
      return;
    }
    const m = Math.floor(total/60);
    const s = total % 60;
    mEl.textContent = String(m).padStart(2,'0');
    sEl.textContent = String(s).padStart(2,'0');
    // Flash red in last 60s
    if(total <= 60){
      mEl.style.color = '#ef4444';
      sEl.style.color = '#ef4444';
    }
    total--;
    setTimeout(updateTimer, 1000);
  }
  
  // Show timer after 3 seconds
  setTimeout(()=>{
    bar.classList.add('show');
    updateTimer();
  }, 3000);
  
  // Update timer labels on lang change
  window._updateTimerLang = function(l){
    const lbl = document.getElementById('timer-label');
    const msg = document.getElementById('timer-msg');
    const mU = document.getElementById('t-min-lbl');
    const sU = document.getElementById('t-sec-lbl');
    if(l==='ar'){
      if(lbl) lbl.textContent='⏳ عرضك الخاص ينتهي خلال:';
      if(msg){msg.textContent='🔥 أسعار خاصة للزوار الجدد!';msg.onclick=openDealsPage;}
      if(mU) mU.textContent='دقيقة';
      if(sU) sU.textContent='ثانية';
    } else {
      if(lbl) lbl.textContent='⏳ Your special offer ends in:';
      if(msg){msg.textContent='🔥 Special prices for new visitors!';msg.onclick=openDealsPage;}
      if(mU) mU.textContent='min';
      if(sU) sU.textContent='sec';
    }
  };
})();




// ═══ LIVE CARD VALIDATION ═══
function luhnCheck(n){
  let s=0,alt=false;
  for(let i=n.length-1;i>=0;i--){
    let d=parseInt(n[i]);
    if(alt){d*=2;if(d>9)d-=9;}
    s+=d;alt=!alt;
  }
  return s%10===0;
}
function getCardType(n){
  n=n.replace(/\s/g,'');
  if(/^4/.test(n))return{type:'visa',icon:'💳 Visa',len:16};
  if(/^5[1-5]/.test(n)||/^2[2-7]/.test(n))return{type:'mc',icon:'💳 Mastercard',len:16};
  if(/^3[47]/.test(n))return{type:'amex',icon:'💳 Amex',len:15};
  if(/^6/.test(n))return{type:'mada',icon:'💳 Mada',len:16};
  return{type:'unknown',icon:'💳',len:16};
}
function setInputState(el,ok,err,neutral){
  el.classList.remove('card-input-ok','card-input-err');
  if(ok)el.classList.add('card-input-ok');
  else if(err)el.classList.add('card-input-err');
}
function liveValidateCard(blur){
  const inp=document.getElementById('co-card');
  const hint=document.getElementById('card-num-hint');
  const badge=document.getElementById('card-type-badge');
  if(!inp)return;
  const raw=inp.value.replace(/\s/g,'');
  const ct=getCardType(raw);
  if(badge)badge.textContent=raw.length>0?ct.icon:'';
  if(raw.length===0){setInputState(inp,false,false,true);if(hint)hint.textContent='';return;}
  if(raw.length<ct.len){
    setInputState(inp,false,blur,false);
    if(hint){hint.textContent=blur?'❌ رقم البطاقة ناقص':'🔢 '+raw.length+'/'+ct.len+' رقم';hint.style.color=blur?'var(--red)':'var(--muted)';}
    if(blur&&inp){inp.classList.add('card-shake');setTimeout(()=>inp.classList.remove('card-shake'),400);}
  } else {
    const isLuhnOk=luhnCheck(raw);
    setInputState(inp,isLuhnOk,!isLuhnOk,false);
    if(hint){
      hint.textContent=isLuhnOk?'✅ رقم صحيح ('+ct.icon+')':'❌ رقم البطاقة غير صحيح — تحقق منه';
      hint.style.color=isLuhnOk?'var(--grn)':'var(--red)';
    }
  }
}
function liveValidateExpiry(blur){
  const inp=document.getElementById('co-expiry');
  const hint=document.getElementById('expiry-hint');
  if(!inp)return;
  const v=inp.value;
  if(!v){setInputState(inp,false,false,true);if(hint)hint.textContent='';return;}
  if(v.length<5){setInputState(inp,false,blur,false);if(hint){hint.textContent=blur?'❌ أدخل بصيغة MM/YY':'';hint.style.color='var(--red)';}return;}
  const [mm,yy]=v.split('/');
  const m=parseInt(mm);const y=parseInt('20'+yy);
  const now=new Date();const curY=now.getFullYear();const curM=now.getMonth()+1;
  if(m<1||m>12){setInputState(inp,false,true,false);if(hint){hint.textContent='❌ الشهر غير صحيح';hint.style.color='var(--red)';}return;}
  if(y<curY||(y===curY&&m<curM)){setInputState(inp,false,true,false);if(hint){hint.textContent='❌ البطاقة منتهية الصلاحية';hint.style.color='var(--red)';}return;}
  setInputState(inp,true,false,false);
  if(hint){hint.textContent='✅ صالحة';hint.style.color='var(--grn)';}
}
function liveValidateCVV(blur){
  const inp=document.getElementById('co-cvv');
  const hint=document.getElementById('cvv-hint');
  if(!inp)return;
  const v=inp.value;
  if(!v){setInputState(inp,false,false,true);if(hint)hint.textContent='';return;}
  const ok=v.length>=3;
  setInputState(inp,ok,blur&&!ok,false);
  if(hint){
    if(ok){hint.textContent='✅ صحيح';hint.style.color='var(--grn)';}
    else if(blur){hint.textContent='❌ CVV ناقص';hint.style.color='var(--red)';}
    else hint.textContent='';
  }
}
function validateCardForm(){
  const card=document.getElementById('co-card')?.value.replace(/\s/g,'')||'';
  const exp=document.getElementById('co-expiry')?.value||'';
  const cvv=document.getElementById('co-cvv')?.value||'';
  liveValidateCard(true);liveValidateExpiry(true);liveValidateCVV(true);
  if(card.length<15){return false;}
  if(card.length>=15&&!luhnCheck(card)){
    const inp=document.getElementById('co-card');
    const hint=document.getElementById('card-num-hint');
    setInputState(inp,false,true,false);
    if(hint){hint.textContent='❌ رقم البطاقة غير صحيح';hint.style.color='var(--red)';}
    return false;
  }
  if(exp.length<5){return false;}
  if(cvv.length<3){return false;}
  const [mm,yy]=exp.split('/');
  const m=parseInt(mm);const y=parseInt('20'+yy);
  if(m<1||m>12)return false;
  const now=new Date();
  if(y<now.getFullYear()||(y===now.getFullYear()&&m<now.getMonth()+1))return false;
  return true;
}

// ═══ EMAILJS CONNECTION TEST ═══
function checkEmailJSStatus(){
  // Show connection status in a separate element (not ejs-status which is for test results)
  const st=document.getElementById('ejs-status');
  if(!st)return;
  // Only show config status if status area is empty (don't overwrite test results)
  if(st.innerHTML.trim()!=='')return;
  if(!emailCfg.pubkey||!emailCfg.service||!emailCfg.templateOrder){
    st.innerHTML='⚠️ البيانات غير مكتملة — أدخل Public Key + Service ID + Template ID ثم احفظ';
    st.style.color='var(--gold)';return;
  }
  if(!window.emailjs){
    st.innerHTML='❌ مكتبة EmailJS لم تُحمَّل — تحقق من الاتصال بالإنترنت';
    st.style.color='var(--red)';return;
  }
  st.innerHTML='✅ الإعدادات محفوظة — أدخل إيميلك واضغط <b>📤 إرسال</b> للاختبار';
  st.style.color='var(--grn)';
}

// ═══ UPSELL CONFIG ═══
const LS_UPSELL='nextor_upsell_cfg';
let upsellCfg={mode:'auto',ids:[]};
(function(){try{const r=NxStore.getItem(LS_UPSELL);if(r)upsellCfg=JSON.parse(r);}catch(e){}})();

function setUpsellMode(mode){
  upsellCfg.mode=mode;
  document.getElementById('upsell-mode-auto').style.background=mode==='auto'?'rgba(245,200,66,.15)':'var(--d4)';
  document.getElementById('upsell-mode-auto').style.borderColor=mode==='auto'?'var(--gold)':'rgba(255,255,255,.12)';
  document.getElementById('upsell-mode-auto').style.color=mode==='auto'?'var(--gold)':'var(--muted)';
  document.getElementById('upsell-mode-manual').style.background=mode==='manual'?'rgba(168,85,247,.15)':'var(--d4)';
  document.getElementById('upsell-mode-manual').style.borderColor=mode==='manual'?'var(--ac2)':'rgba(255,255,255,.12)';
  document.getElementById('upsell-mode-manual').style.color=mode==='manual'?'var(--ac2)':'var(--muted)';
  const wrap=document.getElementById('upsell-manual-wrap');
  if(wrap)wrap.style.display=mode==='manual'?'block':'none';
  renderUpsellProductsList();
  saveUpsellCfgLocal();
}

function renderUpsellProductsList(){
  const wrap=document.getElementById('upsell-products-list');
  if(!wrap)return;
  wrap.innerHTML=products.filter(p=>!p.hidden&&p.priceUSD>0).map(p=>{
    const sel=upsellCfg.ids.includes(p.id);
    return `<div onclick="toggleUpsellProduct(${p.id},this)"
      style="display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:10px;cursor:pointer;border:2px solid ${sel?'var(--gold)':'rgba(255,255,255,.08)'};background:${sel?'rgba(245,200,66,.08)':'var(--d3)'};transition:all .2s"
      id="upsell-prod-row-${p.id}">
      <span style="font-size:1.6rem">${p.icon}</span>
      <div style="flex:1;min-width:0">
        <div style="font-size:.83rem;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${lang==='ar'?p.name:(p.nameEn||p.name)}</div>
        <div style="font-size:.75rem;color:var(--muted)">${p.cat} · ${fmt(p.priceUSD)}</div>
      </div>
      <div style="width:22px;height:22px;border-radius:50%;border:2px solid ${sel?'var(--gold)':'rgba(255,255,255,.2)'};background:${sel?'var(--gold)':'transparent'};display:flex;align-items:center;justify-content:center;font-size:.7rem;color:var(--d1);flex-shrink:0">${sel?'✓':''}</div>
    </div>`;
  }).join('');
  renderUpsellPreview();
}

function toggleUpsellProduct(pid,row){
  const idx=upsellCfg.ids.indexOf(pid);
  if(idx>-1){upsellCfg.ids.splice(idx,1);}
  else{
    if(upsellCfg.ids.length>=5){
      const st=document.getElementById('upsell-cfg-status');
      if(st){st.textContent='⚠️ الحد الأقصى 5 منتجات';st.style.color='var(--red)';setTimeout(()=>st.textContent='',2500);}
      return;
    }
    upsellCfg.ids.push(pid);
  }
  renderUpsellProductsList();
}

function renderUpsellPreview(){
  const wrap=document.getElementById('upsell-preview-wrap');
  const cont=document.getElementById('upsell-preview-items');
  if(!wrap||!cont)return;
  const list=upsellCfg.mode==='manual'
    ?products.filter(p=>upsellCfg.ids.includes(p.id))
    :products.filter(p=>p.priceUSD>0).slice(0,3);
  wrap.style.display=list.length?'block':'none';
  cont.innerHTML=list.map(p=>`
    <div style="display:flex;align-items:center;gap:10px;background:var(--d3);border:1px solid rgba(255,255,255,.07);border-radius:10px;padding:10px 12px;opacity:.85">
      <span style="font-size:1.5rem">${p.icon}</span>
      <div style="flex:1;min-width:0">
        <div style="font-size:.82rem;font-weight:700">${lang==='ar'?p.name:(p.nameEn||p.name)}</div>
        <div style="font-size:.74rem;color:var(--gold)">${fmt(p.priceUSD)}</div>
      </div>
    </div>`).join('');
}

function saveUpsellConfig(){
  saveUpsellCfgLocal();
  const st=document.getElementById('upsell-cfg-status');
  if(st){st.textContent='✅ تم حفظ إعدادات "قد يعجبك أيضاً"';st.style.color='var(--grn)';setTimeout(()=>st.textContent='',3000);}
}
function saveUpsellCfgLocal(){
  try{NxStore.setItem(LS_UPSELL,JSON.stringify(upsellCfg));}catch(e){}
  if(typeof window.fb_syncAllSettings==='function') window.fb_syncAllSettings();
}
function clearUpsellManual(){
  upsellCfg.ids=[];
  renderUpsellProductsList();
  saveUpsellCfgLocal();
}

function getUpsellProducts(excludeId){
  if(upsellCfg.mode==='manual'&&upsellCfg.ids.length){
    return products.filter(p=>upsellCfg.ids.includes(p.id)&&p.id!==excludeId).slice(0,3);
  }
  const p=products.find(x=>x.id===excludeId);
  if(!p)return[];
  return products.filter(x=>x.id!==excludeId&&x.cat===p.cat&&x.priceUSD>0).slice(0,3);
}
function getRelatedProducts(excludeId){
  if(upsellCfg.mode==='manual'&&upsellCfg.ids.length){
    return products.filter(p=>upsellCfg.ids.includes(p.id)&&p.id!==excludeId).slice(0,4);
  }
  const p=products.find(x=>x.id===excludeId);
  if(!p)return[];
  return products.filter(x=>x.id!==excludeId&&x.cat===p.cat).slice(0,4);
}

// ── EmailJS full diagnostic ──
function diagEmailJS(){
  const st=document.getElementById('ejs-status');
  if(!st)return;
  const ok ='<span style="color:var(--grn);font-size:1.1rem">✅</span>';
  const err='<span style="color:var(--red);font-size:1.1rem">❌</span>';
  const warn='<span style="color:var(--gold);font-size:1.1rem">⚠️</span>';
  const issues=[];
  const lines=[];

  // ── 1. Library ──
  const libOk=!!window.emailjs;
  lines.push((libOk?ok:err)+' <b>مكتبة EmailJS:</b> '+(libOk?'محملة ✅':'<span style="color:var(--red)"><b>غير محملة!</b> تأكد من الإنترنت وأعد تحميل الصفحة</span>'));
  if(!libOk)issues.push('library');

  // ── 2. Protocol ──
  const isFile=window.location.protocol==='file:';
  lines.push((isFile?err:ok)+' <b>البروتوكول:</b> '+(isFile?
    '<span style="color:var(--red)"><b>file://</b> — EmailJS لا يعمل هكذا!</span>':
    '<span style="color:var(--grn)">'+window.location.hostname+'</span>'));
  if(isFile)issues.push('file');

  // ── 3. Fields ──
  const pk=(emailCfg.pubkey||'').trim();
  const svc=(emailCfg.service||'').trim();
  const tpl=(emailCfg.templateOrder||'').trim();
  lines.push((pk?ok:err)+' <b>Public Key:</b> '+(pk?'<code style="color:var(--gold)">'+pk.slice(0,8)+'...</code> ('+pk.length+' حرف)':'<span style="color:var(--red)"><b>فارغ!</b> أدخله من Account → API Keys</span>'));
  lines.push((svc?ok:err)+' <b>Service ID:</b> '+(svc?'<code style="color:var(--gold)">'+svc+'</code>':'<span style="color:var(--red)"><b>فارغ!</b> أدخله من Email Services</span>'));
  lines.push((tpl?ok:err)+' <b>Template ID:</b> '+(tpl?'<code style="color:var(--gold)">'+tpl+'</code>':'<span style="color:var(--red)"><b>فارغ!</b> أدخله من Email Templates</span>'));
  if(!pk)issues.push('pk'); if(!svc)issues.push('svc'); if(!tpl)issues.push('tpl');

  // ── 4. Spaces ──
  if(pk&&pk!==emailCfg.pubkey)lines.push(warn+' Public Key فيه مسافات زائدة — تمت إزالتها عند الحفظ');
  if(svc&&svc!==emailCfg.service)lines.push(warn+' Service ID فيه مسافات زائدة');
  if(tpl&&tpl!==emailCfg.templateOrder)lines.push(warn+' Template ID فيه مسافات زائدة');

  // ── 5. Internet ──
  lines.push((navigator.onLine?ok:err)+' <b>الإنترنت:</b> '+(navigator.onLine?'متصل ✅':'<span style="color:var(--red)">غير متصل!</span>'));
  if(!navigator.onLine)issues.push('offline');

  // ── 6. Summary + fix ──
  lines.push('');
  if(issues.length===0){
    lines.push('<div style="background:rgba(34,197,94,.08);border:1px solid rgba(34,197,94,.25);border-radius:10px;padding:12px;margin-top:4px">');
    lines.push('✅ <b style="color:var(--grn)">كل الإعدادات صحيحة!</b><br>');
    lines.push('<span style="color:var(--muted);font-size:.8rem">السبب الأكثر شيوعاً الآن هو إعداد القالب في EmailJS:<br>');
    lines.push('⚠️ تأكد أن <b>To Email</b> في القالب = <code>{{to_email}}</code><br>');
    lines.push('⚠️ إذا كتبت إيميلك الثابت هناك، الرسائل تروح لك أنت وليس للعميل<br>');
    lines.push('📤 ارسل إيميل تجريبي للتأكد</span>');
    lines.push('</div>');
  } else {
    lines.push('<div style="background:rgba(239,68,68,.07);border:1px solid rgba(239,68,68,.25);border-radius:10px;padding:12px;margin-top:4px">');
    lines.push('❌ <b style="color:var(--red)">توجد مشاكل تمنع الإرسال:</b><br>');
    if(issues.includes('file'))lines.push('🔧 <b>الحل الرئيسي:</b> الملف مفتوح بـ file:// — <b>ارفعه على Netlify أولاً</b><br>');
    if(issues.includes('library'))lines.push('🔧 تحقق من الإنترنت وأعد تحميل الصفحة<br>');
    if(issues.includes('pk')||issues.includes('svc')||issues.includes('tpl'))lines.push('🔧 أكمل ملء الحقول الفارغة من EmailJS ثم اضغط <b>💾 حفظ</b><br>');
    lines.push('</div>');
  }

  // ── 7. Common fix hint always shown ──
  lines.push('<div style="background:rgba(239,68,68,.07);border:2px solid rgba(239,68,68,.3);border-radius:10px;padding:12px;margin-top:8px;font-size:.79rem;line-height:2">');
  lines.push('<b style="color:var(--red);font-size:.85rem">🚨 حل مشكلة خطأ الشبكة — اتبع هذه الخطوات بالترتيب:</b><br>');
  lines.push('<b style="color:var(--txt)">الخطوة ١:</b> افتح <a href="https://dashboard.emailjs.com/admin/account/security" target="_blank" style="color:var(--gold);text-decoration:underline">EmailJS → Account → Security</a><br>');
  lines.push('<b style="color:var(--txt)">الخطوة ٢:</b> انزل لـ <b>API Settings</b> → <b style="color:var(--red)">أزل الإشارة ✅ من "Use Private Key"</b><br>');
  lines.push('<b style="color:var(--txt)">الخطوة ٣:</b> اضغط <b>Save Changes</b><br>');
  lines.push('<b style="color:var(--txt)">الخطوة ٤:</b> ارجع هنا وجرّب الإرسال التجريبي<br>');
  lines.push('<br><b style="color:var(--gold)">تأكد كمان:</b> في القالب → Settings → <b>To Email = <code>{{to_email}}</code></b>');
  lines.push('</div>');

  st.innerHTML='<b style="color:var(--gold);font-size:.85rem">🔍 نتيجة الفحص:</b><br><div style="line-height:2.1;margin-top:8px">'+lines.join('')+'</div>';
}

// ── Copy ready-made email template HTML ──
function copyEmailTemplate(){
  const tmpl='<!DOCTYPE html>\n<html dir="rtl" lang="ar">\n<head><meta charset="UTF-8"><style>\nbody{font-family:Arial,sans-serif;background:#f5f5f5;margin:0;padding:20px;}\n.box{background:#fff;border-radius:12px;padding:30px;max-width:500px;margin:0 auto;border:1px solid #eee;}\n.logo{font-size:1.4rem;font-weight:900;color:#f5c842;margin-bottom:20px;}\n.row{display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid #f0f0f0;font-size:.9rem;}\n.label{color:#999;}\n.value{font-weight:700;color:#333;}\n.code{background:#fff8e1;border:2px dashed #f5c842;border-radius:8px;padding:12px;text-align:center;font-size:1.2rem;font-weight:900;color:#e65100;letter-spacing:2px;margin:16px 0;}\n.footer{text-align:center;color:#aaa;font-size:.78rem;margin-top:20px;}\n</style></head>\n<body>\n<div class="box">\n  <div class="logo">🛍️ {{store_name}}</div>\n  <h2 style="color:#333;margin-bottom:4px;">تأكيد طلبك ✅</h2>\n  <p style="color:#888;font-size:.85rem;">شكراً لثقتك بنا!</p>\n  <div class="row"><span class="label">المنتج</span><span class="value">{{product_name}}</span></div>\n  <div class="row"><span class="label">رقم الطلب</span><span class="value">{{order_id}}</span></div>\n  <div class="row"><span class="label">المبلغ</span><span class="value">{{amount}}</span></div>\n  <div class="code">كود الاسترداد<br>{{redeem_code}}</div>\n  <p style="color:#555;font-size:.85rem;">{{message}}</p>\n  <div class="footer">{{store_name}} · جميع الحقوق محفوظة</div>\n</div>\n</body></html>';
  if(navigator.clipboard){
    navigator.clipboard.writeText(tmpl).then(()=>showToast('✅ تم نسخ القالب — الصقه في EmailJS → Edit Content → Code Editor'));
  } else {
    const ta=document.createElement('textarea');
    ta.value=tmpl;ta.style.cssText='position:fixed;top:0;opacity:0;';
    document.body.appendChild(ta);ta.select();
    try{document.execCommand('copy');showToast('✅ تم النسخ — الصق في EmailJS');}catch(e){}
    document.body.removeChild(ta);
  }
}
function openEmailJSTemplate(){
  window.open('https://dashboard.emailjs.com/admin/templates','_blank');
}

// ═══ STRIPE PAYMENT ═══
const LS_STRIPE='nextor_stripe_pk';
let stripePK=(()=>{try{return NxStore.getItem(LS_STRIPE)||'';}catch(e){return '';}})();
let stripeInstance=null, stripeElements=null, stripeCardEl=null;

function saveStripeKey(){
  const inp=document.getElementById('stripe-pk-inp');
  const key=(inp?.value||'').trim();
  const st=document.getElementById('stripe-status');
  if(!key){if(st){st.textContent='❌ أدخل الـ Key أولاً';st.style.color='var(--red)';}return;}
  if(!key.startsWith('pk_')){if(st){st.textContent='❌ Key غلط — لازم يبدأ بـ pk_live_ أو pk_test_';st.style.color='var(--red)';}return;}
  stripePK=key;
  NxStore.setItem(LS_STRIPE,key);
  if(st){st.textContent='✅ تم الحفظ — Stripe مفعّل للدفع الحقيقي';st.style.color='var(--grn)';}
  initStripe();
}
function disableStripe(){
  stripePK='';
  NxStore.removeItem(LS_STRIPE);
  stripeInstance=null;
  const st=document.getElementById('stripe-status');
  if(st){st.textContent='⏹️ تم تعطيل Stripe';st.style.color='var(--muted)';}
  const wrap=document.getElementById('stripe-payment-wrap');
  if(wrap)wrap.style.display='none';
}
function initStripe(){
  if(!stripePK||!window.Stripe)return;
  try{
    stripeInstance=Stripe(stripePK);
    stripeElements=stripeInstance.elements();
    const style={base:{color:'#e8e8f0',fontFamily:'Cairo,sans-serif',fontSize:'15px','::placeholder':{color:'#8888aa'}},invalid:{color:'#ef4444'}};
    stripeCardEl=stripeElements.create('card',{style,hidePostalCode:true});
    const mountEl=document.getElementById('stripe-card-element');
    if(mountEl){
      stripeCardEl.mount('#stripe-card-element');
      stripeCardEl.on('change',e=>{
        const errEl=document.getElementById('stripe-card-errors');
        if(errEl)errEl.textContent=e.error?e.error.message:'';
        // sync validation state
        const inp=document.getElementById('co-card');
        if(inp)setInputState(inp,e.complete&&!e.error,e.error&&e.error.message,false);
      });
      const wrap=document.getElementById('stripe-payment-wrap');
      if(wrap)wrap.style.display='block';
      // Hide manual card inputs when Stripe is active
      const manualInputs=document.querySelectorAll('#co-card,#co-expiry,#co-cvv,#co-cardholder');
      manualInputs.forEach(el=>{if(el)el.closest('div')?.style && (el.closest('div').style.display='none');});
      const secTxt=document.getElementById('visa-security-txt');
      if(secTxt)secTxt.textContent='🔒 مدفوعات آمنة عبر Stripe — PCI DSS معتمد';
    }
  }catch(e){console.warn('Stripe init error:',e);}
}
async function processStripePayment(email){
  if(!stripeInstance||!stripeCardEl)return{success:false,error:'Stripe غير مُهيَّأ'};
  try{
    const {paymentMethod,error}=await stripeInstance.createPaymentMethod({
      type:'card',
      card:stripeCardEl,
      billing_details:{email}
    });
    if(error)return{success:false,error:error.message};
    // NOTE: In production, send paymentMethod.id to your backend
    // Your backend creates PaymentIntent and confirms it
    // For now we simulate success (you need a backend for real charges)
    return{success:true,paymentMethodId:paymentMethod.id};
  }catch(e){return{success:false,error:e.message};}
}
// Load Stripe.js dynamically
(function(){
  if(!stripePK)return;
  const s=document.createElement('script');
  s.src='https://js.stripe.com/v3/';
  s.onload=()=>initStripe();
  document.head.appendChild(s);
})();

// ═══ AUTO FRIDAY FLASH SALE ═══
(function autoFridayFlash(){
  const now=new Date();
  const day=now.getDay(); // 5=Friday
  const hour=now.getHours();
  // Friday from 00:00 to 23:59
  if(day!==5)return;
  // Check if admin already set a manual flash sale
  try{
    const fs=JSON.parse(NxStore.getItem(LS_FLASH)||'null');
    if(fs&&fs.active&&Date.now()<fs.endTime)return; // manual sale active
  }catch(e){}
  // Auto-activate Friday sale: 15% off
  const endOfFriday=new Date(now);
  endOfFriday.setHours(23,59,59,999);
  const autoFlash={
    active:true,
    text:'🎉 عرض الجمعة! خصم 15% على جميع المنتجات',
    endTime:endOfFriday.getTime(),
    discount:{type:'percent',value:15},
    auto:true
  };
  NxStore.setItem(LS_FLASH,JSON.stringify(autoFlash));
  const banner=document.getElementById('flash-sale-banner');
  const txt=document.getElementById('flash-sale-txt');
  if(banner)banner.style.display='block';
  if(txt)txt.textContent=autoFlash.text;
})();

// ═══ REFERRAL PROGRAM — انتقل لملف referral.js (انظر هناك) ═══

// ── ACCOUNTS SYSTEM (localStorage) ──
// ══════════════════════════════════════════════════════════
const LS_USERS='nextor_users_v1';
const LS_SESSION='nextor_session_v1';
let _acctUser=null; // currently logged-in user

function _loadUsers(){try{return JSON.parse(NxStore.getItem(LS_USERS)||'{}');}catch(e){return{};}}
function _saveUsers(u){
  try{ NxStore.setItem(LS_USERS, JSON.stringify(u)); }catch(e){}
  if(typeof window.fb_saveUsers === 'function'){
    try{ window.fb_saveUsers(u).catch(function(){}); }catch(e){}
  }
}
function _loadSession(){try{return JSON.parse(NxStore.getItem(LS_SESSION)||'null');}catch(e){return null;}}
function _saveSession(s){try{NxStore.setItem(LS_SESSION,JSON.stringify(s));}catch(e){}}
function _hashPw(pw){
  // Simple hash using charCode sum + salt — NOT cryptographic, localStorage-only
  let h=0;for(let i=0;i<pw.length;i++)h=(h*31+pw.charCodeAt(i))>>>0;
  return 'h'+h.toString(36)+'x'+(pw.length*7).toString(36);
}

function acctInit(){
  const sess=_loadSession();
  if(sess&&sess.email){
    const users=_loadUsers();
    if(users[sess.email]){
      _acctUser=users[sess.email];
      _acctUpdateNavBtn();
    }else{
      _saveSession(null);
    }
  }else if(sess&&sess.phone){
    const users=_loadUsers();
    if(users[sess.phone]){
      _acctUser=users[sess.phone];
      _acctUpdateNavBtn();
    }else{
      _saveSession(null);
    }
  }
}

function _acctUpdateNavBtn(){
  const btn=document.getElementById('account-nav-btn');
  if(!btn)return;
  if(_acctUser){
    const init=(_acctUser.name||_acctUser.email||_acctUser.phone||'?').charAt(0).toUpperCase();
    btn.style.background='rgba(124,58,237,.2)';
    btn.style.borderColor='rgba(168,85,247,.5)';
    btn.style.color='var(--ac2)';
    btn.textContent=init;
    btn.title=_acctUser.name||_acctUser.email||_acctUser.phone;
  }else{
    btn.style.background='';btn.style.borderColor='';btn.style.color='';
    btn.textContent='👤';btn.title='حسابي';
  }
}

// ── زر الحساب: إذا مسجّل الدخول → يروح لصفحة الحساب مباشرة (متاحة لكل الصفحات عبر shared.js) ──
if (typeof window.handleAccountBtn !== 'function') {
  window.handleAccountBtn = function handleAccountBtn(){
    if(typeof _acctUser !== 'undefined' && _acctUser && _acctUser.email){
      window.location.href = 'account.html';
      return;
    }
    if(window._fbUser && window._fbUser.email){
      window.location.href = 'account.html';
      return;
    }
    try{
      var sess = JSON.parse(sessionStorage.getItem('nx_adm_email')||'null');
      if(sess) { window.location.href = 'account.html'; return; }
    }catch(e){}
    if(typeof openAccountModal === 'function'){
      openAccountModal();
    } else {
      setTimeout(function(){
        if(typeof openAccountModal === 'function') openAccountModal();
      }, 500);
    }
  };
}

function openAccountModal(){
  const ov=document.getElementById('account-modal-ov');
  if(!ov)return;
  ov.style.display='flex';
  ov.classList.remove('acct-closing');
  void ov.offsetWidth; // reflow
  ov.classList.add('acct-open');
  lockScroll();
  if(_acctUser){
    _showProfileView();
  }else{
    document.getElementById('acct-auth-view').style.display='block';
    document.getElementById('acct-profile-view').style.display='none';
    switchAcctTab('login');
  }
}

function closeAccountModal(){
  const ov=document.getElementById('account-modal-ov');
  if(!ov)return;
  ov.classList.remove('acct-open');
  ov.classList.add('acct-closing');
  setTimeout(function(){
    ov.style.display='none';
    ov.classList.remove('acct-closing');
    unlockScroll();
  },280);
}

function switchAcctTab(tab){
  const isLogin=tab==='login';
  const isPhone=tab==='phone';
  document.getElementById('acct-login-form').style.display=isLogin?'block':'none';
  document.getElementById('acct-register-form').style.display=(!isLogin&&!isPhone)?'block':'none';
  const phoneForm=document.getElementById('acct-phone-form');
  if(phoneForm) phoneForm.style.display=isPhone?'block':'none';
  const tl=document.getElementById('acct-tab-login');
  const tr=document.getElementById('acct-tab-register');
  const tp=document.getElementById('acct-tab-phone');
  [tl,tr,tp].forEach(function(b){ if(b){ b.style.background='transparent'; b.style.color='var(--muted)'; } });
  if(isLogin && tl){ tl.style.background='var(--gold)'; tl.style.color='var(--d1)'; }
  else if(isPhone && tp){ tp.style.background='var(--gold)'; tp.style.color='var(--d1)'; }
  else if(tr){ tr.style.background='var(--ac)'; tr.style.color='#fff'; }
  // Clear errors
  ['acct-login-err','acct-reg-err','acct-phone-err'].forEach(id=>{const el=document.getElementById(id);if(el)el.style.display='none';});
}

function acctLogin(){
  const email=(document.getElementById('acct-login-email')?.value||'').trim().toLowerCase();
  const pw=document.getElementById('acct-login-pw')?.value||'';
  const errEl=document.getElementById('acct-login-err');
  const showErr=(msg)=>{if(errEl){errEl.textContent=msg;errEl.style.display='block';}};
  if(!email||!email.includes('@')){showErr('أدخل بريداً إلكترونياً صحيحاً');return;}
  if(!pw){showErr('أدخل كلمة المرور');return;}
  const users=_loadUsers();
  const user=users[email];
  if(!user){showErr('لا يوجد حساب بهذا البريد. أنشئ حساباً جديداً');return;}
  if(user.pw!==_hashPw(pw)){showErr('كلمة المرور غير صحيحة');return;}
  _acctUser=user;
  _saveSession({email});
  _acctUpdateNavBtn();
  _showProfileView();
  showToast('مرحباً بعودتك '+(_acctUser.name||'')+'! 👋');
  // ✅ تسجيل الدخول اليومي XP
  _xpCheckDailyLogin(email);
}

function acctRegister(){
  const name=(document.getElementById('acct-reg-name')?.value||'').trim();
  const email=(document.getElementById('acct-reg-email')?.value||'').trim().toLowerCase();
  const pw=document.getElementById('acct-reg-pw')?.value||'';
  const errEl=document.getElementById('acct-reg-err');
  const showErr=(msg)=>{if(errEl){errEl.textContent=msg;errEl.style.display='block';}};
  if(!name){showErr('أدخل اسمك');return;}
  if(!email||!email.includes('@')){showErr('أدخل بريداً إلكترونياً صحيحاً');return;}
  if(pw.length<6){showErr('كلمة المرور 6 أحرف على الأقل');return;}
  const users=_loadUsers();
  if(users[email]){showErr('هذا البريد مسجّل بالفعل. سجّل دخولك');return;}
  const newUser={name,email,pw:_hashPw(pw),joined:new Date().toISOString().slice(0,10),joinedTs:Date.now()};
  users[email]=newUser;
  _saveUsers(users);
  // ✅ sync to Firebase
  if(typeof window.fb_saveUsers === 'function'){
    window.fb_saveUsers(users).catch(function(){});
  }
  _acctUser=newUser;
  _saveSession({email});
  _acctUpdateNavBtn();
  _showProfileView();
  showToast('تم إنشاء حسابك بنجاح! 🎉');
  // GA4 sign_up event
  try{if(window.gtag)gtag('event','sign_up',{method:'email'});}catch(e){}
}

function acctLogout(){
  _acctUser=null;
  _saveSession(null);
  _acctUpdateNavBtn();
  document.getElementById('acct-auth-view').style.display='block';
  document.getElementById('acct-profile-view').style.display='none';
  switchAcctTab('login');
  showToast('تم تسجيل الخروج 👋');
}

// ── تسجيل الدخول بـ Google للمستخدم العادي ──
async function acctGoogleSignIn(){
  const btnId = document.getElementById('acct-google-btn') ? 'acct-google-btn' : 'acct-google-btn-reg';
  const btn = document.getElementById(btnId);
  const origHTML = btn ? btn.innerHTML : '';
  if(btn){ btn.disabled=true; btn.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="none" stroke="#4285F4" stroke-width="3" stroke-dasharray="60"><animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur=".7s" repeatCount="indefinite"/></circle></svg> جاري التحقق...'; }
  try{
    // Wait for Firebase module to load (up to 3 seconds)
    let _retries = 0;
    while(typeof window.fb_googleLogin !== 'function' && _retries < 15){
      await new Promise(r => setTimeout(r, 200));
      _retries++;
    }
    if(typeof window.fb_googleLogin === 'function'){
      const ok = await window.fb_googleLogin();
      // _fbUser is set inside fb_googleLogin after signInWithPopup
      const u = window._fbUser;
      if(ok && u && u.email){
        const email = u.email;
        const name = u.displayName || u.email.split('@')[0] || 'مستخدم';
        const photo = u.photoURL || '';
        // Save to local accounts system
        const users = _loadUsers();
        if(!users[email]){
          users[email] = {name, email, photo, pw:'__google__', joined: new Date().toISOString().slice(0,10), joinedTs: Date.now(), provider:'google'};
          _saveUsers(users);
        } else {
          // Update existing
          users[email].name = name;
          if(photo) users[email].photo = photo;
          users[email].provider = 'google';
          _saveUsers(users);
        }
        _acctUser = users[email];
        _saveSession({email});
        _acctUpdateNavBtn();
        _showProfileView();
        closeAccountModal();
        showToast('أهلاً ' + name + '! 👋');
        try{ if(window.gtag) gtag('event','login',{method:'google'}); }catch(e){}
      } else if(ok){
        showToast('❌ تعذّر جلب بيانات الحساب');
      } else {
        showToast('❌ تم إلغاء تسجيل الدخول');
      }
    } else {
      showToast('⚠️ تعذّر الاتصال بـ Google، حاول مرة أخرى');
    }
  } catch(e){
    console.warn('acctGoogleSignIn:', e);
    showToast('❌ خطأ في الاتصال');
  }
  if(btn){ btn.disabled=false; btn.innerHTML=origHTML; }
}

// ── تسجيل الدخول برقم الهاتف (SMS OTP عبر Firebase) ──
function _normalizePhone(raw){
  let v=(raw||'').trim().replace(/[\s\-()]/g,'');
  if(!v) return '';
  if(v.startsWith('00')) v='+'+v.slice(2);
  if(v.startsWith('+')) return v;
  // بدون رمز دولة — نفترض البحرين (+973) افتراضياً
  v=v.replace(/^0+/,'');
  return '+973'+v;
}

async function acctSendPhoneOTP(){
  const raw=document.getElementById('acct-phone-number')?.value||'';
  const phone=_normalizePhone(raw);
  const errEl=document.getElementById('acct-phone-err');
  const showErr=(msg)=>{if(errEl){errEl.textContent=msg;errEl.style.display='block';}};
  if(errEl) errEl.style.display='none';
  if(!/^\+[1-9]\d{7,14}$/.test(phone)){ showErr('أدخل رقم هاتف صحيح (مثال: 33507769)'); return; }
  const btn=document.getElementById('acct-phone-send-btn');
  const origHTML=btn?btn.innerHTML:'';
  if(btn){ btn.disabled=true; btn.innerHTML='⏳ جارٍ الإرسال...'; }
  try{
    let _retries=0;
    while(typeof window.fb_sendPhoneOTP !== 'function' && _retries<15){
      await new Promise(r=>setTimeout(r,200)); _retries++;
    }
    if(typeof window.fb_sendPhoneOTP !== 'function'){
      showErr('⚠️ تعذّر الاتصال بالخدمة، حاول مرة أخرى'); return;
    }
    const res=await window.fb_sendPhoneOTP(phone,'acct-recaptcha-container');
    if(res.ok){
      window._acctPendingPhone=phone;
      document.getElementById('acct-phone-step1').style.display='none';
      document.getElementById('acct-phone-step2').style.display='block';
      const dispEl=document.getElementById('acct-phone-display');
      if(dispEl) dispEl.textContent=phone;
      showToast('📩 تم إرسال رمز التحقق');
    }else{
      showErr(res.error||'تعذّر إرسال الرمز');
    }
  }catch(e){
    console.warn('acctSendPhoneOTP:',e);
    showErr('حدث خطأ غير متوقع');
  }
  if(btn){ btn.disabled=false; btn.innerHTML=origHTML; }
}

async function acctVerifyPhoneOTP(){
  const code=(document.getElementById('acct-phone-otp')?.value||'').trim();
  const errEl=document.getElementById('acct-phone-err');
  const showErr=(msg)=>{if(errEl){errEl.textContent=msg;errEl.style.display='block';}};
  if(errEl) errEl.style.display='none';
  if(!/^\d{6}$/.test(code)){ showErr('أدخل رمز التحقق المكوّن من 6 أرقام'); return; }
  const btn=document.getElementById('acct-phone-verify-btn');
  const origHTML=btn?btn.innerHTML:'';
  if(btn){ btn.disabled=true; btn.innerHTML='⏳ جارٍ التحقق...'; }
  try{
    const res=await window.fb_verifyPhoneOTP(code);
    if(res.ok && res.user){
      const phone=window._acctPendingPhone||res.user.phoneNumber;
      const users=_loadUsers();
      if(!users[phone]){
        users[phone]={name:'', phone, pw:'__phone__', joined:new Date().toISOString().slice(0,10), joinedTs:Date.now(), provider:'phone'};
        _saveUsers(users);
      }
      _acctUser=users[phone];
      _saveSession({phone});
      _acctUpdateNavBtn();
      _showProfileView();
      closeAccountModal();
      showToast('مرحباً بك! 👋');
      try{ if(window.gtag) gtag('event','login',{method:'phone'}); }catch(e){}
      // ✅ تسجيل الدخول اليومي XP (نستخدم رقم الهاتف كمعرّف بديل عن البريد)
      try{ _xpCheckDailyLogin(phone); }catch(e){}
    }else{
      showErr(res.error||'رمز التحقق غير صحيح');
    }
  }catch(e){
    console.warn('acctVerifyPhoneOTP:',e);
    showErr('حدث خطأ غير متوقع');
  }
  if(btn){ btn.disabled=false; btn.innerHTML=origHTML; }
}

function acctChangePhone(){
  document.getElementById('acct-phone-step2').style.display='none';
  document.getElementById('acct-phone-step1').style.display='block';
  const otpEl=document.getElementById('acct-phone-otp'); if(otpEl) otpEl.value='';
}

function _showProfileView(){
  document.getElementById('acct-auth-view').style.display='none';
  document.getElementById('acct-profile-view').style.display='block';
  if(!_acctUser)return;
  // Avatar initial
  const av=document.getElementById('acct-avatar');
  if(av)av.textContent=(_acctUser.name||_acctUser.email||_acctUser.phone||'?').charAt(0).toUpperCase();
  document.getElementById('acct-name-display').textContent=_acctUser.name||(_acctUser.phone?'':'—');
  document.getElementById('acct-email-display').textContent=_acctUser.email||_acctUser.phone||'';
  document.getElementById('acct-joined').textContent='عضو منذ: '+(_acctUser.joined||'—');
  // Orders matching user email أو رقم الهاتف (لحسابات تسجيل الدخول بالهاتف)
  const myOrders=(storeStats.orders||[]).filter(o=>
    (_acctUser.email && (o.email||'').toLowerCase()===_acctUser.email.toLowerCase()) ||
    (_acctUser.phone && o.phone===_acctUser.phone)
  );
  const totalSpent=myOrders.reduce((s,o)=>s+(o.finalPrice||0),0);
  document.getElementById('acct-orders-count').textContent=myOrders.length;
  document.getElementById('acct-total-spent').textContent='$'+totalSpent.toFixed(2);
  // Orders list
  const list=document.getElementById('acct-orders-list');
  if(list){
    if(!myOrders.length){
      list.innerHTML='<div style="color:var(--muted);font-size:.8rem;text-align:center;padding:16px">لا توجد طلبات بعد</div>';
    }else{
      const statusIcons={pending:'⏳',processing:'⚙️',delivered:'✅',completed:'✅',refunded:'↩️',cancelled:'❌'};
      list.innerHTML=[...myOrders].reverse().slice(0,10).map(o=>`
        <div style="background:var(--d3);border-radius:10px;padding:10px 12px;display:flex;justify-content:space-between;align-items:center;gap:8px">
          <div>
            <div style="font-weight:700;font-size:.8rem">${_nxEsc(o.product||'—')}</div>
            <div style="font-size:.7rem;color:var(--muted);margin-top:2px">${o.id||''} · ${o.date||''}</div>
          </div>
          <div style="text-align:left;flex-shrink:0">
            <div style="font-weight:700;color:var(--gold);font-size:.82rem">$${(o.finalPrice||0).toFixed(2)}</div>
            <div style="font-size:.68rem;color:var(--muted);margin-top:2px">${statusIcons[o.status||'delivered']||'✅'} ${['delivered','completed'].includes(o.status)||!o.status?'مكتمل':o.status==='pending'?'قيد المعالجة':o.status==='processing'?'جارٍ التجهيز':o.status==='refunded'?'مُسترد':'ملغى'}</div>
          </div>
        </div>`).join('');
    }
  }
  // Default to profile tab
  switchAcctProfileTab('profile');
}

function switchAcctProfileTab(tab){
  const tabs = ['profile', 'orders', 'subs', 'settings'];
  const tabButtons = {
    profile: 'acct-tab-profile',
    orders: 'acct-tab-orders',
    subs: 'acct-tab-subs',
    settings: 'acct-tab-settings'
  };
  const tabContents = {
    profile: 'acct-profile-tab',
    orders: 'acct-orders-tab',
    subs: 'acct-subs-tab',
    settings: 'acct-settings-tab'
  };

  tabs.forEach(t => {
    const btn = document.getElementById(tabButtons[t]);
    const content = document.getElementById(tabContents[t]);
    if (btn) {
      btn.style.background = t === tab ? 'var(--gold)' : 'transparent';
      btn.style.color = t === tab ? 'var(--d1)' : 'var(--muted)';
    }
    if (content) {
      content.style.display = t === tab ? 'block' : 'none';
    }
  });

  // Load content for specific tabs
  if (tab === 'orders') {
    loadAllOrders();
  } else if (tab === 'subs') {
    loadSubscriptions();
  } else if (tab === 'settings') {
    loadAccountSettings();
  }
}

function loadAllOrders(){
  if (!_acctUser) return;
  const list = document.getElementById('acct-all-orders-list');
  if (!list) return;

  const myOrders = (storeStats.orders || []).filter(o => (o.email || '').toLowerCase() === (_acctUser.email || '').toLowerCase());

  if (!myOrders.length) {
    list.innerHTML = '<div style="color:var(--muted);font-size:.8rem;text-align:center;padding:16px">لا توجد طلبات بعد</div>';
    return;
  }

  const statusIcons = {pending:'⏳',processing:'⚙️',delivered:'✅',completed:'✅',refunded:'↩️',cancelled:'❌'};
  list.innerHTML = myOrders.reverse().map(o => `
    <div style="background:var(--d3);border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:8px">
      <div style="display:flex;justify-content:space-between;align-items:start">
        <div>
          <div style="font-weight:700;font-size:.9rem;color:var(--txt)">${_nxEsc(o.product || '—')}</div>
          <div style="font-size:.75rem;color:var(--muted);margin-top:2px">${o.id || ''} · ${o.date || ''}</div>
        </div>
        <div style="text-align:left">
          <div style="font-weight:700;color:var(--gold);font-size:.9rem">$${(o.finalPrice || 0).toFixed(2)}</div>
          <div style="font-size:.7rem;color:var(--muted)">${statusIcons[o.status || 'delivered'] || '✅'} ${['delivered','completed'].includes(o.status) || !o.status ? 'مكتمل' : o.status === 'pending' ? 'قيد المعالجة' : o.status === 'processing' ? 'جارٍ التجهيز' : o.status === 'refunded' ? 'مُسترد' : 'ملغى'}</div>
        </div>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        ${['delivered','completed'].includes(o.status) ? `<button onclick="downloadInvoice('${o.id}')" style="background:var(--grn);color:#fff;border:none;padding:6px 10px;border-radius:6px;font-size:.75rem;font-weight:700;cursor:pointer">📄 فاتورة</button>` : ''}
        <button onclick="viewOrderDetails('${o.id}')" style="background:var(--ac);color:#fff;border:none;padding:6px 10px;border-radius:6px;font-size:.75rem;font-weight:700;cursor:pointer">👁️ تفاصيل</button>
      </div>
    </div>`).join('');
}

function loadSubscriptions(){
  // For now, show placeholder. In real implementation, check for subscription products
  const list = document.getElementById('acct-subs-list');
  if (!list) return;

  // Example: Check if user has PS Plus or similar subscriptions
  const subs = []; // TODO: Implement subscription tracking

  if (!subs.length) {
    list.innerHTML = '<div style="background:var(--d3);border-radius:12px;padding:16px;text-align:center;color:var(--muted)">لا توجد اشتراكات نشطة حالياً</div>';
    return;
  }

  // Render subscriptions with renew buttons
}

function loadAccountSettings(){
  if (!_acctUser) return;
  const nameInput = document.getElementById('acct-settings-name');
  const emailInput = document.getElementById('acct-settings-email');

  if (nameInput) nameInput.value = _acctUser.name || '';
  if (emailInput) emailInput.value = _acctUser.email || '';
}

function acctSaveSettings(){
  if (!_acctUser) return;

  const name = (document.getElementById('acct-settings-name')?.value || '').trim();
  const email = (document.getElementById('acct-settings-email')?.value || '').trim().toLowerCase();

  if (!name) {
    showToast('أدخل اسمك');
    return;
  }
  if (!email || !email.includes('@')) {
    showToast('أدخل بريداً إلكترونياً صحيحاً');
    return;
  }

  // Update user data
  const users = _loadUsers();
  if (users[_acctUser.email]) {
    users[_acctUser.email].name = name;
    if (email !== _acctUser.email) {
      // Email change - move to new key
      users[email] = { ...users[_acctUser.email], email };
      delete users[_acctUser.email];
      _acctUser.email = email;
      _saveSession({ email });
    }
    _saveUsers(users);
    _acctUser.name = name;
    _acctUpdateNavBtn();
    _showProfileView();
    showToast('✅ تم حفظ التغييرات');
  }
}

function downloadInvoice(orderId){
  // Generate and download invoice PDF
  showToast('📄 جارٍ تحميل الفاتورة...');
  // TODO: Implement PDF generation
  setTimeout(() => showToast('⚠️ خاصية تحميل الفواتير قيد التطوير'), 1000);
}

function viewOrderDetails(orderId){
  // Show order details modal
  const order = (storeStats.orders || []).find(o => o.id === orderId);
  if (!order) {
    showToast('لم يتم العثور على الطلب');
    return;
  }

  // Create details modal
  const modal = document.createElement('div');
  modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.8);z-index:1000;display:flex;align-items:center;justify-content:center;padding:20px;backdrop-filter:blur(10px)';
  modal.innerHTML = `
    <div style="background:var(--d2);border-radius:20px;padding:24px;max-width:400px;width:100%;max-height:80vh;overflow-y:auto">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px">
        <h3 style="font-family:'Tajawal',sans-serif;font-weight:900;color:var(--gold)">تفاصيل الطلب</h3>
        <button onclick="this.parentElement.parentElement.parentElement.remove()" style="background:none;border:none;color:var(--muted);font-size:1.5rem;cursor:pointer">✕</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:12px">
        <div><strong>رقم الطلب:</strong> ${order.id}</div>
        <div><strong>المنتج:</strong> ${_nxEsc(order.product)}</div>
        <div><strong>السعر:</strong> $${order.finalPrice?.toFixed(2)}</div>
        <div><strong>التاريخ:</strong> ${order.date}</div>
        <div><strong>الحالة:</strong> ${({pending:'⏳ قيد المعالجة',processing:'⚙️ جارٍ التجهيز',delivered:'✅ مكتمل',completed:'✅ مكتمل',paid:'💳 مدفوع',refunded:'↩️ مُسترد',partial_refund:'🟣 استرداد جزئي',cancelled:'❌ ملغى'})[order.status] || (order.status ? order.status : '✅ مكتمل')}</div>
        ${order.code ? `<div><strong>الكود:</strong> <code style="background:var(--d3);padding:4px 8px;border-radius:4px">${order.code}</code></div>` : ''}
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

// Init accounts on page load
acctInit();

// ✅ ربط Firebase Auth — مزامنة تلقائية مع Google Login
(function _syncFirebaseAuth(){
  // ننتظر firebase.js يحمّل (يعمل كـ module)
  var _tries = 0;
  function _trySync(){
    if(typeof window.fb_onAuthChange === 'function'){
      window.fb_onAuthChange(function(fbUser){
        if(fbUser && fbUser.email){
          // المستخدم مسجل في Firebase — نربطه بالنظام المحلي
          var users = _loadUsers();
          if(!users[fbUser.email]){
            users[fbUser.email] = {
              email: fbUser.email,
              name: fbUser.displayName || fbUser.email.split('@')[0],
              joined: new Date().toLocaleDateString('ar-SA')
            };
            _saveUsers(users);
          }
          if(!_acctUser || !_acctUser.email){
            _acctUser = users[fbUser.email];
            _saveSession({email: fbUser.email});
            _acctUpdateNavBtn();
          }
        } else if(!_acctUser){
          // Firebase قال لا يوجد مستخدم — نبقى على الحالة المحلية
        }
      });
    } else if(_tries++ < 20){
      setTimeout(_trySync, 300);
    }
  }
  _trySync();
})();

// Auto-apply referral coupon in checkout if present
const _origOpenCO=openCO;
openCO=function(){
  _origOpenCO.apply(this,arguments);
  if(window._autoApplyCoupon){
    setTimeout(()=>{
      const inp=document.getElementById('co-coupon-inp');
      if(inp&&inp.value===''){
        inp.value=window._autoApplyCoupon;
        applyCoupon();
      }
    },400);
  }
};

// ═══ ORDER TRACKER — انتقل لملف order-tracker.js (انظر هناك) ═══

// ── DAILY DEALS PAGE ──
// ══════════════════════════════════
let _dealsTimer=null;
function openDailyDeals(){ /* removed */ }
function closeDailyDeals(){ /* removed */ }

const LS_DD='nextor_daily_deals_v1';
let ddCfg={mode:'auto',manualIds:[],countdownMode:'daily',title:'🔥 عروض اليوم',sub:'تتجدد يومياً — لا تفوّت الفرصة!'};
(function(){try{const s=NxStore.getItem(LS_DD);if(s)ddCfg={...ddCfg,...JSON.parse(s)};}catch(e){}})();

function saveDDCfg(){try{NxStore.setItem(LS_DD,JSON.stringify(ddCfg));}catch(e){} if(typeof window.fb_syncAllSettings==='function') window.fb_syncAllSettings();}

function setDDMode(mode){
  ddCfg.mode=mode;saveDDCfg();
  const autoBtn=document.getElementById('dd-mode-auto');
  const manualBtn=document.getElementById('dd-mode-manual');
  const manualWrap=document.getElementById('dd-manual-wrap');
  const status=document.getElementById('dd-cfg-status');
  if(autoBtn){autoBtn.style.background=mode==='auto'?'rgba(245,200,66,.15)':'var(--d4)';autoBtn.style.borderColor=mode==='auto'?'var(--gold)':'rgba(255,255,255,.12)';autoBtn.style.color=mode==='auto'?'var(--gold)':'var(--muted)';}
  if(manualBtn){manualBtn.style.background=mode==='manual'?'rgba(124,58,237,.2)':'var(--d4)';manualBtn.style.borderColor=mode==='manual'?'var(--ac2)':'rgba(255,255,255,.12)';manualBtn.style.color=mode==='manual'?'var(--ac2)':'var(--muted)';}
  if(manualWrap)manualWrap.style.display=mode==='manual'?'block':'none';
  if(mode==='manual')renderDDProductsList();
  if(status){status.textContent=mode==='auto'?'✅ الوضع التلقائي: المنتجات المخفضة تظهر أولاً':'✏️ الوضع اليدوي: اختر المنتجات بنفسك';status.style.color=mode==='auto'?'var(--grn)':'var(--ac2)';}
}

function renderDDProductsList(){
  const list=document.getElementById('dd-products-list');
  if(!list)return;
  const prods=products.filter(p=>!p.hidden);
  list.innerHTML=prods.map(p=>{
    const sel=ddCfg.manualIds.includes(p.id);
    const name=lang==='ar'?p.name:(p.nameEn||p.name);
    return`<div onclick="toggleDDProduct(${p.id},this)" data-pid="${p.id}"
      style="display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:9px;cursor:pointer;border:1.5px solid ${sel?'var(--gold)':'rgba(255,255,255,.08)'};background:${sel?'rgba(245,200,66,.08)':'var(--d3)'};transition:all .18s">
      <span style="font-size:1.4rem">${p.icon||'🎮'}</span>
      <div style="flex:1;min-width:0">
        <div style="font-size:.84rem;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${name}</div>
        <div style="font-size:.72rem;color:var(--muted)">${fmt(p.priceUSD)}${p.oldPrice?` <span style="text-decoration:line-through;color:var(--muted)">${fmt(p.oldPrice)}</span>`:''}</div>
      </div>
      <div style="width:22px;height:22px;border-radius:50%;border:2px solid ${sel?'var(--gold)':'rgba(255,255,255,.2)'};background:${sel?'var(--gold)':'transparent'};display:flex;align-items:center;justify-content:center;font-size:.7rem;color:var(--d1);font-weight:900;transition:all .18s">${sel?'✓':''}</div>
    </div>`;
  }).join('');
}

function toggleDDProduct(pid,el){
  const idx=ddCfg.manualIds.indexOf(pid);
  if(idx>-1){
    ddCfg.manualIds.splice(idx,1);
    el.style.borderColor='rgba(255,255,255,.08)';el.style.background='var(--d3)';
    const chk=el.querySelector('div:last-child');if(chk){chk.style.borderColor='rgba(255,255,255,.2)';chk.style.background='transparent';chk.textContent='';}
  } else {
    if(ddCfg.manualIds.length>=8){showToast('⚠️ الحد الأقصى 8 منتجات');return;}
    ddCfg.manualIds.push(pid);
    el.style.borderColor='var(--gold)';el.style.background='rgba(245,200,66,.08)';
    const chk=el.querySelector('div:last-child');if(chk){chk.style.borderColor='var(--gold)';chk.style.background='var(--gold)';chk.textContent='✓';}
  }
}

function saveDDManual(){
  saveDDCfg();
  const status=document.getElementById('dd-cfg-status');
  if(status){status.textContent=`✅ تم حفظ ${ddCfg.manualIds.length} منتج كعروض اليوم`;status.style.color='var(--grn)';}
  renderDealsGrid();
  renderDDAdminPreview();
  showToast('✅ تم حفظ العروض اليدوية ('+ddCfg.manualIds.length+' منتج)');
}

function setDDCountdownMode(mode){
  ddCfg.countdownMode=mode;saveDDCfg();
  const st=document.getElementById('dd-countdown-status');
  if(st){st.textContent=mode==='daily'?'✅ العداد يعمل حتى منتصف الليل كل يوم':'✅ العداد يعمل لـ 24 ساعة متجددة';st.style.color='var(--grn)';}
  showToast(mode==='daily'?'✅ العداد حتى منتصف الليل':'✅ عداد 24 ساعة متجددة');
}

function saveDDBannerText(){
  const t=document.getElementById('dd-title-inp')?.value.trim();
  const s=document.getElementById('dd-sub-inp')?.value.trim();
  if(t)ddCfg.title=t;
  if(s)ddCfg.sub=s;
  saveDDCfg();
  // Apply live
  const h=document.querySelector('#daily-deals-page h1');if(h)h.textContent=ddCfg.title.replace('🔥 ','');
  const sub=document.getElementById('deals-refresh-note');if(sub)sub.textContent=ddCfg.sub;
  showToast('✅ تم حفظ النصوص');
}

function renderDDAdminPreview(){
  const grid=document.getElementById('dd-admin-preview');
  if(!grid)return;
  let deals=ddCfg.mode==='manual'&&ddCfg.manualIds.length
    ?ddCfg.manualIds.map(id=>products.find(p=>p.id===id)).filter(Boolean)
    :products.filter(p=>!p.hidden&&p.oldPrice&&p.oldPrice>p.priceUSD);
  if(!deals.length)deals=products.filter(p=>!p.hidden).sort((a,b)=>a.priceUSD-b.priceUSD).slice(0,6);
  grid.innerHTML=deals.slice(0,8).map(p=>{
    const hasDisc=p.oldPrice&&p.oldPrice>p.priceUSD;
    const savePct=hasDisc?Math.round((1-p.priceUSD/p.oldPrice)*100):0;
    const name=lang==='ar'?p.name:(p.nameEn||p.name);
    return`<div style="background:var(--d3);border:1px solid ${hasDisc?'rgba(239,68,68,.3)':'rgba(255,255,255,.07)'};border-radius:10px;padding:10px;text-align:center;position:relative">
      ${hasDisc?`<div style="position:absolute;top:6px;right:6px;background:var(--red);color:#fff;font-size:.6rem;font-weight:900;padding:2px 6px;border-radius:5px">−${savePct}%</div>`:''}
      <div style="font-size:2rem;margin-bottom:5px">${p.icon||'🎮'}</div>
      <div style="font-size:.72rem;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-bottom:4px">${name}</div>
      <div style="font-size:.78rem;color:var(--gold);font-weight:900">${fmt(p.priceUSD)}</div>
    </div>`;
  }).join('');
}

function renderDailyDealsAdmin(){
  setDDMode(ddCfg.mode||'auto');
  renderDDAdminPreview();
  const ti=document.getElementById('dd-title-inp');if(ti)ti.value=ddCfg.title||'🔥 عروض اليوم';
  const si=document.getElementById('dd-sub-inp');if(si)si.value=ddCfg.sub||'تتجدد يومياً — لا تفوّت الفرصة!';
  const cs=document.getElementById('dd-countdown-status');
  if(cs){cs.textContent=ddCfg.countdownMode==='24h'?'🔄 وضع 24 ساعة متجددة نشط':'🌙 وضع منتصف الليل نشط';}
}

function initDailySalesTicker(){
  const today=new Date().toISOString().slice(0,10);
  const orders=storeStats.orders||[];
  const todayOrders=orders.filter(o=>o.date===today);
  const count=todayOrders.length;
  const uniqueBuyers=new Set(todayOrders.map(o=>o.email)).size;
  const bar=document.getElementById('daily-sales-bar');
  const countEl=document.getElementById('daily-sales-count');
  const buyersEl=document.getElementById('daily-buyers-count');
  if(!bar||count===0)return;
  if(countEl)countEl.textContent=count;
  if(buyersEl)buyersEl.textContent=uniqueBuyers>1?`${uniqueBuyers} مشترٍ مختلف اليوم`:'';
  bar.style.display='block';
}

// ── FREE PRODUCT DUPLICATE PREVENTION ──
const LS_FREE_ORDERS='nextor_free_orders_v1';
let _freeOrders={};
(function(){try{const r=NxStore.getItem(LS_FREE_ORDERS);if(r)_freeOrders=JSON.parse(r);}catch(e){_freeOrders={};}})();
function saveFreeOrders(){try{NxStore.setItem(LS_FREE_ORDERS,JSON.stringify(_freeOrders));}catch(e){}}

function hasFreeOrderForProduct(email,productId){
  const key=email.toLowerCase()+'_'+productId;
  return !!_freeOrders[key];
}
function recordFreeOrder(email,productId){
  const key=email.toLowerCase()+'_'+productId;
  _freeOrders[key]=Date.now();
  saveFreeOrders();
}

// ── ADMIN ORDER NOTIFICATION ──
// ══════════════════════════════════════════════════
// 🔔 نظام إشعارات الطلبات — واتساب + إيميل + لوحة
// ══════════════════════════════════════════════════
function notifyAdminNewOrder(orderData){
  const sName = emailCfg.storeName || 'نكستور';
  const prod   = orderData.product  || '—';
  const oid    = orderData.id       || '—';
  const amt    = '$' + (orderData.finalPrice || 0).toFixed(2);
  const cust   = orderData.email    || '—';
  const pay    = orderData.payMethod|| '—';
  const code   = orderData.redeem_code || '—';
  const ts     = new Date().toLocaleString('ar-BH', {hour:'2-digit',minute:'2-digit',day:'numeric',month:'short'});

  // ── 1. بانر داخل لوحة الإدارة + صوت ──
  _showAdminOrderBanner({prod, oid, amt, cust, pay, code, ts});

  // ── 2. واتساب للمسؤول (يفتح تاب جديد) ──
  const waMsg =
    `🛒 *طلب جديد — ${sName}*
` +
    `━━━━━━━━━━━━━━━
` +
    `📦 المنتج: ${prod}
` +
    `🔢 رقم الطلب: ${oid}
` +
    `💰 المبلغ: ${amt}
` +
    `💳 الدفع: ${pay}
` +
    `👤 العميل: ${cust}
` +
    (code !== '—' ? `🎁 الكود: ${code}
` : '') +
    `⏰ الوقت: ${ts}`;
  try {
    window.open('https://wa.me/97333507769?text=' + encodeURIComponent(waMsg), '_blank');
  } catch(e) { console.warn('[Notify] WhatsApp open failed:', e); }

  // ── 3. إيميل للمسؤول عبر EmailJS ──
  const adminEmail = (emailCfg.adminEmail || '').trim();
  if (adminEmail && adminEmail.includes('@')) {
    sendEmailJS(adminEmail, {
      product_name : prod,
      order_id     : oid,
      amount       : amt,
      redeem_code  : code,
      store_name   : sName,
      is_free      : orderData.finalPrice === 0,
      message      : `🛒 طلب جديد!\nالعميل: ${cust}\nالدفع: ${pay}\nالمنتج: ${prod}\nالكود: ${code}\nالوقت: ${ts}`
    })
    .then(()  => console.log('[AdminNotif] ✅ Email sent to admin'))
    .catch(e  => console.warn('[AdminNotif] Email failed:', e));
  }
}

// ── بانر الإشعار داخل لوحة الإدارة + صوت ──
function _showAdminOrderBanner({prod, oid, amt, cust, pay, code, ts}){
  // صوت تنبيه
  try{
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [440, 523, 659].forEach((freq, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.connect(g); g.connect(ctx.destination);
      o.frequency.value = freq; o.type = 'sine';
      g.gain.setValueAtTime(0, ctx.currentTime + i * 0.12);
      g.gain.linearRampToValueAtTime(0.25, ctx.currentTime + i * 0.12 + 0.05);
      g.gain.linearRampToValueAtTime(0, ctx.currentTime + i * 0.12 + 0.25);
      o.start(ctx.currentTime + i * 0.12);
      o.stop(ctx.currentTime + i * 0.12 + 0.3);
    });
  } catch(e){}

  // إزالة بانر قديم
  const old = document.getElementById('nx-order-notif');
  if(old) old.remove();

  // CSS للأنيميشن
  if(!document.getElementById('nx-notif-css')){
    const s = document.createElement('style');
    s.id = 'nx-notif-css';
    s.textContent = `
      @keyframes nx-slide-in{from{opacity:0;transform:translateX(120px) scale(.9)}to{opacity:1;transform:translateX(0) scale(1)}}
      @keyframes nx-slide-out{to{opacity:0;transform:translateX(120px) scale(.9)}}
      #nx-order-notif .nx-row{display:flex;justify-content:space-between;align-items:center;margin-bottom:7px;font-size:.82rem}
      #nx-order-notif .nx-lbl{color:rgba(255,255,255,.5)}
      #nx-order-notif .nx-val{color:#fff;font-weight:700;direction:ltr}
    `;
    document.head.appendChild(s);
  }

  const banner = document.createElement('div');
  banner.id = 'nx-order-notif';
  banner.style.cssText = [
    'position:fixed','top:18px','right:18px','z-index:99999',
    'background:linear-gradient(135deg,#1a2a1a,#162416)',
    'border:1.5px solid rgba(34,197,94,.5)',
    'border-radius:18px','padding:18px 20px',
    'min-width:290px','max-width:340px',
    'box-shadow:0 12px 50px rgba(0,0,0,.7),0 0 0 1px rgba(34,197,94,.15)',
    'animation:nx-slide-in .45s cubic-bezier(.34,1.2,.64,1)',
    'font-family:Cairo,sans-serif','direction:rtl'
  ].join(';');

  banner.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px">
      <div style="display:flex;align-items:center;gap:10px">
        <div style="width:36px;height:36px;background:rgba(34,197,94,.2);border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:1.3rem">🛒</div>
        <div>
          <div style="font-weight:900;font-size:.95rem;color:#4ade80">طلب جديد!</div>
          <div style="font-size:.72rem;color:rgba(255,255,255,.4)">${ts}</div>
        </div>
      </div>
      <button onclick="this.parentElement&&this.parentElement.remove()" style="background:none;border:none;color:rgba(255,255,255,.3);cursor:pointer;font-size:1.1rem;padding:0 4px" onmouseover="this.style.color='#fff'" onmouseout="this.style.color='rgba(255,255,255,.3)'">✕</button>
    </div>
    <div class="nx-row"><span class="nx-lbl">📦 المنتج</span><span class="nx-val">${prod}</span></div>
    <div class="nx-row"><span class="nx-lbl">🔢 الطلب</span><span class="nx-val" style="color:#fbbf24">${oid}</span></div>
    <div class="nx-row"><span class="nx-lbl">💰 المبلغ</span><span class="nx-val" style="color:#4ade80">${amt}</span></div>
    <div class="nx-row"><span class="nx-lbl">💳 الدفع</span><span class="nx-val">${pay}</span></div>
    <div class="nx-row"><span class="nx-lbl">👤 العميل</span><span class="nx-val" style="font-size:.76rem">${cust}</span></div>
    ${code !== '—' ? `<div class="nx-row"><span class="nx-lbl">🎁 الكود</span><span class="nx-val" style="color:#a78bfa;font-family:monospace">${code}</span></div>` : ''}
    <div style="display:flex;gap:8px;margin-top:14px">
      <a href="https://wa.me/97333507769?text=${encodeURIComponent('📋 طلب: '+oid)}" target="_blank"
         style="flex:1;background:rgba(37,211,102,.15);border:1px solid rgba(37,211,102,.3);color:#4ade80;padding:8px;border-radius:9px;text-align:center;font-size:.78rem;font-weight:700;text-decoration:none">
        💬 واتساب
      </a>
      <button onclick="if(typeof openAdmin==='function')openAdmin();this.parentElement&&this.parentElement.remove()"
              style="flex:1;background:rgba(245,200,66,.12);border:1px solid rgba(245,200,66,.3);color:#fbbf24;padding:8px;border-radius:9px;font-size:.78rem;font-weight:700;cursor:pointer;font-family:Cairo,sans-serif">
        📋 الطلبات
      </button>
    </div>`;

  document.body.appendChild(banner);
  setTimeout(() => {
    const el = document.getElementById('nx-order-notif');
    if(el){ el.style.animation = 'nx-slide-out .35s ease forwards'; setTimeout(() => el.remove(), 350); }
  }, 30000);
  _updateOrdersBadge();
}

function _updateOrdersBadge(){
  try{
    const seen = parseInt(NxStore.getItem('nx_last_seen_orders') || '0');
    const total = (typeof storeStats !== 'undefined' && storeStats.orders) ? storeStats.orders.length : 0;
    const newCount = Math.max(0, total - seen);
    let badge = document.getElementById('nx-orders-badge');
    if(newCount > 0){
      if(!badge){
        badge = document.createElement('span');
        badge.id = 'nx-orders-badge';
        badge.style.cssText = 'background:var(--red,#ef4444);color:#fff;font-size:.6rem;font-weight:900;padding:2px 6px;border-radius:10px;margin-right:4px;vertical-align:middle';
        const ordersBtn = document.querySelector('button[onclick*="atab-orders"]');
        if(ordersBtn) ordersBtn.prepend(badge);
      }
      badge.textContent = newCount;
    }
  }catch(e){}
}

// ── LOW STOCK EARLY WARNING (check on load + after each order) ──
function checkLowStockWarnings(silent){
  const warnings=[];
  products.forEach(p=>{
    if(p.hidden)return;
    const codesLeft=p.codes?p.codes.length:-1;
    const stockVal=(p.stock===undefined||p.stock===null)?-1:Number(p.stock);
    // Warn when ≤3 codes OR stock ≤3 (and > 0)
    if(codesLeft>=0&&codesLeft>0&&codesLeft<=3){
      warnings.push(`⚠️ "${p.name}" — تبقى ${codesLeft} كود فقط`);
    } else if(stockVal>0&&stockVal<=3){
      warnings.push(`⚠️ "${p.name}" — تبقى ${stockVal} قطعة فقط`);
    }
  });
  if(warnings.length&&!silent){
    // Show as stacked toasts with delay
    warnings.forEach((w,i)=>setTimeout(()=>showToast(w),i*2200));
  }
  return warnings;
}

// ── VERIFIED REVIEW ENFORCEMENT ──
// Override submitReview to block unverified buyers


let compareList=[];
function toggleCompare(pid){
  const idx=compareList.indexOf(pid);
  if(idx>-1){compareList.splice(idx,1);}
  else{
    if(compareList.length>=2){showToast('يمكنك مقارنة منتجين فقط في نفس الوقت');return;}
    compareList.push(pid);
  }
  updateCompareBar();
  // Update compare buttons
  document.querySelectorAll('[data-compare-btn]').forEach(btn=>{
    const id=parseInt(btn.dataset.comparePid);
    btn.textContent=compareList.includes(id)?'✓ للمقارنة':'⚖️ قارن';
    btn.style.color=compareList.includes(id)?'var(--gold)':'var(--muted)';
  });
}
function updateCompareBar(){
  let bar=document.getElementById('compare-bar');
  if(!bar){
    bar=document.createElement('div');
    bar.id='compare-bar';
    bar.style.cssText='position:fixed;bottom:80px;left:50%;transform:translateX(-50%);background:var(--d2);border:1px solid rgba(245,200,66,.3);border-radius:14px;padding:10px 18px;display:flex;align-items:center;gap:12px;z-index:300;box-shadow:0 8px 32px rgba(0,0,0,.4);animation:fdUp .3s ease;font-size:.84rem;white-space:nowrap';
    document.body.appendChild(bar);
  }
  if(compareList.length===0){bar.style.display='none';return;}
  bar.style.display='flex';
  const names=compareList.map(id=>{const p=products.find(x=>x.id===id);return p?p.icon+' '+(lang==='ar'?p.name:(p.nameEn||p.name)):id;});
  bar.innerHTML=`<span style="color:var(--muted)">⚖️ مقارنة:</span>
    <span style="color:var(--txt);font-weight:700">${names.join(' VS ')}</span>
    ${compareList.length===2?`<button onclick="openCompareModal()" style="background:var(--gold);color:var(--d1);border:none;padding:5px 14px;border-radius:7px;font-weight:700;cursor:pointer;font-family:'Cairo',sans-serif">قارن الآن</button>`:'<span style="color:var(--muted);font-size:.76rem">اختر منتجاً آخر</span>'}
    <button onclick="compareList=[];updateCompareBar()" style="background:none;border:none;color:var(--muted);cursor:pointer;font-size:.9rem">✕</button>`;
}
function openCompareModal(){
  if(compareList.length<2)return;
  const [a,b]=[products.find(x=>x.id===compareList[0]),products.find(x=>x.id===compareList[1])];
  if(!a||!b)return;
  const nm=(p)=>lang==='ar'?p.name:(p.nameEn||p.name);
  const cheaper=a.priceUSD<b.priceUSD?'a':b.priceUSD<a.priceUSD?'b':'tie';
  const moreStock=(a.codes?.length||0)>(b.codes?.length||0)?'a':(b.codes?.length||0)>(a.codes?.length||0)?'b':'tie';
  function cell(val,winner,side){
    const isWin=winner===side;
    return`<div style="text-align:center;font-weight:700;font-size:.86rem;padding:8px 6px;border-bottom:1px solid rgba(255,255,255,.05);color:${isWin?'var(--grn)':'var(--txt)'};background:${isWin?'rgba(34,197,94,.06)':'transparent'};border-radius:6px">${isWin?'✅ ':''} ${val}</div>`;
  }
  const rows=[
    ['💰 السعر', fmt(a.priceUSD), fmt(b.priceUSD), cheaper],
    ['📦 الأكواد المتاحة', (a.codes?.length||0)+' كود', (b.codes?.length||0)+' كود', moreStock],
    ['🏷️ الفئة', a.cat||'—', b.cat||'—', 'tie'],
    ['📤 التسليم', 'فوري ⚡', 'فوري ⚡', 'tie'],
    ['🛡️ الضمان', '7 أيام', '7 أيام', 'tie'],
    ['💲 السعر بالدينار', (a.priceUSD*0.377).toFixed(3)+' BHD', (b.priceUSD*0.377).toFixed(3)+' BHD', cheaper],
  ];
  if(a.oldPriceUSD>0||b.oldPriceUSD>0){
    const discA=a.oldPriceUSD>0?Math.round((1-a.priceUSD/a.oldPriceUSD)*100)+'%':'—';
    const discB=b.oldPriceUSD>0?Math.round((1-b.priceUSD/b.oldPriceUSD)*100)+'%':'—';
    const betterDisc=(parseInt(discA)||0)>(parseInt(discB)||0)?'a':(parseInt(discB)||0)>(parseInt(discA)||0)?'b':'tie';
    rows.splice(1,0,['🔖 الخصم', discA, discB, betterDisc]);
  }
  const modal=document.createElement('div');
  modal.id='compare-modal-overlay';
  modal.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.8);z-index:800;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(10px);animation:fdIn .2s ease';
  modal.onclick=e=>{if(e.target===modal){modal.style.animation='fdOut .2s ease forwards';setTimeout(()=>{if(modal.parentNode)document.body.removeChild(modal);},200);}};
  modal.innerHTML=`
    <div style="background:var(--d2);border:1px solid rgba(245,200,66,.25);border-radius:22px;padding:26px 22px;max-width:520px;width:95%;animation:pop .35s cubic-bezier(.34,1.2,.64,1);max-height:88vh;overflow-y:auto;position:relative">
      <button onclick="this.closest('#compare-modal-overlay').click()" style="position:absolute;top:14px;left:14px;background:rgba(255,255,255,.08);border:none;color:var(--muted);width:30px;height:30px;border-radius:50%;cursor:pointer;font-size:.9rem">✕</button>
      <h3 style="font-family:'Tajawal',sans-serif;font-weight:900;text-align:center;margin-bottom:18px;font-size:1.1rem">⚖️ مقارنة المنتجات</h3>
      <!-- Product headers -->
      <div style="display:grid;grid-template-columns:120px 1fr 1fr;gap:8px;margin-bottom:14px;align-items:end">
        <div></div>
        <div style="text-align:center;background:var(--d3);border:1px solid rgba(245,200,66,.2);border-radius:14px;padding:14px 10px">
          ${a.img?`<img src="${a.img}" style="width:50px;height:50px;object-fit:cover;border-radius:10px;margin-bottom:8px">`:`<div style="font-size:2.5rem;margin-bottom:8px">${a.icon}</div>`}
          <div style="font-size:.78rem;font-weight:700;line-height:1.3">${nm(a)}</div>
          <div style="font-size:.72rem;color:var(--gold);font-weight:900;margin-top:5px">${fmt(a.priceUSD)}</div>
        </div>
        <div style="text-align:center;background:var(--d3);border:1px solid rgba(168,85,247,.2);border-radius:14px;padding:14px 10px">
          ${b.img?`<img src="${b.img}" style="width:50px;height:50px;object-fit:cover;border-radius:10px;margin-bottom:8px">`:`<div style="font-size:2.5rem;margin-bottom:8px">${b.icon}</div>`}
          <div style="font-size:.78rem;font-weight:700;line-height:1.3">${nm(b)}</div>
          <div style="font-size:.72rem;color:var(--gold);font-weight:900;margin-top:5px">${fmt(b.priceUSD)}</div>
        </div>
      </div>
      <!-- Comparison rows -->
      <div style="display:grid;grid-template-columns:120px 1fr 1fr;gap:6px;margin-bottom:18px">
        ${rows.map(([label,va,vb,winner])=>`
          <div style="color:var(--muted);font-size:.76rem;display:flex;align-items:center;padding:4px 0;border-bottom:1px solid rgba(255,255,255,.04)">${label}</div>
          ${cell(va,winner,'a')}
          ${cell(vb,winner,'b')}
        `).join('')}
      </div>
      <!-- Winner banner -->
      ${cheaper!=='tie'?`<div style="background:rgba(34,197,94,.08);border:1px solid rgba(34,197,94,.25);border-radius:10px;padding:10px 14px;text-align:center;margin-bottom:14px;font-size:.82rem;font-weight:700;color:var(--grn)">
        🏆 ${nm(cheaper==='a'?a:b)} هو الأرخص بـ ${Math.abs(a.priceUSD-b.priceUSD).toFixed(2)}$
      </div>`:''}
      <!-- Buy buttons -->
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
        <button onclick="const m=document.getElementById('products');if(m)document.body.removeChild(m);compareList=[];updateCompareBar();setTimeout(()=>{openPM(${a.id});},150);"
          style="background:var(--gold);color:var(--d1);border:none;padding:11px;border-radius:10px;font-weight:700;font-size:.84rem;cursor:pointer;font-family:'Cairo',sans-serif">🛒 شراء ${a.icon}</button>
        <button onclick="const m=document.getElementById('products');if(m)document.body.removeChild(m);compareList=[];updateCompareBar();setTimeout(()=>{openPM(${b.id});},150);"
          style="background:var(--gold);color:var(--d1);border:none;padding:11px;border-radius:10px;font-weight:700;font-size:.84rem;cursor:pointer;font-family:'Cairo',sans-serif">🛒 شراء ${b.icon}</button>
      </div>
    </div>`;
  document.body.appendChild(modal);
}

// ═══ REFERRAL SHARE BUTTON (add to success screen) ═══
function showReferralInSuccess(){
  const wrap=document.getElementById('co-success');
  if(!wrap||document.getElementById('referral-share-box'))return;
  const box=document.createElement('div');
  box.id='referral-share-box';
  box.style.cssText='background:rgba(124,58,237,.08);border:1px solid rgba(124,58,237,.25);border-radius:12px;padding:14px;margin-top:12px;text-align:center';
  box.innerHTML=`
    <div style="font-weight:700;font-size:.88rem;margin-bottom:6px">🎁 شارك واربح!</div>
    <div style="font-size:.78rem;color:var(--muted);margin-bottom:10px">شارك رابطك الخاص — كل صديق يشتري عبره يحصل خصم 5% حقيقي على طلبه</div>
    <button onclick="copyReferralLink()" style="background:var(--ac);color:#fff;border:none;padding:9px 20px;border-radius:9px;font-weight:700;font-size:.82rem;cursor:pointer;font-family:'Cairo',sans-serif;width:100%">📋 انسخ رابط الإحالة</button>`;
  // Insert before buttons div
  const btnsDiv=wrap.querySelector('.btn-complete')?.parentElement;
  if(btnsDiv)btnsDiv.insertAdjacentElement('beforebegin',box);
  else wrap.appendChild(box);
}

// ═══ ORDER STATUS UPDATE ═══
function updateOrderStatus(orderId,newStatus){
  const idx=(storeStats.orders||[]).findIndex(o=>String(o.id)===String(orderId));
  if(idx===-1){showToast('الطلب غير موجود');return;}
  storeStats.orders[idx].status=newStatus;
  saveStats();
  // 🔥 Sync to Firebase
  const fbId = storeStats.orders[idx]._fbId;
  if(fbId && typeof window.fb_updateOrderStatus==='function'){
    window.fb_updateOrderStatus(fbId, newStatus).catch(()=>{});
  }
  // 🔔 أبلغ العميل فعلياً (Push حقيقي + إشعار داخل الحساب) — غير حرج،
  // نتجاهل أي فشل هنا بهدوء لأن تحديث حالة الطلب نفسه صار بنجاح أعلاه بالفعل.
  const custEmail = storeStats.orders[idx].email;
  if(custEmail){
    const secret = sessionStorage.getItem('nx_admin_secret')||'';
    fetch('/.netlify/functions/order-status-notify', {
      method:'POST',
      headers:{'Content-Type':'application/json','x-admin-secret':secret},
      body: JSON.stringify({ orderId, email: custEmail, newStatus, productName: storeStats.orders[idx].product||'' })
    }).catch(()=>{});
  }
  const labels={pending:'⏳ قيد المعالجة',processing:'⚙️ جارٍ التجهيز',delivered:'✅ مكتمل',partial_refund:'🟣 استرداد جزئي',refunded:'↩️ مُسترد',cancelled:'❌ ملغى'};
  showToast('تم تحديث حالة الطلب إلى: '+(labels[newStatus]||newStatus));
}
// ═══ ORDER DELETE FUNCTIONS ═══
function deleteOrder(orderId){
  if(!orderId){console.error('deleteOrder: no orderId');return;}
  if(!confirm('حذف الطلب رقم '+orderId+' ؟'))return;
  if(!storeStats.orders){storeStats.orders=[];}
  const idx=storeStats.orders.findIndex(o=>String(o.id)===String(orderId));
  if(idx>-1){
    const fbId = storeStats.orders[idx]._fbId;
    storeStats.orders.splice(idx,1);
    saveStats();
    renderAdminOrders();
    showToast('✅ تم حذف الطلب');
    // 🔥 Delete from Firebase
    if(fbId && typeof window.fb_deleteOrder==='function'){
      window.fb_deleteOrder(fbId).catch(()=>{});
    }
  } else {
    showToast('⚠️ الطلب غير موجود: '+orderId);
  }
}
function deleteAllOrders(){
  const count=(storeStats.orders||[]).length;
  if(!count){showToast('لا توجد طلبات للحذف');return;}
  if(!confirm('⚠️ حذف '+count+' طلب نهائياً؟ لا يمكن التراجع.'))return;
  if(!confirm('🔴 تأكيد أخير: هل أنت متأكد 100% من حذف جميع الطلبات؟'))return;
  storeStats.orders=[];
  saveStats();
  renderAdminOrders();
  showToast('✅ تم حذف جميع الطلبات ('+count+')');
}

// ══════════════════════════════════
// ── WHATSAPP CHATBOT ──
// ══════════════════════════════════
let _waChatOpen=false;


// ══════════════════════════════════
// ── BUNDLES ──
// ══════════════════════════════════
var BUNDLES=[
  {title:'🎮 باقة اللاعب الكامل',desc:'Spider-Man 2 + PS Plus Premium 3 أشهر',ids:[10,6],discount:15,badge:'الأكثر مبيعاً'},
  {title:'⭐ باقة بلس المزدوجة',desc:'PS Plus Essential + PS Plus Premium',ids:[4,6],discount:12,badge:'عرض محدود'},
  {title:'🚀 باقة المبتدئ',desc:'لعبة PS5 + اشتراك PS Plus',ids:[1,4],discount:10,badge:'جديد'}
];

function renderBundles(){
  const grid=document.getElementById('bundles-grid');
  if(!grid)return;
  const sec=document.getElementById('bundles');
  // ✅ إصلاح جذري: نُظهر الباقات حتى لو المنتجات مخفية — يكفي أن تكون موجودة
  const available=BUNDLES.filter(b=>b.ids.every(id=>products.find(p=>p.id===id)));
  if(!available.length){
    if(sec) sec.style.display='none';
    if(!products.length) setTimeout(renderBundles,1500);
    return;
  }
  // ✅ أظهر القسم دائماً عند وجود باقات
  if(sec) sec.style.display='';
  grid.innerHTML=available.map((b,i)=>{
    const prods=b.ids.map(id=>products.find(p=>p.id===id)).filter(Boolean);
    const origTotal=prods.reduce((s,p)=>s+(p.priceUSD||0),0);
    const discPrice=(origTotal*(1-b.discount/100)).toFixed(2);
    const icons=prods.map(p=>p.icon).join(' + ');
    return`<div class="anim-in" style="background:linear-gradient(135deg,var(--d2),var(--d3));border:1.5px solid rgba(245,200,66,.2);border-radius:18px;padding:20px;position:relative;overflow:hidden;transition:all .3s;cursor:pointer" onclick="bundleBuy(${i})" onmouseover="this.style.borderColor='rgba(245,200,66,.5)';this.style.transform='translateY(-4px)'" onmouseout="this.style.borderColor='rgba(245,200,66,.2)';this.style.transform='translateY(0)'">
      <div class="bundle-shine"></div>
      <span style="position:absolute;top:12px;right:12px;background:var(--red);color:#fff;font-size:.65rem;font-weight:700;padding:3px 8px;border-radius:6px">${b.badge}</span>
      <div style="font-size:2rem;margin-bottom:10px">${icons}</div>
      <div style="font-family:'Tajawal',sans-serif;font-weight:900;font-size:1rem;margin-bottom:5px">${b.title}</div>
      <div style="font-size:.78rem;color:var(--muted);margin-bottom:12px">${b.desc}</div>
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px">
        <div><span style="color:var(--muted);font-size:.75rem;text-decoration:line-through">$${origTotal.toFixed(2)}</span><span style="color:var(--gold);font-family:'Tajawal',sans-serif;font-weight:900;font-size:1.2rem;margin-right:6px">$${discPrice}</span></div>
        <span style="background:rgba(34,197,94,.15);border:1px solid rgba(34,197,94,.3);color:var(--grn);font-size:.72rem;font-weight:700;padding:3px 10px;border-radius:8px">وفّر ${b.discount}%</span>
      </div>
      <button style="width:100%;margin-top:12px;background:var(--gold);color:var(--d1);border:none;padding:10px;border-radius:10px;font-weight:700;font-size:.85rem;cursor:pointer;font-family:'Cairo',sans-serif" onclick="event.stopPropagation();bundleBuy(${i})">🛒 اشتري الباقة</button>
    </div>`;
  }).join('');
  observeAnimIn();
}

function bundleBuy(idx){
  const b=BUNDLES[idx];if(!b)return;
  const prods=b.ids.map(id=>products.find(p=>p.id===id)).filter(Boolean);
  if(!prods.length)return;
  prods.forEach(p=>{const e=cart.find(c=>c.id===p.id);if(e)e.qty++;else cart.push({id:p.id,qty:1});});
  // Store bundle discount for cart display
  if(!window._bundleDiscounts)window._bundleDiscounts=[];
  window._bundleDiscounts.push({ids:b.ids,discount:b.discount,title:b.title});
  updateCount();
  renderCart();
  showToast('✅ تم إضافة الباقة للسلة! وفّرت '+b.discount+'%');
  const btn=document.getElementById('cart-btn');
  if(btn){btn.classList.remove('cart-bounce');void btn.offsetWidth;btn.classList.add('cart-bounce');setTimeout(()=>btn.classList.remove('cart-bounce'),560);}
  openCart();
}

// ══════════════════════════════════
// ── PRODUCT SALE COUNTDOWN ──
// ══════════════════════════════════
// ── PER-PRODUCT INDEPENDENT COUNTDOWN ──
const LS_TIMERS='nextor_timers_v1';
let _saleEndTime=null;
let _productTimers={}; // {productId: endTimestamp}
let _timerInterval=null;

function loadProductTimers(){
  try{const r=NxStore.getItem(LS_TIMERS);if(r)_productTimers=JSON.parse(r);}catch(e){}
}
function saveProductTimers(){
  try{NxStore.setItem(LS_TIMERS,JSON.stringify(_productTimers));}catch(e){}
}
loadProductTimers();

function startProductCountdowns(){
  if(!_saleEndTime)_saleEndTime=Date.now()+8*3600*1000;
  const durationMs=Math.max(_saleEndTime-Date.now(),3600000); // at least 1h

  // Assign end time per product (staggered within ±15% of total duration)
  document.querySelectorAll('#prods-grid .prod-card').forEach(card=>{
    const pid=card.querySelector('[data-compare-btn]')?.dataset?.comparePid;
    if(!pid)return;
    const p=products.find(x=>String(x.id)===String(pid));
    if(!p||!(p.oldPriceUSD>0))return;
    // Each product gets a slightly different end time so countdowns differ
    if(!_productTimers[pid]||_productTimers[pid]<Date.now()){
      const jitter=(Math.random()*0.3-0.15)*durationMs; // ±15%
      _productTimers[pid]=Date.now()+durationMs+jitter;
    }
    // Inject timer element if not already present
    if(!card.querySelector('.prod-timer-wrap')){
      const info=card.querySelector('.prod-info');
      if(!info)return;
      const wrap=document.createElement('div');
      wrap.className='prod-timer-wrap';
      wrap.setAttribute('data-pid',pid);
      wrap.style.cssText='display:flex;align-items:center;gap:5px;background:rgba(239,68,68,.1);border:1px solid rgba(239,68,68,.25);border-radius:7px;padding:4px 9px;margin-bottom:8px;font-size:.72rem;flex-wrap:wrap';
      wrap.innerHTML=`⏰ <span style="color:var(--muted);font-size:.7rem">ينتهي خلال:</span> <span class="prod-sale-timer" style="font-family:monospace;color:var(--red);font-weight:700;letter-spacing:.5px">--:--:--</span>`;
      info.insertBefore(wrap,info.firstChild);
    }
  });
  saveProductTimers();

  // Single interval ticks all per-product timers
  if(_timerInterval)clearInterval(_timerInterval);
  _timerInterval=setInterval(()=>{
    document.querySelectorAll('.prod-timer-wrap[data-pid]').forEach(wrap=>{
      const pid=wrap.dataset.pid;
      const end=_productTimers[pid];
      if(!end)return;
      const diff=Math.max(0,end-Date.now());
      const h=Math.floor(diff/3600000);
      const m=Math.floor((diff%3600000)/60000);
      const s=Math.floor((diff%60000)/1000);
      const el=wrap.querySelector('.prod-sale-timer');
      if(el)el.textContent=`${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
      if(diff===0){wrap.style.opacity='0.4';if(el)el.textContent='انتهى';}
    });
  },1000);
}

// ══════════════════════════════════
// ── CONFETTI on SUCCESS ──
// ══════════════════════════════════
// ── ADMIN: SALE COUNTDOWN CONTROL ──
function adminSetSaleCountdown(){
  const hrs=parseFloat(document.getElementById('sale-countdown-hours')?.value)||8;
  _saleEndTime=Date.now()+(hrs*3600*1000);
  // Reset per-product timers so they get new values
  _productTimers={};
  saveProductTimers();
  document.querySelectorAll('.prod-timer-wrap').forEach(el=>el.remove());
  startProductCountdowns();
  const st=document.getElementById('sale-countdown-status');
  if(st){st.textContent='✅ العداد مفعّل لمدة '+hrs+' ساعة (كل منتج بوقت مختلف)';st.style.color='var(--grn)';}
  showToast('✅ عداد العروض تم تفعيله لمدة '+hrs+' ساعة');
}
function adminClearSaleCountdown(){
  _saleEndTime=Date.now();
  _productTimers={};
  saveProductTimers();
  if(_timerInterval){clearInterval(_timerInterval);_timerInterval=null;}
  document.querySelectorAll('.prod-timer-wrap').forEach(el=>el.remove());
  const st=document.getElementById('sale-countdown-status');
  if(st){st.textContent='⏹️ العداد متوقف';st.style.color='var(--muted)';}
  showToast('⏹️ تم إيقاف عداد العروض');
}

// ── ADMIN: BUNDLE MANAGEMENT ──
function renderBundlesAdmin(){
  var el = document.getElementById('bundles-admin-list');
  if(!el) return;
  if(!BUNDLES.length){
    el.innerHTML='<div style="text-align:center;color:var(--muted);padding:28px;font-size:.85rem"><div style="font-size:2rem;margin-bottom:8px">📦</div><div>لا توجد عروض مجمّعة بعد</div></div>';
    return;
  }
  el.innerHTML = BUNDLES.map(function(b,i){
    var prods = b.ids.map(function(id){ return products.find(function(p){ return p.id===id; }); }).filter(Boolean);
    var origTotal = prods.reduce(function(s,p){ return s+(p.priceUSD||0); }, 0);
    var discPrice = b.customPrice ? Number(b.customPrice) : (origTotal*(1-b.discount/100));
    var saving = origTotal ? Math.round((1-discPrice/origTotal)*100) : 0;
    var icons = prods.map(function(p){ return p.icon||'📦'; }).join(' ');
    return '<div style="background:var(--d3);border:1.5px solid rgba(245,200,66,.15);border-radius:14px;padding:16px;margin-bottom:10px">'+
      '<div style="display:flex;align-items:flex-start;gap:12px;margin-bottom:12px">'+
        '<div style="font-size:1.6rem;background:var(--d2);border-radius:10px;padding:8px;flex-shrink:0">'+icons+'</div>'+
        '<div style="flex:1;min-width:0">'+
          '<div style="font-weight:800;font-size:.9rem;color:var(--txt)">'+b.title+'</div>'+
          '<div style="font-size:.75rem;color:var(--muted);margin-top:2px">'+b.desc+'</div>'+
          '<div style="display:flex;gap:8px;margin-top:6px;flex-wrap:wrap">'+
            '<span style="background:rgba(245,200,66,.1);color:var(--gold);padding:2px 8px;border-radius:6px;font-size:.7rem;font-weight:700">'+b.badge+'</span>'+
            '<span style="background:rgba(34,197,94,.1);color:var(--grn);padding:2px 8px;border-radius:6px;font-size:.7rem;font-weight:700">وفّر '+saving+'%</span>'+
            '<span style="background:rgba(255,255,255,.06);color:var(--muted);padding:2px 8px;border-radius:6px;font-size:.7rem">'+prods.length+' منتجات</span>'+
          '</div>'+
        '</div>'+
        '<div style="text-align:center;flex-shrink:0">'+
          '<div style="font-size:.7rem;color:var(--muted);text-decoration:line-through">$'+origTotal.toFixed(2)+'</div>'+
          '<div style="font-size:1.1rem;font-weight:900;color:var(--gold)">$'+discPrice.toFixed(2)+'</div>'+
        '</div>'+
      '</div>'+
      '<div style="display:flex;gap:6px;font-size:.72rem;color:var(--muted);margin-bottom:10px;flex-wrap:wrap">'+
        prods.map(function(p){ return '<span style="background:var(--d2);padding:3px 8px;border-radius:6px">'+p.icon+' '+p.name+'</span>'; }).join('')+
      '</div>'+
      '<div style="display:flex;gap:8px">'+
        '<button onclick="adminEditBundle('+i+')" style="flex:1;background:rgba(245,200,66,.08);border:1px solid rgba(245,200,66,.2);color:var(--gold);padding:7px;border-radius:8px;font-size:.76rem;font-weight:700;cursor:pointer;font-family:Cairo,sans-serif">✏️ تعديل</button>'+
        '<button onclick="adminToggleBundleActive('+i+')" style="flex:1;background:rgba(34,197,94,.08);border:1px solid rgba(34,197,94,.2);color:var(--grn);padding:7px;border-radius:8px;font-size:.76rem;font-weight:700;cursor:pointer;font-family:Cairo,sans-serif">'+(b.hidden?'👁️ إظهار':'🙈 إخفاء')+'</button>'+
        '<button onclick="adminDeleteBundle('+i+')" style="background:rgba(239,68,68,.08);border:1px solid rgba(239,68,68,.2);color:var(--red);padding:7px 12px;border-radius:8px;font-size:.76rem;font-weight:700;cursor:pointer;font-family:Cairo,sans-serif">🗑️</button>'+
      '</div>'+
    '</div>';
  }).join('');
}

function adminToggleBundleActive(idx){
  BUNDLES[idx].hidden = !BUNDLES[idx].hidden;
  renderBundlesAdmin();
  renderBundles();
  if(typeof window.fb_saveBundles==='function') window.fb_saveBundles(BUNDLES).catch(function(){});
  showToast(BUNDLES[idx].hidden ? '🙈 تم الإخفاء' : '👁️ تم الإظهار');
}

function adminEditBundle(idx){
  var b = BUNDLES[idx];
  document.getElementById('nb-title').value = b.title||'';
  document.getElementById('nb-desc').value  = b.desc||'';
  document.getElementById('nb-badge').value = b.badge||'';
  document.getElementById('nb-discount').value = b.discount||0;
  if(document.getElementById('nb-custom-price')) document.getElementById('nb-custom-price').value = b.customPrice||'';
  // pre-select products
  window._editBundleIdx = idx;
  window._selectedBundleIds = [...(b.ids||[])];
  _renderBundleProductPicker();
  document.getElementById('nb-add-btn').textContent = '💾 حفظ التعديل';
  document.getElementById('nb-add-btn').onclick = function(){ adminUpdateBundle(idx); };
  document.getElementById('nb-title').scrollIntoView({behavior:'smooth',block:'center'});
}

function adminUpdateBundle(idx){
  var bundle = _collectBundleForm();
  if(!bundle) return;
  BUNDLES[idx] = Object.assign({}, BUNDLES[idx], bundle);
  _resetBundleForm();
  renderBundlesAdmin();
  renderBundles();
  if(typeof window.fb_saveBundles==='function') window.fb_saveBundles(BUNDLES).catch(function(){});
  showToast('✅ تم تحديث العرض المجمّع');
}

function adminAddBundle(){
  var bundle = _collectBundleForm();
  if(!bundle) return;
  BUNDLES.push(bundle);
  _resetBundleForm();
  renderBundlesAdmin();
  renderBundles();
  if(typeof window.fb_saveBundles==='function') window.fb_saveBundles(BUNDLES).catch(function(){});
  showToast('✅ تمت إضافة العرض المجمّع!');
}

function _collectBundleForm(){
  var title    = (document.getElementById('nb-title')?.value||'').trim();
  var desc     = (document.getElementById('nb-desc')?.value||'').trim();
  var discount = parseInt(document.getElementById('nb-discount')?.value)||0;
  var badge    = (document.getElementById('nb-badge')?.value||'').trim()||'عرض حصري';
  var customP  = document.getElementById('nb-custom-price')?.value.trim();
  var ids      = window._selectedBundleIds || [];
  if(!title){ showToast('❌ أدخل اسم العرض'); return null; }
  if(ids.length < 1){ showToast('❌ اختر منتجاً واحداً على الأقل'); return null; }
  return { title, desc, ids, discount, badge, customPrice: customP ? Number(customP) : null, hidden: false };
}

function _resetBundleForm(){
  ['nb-title','nb-desc','nb-badge','nb-custom-price'].forEach(function(id){
    var el=document.getElementById(id); if(el) el.value='';
  });
  var disc=document.getElementById('nb-discount'); if(disc) disc.value='20';
  window._selectedBundleIds = [];
  window._editBundleIdx = null;
  _renderBundleProductPicker();
  var btn=document.getElementById('nb-add-btn');
  if(btn){ btn.textContent='✅ إضافة العرض المجمّع'; btn.onclick=adminAddBundle; }
}

function _renderBundleProductPicker(){
  var grid = document.getElementById('nb-prod-grid');
  if(!grid) return;
  window._selectedBundleIds = window._selectedBundleIds || [];
  var selected = window._selectedBundleIds;
  grid.innerHTML = products.filter(function(p){ return !p.hidden; }).map(function(p){
    var isSel = selected.includes(p.id);
    return '<div onclick="toggleBundleProd('+p.id+')" style="background:'+(isSel?'rgba(245,200,66,.12)':'var(--d3)')+';border:1.5px solid '+(isSel?'var(--gold)':'rgba(255,255,255,.08)')+';border-radius:10px;padding:10px;cursor:pointer;transition:all .2s;text-align:center;position:relative">'+
      (isSel?'<div style="position:absolute;top:5px;right:5px;background:var(--gold);color:var(--d1);width:18px;height:18px;border-radius:50%;font-size:.65rem;font-weight:900;display:flex;align-items:center;justify-content:center">✓</div>':'')+
      '<div style="font-size:1.4rem;margin-bottom:4px">'+p.icon+'</div>'+
      '<div style="font-size:.72rem;font-weight:700;color:var(--txt);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+p.name+'</div>'+
      '<div style="font-size:.7rem;color:var(--gold);margin-top:2px">$'+Number(p.priceUSD||0).toFixed(2)+'</div>'+
    '</div>';
  }).join('');
  _updateBundlePreview();
}

function toggleBundleProd(id){
  window._selectedBundleIds = window._selectedBundleIds || [];
  var idx = window._selectedBundleIds.indexOf(id);
  if(idx>=0) window._selectedBundleIds.splice(idx,1);
  else window._selectedBundleIds.push(id);
  _renderBundleProductPicker();
}

function _updateBundlePreview(){
  var preview = document.getElementById('nb-preview');
  if(!preview) return;
  var ids = window._selectedBundleIds || [];
  if(!ids.length){ preview.style.display='none'; return; }
  var prods = ids.map(function(id){ return products.find(function(p){ return p.id===id; }); }).filter(Boolean);
  var origTotal = prods.reduce(function(s,p){ return s+(p.priceUSD||0); }, 0);
  var disc = parseInt(document.getElementById('nb-discount')?.value)||0;
  var customP = document.getElementById('nb-custom-price')?.value;
  var finalP = customP ? Number(customP) : origTotal*(1-disc/100);
  var saving = origTotal ? Math.round((1-finalP/origTotal)*100) : 0;
  preview.style.display='block';
  preview.innerHTML = '<div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">'+
    '<div style="font-size:1.3rem">'+prods.map(function(p){return p.icon;}).join('+')+'</div>'+
    '<div style="flex:1"><div style="font-size:.82rem;font-weight:700;color:var(--txt)">'+prods.map(function(p){return p.name;}).join(' + ')+'</div>'+
    '<div style="font-size:.72rem;color:var(--muted);margin-top:2px">'+prods.length+' منتجات مجمّعة</div></div>'+
    '<div style="text-align:left"><div style="font-size:.72rem;color:var(--muted);text-decoration:line-through">$'+origTotal.toFixed(2)+'</div>'+
    '<div style="font-size:1rem;font-weight:900;color:var(--gold)">$'+finalP.toFixed(2)+'</div>'+
    '<div style="font-size:.68rem;color:var(--grn);font-weight:700">توفير '+saving+'%</div></div></div>';
}

function adminDeleteBundle(idx){
  if(!confirm('حذف هذا العرض المجمّع؟')) return;
  BUNDLES.splice(idx,1);
  renderBundlesAdmin();
  renderBundles();
  if(typeof window.fb_saveBundles==='function') window.fb_saveBundles(BUNDLES).catch(function(){});
  showToast('✅ تم حذف العرض');
}

function fireConfetti(){
  const colors=['#f5c842','#22c55e','#a855f7','#ef4444','#3b82f6','#f97316'];
  for(let i=0;i<22;i++){
    const c=document.createElement('div');
    const sz=5+Math.random()*9;
    c.style.cssText=`position:fixed;top:-12px;left:${Math.random()*100}%;width:${sz}px;height:${sz}px;background:${colors[Math.floor(Math.random()*colors.length)]};border-radius:${Math.random()>.5?'50%':'2px'};z-index:9999;pointer-events:none;animation:confettiFall ${1.8+Math.random()*1.8}s linear ${Math.random()*0.6}s forwards`;
    document.body.appendChild(c);
    setTimeout(()=>c.remove(),4000);
  }
}
// Inject confetti CSS once
(function(){const s=document.createElement('style');s.textContent='@keyframes confettiFall{0%{transform:translateY(0) rotate(0);opacity:1;}100%{transform:translateY(105vh) rotate(720deg);opacity:0;}}';document.head.appendChild(s);})();

render();
applyT();
observeAnimIn();
initCardShine();
renderUserReviews();
setTimeout(updateWishBadge,200);
setTimeout(initDailySalesTicker,600);
// Low stock warnings disabled on initial load
// setTimeout(()=>checkLowStockWarnings(false),3000);
setTimeout(initRevSlider,500);
initSearch();
initBackToTop();
initLiveVisitors();
initCookieConsent();
initRecentlyViewed();
if(document.getElementById('home-recs-sec')) renderHomeRecommendations();
initFlashSale();
setCheckoutStep(1);
setTimeout(renderBundles,400);
setTimeout(startProductCountdowns,800);
// Passive scroll listeners for better performance
['scroll','touchstart','touchmove','wheel'].forEach(evt=>{
  window.addEventListener(evt, ()=>{}, {passive:true});
});
// Force marquee to always run
(function keepMarqueeRunning(){
  function forceRun(){
    document.querySelectorAll('.mq-track').forEach(function(t){
      t.style.animationPlayState='running';
      t.style.webkitAnimationPlayState='running';
      t.style.animationDuration='46s';
    });
  }
  forceRun();
  setInterval(forceRun, 1000);
  // Also re-run on tab visibility change
  document.addEventListener('visibilitychange', function(){
    if(!document.hidden) forceRun();
  });
  // Re-run on mouse/touch events that might have paused it
  ['mouseleave','touchend','focusout'].forEach(function(e){
    document.addEventListener(e, forceRun, {passive:true});
  });
})();
// Init EmailJS if configured
if(emailCfg.pubkey&&window.emailjs){try{emailjs.init({publicKey: emailCfg.pubkey});}catch(e){}}

// Self-healing: re-render if prods-grid is empty after 500ms
setTimeout(()=>{
  const grid=document.getElementById('prods-grid');
  if(grid&&grid.children.length===0){
    console.warn('[Nextor] prods-grid empty, re-rendering...');
    render();applyT();observeAnimIn();
  }
  // Re-run reviews
  const revGrid=document.getElementById('rev-grid');
  if(revGrid&&revGrid.querySelectorAll('.user-review-card').length===0){
    renderUserReviews();
  }
},600);

/* ══ SKELETON: hide after render ══ */
document.addEventListener('DOMContentLoaded', function(){
  const sk = document.getElementById('prod-skeletons');
  const grid = document.getElementById('prods-grid');
  // If render() already ran, hide skeleton
  if(grid && grid.children.length > 0){
    if(sk) sk.style.display = 'none';
  } else {
    // Show skeleton briefly then hide
    setTimeout(function(){
      if(sk) sk.style.display = 'none';
      if(grid) grid.style.display = '';
    }, 800);
  }
});

// ══════════════════════════════════════════
// 🔐 نظام إدارة صلاحيات المشرفين
// ══════════════════════════════════════════

// تعريف الصلاحيات
const ADMIN_PERMISSIONS = {
  // إدارة المنتجات
  'products.view': 'عرض المنتجات',
  'products.edit': 'تعديل المنتجات',
  'products.delete': 'حذف المنتجات',
  'products.add': 'إضافة منتجات جديدة',
  'products.codes': 'إدارة أكواد المنتجات',

  // إدارة الطلبات
  'orders.view': 'عرض الطلبات',
  'orders.edit': 'تعديل الطلبات',
  'orders.delete': 'حذف الطلبات',
  'orders.status': 'تغيير حالة الطلبات',
  'orders.refund': 'إجراء عمليات استرداد',

  // التحليلات والإحصائيات
  'analytics.view': 'عرض التحليلات',
  'analytics.export': 'تصدير التقارير',

  // إدارة المراجعات
  'reviews.view': 'عرض المراجعات',
  'reviews.edit': 'تعديل المراجعات',
  'reviews.delete': 'حذف المراجعات',

  // النسخ الاحتياطي والاستعادة
  'backup.create': 'إنشاء نسخة احتياطية',
  'backup.restore': 'استعادة من نسخة احتياطية',

  // الإعدادات
  'settings.view': 'عرض الإعدادات',
  'settings.edit': 'تعديل الإعدادات',

  // إدارة المشرفين
  'admins.view': 'عرض قائمة المشرفين',
  'admins.add': 'إضافة مشرفين جدد',
  'admins.remove': 'حذف المشرفين',
  'admins.permissions': 'تعديل صلاحيات المشرفين'
};

// تعريف الأدوار الافتراضية
const ADMIN_ROLES = {
  'super_admin': {
    name: 'المشرف الرئيسي',
    permissions: Object.keys(ADMIN_PERMISSIONS),
    color: '#7c3aed',
    icon: '👑'
  },
  'admin': {
    name: 'مشرف',
    permissions: [
      'products.view', 'products.edit', 'products.add', 'products.codes',
      'orders.view', 'orders.edit', 'orders.status', 'orders.refund',
      'analytics.view',
      'reviews.view', 'reviews.edit',
      'backup.create',
      'settings.view'
    ],
    color: '#3b82f6',
    icon: '👤'
  },
  'moderator': {
    name: 'مشرف محتوى',
    permissions: [
      'products.view', 'products.edit',
      'orders.view',
      'analytics.view',
      'reviews.view', 'reviews.edit', 'reviews.delete',
      'settings.view'
    ],
    color: '#f59e0b',
    icon: '🛡️'
  },
  'viewer': {
    name: 'مراقب',
    permissions: [
      'products.view',
      'orders.view',
      'analytics.view',
      'reviews.view'
    ],
    color: '#6b7280',
    icon: '👁️'
  },
  'support': {
    name: 'دعم العملاء',
    permissions: [
      'orders.view', 'orders.status',
      'products.view',
      'reviews.view'
    ],
    color: '#22c55e',
    icon: '💬'
  },
  'finance': {
    name: 'مالية',
    permissions: [
      'analytics.view', 'analytics.export',
      'orders.view', 'orders.edit', 'orders.refund'
    ],
    color: '#06b6d4',
    icon: '💰'
  }
};

// التحقق من الصلاحية
function hasPermission(permission) {
  const currentEmail = (window._currentAdminEmail || '').toLowerCase();
  if (!currentEmail) return false;

  // المشرف الرئيسي له جميع الصلاحيات
  if (isSuperAdmin()) return true;

  // تحميل صلاحيات المشرف من localStorage
  const adminPermissions = loadAdminPermissions();
  const userPerms = adminPermissions[currentEmail] || [];

  return userPerms.includes(permission);
}

// التحقق من كون المستخدم مشرف رئيسي
function isSuperAdmin() {
  const currentEmail = (window._currentAdminEmail || '').toLowerCase();
  const superAdminEmail = (window.SUPER_ADMIN_EMAIL || '').toLowerCase();
  return currentEmail === superAdminEmail;
}

// تحميل صلاحيات المشرفين من localStorage
function loadAdminPermissions() {
  try {
    return JSON.parse(NxStore.getItem('nx_admin_permissions') || '{}');
  } catch (e) {
    return {};
  }
}

// حفظ صلاحيات المشرفين في localStorage
function saveAdminPermissions(permissions) {
  try {
    NxStore.setItem('nx_admin_permissions', JSON.stringify(permissions));
    // ✅ sync to Firebase — حفظ الصلاحيات
    if(typeof window.fb_saveAdminPermissions === 'function'){
      window.fb_saveAdminPermissions(permissions).catch(function(){});
    }
    // ✅ حفظ كل بيانات المشرفين دفعة واحدة
    if(typeof window.fb_saveAllModData === 'function'){
      window.fb_saveAllModData().catch(function(){});
    }
  } catch (e) {
    console.error('فشل في حفظ صلاحيات المشرفين:', e);
  }
}

// الحصول على صلاحيات المشرف الحالي
function getCurrentAdminPermissions() {
  const currentEmail = (window._currentAdminEmail || '').toLowerCase();
  if (isSuperAdmin()) return Object.keys(ADMIN_PERMISSIONS);

  const adminPermissions = loadAdminPermissions();
  return adminPermissions[currentEmail] || [];
}

// الحصول على دور المشرف الحالي
function getCurrentAdminRole() {
  const permissions = getCurrentAdminPermissions();
  const permSet = new Set(permissions);

  for (const [roleId, role] of Object.entries(ADMIN_ROLES)) {
    if (roleId === 'super_admin') continue;
    const rolePerms = new Set(role.permissions);
    if (permissions.length === role.permissions.length &&
        [...permSet].every(p => rolePerms.has(p))) {
      return roleId;
    }
  }

  return 'custom';
}

// تطبيق الصلاحيات على واجهة المستخدم
// ⚠️ ملاحظة صيانة: كان فيه نسخة مكررة تماماً (نفس المنطق حرفياً، فرق كلمة
// وحدة بتعليق داخلي بس) من applyPermissionsToUI() هنا — حذفتها، والنسخة
// الوحيدة المتبقية موجودة لاحقاً بنفس الملف.

// إضافة مشرف جديد
// حفظ صلاحيات مشرف محدد
function saveAdminPermissionsForUser(email, permissions) {
  if (!isSuperAdmin()) {
    showToast('❌ فقط المشرف الرئيسي يمكنه تعديل الصلاحيات', true);
    return false;
  }

  // 🛡️ حماية: لا يمكن لأي مشرف (بما فيه المالك) تعديل صلاحياته من هذه الواجهة
  // يمنع ترقية النفس بالخطأ أو إزالة القيود عن الحساب الحالي
  const curEmail = (window._currentAdminEmail||'').toLowerCase();
  if (email.toLowerCase() === curEmail) {
    showToast('❌ لا يمكنك تعديل صلاحياتك الخاصة', true);
    return false;
  }

  const adminPermissions = loadAdminPermissions();
  adminPermissions[email.toLowerCase()] = permissions;
  saveAdminPermissions(adminPermissions);

  showToast(`✅ تم حفظ صلاحيات ${email}`);
  if (typeof _logAdminAudit === 'function') {
    _logAdminAudit('permissions_changed', 'تعديل صلاحيات ' + email + ' (' + permissions.length + ' صلاحية)');
  }
  if (typeof _notifyOwnerAdminChange === 'function') {
    _notifyOwnerAdminChange('✏️ تم تعديل صلاحيات: ' + email);
  }
  return true;
}

// الحصول على جميع المشرفين مع صلاحياتهم
function getAllAdmins() {
  const adminPermissions = loadAdminPermissions();
  const admins = {};

  // إضافة المشرف الرئيسي
  const superAdminEmail = (window.SUPER_ADMIN_EMAIL || '').toLowerCase();
  let metaTop = {};
  try { metaTop = JSON.parse(NxStore.getItem('nx_admin_meta') || '{}'); } catch(e) {}
  admins[superAdminEmail] = {
    email: superAdminEmail,
    role: 'super_admin',
    permissions: Object.keys(ADMIN_PERMISSIONS),
    isSuperAdmin: true,
    active: true,
    lastLogin: (metaTop[superAdminEmail]||{}).lastLogin || null
  };

  // إضافة باقي المشرفين (من permissions + meta)
  let meta = metaTop;

  Object.entries(adminPermissions).forEach(([email, perms]) => {
    if (email !== superAdminEmail) {
      const m = meta[email] || {};
      admins[email] = {
        email,
        permissions: perms,
        role: m.role || getAdminRole(perms),
        active: m.active !== false,
        lastLogin: m.lastLogin || null,
        isSuperAdmin: false
      };
    }
  });

  return admins;
}

// الحصول على دور المشرف من صلاحياته
function getAdminRole(permissions) {
  const permSet = new Set(permissions);

  for (const [roleId, role] of Object.entries(ADMIN_ROLES)) {
    if (roleId === 'super_admin') continue;
    const rolePerms = new Set(role.permissions);
    if (permissions.length === role.permissions.length &&
        [...permSet].every(p => rolePerms.has(p))) {
      return roleId;
    }
  }

  return 'custom';
}

// عرض تبويب المشرفين
function renderAdminsTab() {
  // نُصدِّر الدالة فوراً كمرجع محمي لا يمكن للكود الخارجي تجاوزه
  window._sharedRenderAdminsTab = renderAdminsTab;
  var container = document.getElementById('atab-admins');
  if (!container) return;
  if (typeof isSuperAdmin !== 'function' || !isSuperAdmin()) {
    container.innerHTML = '';
    var lock = document.createElement('div');
    lock.style.cssText = 'padding:60px;text-align:center;color:var(--muted)';
    lock.innerHTML = '<div style="font-size:2.5rem;margin-bottom:12px">🔒</div><div style="font-weight:800;font-size:1rem;color:var(--txt)">قسم المسؤول الرئيسي فقط</div>';
    container.appendChild(lock);
    return;
  }

  var admins   = getAllAdmins ? getAllAdmins() : {};
  var adminList = Object.values(admins).filter(function(a){ return !a.isSuperAdmin; });
  var ROLES = {
    admin:     { name:'مسؤول ⚡',  color:'#f5c842' },
    moderator: { name:'مشرف 🛡️',   color:'#a78bfa' },
    support:   { name:'دعم 💬',    color:'#22c55e' },
    finance:   { name:'مالية 💰',  color:'#06b6d4' },
    viewer:    { name:'مشاهد 👁️',  color:'#60a5fa' }
  };
  var ALL_PERMS = [
    ['products.view','👁️ عرض المنتجات'],['products.add','➕ إضافة منتجات'],
    ['products.edit','✏️ تعديل منتجات'],['products.delete','🗑️ حذف منتجات'],
    ['orders.view','📋 عرض الطلبات'],['orders.edit','✏️ تعديل الطلبات'],
    ['orders.refund','💸 استرداد الأموال'],
    ['analytics.view','📊 الإحصائيات'],['reviews.view','⭐ التقييمات'],
    ['settings.view','⚙️ الإعدادات'],['coupons.manage','🎟️ الكوبونات'],
    ['marketing.view','📢 التسويق'],['codes.manage','🔑 الأكواد']
  ];

  container.innerHTML = '';
  var wrap = document.createElement('div');
  wrap.style.cssText = 'padding:20px;display:flex;flex-direction:column;gap:16px';
  container.appendChild(wrap);

  // ── Header ──
  var hdr = document.createElement('div');
  hdr.style.cssText = 'background:linear-gradient(135deg,rgba(245,200,66,.08),rgba(168,85,247,.06));border:1px solid rgba(245,200,66,.15);border-radius:16px;padding:20px;display:flex;align-items:center;gap:14px;flex-wrap:wrap;justify-content:space-between';
  hdr.innerHTML = '<div style="display:flex;align-items:center;gap:14px"><div style="font-size:2rem">👑</div><div><div style="font-weight:900;font-size:1rem;color:var(--gold)">قسم المسؤول الرئيسي</div><div style="font-size:.78rem;color:var(--muted);margin-top:2px">إدارة المشرفين والصلاحيات</div></div></div>'+
    '<div style="display:flex;gap:8px;flex-wrap:wrap">'+
      '<input id="admin-search-inp" placeholder="🔍 بحث بالبريد..." oninput="filterAdminCards(this.value)" style="padding:8px 12px;border:1px solid rgba(255,255,255,.1);border-radius:9px;background:var(--d3);color:var(--txt);font-family:Cairo,sans-serif;font-size:.8rem;outline:none;width:180px">'+
      '<button onclick="mrfExportAdminsCSV()" style="background:var(--d3);border:1px solid rgba(255,255,255,.1);color:var(--txt);padding:8px 14px;border-radius:9px;font-size:.8rem;font-weight:700;cursor:pointer;font-family:Cairo,sans-serif">⬇️ تصدير CSV</button>'+
    '</div>';
  wrap.appendChild(hdr);
  window._adminListCache = adminList;

  // ── Stats chips ──
  var activeCount = adminList.filter(function(a){ return a.active !== false; }).length;
  var disabledCount = adminList.length - activeCount;
  var roleCounts = {};
  adminList.forEach(function(a){ var r = a.role||'viewer'; roleCounts[r] = (roleCounts[r]||0)+1; });
  var statsRow = document.createElement('div');
  statsRow.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;margin-bottom:4px';
  function _admStatChip(label, value, color){
    return '<span style="background:'+color+'22;border:1px solid '+color+'44;color:'+color+';padding:6px 14px;border-radius:10px;font-size:.78rem;font-weight:700">'+label+': '+value+'</span>';
  }
  var statsHtml = _admStatChip('👥 الإجمالي', adminList.length, '#f5c842')
    + _admStatChip('🟢 نشط', activeCount, '#4ade80')
    + (disabledCount ? _admStatChip('⚪ معطّل', disabledCount, '#9ca3af') : '');
  Object.keys(ROLES).forEach(function(r){
    if (roleCounts[r]) statsHtml += _admStatChip(ROLES[r].name, roleCounts[r], ROLES[r].color);
  });
  statsRow.innerHTML = statsHtml;
  wrap.appendChild(statsRow);

  // ── Add Admin Form ──
  var addCard = document.createElement('div');
  addCard.style.cssText = 'background:var(--d2);border-radius:14px;padding:20px;display:flex;flex-direction:column;gap:10px';
  addCard.innerHTML = '<div style="font-weight:800;font-size:.92rem;margin-bottom:4px">➕ إضافة مشرف جديد</div>';
  
  var emailInp = document.createElement('input');
  emailInp.id = 'new-admin-email'; emailInp.type = 'email';
  emailInp.placeholder = 'البريد الإلكتروني للمشرف';
  emailInp.style.cssText = 'width:100%;padding:11px 14px;border:1.5px solid rgba(255,255,255,.08);border-radius:10px;background:var(--d3);color:var(--txt);font-family:Cairo,sans-serif;font-size:.88rem;outline:none;box-sizing:border-box';

  var roleSelect = document.createElement('select');
  roleSelect.id = 'new-admin-role';
  roleSelect.style.cssText = 'width:100%;padding:11px 14px;border:1.5px solid rgba(255,255,255,.08);border-radius:10px;background:var(--d3);color:var(--txt);font-family:Cairo,sans-serif;font-size:.88rem;outline:none';
  roleSelect.innerHTML = '<option value="viewer">👁️ مشاهد</option><option value="moderator">🛡️ مشرف</option><option value="support">💬 دعم</option><option value="finance">💰 مالية</option><option value="admin">⚡ مسؤول</option>';

  var addBtn = document.createElement('button');
  addBtn.textContent = '➕ إضافة المشرف';
  addBtn.style.cssText = 'background:linear-gradient(135deg,var(--gold),#e8b520);color:var(--d1);border:none;padding:12px;border-radius:10px;font-weight:900;cursor:pointer;font-family:Cairo,sans-serif;font-size:.88rem';
  addBtn.onclick = function(){ if(typeof addAdmin==='function') addAdmin(); };

  addCard.appendChild(emailInp);
  addCard.appendChild(roleSelect);
  addCard.appendChild(addBtn);
  wrap.appendChild(addCard);

  // ── Admins List ──
  var listCard = document.createElement('div');
  listCard.style.cssText = 'background:var(--d2);border-radius:14px;padding:20px';
  listCard.innerHTML = '<div style="font-weight:800;font-size:.92rem;margin-bottom:14px">👥 المشرفون (' + adminList.length + ')</div>';

  if (!adminList.length) {
    var empty = document.createElement('div');
    empty.style.cssText = 'text-align:center;color:var(--muted);padding:20px;font-size:.85rem';
    empty.textContent = 'لا يوجد مشرفون بعد';
    listCard.appendChild(empty);
  }

  adminList.forEach(function(adm) {
    var role = ROLES[adm.role] || ROLES.viewer;
    var perms = adm.permissions || [];
    var card = document.createElement('div');
    card.className = 'admin-card';
    card.dataset.email = (adm.email||'').toLowerCase();
    card.style.cssText = 'background:var(--d3);border-radius:14px;padding:16px;margin-bottom:10px;border:1px solid rgba(255,255,255,.06)';

    // Top row: avatar + email + role badge + buttons
    var topRow = document.createElement('div');
    topRow.style.cssText = 'display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px';

    var avatar = document.createElement('div');
    avatar.style.cssText = 'width:38px;height:38px;border-radius:50%;background:linear-gradient(135deg,var(--ac),var(--ac2));display:flex;align-items:center;justify-content:center;font-weight:900;color:#fff;font-size:.9rem;flex-shrink:0';
    avatar.textContent = (adm.email[0]||'?').toUpperCase();

    var info = document.createElement('div');
    info.style.cssText = 'flex:1;min-width:0';
    var emailDiv = document.createElement('div');
    emailDiv.style.cssText = 'font-weight:800;font-size:.88rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
    emailDiv.textContent = adm.email;
    var roleBadge = document.createElement('span');
    roleBadge.style.cssText = 'background:rgba(255,255,255,.06);color:' + role.color + ';border:1px solid ' + role.color + '33;padding:2px 8px;border-radius:6px;font-size:.7rem;font-weight:700';
    roleBadge.textContent = role.name;

    // 🟢/⚪ شارة الحالة (نشط/معطّل)
    var isActive = adm.active !== false;
    var statusBadge = document.createElement('span');
    statusBadge.style.cssText = 'background:' + (isActive?'rgba(34,197,94,.12)':'rgba(255,255,255,.06)') + ';color:' + (isActive?'#4ade80':'#9ca3af') + ';border:1px solid ' + (isActive?'rgba(34,197,94,.3)':'rgba(255,255,255,.1)') + ';padding:2px 8px;border-radius:6px;font-size:.68rem;font-weight:700;margin-right:6px';
    statusBadge.textContent = isActive ? '🟢 نشط' : '⚪ معطّل';

    // 🕒 آخر دخول
    var lastLoginSpan = document.createElement('span');
    lastLoginSpan.style.cssText = 'font-size:.68rem;color:var(--muted);margin-right:6px';
    lastLoginSpan.textContent = adm.lastLogin
      ? '🕒 آخر دخول: ' + _nxFormatRelativeTime(adm.lastLogin)
      : '🕒 لم يسجّل الدخول بعد';

    info.appendChild(emailDiv);
    var badgeRow = document.createElement('div');
    badgeRow.style.cssText = 'display:flex;align-items:center;gap:0;flex-wrap:wrap;margin-top:4px';
    badgeRow.appendChild(roleBadge);
    badgeRow.appendChild(statusBadge);
    badgeRow.appendChild(lastLoginSpan);
    info.appendChild(badgeRow);

    // Role select
    var rs = document.createElement('select');
    rs.style.cssText = 'background:var(--d4);border:1px solid rgba(255,255,255,.1);color:var(--txt);padding:5px 8px;border-radius:8px;font-family:Cairo,sans-serif;font-size:.75rem';
    Object.entries(ROLES).forEach(function(e) {
      var opt = document.createElement('option');
      opt.value = e[0]; opt.textContent = e[1].name;
      if (adm.role === e[0]) opt.selected = true;
      rs.appendChild(opt);
    });
    rs.addEventListener('change', function() {
      if (rs.value === 'admin' && !confirm('تحويل ' + adm.email + ' إلى دور "مسؤول ⚡" يمنحه صلاحيات واسعة جداً. متأكد؟')) {
        rs.value = adm.role; return;
      }
      window.adminChangeRole(adm.email, rs.value);
    });

    // Permissions toggle button
    var permBtn = document.createElement('button');
    permBtn.textContent = '✏️ صلاحيات';
    permBtn.style.cssText = 'background:rgba(245,200,66,.1);border:1px solid rgba(245,200,66,.3);color:var(--gold);padding:5px 10px;border-radius:8px;font-size:.72rem;font-weight:700;cursor:pointer;font-family:Cairo,sans-serif';
    var permPanel = null;
    permBtn.addEventListener('click', function() {
      if (!permPanel) {
        permPanel = document.createElement('div');
        permPanel.style.cssText = 'margin-top:12px;padding:12px;background:var(--d2);border-radius:10px';
        var permTitle = document.createElement('div');
        permTitle.style.cssText = 'font-size:.75rem;color:var(--muted);font-weight:700;margin-bottom:10px;text-transform:uppercase;letter-spacing:.04em';
        permTitle.textContent = 'الصلاحيات';
        permPanel.appendChild(permTitle);

        // ── قوالب الصلاحيات الجاهزة (Permission Templates) ──
        var tplRow = document.createElement('div');
        tplRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px';
        var tplLabel = document.createElement('div');
        tplLabel.style.cssText = 'font-size:.7rem;color:var(--muted);width:100%;margin-bottom:2px';
        tplLabel.textContent = '📋 قوالب جاهزة (اضغط للتطبيق فوراً):';
        tplRow.appendChild(tplLabel);
        permPanel.appendChild(tplRow);

        var permGrid = document.createElement('div');
        permGrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:6px;margin-bottom:10px';
        var cbMap = {};
        ALL_PERMS.forEach(function(p) {
          var has = perms.includes(p[0]);
          var lbl = document.createElement('label');
          lbl.style.cssText = 'display:flex;align-items:center;gap:7px;font-size:.78rem;cursor:pointer;padding:6px 8px;border-radius:7px;border:1px solid ' + (has?'rgba(245,200,66,.25)':'rgba(255,255,255,.05)') + ';background:' + (has?'rgba(245,200,66,.06)':'transparent');
          var cb = document.createElement('input');
          cb.type = 'checkbox'; cb.checked = has;
          cb.style.accentColor = 'var(--gold)';
          cb.addEventListener('change', function() {
            if (!adm._tmpPerms) adm._tmpPerms = perms.slice();
            if (cb.checked && !adm._tmpPerms.includes(p[0])) adm._tmpPerms.push(p[0]);
            if (!cb.checked) adm._tmpPerms = adm._tmpPerms.filter(function(x){ return x !== p[0]; });
            lbl.style.borderColor = cb.checked ? 'rgba(245,200,66,.25)' : 'rgba(255,255,255,.05)';
            lbl.style.background  = cb.checked ? 'rgba(245,200,66,.06)' : 'transparent';
          });
          var txt = document.createTextNode(' ' + p[1]);
          lbl.appendChild(cb); lbl.appendChild(txt);
          permGrid.appendChild(lbl);
          cbMap[p[0]] = cb;
        });

        // ربط أزرار القوالب بعد بناء الـ checkboxes
        Object.entries(PERMISSION_TEMPLATES).forEach(function(entry) {
          var tplKey = entry[0], tpl = entry[1];
          var tplBtn = document.createElement('button');
          tplBtn.textContent = tpl.name;
          tplBtn.type = 'button';
          tplBtn.style.cssText = 'background:rgba(124,58,237,.1);border:1px solid rgba(124,58,237,.3);color:#a78bfa;padding:5px 10px;border-radius:7px;font-size:.72rem;font-weight:700;cursor:pointer;font-family:Cairo,sans-serif';
          tplBtn.addEventListener('click', function() {
            adm._tmpPerms = tpl.permissions.slice();
            Object.entries(cbMap).forEach(function(ce) {
              var key = ce[0], cb = ce[1];
              var checked = tpl.permissions.includes(key);
              cb.checked = checked;
              var lbl = cb.parentElement;
              lbl.style.borderColor = checked ? 'rgba(245,200,66,.25)' : 'rgba(255,255,255,.05)';
              lbl.style.background  = checked ? 'rgba(245,200,66,.06)' : 'transparent';
            });
            if (typeof showToast === 'function') showToast('✅ تم تطبيق قالب: ' + tpl.name + ' — اضغط حفظ لتأكيد');
          });
          tplRow.appendChild(tplBtn);
        });

        var saveBtn = document.createElement('button');
        saveBtn.textContent = '💾 حفظ الصلاحيات';
        saveBtn.style.cssText = 'background:var(--gold);color:var(--d1);border:none;padding:8px 18px;border-radius:8px;font-weight:800;cursor:pointer;font-family:Cairo,sans-serif;font-size:.8rem';
        saveBtn.addEventListener('click', function() {
          var p2save = adm._tmpPerms || perms;
          if (typeof saveAdminPermissionsForUser === 'function') saveAdminPermissionsForUser(adm.email, p2save);
          if (typeof window.fb_saveAllModData === 'function') window.fb_saveAllModData().catch(function(){});
        });
        permPanel.appendChild(permGrid);
        permPanel.appendChild(saveBtn);
        card.appendChild(permPanel);
      } else {
        permPanel.style.display = permPanel.style.display === 'none' ? '' : 'none';
      }
    });

    // تفعيل/تعطيل
    var toggleBtn = document.createElement('button');
    toggleBtn.textContent = isActive ? '⏸️ تعطيل' : '▶️ تفعيل';
    toggleBtn.style.cssText = 'background:' + (isActive?'rgba(245,158,11,.1)':'rgba(34,197,94,.1)') + ';border:1px solid ' + (isActive?'rgba(245,158,11,.3)':'rgba(34,197,94,.3)') + ';color:' + (isActive?'#f59e0b':'#4ade80') + ';padding:5px 10px;border-radius:8px;font-size:.72rem;font-weight:700;cursor:pointer;font-family:Cairo,sans-serif';
    toggleBtn.addEventListener('click', function(){ if(typeof toggleAdminActive==='function') toggleAdminActive(adm.email); });

    // Delete button
    var delBtn = document.createElement('button');
    delBtn.textContent = '🗑️ حذف';
    delBtn.style.cssText = 'background:rgba(239,68,68,.1);border:1px solid rgba(239,68,68,.3);color:var(--red);padding:5px 10px;border-radius:8px;font-size:.72rem;font-weight:700;cursor:pointer;font-family:Cairo,sans-serif';
    delBtn.addEventListener('click', function() { if(typeof doRemoveAdmin==='function') doRemoveAdmin(adm.email); });

    var btnGroup = document.createElement('div');
    btnGroup.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;align-items:center';
    btnGroup.appendChild(rs);
    btnGroup.appendChild(permBtn);
    btnGroup.appendChild(toggleBtn);
    btnGroup.appendChild(delBtn);

    topRow.appendChild(avatar);
    topRow.appendChild(info);
    topRow.appendChild(btnGroup);
    card.appendChild(topRow);
    listCard.appendChild(card);
  });
  wrap.appendChild(listCard);

  // ── سجل النشاط الموثّق من السيرفر (Audit Log) ──
  var auditCard = document.createElement('div');
  auditCard.style.cssText = 'background:var(--d2);border-radius:14px;padding:20px';
  auditCard.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">'+
    '<div style="font-weight:800;font-size:.92rem">🔒 سجل النشاط الموثّق (من السيرفر)</div>'+
    '<button onclick="mrfLoadAuditFeed()" style="background:var(--d3);border:1px solid rgba(255,255,255,.1);color:var(--muted);padding:5px 10px;border-radius:8px;font-size:.72rem;cursor:pointer;font-family:Cairo,sans-serif">⟳ تحديث</button>'+
    '</div><div id="admin-audit-feed"><div style="color:var(--muted);text-align:center;padding:14px;font-size:.85rem">جارٍ التحميل…</div></div>';
  wrap.appendChild(auditCard);
  mrfLoadAuditFeed();

  // ── Section Visibility ──
  var secCard = document.createElement('div');
  secCard.style.cssText = 'background:var(--d2);border-radius:14px;padding:20px';
  secCard.innerHTML = '<div style="font-weight:800;font-size:.92rem;margin-bottom:14px">🙈 إخفاء أقسام الموقع</div>';

  var sections = [
    ['نظام XP والمستويات','nx_hide_xp'],
    ['شريط الإحالة','nx_hide_referral'],
    ['شات AI','nx_hide_chat'],
    ['التقييمات','nx_hide_reviews']
  ];
  sections.forEach(function(s) {
    var row = document.createElement('label');
    row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:var(--d3);border-radius:10px;cursor:pointer;margin-bottom:6px';
    var span = document.createElement('span');
    span.style.cssText = 'font-size:.85rem;font-weight:700';
    span.textContent = s[0];
    var cb2 = document.createElement('input');
    cb2.type = 'checkbox';
    cb2.checked = NxStore.getItem(s[1]) === '1';
    cb2.style.accentColor = 'var(--gold)';
    cb2.style.width = '18px'; cb2.style.height = '18px';
    cb2.addEventListener('change', function() {
      NxStore.setItem(s[1], cb2.checked ? '1' : '0');
      if (typeof showToast === 'function') showToast('✅ تم الحفظ');
    });
    row.appendChild(span);
    row.appendChild(cb2);
    secCard.appendChild(row);
  });
  wrap.appendChild(secCard);

  // ── سجل العمليات: يُعرض بالكامل بتبويب مستقل "📜 سجل التدقيق" ──
  var auditLinkCard = document.createElement('div');
  auditLinkCard.style.cssText = 'background:var(--d2);border-radius:14px;padding:16px 20px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap';
  auditLinkCard.innerHTML = '<div style="display:flex;align-items:center;gap:10px"><span style="font-size:1.3rem">📜</span><div><div style="font-weight:800;font-size:.88rem">سجل العمليات الكامل</div><div style="font-size:.75rem;color:var(--muted)">كل عملية إدارية حساسة — بتبويب مستقل بالأعلى</div></div></div>'+
    '<button onclick="var b=document.querySelector(\'[onclick*=\\\'atab-audit\\\']\');if(b)switchTab(\'atab-audit\',b)" style="background:rgba(245,200,66,.1);border:1px solid rgba(245,200,66,.3);color:var(--gold);padding:8px 16px;border-radius:9px;font-size:.8rem;font-weight:700;cursor:pointer;font-family:Cairo,sans-serif;white-space:nowrap">فتح السجل ↗</button>';
  wrap.appendChild(auditLinkCard);
}
// تصدير دائم — يمنع تجاوزه من index.html
window.renderAdminsTab = renderAdminsTab;
window._sharedRenderAdminsTab = renderAdminsTab;


function _hideSectionToggle(label, key) {
  var hidden = NxStore.getItem(key) === '1';
  return '<label style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:var(--d3);border-radius:10px;cursor:pointer"><span style="font-size:.85rem;font-weight:700">' + label + '</span>' +
    '<input type="checkbox" ' + (hidden?'checked':'') + ' onchange="var k=this.dataset.key;NxStore.setItem(k,this.checked?&quot;1&quot;:&quot;0&quot;);if(typeof showToast===&quot;function&quot;)showToast(&quot;✅ تم الحفظ&quot;)" data-key="' + key + '" style="accent-color:var(--gold);width:18px;height:18px"></label>';
}

function getAdminPermsFor(email) {
  try {
    var perms = JSON.parse(NxStore.getItem('nx_admin_permissions')||'{}');
    return perms[email.toLowerCase()] || [];
  } catch(e) { return []; }
}


function _buildAdminRow(admin) {
  const isSuper = admin.isSuperAdmin;
  const roleColors = { super_admin: '#f5c842', admin: '#f87171', moderator: '#60a5fa', viewer: '#9ca3af' };
  const roleNames = { super_admin: '👑 مسؤول رئيسي', admin: '🔴 مشرف كامل', moderator: '🔵 مشرف محدود', viewer: '⚪ عارض فقط' };
  const color = roleColors[admin.role] || '#9ca3af';
  const roleName = roleNames[admin.role] || '⚙️ مخصص';
  const permCount = (admin.permissions || []).length;

  return `
  <div id="arow-${_nxEsc(admin.email.replace(/[@.]/g,'_'))}" style="display:flex;align-items:center;justify-content:space-between;padding:14px 18px;border-bottom:1px solid rgba(255,255,255,.04);gap:12px;flex-wrap:wrap">
    <div style="display:flex;align-items:center;gap:14px;min-width:0">
      <div style="width:44px;height:44px;border-radius:12px;background:${isSuper?'rgba(245,200,66,.12)':'rgba(255,255,255,.06)'};display:flex;align-items:center;justify-content:center;font-size:1.2rem;flex-shrink:0">
        ${isSuper ? '👑' : '👤'}
      </div>
      <div style="min-width:0">
        <div style="font-weight:800;color:var(--txt);font-size:.9rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${_nxEsc(admin.email)}</div>
        <div style="font-size:.75rem;color:${color};font-weight:700;margin-top:2px">${roleName}</div>
        <div style="font-size:.7rem;color:var(--muted);margin-top:1px">${isSuper ? 'جميع الصلاحيات' : permCount + ' صلاحية'}</div>
      </div>
    </div>
    <div style="display:flex;gap:8px;flex-shrink:0">
      ${!isSuper ? `
        <button onclick="toggleAdminActive(${_nxEsc(JSON.stringify(admin.email))})" style="background:${admin.active!==false?'rgba(34,197,94,.1)':'rgba(239,68,68,.1)'};border:1px solid ${admin.active!==false?'rgba(34,197,94,.3)':'rgba(239,68,68,.3)'};color:${admin.active!==false?'#4ade80':'#f87171'};padding:6px 12px;border-radius:8px;font-size:.72rem;font-weight:700;cursor:pointer;font-family:'Cairo',sans-serif">
          ${admin.active!==false ? '✅ فعّال' : '⛔ معطّل'}
        </button>
        <button onclick="editAdminPermissions(${_nxEsc(JSON.stringify(admin.email))})" style="background:rgba(59,130,246,.1);border:1px solid rgba(59,130,246,.3);color:#3b82f6;padding:6px 12px;border-radius:8px;font-size:.72rem;font-weight:700;cursor:pointer;font-family:'Cairo',sans-serif">
          ⚙️ الصلاحيات
        </button>
        <button onclick="changeAdminRole(${_nxEsc(JSON.stringify(admin.email))})" style="background:rgba(245,200,66,.1);border:1px solid rgba(245,200,66,.3);color:var(--gold);padding:6px 12px;border-radius:8px;font-size:.72rem;font-weight:700;cursor:pointer;font-family:'Cairo',sans-serif">
          🎭 الدور
        </button>
        <button onclick="confirmRemoveAdmin(${_nxEsc(JSON.stringify(admin.email))})" style="background:rgba(239,68,68,.1);border:1px solid rgba(239,68,68,.3);color:#f87171;padding:6px 12px;border-radius:8px;font-size:.72rem;font-weight:700;cursor:pointer;font-family:'Cairo',sans-serif">
          🗑️ حذف
        </button>
      ` : '<span style="font-size:.78rem;color:var(--muted)">لا يمكن تعديله</span>'}
    </div>
  </div>`;
}

// تفعيل/تعطيل مشرف
function toggleAdminActive(email) {
  if (!isSuperAdmin()) return;
  const key = email.toLowerCase();

  // 🛡️ لا يمكن تعطيل المالك الأساسي
  if (key === (window.SUPER_ADMIN_EMAIL||'').toLowerCase()) {
    if (typeof showToast === 'function') showToast('❌ لا يمكن تعطيل المالك الأساسي');
    return;
  }

  const meta = JSON.parse(NxStore.getItem('nx_admin_meta') || '{}');
  meta[key] = meta[key] || {};
  meta[key].active = meta[key].active === false ? true : false;
  NxStore.setItem('nx_admin_meta', JSON.stringify(meta));
  if(typeof window.fb_saveAdminMeta === 'function') window.fb_saveAdminMeta(meta).catch(function(){});
  const status = meta[key].active === false ? 'معطّل' : 'فعّال';
  if (typeof showToast === 'function') showToast(`✅ ${email} — ${status} الآن`);
  if (typeof _logAdminAudit === 'function') _logAdminAudit('status_changed', email + ' أصبح ' + status);
  if (typeof _notifyOwnerAdminChange === 'function') _notifyOwnerAdminChange('🔄 ' + email + ' أصبح ' + status);
  renderAdminsTab();
}

// تغيير دور مشرف
function changeAdminRole(email) {
  if (!isSuperAdmin()) return;
  const roles = { admin: '🔴 مشرف كامل', moderator: '🔵 مشرف محدود', support: '💬 دعم العملاء', finance: '💰 مالية', viewer: '⚪ عارض فقط' };
  const modal = document.createElement('div');
  modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.75);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px';
  modal.innerHTML = `
    <div style="background:var(--d1);border-radius:16px;padding:24px;max-width:360px;width:100%">
      <h3 style="margin:0 0 16px;color:var(--txt)">🎭 تغيير دور ${email}</h3>
      <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:20px">
        ${Object.entries(roles).map(([id, name]) => `
          <label style="display:flex;align-items:center;gap:12px;cursor:pointer;padding:12px;background:var(--d2);border-radius:10px;border:1px solid rgba(255,255,255,.08)">
            <input type="radio" name="new-role" value="${id}" style="width:16px;height:16px;accent-color:var(--gold)">
            <span style="font-size:.9rem;color:var(--txt);font-weight:700">${name}</span>
          </label>
        `).join('')}
      </div>
      <div style="display:flex;gap:10px">
        <button onclick="applyAdminRole('${email}',this)" style="flex:1;background:var(--gold);color:var(--d1);border:none;padding:11px;border-radius:10px;font-weight:800;cursor:pointer;font-family:'Cairo',sans-serif">✅ تطبيق</button>
        <button onclick="this.closest('div').parentElement.remove()" style="flex:1;background:rgba(255,255,255,.08);color:var(--txt);border:1px solid rgba(255,255,255,.1);padding:11px;border-radius:10px;font-weight:700;cursor:pointer;font-family:'Cairo',sans-serif">إلغاء</button>
      </div>
    </div>`;
  document.body.appendChild(modal);
}

function applyAdminRole(email, btn) {
  const modal = btn.closest('div').parentElement;
  const selected = modal.querySelector('input[name="new-role"]:checked');
  if (!selected) { if (typeof showToast === 'function') showToast('اختر دوراً أولاً'); return; }
  const role = selected.value;
  const rolePerms = {
    admin: ['products.view','products.add','products.edit','products.delete','orders.view','orders.edit','analytics.view','reviews.view','settings.view'],
    moderator: ['products.view','products.edit','orders.view','reviews.view'],
    support: ['orders.view','orders.status','products.view','reviews.view'],
    finance: ['analytics.view','analytics.export','orders.view','orders.edit','orders.refund'],
    viewer: ['products.view','orders.view','analytics.view']
  };
  const meta = JSON.parse(NxStore.getItem('nx_admin_meta') || '{}');
  meta[email.toLowerCase()] = meta[email.toLowerCase()] || {};
  meta[email.toLowerCase()].role = role;
  NxStore.setItem('nx_admin_meta', JSON.stringify(meta));
  saveAdminPermissionsForUser(email, rolePerms[role] || []);
  modal.remove();
  if (typeof showToast === 'function') showToast('✅ تم تغيير الدور بنجاح');
  if (typeof _logAdminAudit === 'function') _logAdminAudit('role_changed', 'تغيير دور ' + email + ' إلى ' + role);
  if (typeof _notifyOwnerAdminChange === 'function') _notifyOwnerAdminChange('🎭 تم تغيير دور ' + email + ' إلى ' + role);
  renderAdminsTab();
}

// عرض نافذة إضافة مشرف جديد
function showAddAdminModal() {
  if (!isSuperAdmin()) return;
  const modal = document.createElement('div');
  modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.75);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px';
  modal.innerHTML = `
    <div style="background:var(--d1);border-radius:16px;padding:26px;max-width:420px;width:100%;max-height:90vh;overflow-y:auto">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px">
        <h3 style="margin:0;color:var(--txt)">➕ إضافة مشرف جديد</h3>
        <button onclick="this.closest('div').parentElement.remove()" style="background:rgba(255,255,255,.08);border:none;color:var(--muted);width:30px;height:30px;border-radius:50%;cursor:pointer;font-size:1rem">✕</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:14px;margin-bottom:20px">
        <div>
          <label style="display:block;font-weight:700;font-size:.82rem;color:var(--muted);margin-bottom:7px">البريد الإلكتروني *</label>
          <input id="new-admin-email" type="email" placeholder="admin@example.com"
            style="width:100%;padding:11px 14px;border:1.5px solid rgba(255,255,255,.1);border-radius:10px;background:var(--d2);color:var(--txt);font-family:'Cairo',sans-serif;font-size:.9rem;outline:none;box-sizing:border-box"
           rgba(245,200,66,.45)'"rgba(255,255,255,.1)'">
        </div>
        <div>
          <label style="display:block;font-weight:700;font-size:.82rem;color:var(--muted);margin-bottom:7px">الدور</label>
          <select id="new-admin-role"
            style="width:100%;padding:11px 14px;border:1.5px solid rgba(255,255,255,.1);border-radius:10px;background:var(--d2);color:var(--txt);font-family:'Cairo',sans-serif;font-size:.9rem;outline:none">
            <option value="admin">🔴 مشرف كامل — تعديل المنتجات والطلبات</option>
            <option value="moderator">🔵 مشرف محدود — عرض وتعديل محدود</option>
            <option value="support">💬 دعم العملاء — الطلبات والردود فقط</option>
            <option value="finance">💰 مالية — التقارير والاستردادات فقط</option>
            <option value="viewer">⚪ عارض فقط — بدون تعديل</option>
          </select>
        </div>
        <div style="background:rgba(245,200,66,.06);border:1px solid rgba(245,200,66,.2);border-radius:10px;padding:12px;font-size:.8rem;color:var(--muted);line-height:1.6">
          💡 سيتمكن المشرف من الدخول للوحة التحكم بالبريد المحدد. يمكنك تعديل صلاحياته لاحقاً.
        </div>
      </div>
      <div style="display:flex;gap:10px">
        <button onclick="addAdmin()" style="flex:1;background:var(--gold);color:var(--d1);border:none;padding:12px;border-radius:10px;font-weight:800;cursor:pointer;font-family:'Cairo',sans-serif">✅ إضافة المشرف</button>
        <button onclick="this.closest('div').parentElement.remove()" style="flex:1;background:rgba(255,255,255,.08);color:var(--txt);border:1px solid rgba(255,255,255,.1);padding:12px;border-radius:10px;font-weight:700;cursor:pointer;font-family:'Cairo',sans-serif">إلغاء</button>
      </div>
    </div>`;
  document.body.appendChild(modal);
}

function addAdmin() {
  const email = (document.getElementById('new-admin-email')?.value || '').trim().toLowerCase();
  const role = document.getElementById('new-admin-role')?.value || 'viewer';
  if (!email || !email.includes('@')) {
    if (typeof showToast === 'function') showToast('⚠️ أدخل بريداً إلكترونياً صالحاً');
    return;
  }
  const rolePerms = {
    admin: ['products.view','products.add','products.edit','products.delete','orders.view','orders.edit','orders.delete','orders.refund','analytics.view','reviews.view','settings.view','coupons.manage'],
    moderator: ['products.view','products.edit','orders.view','reviews.view'],
    support: ['orders.view','orders.status','products.view','reviews.view'],
    finance: ['analytics.view','analytics.export','orders.view','orders.edit','orders.refund'],
    viewer: ['products.view','orders.view','analytics.view']
  };
  const perms = rolePerms[role] || [];

  // ١. حفظ في nx_admin_permissions (للصلاحيات)
  const adminPermissions = loadAdminPermissions();
  adminPermissions[email] = perms;
  saveAdminPermissions(adminPermissions);

  // ٢. حفظ في nx_admin_list (لقائمة المشرفين المسموح لهم بالدخول)
  try {
    const list = JSON.parse(NxStore.getItem('nx_admin_list') || '[]');
    if (!list.includes(email)) list.push(email);
    NxStore.setItem('nx_admin_list', JSON.stringify(list));
    window._adminEmails = list;
  } catch(e) {}

  // ٣. حفظ meta data (الدور، الحالة)
  try {
    const meta = JSON.parse(NxStore.getItem('nx_admin_meta') || '{}');
    meta[email] = { role, active: true, addedAt: Date.now() };
    NxStore.setItem('nx_admin_meta', JSON.stringify(meta));
    // ✅ sync to Firebase
    if(typeof window.fb_saveAdminMeta === 'function') window.fb_saveAdminMeta(meta).catch(function(){});
  } catch(e) {}

  // ✅ sync admin list to Firebase
  if(typeof window.fb_saveAdminAccounts === 'function'){
    try {
      const list = JSON.parse(NxStore.getItem('nx_admin_list') || '[]');
      window.fb_saveAdminAccounts(list).catch(function(){});
    } catch(e) {}
  }

  document.querySelector('[onclick="addAdmin()"]')?.closest('div')?.parentElement?.remove();
  if (typeof showToast === 'function') showToast('✅ تمت إضافة ' + email + ' كمشرف بـ ' + perms.length + ' صلاحية');
  if (typeof _logAdminAudit === 'function') _logAdminAudit('admin_added', 'إضافة مشرف جديد: ' + email + ' بدور ' + role);
  if (typeof _notifyOwnerAdminChange === 'function') _notifyOwnerAdminChange('➕ تمت إضافة مشرف جديد: ' + email + ' (' + role + ')');

  // ── ربط مع نظام RBAC الحقيقي بالسيرفر (فقط للأدوار التي تملك صلاحية الاسترداد) ──
  mrfSyncAdminRBAC(email, role, perms).then(function(res){
    if(res && res.bridged && res.isNew && res.token){
      prompt('🔑 تم أيضاً إنشاء رمز وصول حقيقي (API) لهذا المشرف بصلاحية استرداد الأموال — محقَّق فعلياً من السيرفر.\nانسخ الرمز الآن (لن يظهر مجدداً):', res.token);
    }
  });

  renderAdminsTab();
}

// ── مزامنة صلاحية "orders.refund" مع نظام RBAC الحقيقي (admin-manage.js) ──
// الهدف: أي مشرف يملك صلاحية استرداد بالواجهة، يحصل تلقائياً على دور مُحقَّق فعلياً بالسيرفر
async function mrfSyncAdminRBAC(email, uiRole, perms){
  var secret = sessionStorage.getItem('nx_admin_secret') || '';
  var needsRefund = (perms||[]).includes('orders.refund');
  if(!secret) return { bridged:false, reason:'no-secret' };
  try{
    var listRes = await fetch('/.netlify/functions/admin-manage?list=1', { headers:{'x-admin-secret':secret} });
    if(listRes.status===401) return { bridged:false, reason:'unauthorized' };
    var listData = await listRes.json();
    var existing = (listData.admins||[]).find(function(a){ return (a.email||'').toLowerCase()===String(email).toLowerCase(); });
    var rbacRole = needsRefund ? 'manager' : 'support';

    if(existing){
      await fetch('/.netlify/functions/admin-manage', {
        method:'POST', headers:{'Content-Type':'application/json','x-admin-secret':secret},
        body: JSON.stringify({ action:'update', id:existing.id, role: rbacRole, active:true })
      });
      return { bridged:true, isNew:false };
    }
    if(!needsRefund) return { bridged:false, reason:'no-refund-permission' }; // لا داعي لإنشاء رمز لمن لا يحتاج صلاحيات حساسة

    var r = await fetch('/.netlify/functions/admin-manage', {
      method:'POST', headers:{'Content-Type':'application/json','x-admin-secret':secret},
      body: JSON.stringify({ action:'create', email: email, role: rbacRole })
    });
    var d = await r.json();
    return { bridged: !!d.success, isNew:true, token: d.token };
  }catch(e){ return { bridged:false, reason:e.message }; }
}
window.mrfSyncAdminRBAC = mrfSyncAdminRBAC;

function editAdminPermissions(email) {
  if (!isSuperAdmin()) return;
  const adminPermissions = loadAdminPermissions();
  const currentPerms = adminPermissions[email.toLowerCase()] || [];
  const allPerms = {
    'products.view': '👁️ عرض المنتجات',
    'products.add': '➕ إضافة منتجات',
    'products.edit': '✏️ تعديل المنتجات',
    'products.delete': '🗑️ حذف المنتجات',
    'orders.view': '📦 عرض الطلبات',
    'orders.edit': '✏️ تعديل الطلبات',
    'orders.delete': '🗑️ حذف الطلبات',
    'orders.refund': '💸 استرداد الأموال',
    'analytics.view': '📊 عرض الإحصائيات',
    'reviews.view': '⭐ عرض التقييمات',
    'backup.create': '💾 النسخ الاحتياطي',
    'settings.view': '⚙️ الإعدادات',
    'coupons.manage': '🎟️ إدارة الكوبونات',
  };
  const modal = document.createElement('div');
  modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.75);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px';
  modal.innerHTML = `
    <div style="background:var(--d1);border-radius:16px;padding:26px;max-width:480px;width:100%;max-height:90vh;overflow-y:auto">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px">
        <h3 style="margin:0;color:var(--txt);font-size:1rem">⚙️ صلاحيات ${email}</h3>
        <button onclick="this.closest('div').parentElement.remove()" style="background:rgba(255,255,255,.08);border:none;color:var(--muted);width:30px;height:30px;border-radius:50%;cursor:pointer">✕</button>
      </div>
      <div style="display:flex;gap:8px;margin-bottom:14px">
        <button onclick="document.querySelectorAll('#perms-list input').forEach(cb=>cb.checked=true)" style="flex:1;background:rgba(34,197,94,.1);border:1px solid rgba(34,197,94,.3);color:#4ade80;padding:8px;border-radius:8px;font-size:.78rem;font-weight:700;cursor:pointer;font-family:'Cairo',sans-serif">✅ تحديد الكل</button>
        <button onclick="document.querySelectorAll('#perms-list input').forEach(cb=>cb.checked=false)" style="flex:1;background:rgba(239,68,68,.1);border:1px solid rgba(239,68,68,.3);color:#f87171;padding:8px;border-radius:8px;font-size:.78rem;font-weight:700;cursor:pointer;font-family:'Cairo',sans-serif">❌ إلغاء الكل</button>
      </div>
      <div id="perms-list" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:20px">
        ${Object.entries(allPerms).map(([key, name]) => `
          <label style="display:flex;align-items:center;gap:8px;padding:10px;background:var(--d2);border-radius:10px;cursor:pointer;border:1px solid rgba(255,255,255,.06)">
            <input type="checkbox" value="${key}" ${currentPerms.includes(key)?'checked':''} style="width:15px;height:15px;accent-color:var(--gold)">
            <span style="font-size:.78rem;color:var(--txt)">${name}</span>
          </label>
        `).join('')}
      </div>
      <div style="display:flex;gap:10px">
        <button onclick="saveAdminPerms('${email}')" style="flex:1;background:var(--gold);color:var(--d1);border:none;padding:12px;border-radius:10px;font-weight:800;cursor:pointer;font-family:'Cairo',sans-serif">💾 حفظ الصلاحيات</button>
        <button onclick="this.closest('div').parentElement.remove()" style="flex:1;background:rgba(255,255,255,.08);color:var(--txt);border:1px solid rgba(255,255,255,.1);padding:12px;border-radius:10px;font-weight:700;cursor:pointer;font-family:'Cairo',sans-serif">إلغاء</button>
      </div>
    </div>`;
  document.body.appendChild(modal);
}

function saveAdminPerms(email) {
  const checkboxes = document.querySelectorAll('#perms-list input[type="checkbox"]');
  const permissions = Array.from(checkboxes).filter(cb => cb.checked).map(cb => cb.value);
  saveAdminPermissionsForUser(email, permissions);
  document.querySelector('[onclick*="saveAdminPerms"]')?.closest('div')?.parentElement?.remove();
  if (typeof showToast === 'function') showToast('✅ تم حفظ الصلاحيات بنجاح');
  renderAdminsTab();
}

function confirmRemoveAdmin(email) {
  if (!isSuperAdmin()) return;
  const modal = document.createElement('div');
  modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.75);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px';
  modal.innerHTML = `
    <div style="background:var(--d1);border-radius:16px;padding:26px;max-width:360px;width:100%;text-align:center">
      <div style="font-size:2.5rem;margin-bottom:12px">🗑️</div>
      <h3 style="margin:0 0 8px;color:var(--txt)">حذف المشرف</h3>
      <p style="color:var(--muted);font-size:.88rem;margin:0 0 20px;line-height:1.6">هل أنت متأكد من حذف <strong style="color:var(--txt)">${email}</strong> من قائمة المشرفين؟</p>
      <div style="display:flex;gap:10px">
        <button onclick="doRemoveAdmin('${email}')" style="flex:1;background:rgba(239,68,68,.15);border:1px solid rgba(239,68,68,.4);color:#f87171;padding:12px;border-radius:10px;font-weight:800;cursor:pointer;font-family:'Cairo',sans-serif">🗑️ نعم، احذف</button>
        <button onclick="this.closest('div').parentElement.remove()" style="flex:1;background:rgba(255,255,255,.08);color:var(--txt);border:1px solid rgba(255,255,255,.1);padding:12px;border-radius:10px;font-weight:700;cursor:pointer;font-family:'Cairo',sans-serif">إلغاء</button>
      </div>
    </div>`;
  document.body.appendChild(modal);
}

function doRemoveAdmin(email) {
  const key = email.toLowerCase();

  // 🛡️ حماية: لا يمكن للمشرف حذف نفسه (يمنع فقدان الوصول للوحة بالخطأ)
  const curEmail = (window._currentAdminEmail||'').toLowerCase();
  if (key === curEmail) {
    if (typeof showToast === 'function') showToast('❌ لا يمكنك حذف حسابك الخاص');
    return;
  }

  // 🛡️ حماية: لا يمكن حذف المالك الأساسي (Super Admin)
  if (key === (window.SUPER_ADMIN_EMAIL||'').toLowerCase()) {
    if (typeof showToast === 'function') showToast('❌ لا يمكن حذف المالك الأساسي');
    return;
  }

  // 🛡️ منطقة خطر: تأكيد بكتابة البريد الإلكتروني كاملاً قبل الحذف
  const typed = prompt('⚠️ هذا الإجراء نهائي. اكتب البريد الإلكتروني للمشرف بالكامل لتأكيد الحذف:\n' + email);
  if (typed === null) return; // ألغى
  if (typed.trim().toLowerCase() !== key) {
    if (typeof showToast === 'function') showToast('❌ البريد المُدخَل لا يطابق — تم إلغاء الحذف');
    return;
  }

  // ١. حذف من nx_admin_permissions
  const perms = JSON.parse(NxStore.getItem('nx_admin_permissions') || '{}');
  delete perms[key];
  NxStore.setItem('nx_admin_permissions', JSON.stringify(perms));

  // ٢. حذف من nx_admin_list
  try {
    const list = JSON.parse(NxStore.getItem('nx_admin_list') || '[]').filter(e => e !== key);
    NxStore.setItem('nx_admin_list', JSON.stringify(list));
    window._adminEmails = list;
  } catch(e) {}

  // ٣. حذف meta + sync Firebase
  try {
    const meta = JSON.parse(NxStore.getItem('nx_admin_meta') || '{}');
    delete meta[key];
    NxStore.setItem('nx_admin_meta', JSON.stringify(meta));
    if(typeof window.fb_saveAdminMeta === 'function') window.fb_saveAdminMeta(meta).catch(function(){});
  } catch(e) {}
  if(typeof window.fb_saveAdminAccounts === 'function'){
    try {
      const list = JSON.parse(NxStore.getItem('nx_admin_list') || '[]');
      window.fb_saveAdminAccounts(list).catch(function(){});
    } catch(e) {}
  }

  // ٤. إلغاء رمز الوصول الحقيقي (RBAC) إن وُجد
  mrfRevokeAdminRBAC(email);

  document.querySelector('[onclick*="doRemoveAdmin"]')?.closest('div')?.parentElement?.remove();
  if (typeof showToast === 'function') showToast('✅ تم حذف ' + email + ' من المشرفين');
  if (typeof _logAdminAudit === 'function') _logAdminAudit('admin_removed', 'حذف المشرف: ' + email);
  if (typeof _notifyOwnerAdminChange === 'function') _notifyOwnerAdminChange('🗑️ تم حذف المشرف: ' + email);
  renderAdminsTab();
}

async function mrfRevokeAdminRBAC(email){
  var secret = sessionStorage.getItem('nx_admin_secret') || '';
  if(!secret) return;
  try{
    var r = await fetch('/.netlify/functions/admin-manage?list=1', { headers:{'x-admin-secret':secret} });
    if(r.status===401) return;
    var d = await r.json();
    var existing = (d.admins||[]).find(function(a){ return (a.email||'').toLowerCase()===String(email).toLowerCase(); });
    if(existing){
      await fetch('/.netlify/functions/admin-manage', {
        method:'POST', headers:{'Content-Type':'application/json','x-admin-secret':secret},
        body: JSON.stringify({ action:'delete', id: existing.id })
      });
    }
  }catch(e){}
}

// ══════════════════════════════════════════════════════════════
// 🕒 آخر دخول — تسجيل وقت دخول المشرف
// ══════════════════════════════════════════════════════════════
window._recordAdminLogin = function(email) {
  try {
    const key = (email||'').toLowerCase();
    if (!key) return;
    const meta = JSON.parse(NxStore.getItem('nx_admin_meta') || '{}');
    meta[key] = meta[key] || {};
    meta[key].lastLogin = Date.now();
    NxStore.setItem('nx_admin_meta', JSON.stringify(meta));
    if (typeof window.fb_saveAdminMeta === 'function') window.fb_saveAdminMeta(meta).catch(function(){});
    setTimeout(function(){ if(typeof _updateOwnerNotifBadge==='function') _updateOwnerNotifBadge(); }, 300);
  } catch(e) {}
};

// ══════════════════════════════════════════════════════════════
// 🕓 تنسيق الوقت النسبي (منذ ٥ دقائق / منذ يوم...)
// ══════════════════════════════════════════════════════════════
function _nxFormatRelativeTime(ts) {
  if (!ts) return '—';
  const diff = Date.now() - Number(ts);
  if (diff < 0) return 'الآن';
  const min = Math.floor(diff / 60000);
  if (min < 1)  return 'الآن';
  if (min < 60) return 'منذ ' + min + ' دقيقة';
  const hr = Math.floor(min / 60);
  if (hr < 24)  return 'منذ ' + hr + ' ساعة';
  const day = Math.floor(hr / 24);
  if (day < 30) return 'منذ ' + day + ' يوم';
  const mo = Math.floor(day / 30);
  return 'منذ ' + mo + ' شهر';
}
window._nxFormatRelativeTime = _nxFormatRelativeTime;

// ══════════════════════════════════════════════════════════════
// 📜 سجل العمليات (Audit Log) — تسجيل كل تغييرات المشرفين
// ══════════════════════════════════════════════════════════════
function _logAdminAudit(action, desc) {
  try {
    const log = JSON.parse(NxStore.getItem('nx_admin_audit_log') || '[]');
    log.push({
      action,
      desc,
      by: (window._currentAdminEmail || 'unknown'),
      ts: Date.now()
    });
    // الاحتفاظ بآخر 200 عملية فقط
    const trimmed = log.slice(-200);
    NxStore.setItem('nx_admin_audit_log', JSON.stringify(trimmed));
    if (typeof window.fb_saveAdminAuditLog === 'function') {
      window.fb_saveAdminAuditLog(trimmed).catch(function(){});
    }
  } catch(e) {}
}
window._logAdminAudit = _logAdminAudit;

function _loadAdminAuditLog() {
  try { return JSON.parse(NxStore.getItem('nx_admin_audit_log') || '[]'); }
  catch(e) { return []; }
}
window._loadAdminAuditLog = _loadAdminAuditLog;

// ══════════════════════════════════════════════════════════════
// 🔔 إشعار المالك عند أي تغيير في صلاحيات/حسابات المشرفين
// ══════════════════════════════════════════════════════════════
function _notifyOwnerAdminChange(message) {
  try {
    const notifs = JSON.parse(NxStore.getItem('nx_owner_notifs') || '[]');
    notifs.push({ msg: message, ts: Date.now(), read: false });
    const trimmed = notifs.slice(-100);
    NxStore.setItem('nx_owner_notifs', JSON.stringify(trimmed));
    if (typeof window.fb_saveOwnerNotifs === 'function') {
      window.fb_saveOwnerNotifs(trimmed).catch(function(){});
    }
    _updateOwnerNotifBadge();
  } catch(e) {}
}
window._notifyOwnerAdminChange = _notifyOwnerAdminChange;

function _updateOwnerNotifBadge() {
  try {
    if (!isSuperAdmin()) return;
    const notifs = JSON.parse(NxStore.getItem('nx_owner_notifs') || '[]');
    const unread = notifs.filter(n => !n.read).length;
    let badge = document.getElementById('nx-owner-notif-badge');
    if (!badge) {
      badge = document.createElement('span');
      badge.id = 'nx-owner-notif-badge';
      badge.style.cssText = 'position:fixed;top:12px;left:12px;z-index:9999;background:#7c3aed;color:#fff;font-size:.72rem;font-weight:900;padding:4px 10px;border-radius:20px;box-shadow:0 2px 12px rgba(124,58,237,.5);cursor:pointer;font-family:Cairo,sans-serif;display:none';
      badge.onclick = function(){
        if (typeof switchTab === 'function') switchTab('atab-admins', null);
        if (typeof openAdmin === 'function') openAdmin();
        setTimeout(function(){
          notifs.forEach(n => n.read = true);
          NxStore.setItem('nx_owner_notifs', JSON.stringify(notifs));
          _updateOwnerNotifBadge();
        }, 500);
      };
      document.body.appendChild(badge);
    }
    badge.textContent = '👑 ' + unread + ' تنبيه جديد';
    badge.style.display = unread > 0 ? 'block' : 'none';
  } catch(e) {}
}
window._updateOwnerNotifBadge = _updateOwnerNotifBadge;

// ══════════════════════════════════════════════════════════════
// 📋 قوالب الصلاحيات (Permission Templates)
// تطبيق مجموعة صلاحيات جاهزة بضغطة واحدة
// ══════════════════════════════════════════════════════════════
const PERMISSION_TEMPLATES = {
  orders: {
    name: '📋 إدارة الطلبات',
    permissions: ['orders.view','orders.edit','orders.status','orders.refund']
  },
  support: {
    name: '💬 الدعم الفني',
    permissions: ['orders.view','orders.status','products.view','reviews.view']
  },
  finance: {
    name: '💰 الإدارة المالية',
    permissions: ['analytics.view','analytics.export','orders.view','orders.refund']
  },
  products: {
    name: '📦 إدارة المنتجات',
    permissions: ['products.view','products.add','products.edit','products.delete','products.codes']
  }
};
window.PERMISSION_TEMPLATES = PERMISSION_TEMPLATES;

// ══════════════════════════════════════════════════════════════
// 🎭 alias: تغيير الدور مباشرة من القائمة المنسدلة في صف المشرف
// ══════════════════════════════════════════════════════════════
window.filterAdminCards = function(q){
  q = (q||'').trim().toLowerCase();
  document.querySelectorAll('.admin-card').forEach(function(c){
    c.style.display = !q || (c.dataset.email||'').includes(q) ? '' : 'none';
  });
};

window.mrfExportAdminsCSV = function(){
  var list = window._adminListCache || [];
  if(!list.length){ if(typeof showToast==='function') showToast('لا يوجد مشرفون للتصدير'); return; }
  var rows = [['Email','Role','Active','Last Login','Permissions Count']];
  list.forEach(function(a){
    rows.push([a.email, a.role||'', a.active!==false?'yes':'no', a.lastLogin?new Date(a.lastLogin).toISOString():'', (a.permissions||[]).length]);
  });
  var csv = rows.map(function(row){ return row.map(function(c){ return '"'+String(c??'').replace(/"/g,'""')+'"'; }).join(','); }).join('\n');
  var blob = new Blob(['\uFEFF'+csv], {type:'text/csv;charset=utf-8'});
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url; a.download = 'admins-export-'+new Date().toISOString().slice(0,10)+'.csv';
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
  if(typeof showToast==='function') showToast('✅ تم التصدير');
};

window.mrfLoadAuditFeed = async function(){
  var box = document.getElementById('admin-audit-feed');
  if(!box) return;
  var secret = sessionStorage.getItem('nx_admin_secret') || '';
  if(!secret){ box.innerHTML = '<div style="color:var(--muted);text-align:center;padding:14px;font-size:.82rem">أدخل ADMIN_SECRET من قسم الاسترداد لعرض السجل الموثّق</div>'; return; }
  try{
    var r = await fetch('/.netlify/functions/admin-stats?auditLog=1&limit=60', {headers:{'x-admin-secret':secret}});
    var d = await r.json();
    var logs = d.logs||[];
    if(!logs.length){ box.innerHTML = '<div style="color:var(--muted);text-align:center;padding:14px;font-size:.82rem">لا يوجد نشاط موثّق بعد</div>'; return; }
    box.innerHTML = logs.map(function(l){
      return '<div style="display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.05);font-size:.78rem">'+
        '<span>'+(l.who||l.admin||'—')+' — <b>'+(l.action||'')+'</b>'+(l.orderId?(' — '+l.orderId):'')+(l.amount?(' — '+l.amount):'')+'</span>'+
        '<span style="color:var(--muted)">'+(l.at?new Date(l.at).toLocaleString('ar-BH',{dateStyle:'short',timeStyle:'short'}):'')+'</span>'+
      '</div>';
    }).join('');
  }catch(e){ box.innerHTML = '<div style="color:var(--muted);text-align:center;padding:14px;font-size:.82rem">تعذّر التحميل</div>'; }
};

window.adminChangeRole = function(email, role) {
  if (!isSuperAdmin()) return;
  const roleData = ADMIN_ROLES[role];
  if (!roleData) { if (typeof showToast==='function') showToast('❌ دور غير معروف'); return; }

  const curEmail = (window._currentAdminEmail||'').toLowerCase();
  if (email.toLowerCase() === curEmail) {
    if (typeof showToast === 'function') showToast('❌ لا يمكنك تعديل دورك الخاص');
    renderAdminsTab();
    return;
  }

  // حفظ الدور في meta
  const meta = JSON.parse(NxStore.getItem('nx_admin_meta') || '{}');
  meta[email.toLowerCase()] = meta[email.toLowerCase()] || {};
  meta[email.toLowerCase()].role = role;
  NxStore.setItem('nx_admin_meta', JSON.stringify(meta));
  if (typeof window.fb_saveAdminMeta === 'function') window.fb_saveAdminMeta(meta).catch(function(){});

  // تطبيق صلاحيات الدور الجديد
  saveAdminPermissionsForUser(email, roleData.permissions.slice());

  if (typeof showToast === 'function') showToast('✅ تم تغيير دور ' + email + ' إلى ' + roleData.name);
  if (typeof _logAdminAudit === 'function') _logAdminAudit('role_changed', 'تغيير دور ' + email + ' إلى ' + roleData.name);
  if (typeof _notifyOwnerAdminChange === 'function') _notifyOwnerAdminChange('🎭 تم تغيير دور ' + email + ' إلى ' + roleData.name);
  mrfSyncAdminRBAC(email, role, roleData.permissions).then(function(res){
    if(res && res.bridged && res.isNew && res.token){
      prompt('🔑 تم إنشاء رمز وصول حقيقي (API) لهذا المشرف بصلاحية استرداد الأموال:', res.token);
    }
  });
  renderAdminsTab();
};


document.addEventListener('DOMContentLoaded', function() {
  // تطبيق الصلاحيات على الواجهة
  setTimeout(applyPermissionsToUI, 100);
  // إشعارات المالك عند تغييرات المشرفين
  setTimeout(function(){ if(typeof _updateOwnerNotifBadge==='function') _updateOwnerNotifBadge(); }, 1200);

  // إعادة تطبيق الصلاحيات عند تغيير التبويب
  const originalSwitchTab = window.switchTab;
  if (originalSwitchTab) {
    window.switchTab = function(id, btn) {
      originalSwitchTab(id, btn);
      setTimeout(applyPermissionsToUI, 50);
    };
  }
});

// التحقق من الصلاحية
// تطبيق الصلاحيات على واجهة المستخدم
function applyPermissionsToUI() {
  const currentEmail = (window._currentAdminEmail || '').toLowerCase();
  if (!currentEmail) return;

  // إخفاء/إظهار التبويبات حسب الصلاحيات
  const tabs = [
    { id: 'atab-products', permission: 'products.view' },
    { id: 'atab-orders', permission: 'orders.view' },
    { id: 'atab-analytics', permission: 'analytics.view' },
    { id: 'atab-reviews', permission: 'reviews.view' },
    { id: 'atab-backup', permission: 'backup.create' },
    { id: 'atab-settings', permission: 'settings.view' },
    { id: 'atab-admins', permission: 'admins.view' }
  ];

  tabs.forEach(tab => {
    const tabEl = document.getElementById(tab.id);
    if (!tabEl) return;
    // قسم المشرفين: للمسؤول الرئيسي فقط
    if (tab.id === 'atab-admins') {
      tabEl.style.display = isSuperAdmin() ? '' : 'none';
    } else {
      tabEl.style.display = hasPermission(tab.permission) ? '' : 'none';
    }
  });

  // إخفاء/إظهار الأزرار حسب الصلاحيات
  const buttons = [
    { selector: '.btn-add-product', permission: 'products.add' },
    { selector: '.btn-edit-product', permission: 'products.edit' },
    { selector: '.btn-delete-product', permission: 'products.delete' },
    { selector: '.btn-edit-order', permission: 'orders.edit' },
    { selector: '.btn-delete-order', permission: 'orders.delete' },
    { selector: '.btn-export-analytics', permission: 'analytics.export' },
    { selector: '.btn-edit-review', permission: 'reviews.edit' },
    { selector: '.btn-delete-review', permission: 'reviews.delete' },
    { selector: '.btn-create-backup', permission: 'backup.create' },
    { selector: '.btn-restore-backup', permission: 'backup.restore' },
    { selector: '.btn-save-settings', permission: 'settings.edit' },
    { selector: '.btn-add-admin', permission: 'admins.add' },
    { selector: '.btn-remove-admin', permission: 'admins.remove' },
    { selector: '.btn-edit-admin-permissions', permission: 'admins.permissions' }
  ];

  buttons.forEach(btn => {
    const btnEls = document.querySelectorAll(btn.selector);
    btnEls.forEach(btnEl => {
      btnEl.style.display = hasPermission(btn.permission) ? '' : 'none';
    });
  });

  // إخفاء حقول التحرير حسب الصلاحيات
  const fields = [
    { selector: '.editable-product-field', permission: 'products.edit' },
    { selector: '.editable-order-field', permission: 'orders.edit' },
    { selector: '.editable-review-field', permission: 'reviews.edit' },
    { selector: '.editable-setting-field', permission: 'settings.edit' }
  ];

  fields.forEach(field => {
    const fieldEls = document.querySelectorAll(field.selector);
    fieldEls.forEach(fieldEl => {
      fieldEl.style.pointerEvents = hasPermission(field.permission) ? 'auto' : 'none';
      fieldEl.style.opacity = hasPermission(field.permission) ? '1' : '0.5';
    });
  });
}

// إضافة مشرف جديد
function addNewAdmin(email, role = 'viewer') {
  if (!isSuperAdmin()) {
    showToast('❌ فقط المشرف الرئيسي يمكنه إضافة مشرفين', true);
    return false;
  }

  const adminPermissions = loadAdminPermissions();
  const roleData = ADMIN_ROLES[role];

  if (!roleData) {
    showToast('❌ الدور غير موجود', true);
    return false;
  }

  adminPermissions[email.toLowerCase()] = roleData.permissions;
  saveAdminPermissions(adminPermissions);

  showToast(`✅ تم إضافة ${email} كـ ${roleData.name}`);
  return true;
}

// حذف مشرف
function removeAdmin(email) {
  if (!isSuperAdmin()) {
    showToast('❌ فقط المشرف الرئيسي يمكنه حذف مشرفين', true);
    return false;
  }

  const adminPermissions = loadAdminPermissions();
  delete adminPermissions[email.toLowerCase()];
  saveAdminPermissions(adminPermissions);

  showToast(`🗑️ تم حذف ${email} من المشرفين`);
  return true;
}

// خريطة الفئات المستخدمة في التصفية
const CAT_MAP = {
  // ⚠️ قبل هذا التعديل، فئات 'streaming'/'ai'/'games' ما كان لها أي فلترة
  // حقيقية بـ CAT_MAP — الضغط عليها كان يعرض كل المنتجات بدون استثناء
  // (نفس نتيجة "الكل") لأن fn كانت undefined لهذي المفاتيح تحديداً.
  'streaming': function(p){ return p.cat==='streaming'; },
  'ai':        function(p){ return p.cat==='ai'; },
  'games':     function(p){ return ['ps5','ps4','pc'].includes(p.cat); },
  'iptv':      function(p){ return p.cat==='iptv'; },
  'software': function(p){ return ['adobe','vpn','office','microsoft','canva','antivirus'].some(function(k){return (p.name||'').toLowerCase().includes(k);}); },
  'free': function(p){ return p.cat==='free'||p.price===0||(p.name||'').toLowerCase().includes('مجاني')||(p.name||'').toLowerCase().includes('free'); }
};

function filterCatBar(catKey, btn){
  document.querySelectorAll('.cp-cat').forEach(function(b){ b.classList.remove('active'); });
  if(btn) btn.classList.add('active');
  var fn = CAT_MAP[catKey];
  // Filter only for display — never modify products array permanently
  var visible;
  if(!fn){
    visible = products.filter(function(p){ return !p.hidden; });
  } else {
    visible = products.filter(function(p){ return !p.hidden && fn(p); });
  }
  var grid = document.getElementById('prods-grid');
  var sk = document.getElementById('prod-skeletons');
  if(grid){
    if(sk) sk.style.display='none';
    grid.style.display='';
    grid.innerHTML = visible.length ? visible.map(cardHTML).join('') :
      '<div style="text-align:center;padding:60px;color:var(--muted);grid-column:1/-1">لا توجد منتجات في هذا القسم حالياً</div>';
    observeAnimIn();
    setTimeout(startAutoShimmer, 300);
  }
  var sec = document.getElementById('products');
  if(sec) sec.scrollIntoView({behavior:'smooth', block:'start'});
}

/* ══ MULTI-PAGE ROUTING (Hash-based SPA → MPA feel) ══ */
var PAGE_ROUTES = {
  '': function(){ showMainPage(); },
  'home': function(){ showMainPage(); },
  'products': function(){ showMainPage(); document.getElementById('products')?.scrollIntoView({behavior:'smooth'}); },
  'netflix': function(){ openProductByName('netflix'); },
  'spotify': function(){ openProductByName('spotify'); },
  'chatgpt': function(){ openProductByName('chatgpt'); },
  'chatgpt-plus': function(){ openProductByName('chatgpt'); },
  'claude': function(){ openProductByName('claude'); },
  'claude-pro': function(){ openProductByName('claude'); },
  'ps-plus': function(){ openProductByName('ps plus'); },
  'ps5': function(){ if(typeof openCatPage==='function') openCatPage('ps5'); },
  'ps4': function(){ if(typeof openCatPage==='function') openCatPage('ps4'); },
  'ai': function(){ if(typeof openCatPage==='function') openCatPage('ai'); },
  'steam': function(){ if(typeof openCatPage==='function') openCatPage('pc'); },
  'contact': function(){ openContact(); },
  'faq': function(){ openFAQ(); },
  'track-order': function(){ openTrackOrder(); },
  'privacy': function(){ openPolicy('privacy'); },
  'terms': function(){ openPolicy('terms'); },
};

function openProductByName(keyword){
  var kw = keyword.toLowerCase();
  var prod = products.find(function(p){
    return (p.name||'').toLowerCase().includes(kw) ||
           (p.nameEn||'').toLowerCase().includes(kw);
  });
  if(prod && typeof openProd==='function') openProd(prod);
  else showMainPage();
}

function showMainPage(){
  // Close any open modals/pages
  ['cat-page','sub-ps','sub-plus'].forEach(function(id){
    var el = document.getElementById(id);
    if(el) el.classList.remove('open');
  });
}

function openContact(){
  var el = document.querySelector('[data-page="contact"]') || document.getElementById('contact-section');
  if(el) el.scrollIntoView({behavior:'smooth'});
  else {
    // Try footer contact link
    var link = document.querySelector('a[href*="wa.me"]');
    if(link) link.click();
  }
}
function openFAQ(){
  var el = document.getElementById('faq-section') || document.querySelector('.faq');
  if(el) el.scrollIntoView({behavior:'smooth'});
}
/* ══ reCAPTCHA v3 — Order Tracker ══ */
// ✅ FIX: uses recaptchaCfg.siteKey (from admin settings) instead of hardcoded duplicate var
var _captchaReady = false;
window.addEventListener('load', function(){
  if(typeof grecaptcha !== 'undefined') grecaptcha.ready(function(){ _captchaReady = true; });
});

function trackWithCaptcha(type){
  var _trackerKey = (recaptchaCfg && recaptchaCfg.siteKey) || '';
  if(!_captchaReady || !_trackerKey){
    _doTrack(type); return;
  }
  var selectors = {id:'#tracker-panel-id button',benefit:'#tracker-panel-benefit button',email:'#tracker-panel-email button'};
  var btn = document.querySelector(selectors[type]);
  if(btn){ btn.textContent='⏳'; btn.disabled=true; }
  function _restoreBtn(){ if(btn){ btn.textContent='بحث'; btn.disabled=false; } }
  // ⚠️ grecaptcha.execute() ممكن يرمي خطأ متزامن (Synchronous throw) — مثل
  // "Invalid site key or not loaded" — بدل ما يرجّع promise مرفوض، فـ .catch()
  // لحاله ما يكفي لالتقاطه. لازم try/catch حول الاستدعاء نفسه (نفس الطريقة
  // المستخدمة بصفحتي الدفع والتواصل)، وإلا الزر يعلق على "⏳" للأبد والصفحة
  // ترمي خطأ غير ملتقط بالكونسول.
  try{
    grecaptcha.execute(_trackerKey, {action:'track_order'}).then(function(token){
      _doTrack(type);
      _restoreBtn();
    }).catch(function(){
      _doTrack(type);
      _restoreBtn();
    });
  }catch(e){
    console.warn('reCAPTCHA execute failed (track order):', e.message);
    _doTrack(type);
    _restoreBtn();
  }
}

function _doTrack(type){
  if(type==='id') trackOrder();
  else if(type==='benefit') trackByBenefit();
  else if(type==='email') trackByEmail();
}

function openTrackOrder(){
  if(typeof openOrderTracker==='function') openOrderTracker();
}
function openPolicy(type){
  if(typeof openPolicyPage==='function') openPolicyPage(type);
}

// Handle hash changes
function handleRoute(){
  var hash = (location.hash||'').replace('#','').replace(/^\//,'').trim();
  var hashLow = hash.toLowerCase();

  // ── #product/123 ──
  var prodMatch = hash.match(/^product\/(.+)$/i);
  if(prodMatch){
    var pid = prodMatch[1];
    var found = (window.products||[]).find(function(p){
      return String(p.id)===pid || (p.slug&&p.slug===pid);
    });
    if(found && typeof openPM==='function'){ setTimeout(function(){openPM(found.id);},200); return; }
  }

  // ── #category/name ──
  var catMatch = hash.match(/^category\/(.+)$/i);
  if(catMatch){
    var catName = catMatch[1].toLowerCase();
    if(typeof openCatPage==='function'){ setTimeout(function(){openCatPage(catName);},200); return; }
  }

  var handler = PAGE_ROUTES[hashLow];
  if(handler) handler();
  // Update page title
  var titles = {
    'netflix':'Netflix — نكستور','spotify':'Spotify — نكستور',
    'chatgpt':'ChatGPT Plus — نكستور','ai':'AI Tools — نكستور',
    'ps5':'PS5 Games — نكستور','contact':'تواصل معنا — نكستور',
    'faq':'الأسئلة الشائعة — نكستور','track-order':'تتبع الطلب — نكستور',
  };
  if(titles[hashLow]) document.title = titles[hashLow];
  else document.title = 'نكستور | اشتراكات Netflix, Spotify, PS5, Xbox';
}

window.addEventListener('hashchange', handleRoute);
window.addEventListener('load', handleRoute);

// Hash routing — no override needed, openCatPage handles it directly

/* ══ THANK YOU PAGE ══ */
function showTYPage(data){
  // ── Fill basic info ──
  document.getElementById('ty-order-id').textContent = data.orderId || '—';
  document.getElementById('ty-prod').textContent = data.product || '—';
  document.getElementById('ty-amount').textContent = data.amount || '—';
  document.getElementById('ty-pay').textContent = data.payLabel || '—';

  // ── Code box ──
  const codeRow = document.getElementById('ty-code-row');
  const codeEl  = document.getElementById('ty-code');
  if(data.code && codeRow && codeEl){
    codeEl.textContent = data.code;
    codeRow.style.display = 'block';
  } else if(codeRow) codeRow.style.display = 'none';

  // ── Benefit ref ──
  const bnfRow = document.getElementById('ty-benefit-row');
  const bnfRef = document.getElementById('ty-benefit-ref');
  if(data.benefitRef && bnfRow && bnfRef){
    bnfRef.textContent = data.benefitRef;
    bnfRow.style.display = 'block';
  } else if(bnfRow) bnfRow.style.display = 'none';

  // ── WA link with order details ──
  const waLink = document.getElementById('ty-wa-link');
  if(waLink){
    const waMsg = 'مرحباً نكستور 👋\nطلبي رقم: '+(data.orderId||'')+(data.product?'\nالمنتج: '+data.product:'');
    waLink.href = 'https://wa.me/97333507769?text='+encodeURIComponent(waMsg);
  }

  // ── Title / icon ──
  const isFree = data.isFree;
  document.getElementById('ty-icon').textContent = isFree ? '🎁' : '🎉';
  document.getElementById('ty-title').textContent = isFree ? 'وصلك المنتج المجاني! 🎁' : 'شكراً لطلبك! 🎉';
  document.getElementById('ty-subtitle').textContent = isFree
    ? 'منتجك المجاني أُرسل على بريدك الإلكتروني. تحقق من الوارد!'
    : 'تم استلام طلبك بنجاح — ستصله تفاصيله على بريدك خلال دقيقة ⚡';

  // ── Dynamic steps based on product category ──
  const stepsList = document.getElementById('ty-steps-list');
  if(stepsList){
    const prod = curProd;
    const cat = prod ? prod.cat : '';
    let steps = [];
    if(data.code){
      // Has redeem code
      if(cat==='ps5'||cat==='ps4'||cat==='plus5'||cat==='plus4'){
        steps=[
          {n:'١',t:'<strong>انسخ الكود</strong> من الأعلى باستخدام زر النسخ'},
          {n:'٢',t:'<strong>افتح PlayStation Store</strong> على جهازك'},
          {n:'٣',t:'اختر <strong>استرداد رمز</strong> (Redeem Code) من القائمة'},
          {n:'٤',t:'<strong>الصق الكود</strong> وانتظر التحميل — جاهز! 🎮'}
        ];
      } else if(cat==='pc'){
        steps=[
          {n:'١',t:'<strong>انسخ الكود</strong> من الأعلى'},
          {n:'٢',t:'<strong>افتح Steam</strong> على الكمبيوتر'},
          {n:'٣',t:'اضغط <strong>Games → Redeem a Steam Code</strong>'},
          {n:'٤',t:'<strong>الصق الكود</strong> وحمّل اللعبة 🎮'}
        ];
      } else if(cat==='ai'){
        steps=[
          {n:'١',t:'ستصلك <strong>بيانات الحساب على بريدك</strong> فوراً'},
          {n:'٢',t:'<strong>افتح الرابط</strong> الذي وصلك في الإيميل'},
          {n:'٣',t:'<strong>سجّل دخولك</strong> بالبيانات المرسلة'},
          {n:'٤',t:'استمتع بكامل مزايا الاشتراك ✨'}
        ];
      } else {
        steps=[
          {n:'١',t:'<strong>تحقق من بريدك الإلكتروني</strong> — الكود أُرسل لك'},
          {n:'٢',t:'<strong>انسخ الكود</strong> من الأعلى أو من الإيميل'},
          {n:'٣',t:'فعّله حسب تعليمات المنتج'},
          {n:'٤',t:'في حال أي مشكلة <strong>تواصل معنا على واتساب</strong> 📱'}
        ];
      }
    } else {
      // No code yet (manual payment)
      const isPay = data.payLabel && (data.payLabel.includes('Benefit')||data.payLabel.includes('تحويل')||data.payLabel.includes('PayPal'));
      steps=[
        {n:'١',t:isPay?'<strong>أرسل إيصال الدفع</strong> على واتساب':'<strong>أكمل عملية الدفع</strong> من الرابط المفتوح'},
        {n:'٢',t:'<strong>فريقنا يراجع</strong> طلبك خلال دقائق'},
        {n:'٣',t:'ستصلك <strong>بيانات المنتج على بريدك</strong> الإلكتروني'},
        {n:'٤',t:'في حال التأخر <strong>تواصل معنا فوراً</strong> 📱'}
      ];
    }
    stepsList.innerHTML = steps.map(s=>
      `<div class="ty-step"><div class="ty-step-num">${s.n}</div><div class="ty-step-txt">${s.t}</div></div>`
    ).join('');
  }

  // ── Upsell — show 2 related products ──
  const upsellGrid = document.getElementById('ty-upsell-grid');
  if(upsellGrid && typeof products !== 'undefined'){
    const exclude = curProd ? curProd.id : null;
    const pool = products.filter(p=>p.id!==exclude && p.priceUSD>0 && p.stock!==0);
    // Pick 2: 1 same category, 1 different
    const sameCat = pool.filter(p=>curProd&&p.cat===curProd.cat);
    const diffCat = pool.filter(p=>!curProd||p.cat!==curProd.cat);
    const picks = [];
    if(sameCat.length) picks.push(sameCat[Math.floor(Math.random()*sameCat.length)]);
    if(diffCat.length) picks.push(diffCat[Math.floor(Math.random()*diffCat.length)]);
    if(picks.length < 2 && pool.length >= 2){
      pool.forEach(p=>{ if(picks.length<2 && !picks.find(x=>x.id===p.id)) picks.push(p); });
    }
    upsellGrid.innerHTML = picks.map(p=>{
      const name = lang==='ar'?p.name:(p.nameEn||p.name);
      return `<div class="ty-upsell-card" onclick="closeTYPage();setTimeout(()=>openPM(${_qid(p.id)}),400)">
        <div class="ty-upsell-icon">${p.icon||'🛍️'}</div>
        <div class="ty-upsell-name">${name}</div>
        <div class="ty-upsell-price">$${p.priceUSD.toFixed(2)}</div>
      </div>`;
    }).join('');
    if(!picks.length){
      const box = document.getElementById('ty-upsell-box');
      if(box) box.style.display='none';
    }
  }

  // ── Show page ──
  const page = document.getElementById('ty-page');
  if(page){ page.style.display='block'; void page.offsetWidth; lockScroll(); }

  // ── Confetti ──
  _launchConfetti();

  // ── Auto-account creation ──
  setTimeout(function(){
    _autoCreateAccountAfterPurchase(data);
  }, 1500);
}

function closeTYPage(){
  const page = document.getElementById('ty-page');
  if(page){
    page.style.animation = 'tyPageIn .35s reverse both';
    setTimeout(()=>{ page.style.display='none'; page.style.animation=''; unlockScroll(); },330);
  }
  // Close checkout too
  if(typeof closeCO==='function') closeCO();
}

function _launchConfetti(){
  const colors=['#f5c842','#22c55e','#a855f7','#ef4444','#3b82f6','#fff'];
  for(let i=0;i<40;i++){
    setTimeout(()=>{
      const el=document.createElement('div');
      el.className='ty-confetti';
      el.style.left=Math.random()*100+'vw';
      el.style.background=colors[Math.floor(Math.random()*colors.length)];
      el.style.width=(6+Math.random()*10)+'px';
      el.style.height=(6+Math.random()*10)+'px';
      el.style.animationDuration=(2+Math.random()*3)+'s';
      el.style.animationDelay=(Math.random()*0.5)+'s';
      document.body.appendChild(el);
      setTimeout(()=>el.remove(), 6000);
    }, i*60);
  }
}


/* ════════════════════════════════════════
   NEXTOR FX ENGINE
   ════════════════════════════════════════ */

const NX_FX_KEY = 'nx_fx_settings';
const NX_FX_DEFAULTS = {
  loader:true, cursorGlow:false, mouseTrail:false,
  animatedBg:false, floatingElements:false,
  glowCards:false, gradientBtns:false,
  ripple:true, scrollAnim:false,
  parallax:false, premiumHero:false,
  magneticBtns:false
};
var nxFX = {...NX_FX_DEFAULTS};

// Load saved settings — deferred so all functions are defined first
function _nxInitFXEngine(){
  try{
    const s=NxStore.getItem(NX_FX_KEY);
    if(s) nxFX=Object.assign({},NX_FX_DEFAULTS,JSON.parse(s));
  }catch(e){}
  _nxApplyAll();
}

function nxSaveFX(){
  try{NxStore.setItem(NX_FX_KEY,JSON.stringify(nxFX));}catch(e){}
  if(typeof window.fb_syncAllSettings==='function') window.fb_syncAllSettings();
}

function _nxApplyAll(){
  _nxApplyClass('nx-animated-bg', nxFX.animatedBg);
  _nxApplyClass('nx-glow-cards', nxFX.glowCards);
  _nxApplyClass('nx-gradient-btns', nxFX.gradientBtns);
  _nxApplyClass('nx-premium-hero', nxFX.premiumHero);
  if(nxFX.cursorGlow && !('ontouchstart' in window) && window.matchMedia('(hover:hover)').matches) _nxInitCursorGlow(); else _nxDestroyCursorGlow();
  if(nxFX.mouseTrail) _nxInitMouseTrail(); else _nxDestroyMouseTrail();
  if(nxFX.scrollAnim) _nxInitScrollAnim(); else _nxDestroyScrollAnim();
  if(nxFX.ripple) _nxInitRipple();
  if(nxFX.parallax) _nxInitParallax(); else _nxDestroyParallax();
  if(nxFX.magneticBtns) _nxInitMagnetic(); else _nxDestroyMagnetic();
  if(nxFX.floatingElements) _nxInitFloat(); else _nxDestroyFloat();
}

function nxToggleFX(key, val){
  nxFX[key]=val;
  nxSaveFX();
  _nxApplyAll();
}

function _nxApplyClass(cls, on){
  if(on) document.body.classList.add(cls);
  else   document.body.classList.remove(cls);
}

// ── LOADER ──
// Loader is handled by inline script near the loader HTML

// ── CURSOR GLOW ──
let _nxCursorActive=false;
function _nxInitCursorGlow(){
  _nxCursorActive=true;
  const glow=document.getElementById('nx-cursor-glow');
  if(!glow)return;
  glow.style.display='block';
  document.removeEventListener('mousemove',_nxMoveCursor);
  document.addEventListener('mousemove',_nxMoveCursor);
}
function _nxMoveCursor(e){
  const g=document.getElementById('nx-cursor-glow');
  if(g){g.style.left=e.clientX+'px';g.style.top=e.clientY+'px';}
}
function _nxDestroyCursorGlow(){
  _nxCursorActive=false;
  const g=document.getElementById('nx-cursor-glow');
  if(g)g.style.display='none';
  document.removeEventListener('mousemove',_nxMoveCursor);
}

// ── MOUSE TRAIL ──
let _nxTrailActive=false, _nxTrailDots=[];
function _nxInitMouseTrail(){
  _nxTrailActive=true;
  document.removeEventListener('mousemove',_nxTrailMove);
  document.addEventListener('mousemove',_nxTrailMove);
}
let _nxTrailLast=0;
function _nxTrailMove(e){
  // Throttle so dots stay sparse and premium-looking rather than a solid smear
  const now=Date.now();
  if(now-_nxTrailLast<28)return;
  _nxTrailLast=now;

  const dot=document.createElement('div');
  dot.className='nx-trail';
  dot.style.left=e.clientX+'px';
  dot.style.top=e.clientY+'px';
  // Warm multi-hue range: green (~130) -> yellow (~55) -> orange (~25)
  const hue=25+Math.random()*105;
  const size=14+Math.random()*16;
  dot.style.width=size+'px';
  dot.style.height=size+'px';
  dot.style.background='radial-gradient(circle,hsla('+hue+',95%,68%,.9) 0%,hsla('+hue+',95%,55%,.35) 55%,transparent 75%)';
  document.body.appendChild(dot);
  _nxTrailDots.push(dot);

  requestAnimationFrame(function(){
    dot.style.opacity='0';
    dot.style.transform='translate(-50%,-50%) scale(2.1)';
  });
  setTimeout(function(){
    dot.remove();
    const idx=_nxTrailDots.indexOf(dot);
    if(idx>-1)_nxTrailDots.splice(idx,1);
  },720);

  if(_nxTrailDots.length>18){
    const old=_nxTrailDots.shift();
    if(old)old.remove();
  }
}
function _nxDestroyMouseTrail(){
  _nxTrailActive=false;
  document.removeEventListener('mousemove',_nxTrailMove);
  _nxTrailDots.forEach(function(d){d.remove();});
  _nxTrailDots=[];
}

// ── SCROLL ANIMATION ──
let _nxScrollObs=null;
function _nxInitScrollAnim(){
  if(_nxScrollObs)return;
  _nxScrollObs=new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if(e.isIntersecting)e.target.classList.add('nx-scroll-visible');
    });
  },{threshold:0.08});
  document.querySelectorAll('.prod-card,.cat-card,.rev-card,.anim-in').forEach(function(el){
    el.classList.add('nx-scroll-hidden');
    _nxScrollObs.observe(el);
  });
}
function _nxDestroyScrollAnim(){
  if(_nxScrollObs){_nxScrollObs.disconnect();_nxScrollObs=null;}
  document.querySelectorAll('.nx-scroll-hidden').forEach(function(el){
    el.classList.remove('nx-scroll-hidden','nx-scroll-visible');
  });
}

// ── RIPPLE ──
function _nxInitRipple(){
  document.addEventListener('click',function(e){
    const btn=e.target.closest('button,.btn-primary,.btn-buy,.btn-to-cart,.cp-cat,.cat-card');
    if(!btn||!nxFX.ripple)return;
    const r=document.createElement('span');
    r.className='nx-ripple-wave';
    const rect=btn.getBoundingClientRect();
    const size=Math.max(rect.width,rect.height);
    r.style.width=r.style.height=size+'px';
    r.style.left=(e.clientX-rect.left-size/2)+'px';
    r.style.top=(e.clientY-rect.top-size/2)+'px';
    btn.style.position='relative';btn.style.overflow='hidden';
    btn.appendChild(r);
    setTimeout(function(){r.remove();},700);
  },true);
}

// ── PARALLAX ──
let _nxParallaxActive=false;
let _nxParallaxRegistered=false;
function _nxInitParallax(){
  _nxParallaxActive=true;
  if(!_nxParallaxRegistered){
    _nxParallaxRegistered=true;
    _nxRegisterScrollFx(_nxParallaxMove);
  }
}
function _nxParallaxMove(){
  if(!_nxParallaxActive) return;
  const hero=document.querySelector('.hero');
  if(hero){hero.style.transform='translateY('+window.scrollY*.3+'px)';}
}
function _nxDestroyParallax(){
  _nxParallaxActive=false;
  const hero=document.querySelector('.hero');
  if(hero)hero.style.transform='';
}

// ── MAGNETIC BUTTONS ──


function _nxInitMagnetic(){
  _nxDestroyMagnetic();
  document.querySelectorAll('.btn-primary,.btn-buy,.btn-complete').forEach(function(btn){
    btn.classList.add('nx-magnetic');
    btn.addEventListener('mousemove',_nxMagneticMove);
    btn.addEventListener('mouseleave',_nxMagneticLeave);
  });
}
function _nxMagneticMove(e){
  var rect=this.getBoundingClientRect();
  var x=(e.clientX-rect.left-rect.width/2)*.25;
  var y=(e.clientY-rect.top-rect.height/2)*.25;
  this.style.transform='translate('+x+'px,'+y+'px) scale(1.04)';
}
function _nxMagneticLeave(){
  this.style.transform='';
}
function _nxDestroyMagnetic(){
  document.querySelectorAll('.nx-magnetic').forEach(function(btn){
    btn.classList.remove('nx-magnetic');
    btn.removeEventListener('mousemove',_nxMagneticMove);
    btn.removeEventListener('mouseleave',_nxMagneticLeave);
    btn.style.transform='';
  });
}

// ── FLOATING ELEMENTS ──
function _nxInitFloat(){
  document.querySelectorAll('.cat-icon,.hero-badge,.hero-stat,.trust-item').forEach(function(el){
    el.classList.add('nx-float');
  });
}
function _nxDestroyFloat(){
  document.querySelectorAll('.nx-float').forEach(function(el){
    el.classList.remove('nx-float');
  });
}

// Init FX after DOM
document.addEventListener('DOMContentLoaded', function(){
  if(typeof _nxInitFXEngine==='function') _nxInitFXEngine();
});

// Re-apply scroll anim after render()
const _origRender=window.render;
window.render=function(){
  if(_origRender)_origRender.apply(this,arguments);
  if(nxFX.scrollAnim){
    setTimeout(function(){
      document.querySelectorAll('.prod-card,.cat-card').forEach(function(el){
        if(!el.classList.contains('nx-scroll-hidden')){
          el.classList.add('nx-scroll-hidden');
          if(_nxScrollObs)_nxScrollObs.observe(el);
        }
      });
    },50);
  }
};


/* ══ FX ADMIN PANEL ══ */
var NX_FX_LABELS = {
  loader:        {icon:'⏳', name:'شاشة التحميل', desc:'Loading احترافي عند فتح الموقع'},
  premiumHero:   {icon:'🌟', name:'Hero مميز', desc:'توهج وتأثيرات للقسم الرئيسي'},
  glowCards:     {icon:'✨', name:'توهج البطاقات', desc:'Glow للمنتجات والأقسام عند Hover'},
  gradientBtns:  {icon:'🎨', name:'أزرار Gradient', desc:'تدرج لوني متحرك للأزرار'},
  ripple:        {icon:'💧', name:'تأثير Ripple', desc:'موجة عند الضغط على الأزرار'},
  scrollAnim:    {icon:'📜', name:'Scroll Animation', desc:'ظهور العناصر عند النزول'},
  cursorGlow:    {icon:'🔦', name:'Cursor Glow', desc:'توهج يتبع مؤشر الماوس'},
  mouseTrail:    {icon:'🌠', name:'Mouse Trail', desc:'مسار ملون خلف الماوس'},
  animatedBg:    {icon:'🌈', name:'خلفية متحركة', desc:'Animated Gradient Background'},
  floatingElements:{icon:'🎈',name:'عناصر عائمة', desc:'Floating للأيقونات والعناوين'},
  parallax:      {icon:'🎭', name:'Parallax', desc:'تأثير العمق عند التمرير'},
  magneticBtns:  {icon:'🧲', name:'Magnetic Buttons', desc:'الأزرار تتجاوب مع الماوس'},
};

function nxInitFXAdmin(){
  var list = document.getElementById('nx-fx-list') || document.getElementById('nx-fx-grid');
  if(!list) return;
  var keys = Object.keys(NX_FX_LABELS);
  var html = '';
  keys.forEach(function(k){
    var L = NX_FX_LABELS[k];
    var on = nxFX[k];
    var border = on ? 'rgba(245,200,66,.3)' : 'rgba(255,255,255,.07)';
    var bg = on ? 'var(--gold)' : 'rgba(255,255,255,.15)';
    var left = on ? '23px' : '3px';
    html += '<div style="display:flex;align-items:center;justify-content:space-between;padding:12px 14px;background:var(--d3);border-radius:12px;border:1.5px solid '+border+';transition:border-color .2s;margin-bottom:6px" id="nx-fx-card-'+k+'">';
    html += '<div style="display:flex;align-items:center;gap:12px">';
    html += '<span style="font-size:1.4rem;width:30px;text-align:center">'+L.icon+'</span>';
    html += '<div>';
    html += '<div style="font-weight:700;font-size:.86rem">'+L.name+'</div>';
    html += '<div style="font-size:.74rem;color:var(--muted);margin-top:2px">'+L.desc+'</div>';
    html += '</div></div>';
    html += '<div onclick="nxAdminToggle(this,\''+k+'\')" id="nx-fx-tog-'+k+'"';
    html += ' style="width:46px;height:26px;border-radius:13px;background:'+bg+';position:relative;cursor:pointer;transition:background .25s;flex-shrink:0">';
    html += '<div style="width:20px;height:20px;border-radius:50%;background:#fff;position:absolute;top:3px;transition:left .25s;left:'+left+'"></div>';
    html += '</div></div>';
  });
  list.innerHTML = html;
}
function nxAdminToggle(el, key){
  // support both nxAdminToggle(key) and nxAdminToggle(el, key)
  if(typeof el === 'string'){key=el;el=null;}
  var val = !nxFX[key];
  nxToggleFX(key, val);
  var card = document.getElementById('nx-fx-card-'+key);
  var tog  = document.getElementById('nx-fx-tog-'+key);
  if(card) card.style.borderColor = val ? 'rgba(245,200,66,.3)' : 'rgba(255,255,255,.07)';
  if(tog){
    tog.style.background = val ? 'var(--gold)' : 'rgba(255,255,255,.15)';
    var dot = tog.querySelector('div');
    if(dot) dot.style.left = val ? '23px' : '3px';
  }
  if(typeof showAdminSaveToast==='function')
    showAdminSaveToast((val?'✅ ':'⬜ ')+NX_FX_LABELS[key].name+(val?' مفعّل':' موقوف'));
}

/* ── Fallback toast for non-admin pages (admin/index.html defines the full version) ── */
if(typeof showAdminSaveToast!=='function'){
  window.showAdminSaveToast=function(msg,isErr){
    var t=document.getElementById('_svt');
    if(!t){t=document.createElement('div');t.id='_svt';t.style.cssText='position:fixed;top:20px;left:50%;transform:translateX(-50%) translateY(-80px);z-index:99999;padding:10px 22px;border-radius:50px;font-size:.84rem;font-weight:700;font-family:"Cairo",sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.5);transition:transform .35s cubic-bezier(.34,1.15,.64,1),opacity .3s;opacity:0;white-space:nowrap;pointer-events:none;';document.body.appendChild(t);}
    t.textContent=msg||'✅ تم';t.style.background=isErr?'rgba(239,68,68,.95)':'rgba(34,197,94,.95)';t.style.color='#fff';
    t.style.transform='translateX(-50%) translateY(0)';t.style.opacity='1';
    clearTimeout(t._t);t._t=setTimeout(function(){t.style.transform='translateX(-50%) translateY(-80px)';t.style.opacity='0';},2500);
  };
}

function nxFXEnableAll(){
  if(!window.NX_FX_LABELS||!window.nxFX||!window.NX_FX_DEFAULTS)return;
  Object.keys(NX_FX_LABELS).forEach(function(k){nxFX[k]=true;});
  nxSaveFX();if(typeof _nxApplyAll==='function')_nxApplyAll();if(typeof nxInitFXAdmin==='function')nxInitFXAdmin();
  if(typeof showAdminSaveToast==='function')showAdminSaveToast('✅ تم تفعيل جميع المؤثرات');
}
function nxFXDisableAll(){
  if(!window.NX_FX_LABELS||!window.nxFX||!window.NX_FX_DEFAULTS)return;
  Object.keys(NX_FX_LABELS).forEach(function(k){nxFX[k]=false;});
  nxSaveFX();if(typeof _nxApplyAll==='function')_nxApplyAll();if(typeof nxInitFXAdmin==='function')nxInitFXAdmin();
  if(typeof showAdminSaveToast==='function')showAdminSaveToast('⬜ تم إيقاف جميع المؤثرات');
}

// Expose globally for HTML onclick
window.nxFXEnableAll=nxFXEnableAll;
window.nxFXDisableAll=nxFXDisableAll;
window._nxApplyAll=_nxApplyAll;
window.nxFX=nxFX;
window.NX_FX_DEFAULTS=NX_FX_DEFAULTS;
window.NX_FX_LABELS=NX_FX_LABELS;


/* ══ NEWSLETTER ADMIN BAR ══ */
function nlBarSubscribe(){
  const inp=document.getElementById('nl-bar-email');
  const msg=document.getElementById('nl-bar-msg');
  const email=(inp?.value||'').trim().toLowerCase();
  if(!email||!email.includes('@')){
    if(msg){msg.textContent='⚠️ أدخل بريداً صحيحاً';msg.style.color='var(--red)';}
    return;
  }
  if(nlSubscribers.find(s=>s.email===email)){
    if(msg){msg.textContent='✅ أنت مشترك بالفعل!';msg.style.color='var(--gold)';}
    return;
  }
  nlSubscribers.push({email,ts:Date.now()});
  try{NxStore.setItem(LS_NL,JSON.stringify(nlSubscribers));}catch(e){}
  if(inp)inp.value='';
  if(msg){msg.textContent='🎉 تم الاشتراك بنجاح!';msg.style.color='var(--grn)';}
  setTimeout(()=>{
    const bar=document.getElementById('nl-admin-bar');
    if(bar){bar.style.transform='translateY(100%)';setTimeout(()=>bar.style.display='none',400);}
  },2000);
}

/* newsletter bar removed */


function footerNLSubscribe(){
  const inp=document.getElementById('footer-nl-email');
  const msg=document.getElementById('footer-nl-msg');
  const email=(inp?.value||'').trim().toLowerCase();
  if(!email||!email.includes('@')){
    if(msg){msg.textContent='⚠️ أدخل بريداً صحيحاً';msg.style.color='var(--red)';}
    return;
  }
  if(nlSubscribers.find(function(s){return s.email===email;})){
    if(msg){msg.textContent='✅ أنت مشترك بالفعل!';msg.style.color='var(--gold)';}
    return;
  }
  nlSubscribers.push({email:email,ts:Date.now()});
  try{NxStore.setItem(LS_NL,JSON.stringify(nlSubscribers));}catch(e){}
  if(inp)inp.value='';
  if(msg){msg.textContent='🎉 تم الاشتراك بنجاح!';msg.style.color='var(--grn)';}
}


/* ══ STORE BADGES ══ */
var storeBadges={fastDelivery:true,warranty7days:true};
(function(){try{const s=NxStore.getItem('nx_store_badges');if(s)storeBadges=Object.assign({},storeBadges,JSON.parse(s));}catch(e){}})();
function saveStoreBadges(){try{NxStore.setItem('nx_store_badges',JSON.stringify(storeBadges));}catch(e){}}
function applyStoreBadges(){
  document.querySelectorAll('[data-badge-fast]').forEach(function(el){el.style.display=storeBadges.fastDelivery?'':'none';});
  document.querySelectorAll('[data-badge-warranty]').forEach(function(el){el.style.display=storeBadges.warranty7days?'':'none';});
  document.querySelectorAll('[data-badge-sep]').forEach(function(el){el.style.display=(storeBadges.fastDelivery&&storeBadges.warranty7days)?'':'none';});
}
function toggleBadge(key){
  storeBadges[key]=!storeBadges[key];saveStoreBadges();applyStoreBadges();_updateBadgeUI();render();
  const msg=document.getElementById('badges-save-msg');if(msg){msg.textContent='✅ تم الحفظ';setTimeout(()=>msg.textContent='',2000);}
}
// _updateBadgeUI defined below (merged with badge text logic)
document.addEventListener('DOMContentLoaded',function(){applyStoreBadges();_updateBadgeUI();});


/* ══ BADGE TEXT ══ */
function saveBadgeText(){
  const fast = document.getElementById('badge-fast-text')?.value || '⚡ تسليم فوري';
  const warranty = document.getElementById('badge-warranty-text')?.value || '🛡️ ضمان 7 أيام';
  storeBadges.fastText = fast;
  storeBadges.warrantyText = warranty;
  saveStoreBadges();
  // Update all badge spans in page
  document.querySelectorAll('[data-badge-fast]').forEach(el => el.textContent = fast);
  document.querySelectorAll('[data-badge-warranty]').forEach(el => el.textContent = warranty);
}

// Load saved text on init
document.addEventListener('DOMContentLoaded', function(){
  try {
    const s = NxStore.getItem('nx_store_badges');
    if(s) {
      const data = JSON.parse(s);
      if(data.fastText) document.querySelectorAll('[data-badge-fast]').forEach(el => el.textContent = data.fastText);
      if(data.warrantyText) document.querySelectorAll('[data-badge-warranty]').forEach(el => el.textContent = data.warrantyText);
    }
  } catch(e){}
});

// _updateBadgeUI — merged toggle states + text inputs
function _updateBadgeUI(){
  // Toggle states
  ['fastDelivery','warranty7days'].forEach(function(key){
    const id=key==='fastDelivery'?'badge-fast-toggle':'badge-warranty-toggle';
    const tog=document.getElementById(id);if(!tog)return;
    const on=storeBadges[key];
    tog.style.background=on?'var(--gold)':'rgba(255,255,255,.15)';
    const dot=tog.querySelector('div');if(dot)dot.style.left=on?'25px':'3px';
  });
  // Text inputs
  const fi = document.getElementById('badge-fast-text');
  const wi = document.getElementById('badge-warranty-text');
  if(fi && storeBadges.fastText) fi.value = storeBadges.fastText;
  if(wi && storeBadges.warrantyText) wi.value = storeBadges.warrantyText;
}


/* ══ PROGRESS BAR SETTINGS ══ */
const LS_PB = 'nx_progress_bar';
var pbSettings = {show:true, steps:['السلة','الدفع','التأكيد','✅ استلام'], color:'#a855f7'};

(function(){
  try{
    const s = NxStore.getItem(LS_PB);
    if(s) pbSettings = Object.assign({}, pbSettings, JSON.parse(s));
    applyProgressBarSettings();
  }catch(e){}
})();

function applyProgressBarSettings(){
  const bar = document.getElementById('cart-progress');
  if(bar) bar.style.display = pbSettings.show ? '' : 'none';
  // Apply step labels
  const steps = pbSettings.steps || ['السلة','الدفع','التأكيد','✅ استلام'];
  for(var i=1;i<=4;i++){
    const el = document.getElementById('cp-'+i);
    if(el){
      const span = el.querySelector('span');
      if(span) span.textContent = steps[i-1] || '';
    }
  }
  // Apply color
  const color = pbSettings.color || '#a855f7';
  document.querySelectorAll('.cp-step.active .cp-num, .cp-step.done .cp-num').forEach(function(el){
    el.style.background = color;
  });
  document.querySelectorAll('.cp-line-fill').forEach(function(el){
    el.style.background = color;
  });
  // Update CSS vars
  const style = document.getElementById('pb-custom-style') || document.createElement('style');
  style.id = 'pb-custom-style';
  style.textContent = '.cp-step.active .cp-num{background:'+color+'!important;}.cp-step.done .cp-num{background:'+color+'!important;}.cp-line-fill{background:'+color+'!important;}';
  if(!document.getElementById('pb-custom-style')) document.head.appendChild(style);
}

function saveProgressBarSettings(){
  pbSettings.steps = [
    document.getElementById('pb-step1')?.value || 'السلة',
    document.getElementById('pb-step2')?.value || 'الدفع',
    document.getElementById('pb-step3')?.value || 'التأكيد',
    document.getElementById('pb-step4')?.value || '✅ استلام',
  ];
  try{NxStore.setItem(LS_PB, JSON.stringify(pbSettings));}catch(e){}
  if(typeof window.fb_syncAllSettings==='function') window.fb_syncAllSettings();
  applyProgressBarSettings();
  const msg = document.getElementById('pb-save-msg');
  if(msg){msg.textContent='✅ تم الحفظ';setTimeout(()=>msg.textContent='',2000);}
}

function setPBColor(color){
  pbSettings.color = color;
  try{NxStore.setItem(LS_PB, JSON.stringify(pbSettings));}catch(e){}
  applyProgressBarSettings();
  const custom = document.getElementById('pb-color-custom');
  if(custom) custom.value = color;
  const msg = document.getElementById('pb-save-msg');
  if(msg){msg.textContent='✅ تم تغيير اللون';setTimeout(()=>msg.textContent='',2000);}
}

function toggleProgressBar(){
  pbSettings.show = !pbSettings.show;
  try{NxStore.setItem(LS_PB, JSON.stringify(pbSettings));}catch(e){}
  applyProgressBarSettings();
  const tog = document.getElementById('pb-show-toggle');
  if(tog){
    tog.style.background = pbSettings.show ? 'var(--gold)' : 'rgba(255,255,255,.15)';
    const dot = tog.querySelector('div');
    if(dot) dot.style.left = pbSettings.show ? '23px' : '3px';
  }
}

function initProgressBarAdmin(){
  // Fill inputs with saved values
  const steps = pbSettings.steps || ['السلة','الدفع','التأكيد','✅ استلام'];
  for(var i=1;i<=4;i++){
    const inp = document.getElementById('pb-step'+i);
    if(inp) inp.value = steps[i-1] || '';
  }
  // Set toggle
  const tog = document.getElementById('pb-show-toggle');
  if(tog){
    tog.style.background = pbSettings.show ? 'var(--gold)' : 'rgba(255,255,255,.15)';
    const dot = tog.querySelector('div');
    if(dot) dot.style.left = pbSettings.show ? '23px' : '3px';
  }
  // Set color input
  const custom = document.getElementById('pb-color-custom');
  if(custom) custom.value = pbSettings.color || '#a855f7';
}


/* ══ CATEGORY BAR ADMIN ══ */
const LS_CATBAR = 'nx_catbar';
const _CAT_DEFAULTS = [
  {key:'all',      icon:'🏠', label:'الكل',           visible:true},
  {key:'streaming',icon:'🎬', label:'ستريمنج',         visible:true},
  {key:'iptv',     icon:'📺', label:'IPTV رياضي',      visible:true},
  {key:'ai',       icon:'🤖', label:'ذكاء اصطناعي',    visible:true},
  {key:'games',    icon:'🎮', label:'ألعاب',            visible:true},
  {key:'software', icon:'💻', label:'برامج',            visible:true},
  {key:'free',     icon:'🎁', label:'مجاني',            visible:true},
];
var catBarCfg = {show:true, cats: JSON.parse(JSON.stringify(_CAT_DEFAULTS))};
(function(){
  try{
    const s = NxStore.getItem(LS_CATBAR);
    if(s){ const saved=JSON.parse(s); catBarCfg=Object.assign({},catBarCfg,saved); }
  }catch(e){}
  applyAllCatBarSettings();
})();

function applyAllCatBarSettings(){
  const bar = document.getElementById('cat-progress-bar');
  if(bar) bar.style.display = catBarCfg.show ? '' : 'none';
  catBarCfg.cats.forEach(function(cat){
    const btn = document.getElementById('cpcat-'+cat.key);
    if(!btn) return;
    btn.textContent = (cat.icon||'') + ' ' + (cat.label||'');
    btn.style.display = cat.visible ? '' : 'none';
    const divider = btn.nextElementSibling;
    if(divider && divider.classList.contains('cp-cat-divider')){
      divider.style.display = cat.visible ? '' : 'none';
    }
  });
}

function saveCatBarSettings(){
  catBarCfg.cats.forEach(function(cat){
    const inp = document.getElementById('catbar-label-'+cat.key);
    const iconInp = document.getElementById('catbar-icon-'+cat.key);
    if(inp) cat.label = inp.value || cat.label;
    if(iconInp && iconInp.value.trim()) cat.icon = iconInp.value.trim();
  });
  try{NxStore.setItem(LS_CATBAR, JSON.stringify(catBarCfg));}catch(e){}
  if(typeof window.fb_syncAllSettings==='function') window.fb_syncAllSettings();
  applyAllCatBarSettings();
  const msg = document.getElementById('catbar-save-msg');
  if(msg){msg.textContent='✅ تم الحفظ';setTimeout(function(){msg.textContent='';},2000);}
}

function toggleCatBar(){
  catBarCfg.show = !catBarCfg.show;
  try{NxStore.setItem(LS_CATBAR, JSON.stringify(catBarCfg));}catch(e){}
  applyAllCatBarSettings();
  const tog = document.getElementById('catbar-show-toggle');
  if(tog){
    tog.style.background = catBarCfg.show ? 'var(--gold)' : 'rgba(255,255,255,.15)';
    const dot = tog.querySelector('div');
    if(dot) dot.style.left = catBarCfg.show ? '23px' : '3px';
  }
}

function toggleCatVisibility(key){
  const cat = catBarCfg.cats.find(function(c){return c.key===key;});
  if(!cat) return;
  cat.visible = !cat.visible;
  const tog = document.getElementById('catvis-tog-'+key);
  if(tog){
    tog.style.background = cat.visible ? 'var(--gold)' : 'rgba(255,255,255,.15)';
    const dot = tog.querySelector('div');
    if(dot) dot.style.left = cat.visible ? '21px' : '3px';
  }
  saveCatBarSettings();
}

function initCatBarAdmin(){
  var tog = document.getElementById('catbar-show-toggle');
  if(tog){
    tog.style.background = catBarCfg.show ? 'var(--gold)' : 'rgba(255,255,255,.15)';
    var dot = tog.querySelector('div');
    if(dot) dot.style.left = catBarCfg.show ? '23px' : '3px';
  }
  var container = document.getElementById('catbar-items-admin');
  if(!container) return;
  var rows = catBarCfg.cats.map(function(cat){
    var on = cat.visible;
    var row = document.createElement('div');
    row.style.cssText = 'background:var(--d3);border-radius:12px;padding:12px 14px;border:1px solid rgba(255,255,255,.07);margin-bottom:8px';
    row.innerHTML =
      '<div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">' +
        '<div>' +
          '<div style="font-size:.68rem;color:var(--muted);margin-bottom:3px">أيقونة</div>' +
          '<input id="catbar-icon-' + cat.key + '" type="text" value="' + cat.icon + '" ' +
            'style="width:54px;background:var(--d4);border:1px solid rgba(255,255,255,.1);border-radius:8px;padding:6px;color:var(--txt);font-size:1.1rem;outline:none;text-align:center;font-family:Cairo,sans-serif">' +
        '</div>' +
        '<div style="flex:1">' +
          '<div style="font-size:.68rem;color:var(--muted);margin-bottom:3px">النص في الشريط</div>' +
          '<input id="catbar-label-' + cat.key + '" type="text" value="' + cat.label + '" ' +
            'style="width:100%;background:var(--d4);border:1px solid rgba(255,255,255,.1);border-radius:8px;padding:8px 11px;color:var(--txt);font-size:1rem;outline:none;font-family:Cairo,sans-serif">' +
        '</div>' +
        '<div style="text-align:center;flex-shrink:0">' +
          '<div style="font-size:.68rem;color:var(--muted);margin-bottom:3px">إظهار</div>' +
          '<div id="catvis-tog-' + cat.key + '" ' +
            'style="width:42px;height:24px;border-radius:12px;background:' + (on ? 'var(--gold)' : 'rgba(255,255,255,.15)') + ';position:relative;cursor:pointer;transition:background .2s">' +
            '<div style="width:18px;height:18px;border-radius:50%;background:#fff;position:absolute;top:3px;transition:left .2s;left:' + (on ? '21px' : '3px') + 'px"></div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div style="font-size:.76rem;padding:5px 10px;background:rgba(245,200,66,.06);border-radius:7px;text-align:center;color:var(--gold)">' +
        'معاينة: ' + cat.icon + ' ' + cat.label +
      '</div>';

    // Add live input handlers
    var iconInp = row.querySelector('#catbar-icon-' + cat.key);
    var labelInp = row.querySelector('#catbar-label-' + cat.key);
    var togDiv = row.querySelector('#catvis-tog-' + cat.key);
    var preview = row.querySelector('div:last-child');

    function updatePreview(){
      var ic = iconInp ? iconInp.value : cat.icon;
      var lb = labelInp ? labelInp.value : cat.label;
      if(preview) preview.textContent = 'معاينة: ' + ic + ' ' + lb;
      saveCatBarSettings();
    }
    if(iconInp) iconInp.addEventListener('input', updatePreview);
    if(labelInp) labelInp.addEventListener('input', updatePreview);

    // Focus style
    [iconInp, labelInp].forEach(function(inp){
      if(!inp) return;
      inp.addEventListener('focus', function(){this.style.borderColor='rgba(245,200,66,.4)';});
      inp.addEventListener('blur', function(){this.style.borderColor='rgba(255,255,255,.1)';});
    });

    // Toggle click
    if(togDiv) togDiv.addEventListener('click', function(){toggleCatVisibility(cat.key);});

    return row;
  });

  container.innerHTML = '';
  rows.forEach(function(r){ container.appendChild(r); });
}


/* ══ SECURITY LOG ══ */
const LS_SEC_LOG = 'nx_sec_log';
const SEC_LOG_MAX = 200;

function _logSecEvent(type, detail){
  try{
    let log = [];
    try{ log = JSON.parse(NxStore.getItem(LS_SEC_LOG)||'[]'); }catch(e){}
    log.unshift({
      type: type,
      detail: detail||'',
      time: new Date().toLocaleString('ar-SA'),
      ts: Date.now()
    });
    if(log.length > SEC_LOG_MAX) log = log.slice(0, SEC_LOG_MAX);
    NxStore.setItem(LS_SEC_LOG, JSON.stringify(log));
  }catch(e){}
}

function renderSecurityLog(){
  let log = [];
  try{ log = JSON.parse(NxStore.getItem(LS_SEC_LOG)||'[]'); }catch(e){}

  // Stats
  const stats = document.getElementById('sec-log-stats');
  if(stats){
    const success = log.filter(function(e){return e.type==='login_success';}).length;
    const failed  = log.filter(function(e){return e.type==='login_fail';}).length;
    const locked  = log.filter(function(e){return e.type==='login_locked';}).length;
    stats.innerHTML = [
      {label:'دخول ناجح', val:success, color:'var(--grn)'},
      {label:'محاولة فاشلة', val:failed, color:'var(--red)'},
      {label:'قفل', val:locked, color:'var(--gold)'},
    ].map(function(s){
      return '<div style="background:var(--d3);border-radius:10px;padding:12px;text-align:center;border:1px solid rgba(255,255,255,.07)">' +
        '<div style="font-size:1.4rem;font-weight:900;color:'+s.color+'">'+s.val+'</div>' +
        '<div style="font-size:.72rem;color:var(--muted);margin-top:3px">'+s.label+'</div>' +
      '</div>';
    }).join('');
  }

  // List
  const list = document.getElementById('sec-log-list');
  if(!list) return;
  if(!log.length){
    list.innerHTML = '<div style="text-align:center;color:var(--muted);padding:30px;font-size:.84rem">لا توجد سجلات بعد</div>';
    return;
  }

  const icons = {
    login_success:'✅', login_fail:'❌', login_locked:'🔒',
    logout:'🚪', page_open:'📄', unknown:'❓'
  };
  const labels = {
    login_success:'دخول ناجح', login_fail:'محاولة فاشلة', login_locked:'حساب مقفل',
    logout:'تسجيل خروج', page_open:'فتح الصفحة', unknown:'غير معروف'
  };
  const colors = {
    login_success:'rgba(34,197,94,.15)', login_fail:'rgba(239,68,68,.15)',
    login_locked:'rgba(245,200,66,.12)', logout:'rgba(255,255,255,.05)',
    page_open:'rgba(255,255,255,.04)', unknown:'rgba(255,255,255,.04)'
  };

  list.innerHTML = log.map(function(e){
    const icon = icons[e.type]||'❓';
    const label = labels[e.type]||e.type;
    const color = colors[e.type]||'rgba(255,255,255,.04)';
    return '<div style="background:'+color+';border-radius:9px;padding:10px 13px;display:flex;align-items:center;gap:10px;border:1px solid rgba(255,255,255,.06)">' +
      '<span style="font-size:1.1rem;flex-shrink:0">'+icon+'</span>' +
      '<div style="flex:1;min-width:0">' +
        '<div style="font-size:.82rem;font-weight:600">'+label+'</div>' +
        (e.detail ? '<div style="font-size:.73rem;color:var(--muted);margin-top:2px">'+e.detail+'</div>' : '') +
      '</div>' +
      '<div style="font-size:.7rem;color:var(--muted);white-space:nowrap;flex-shrink:0">'+e.time+'</div>' +
    '</div>';
  }).join('');
}

function clearSecurityLog(){
  if(!confirm('مسح جميع السجلات؟')) return;
  try{NxStore.removeItem(LS_SEC_LOG);}catch(e){}
  renderSecurityLog();
}

// Log page open
_logSecEvent('page_open', 'فتح لوحة الإدارة');

// Hook into checkAdminPass to log events
(function(){
  var _origCheck = window.checkAdminPass;
  if(typeof _origCheck === 'function'){
    window.checkAdminPass = function(){
      // We'll log inside the promise
      _origCheck();
    };
  }
})();

/* ══ reCAPTCHA SYSTEM ══ */
const LS_RECAPTCHA = 'nx_recaptcha';
var recaptchaCfg = {enabled: true, siteKey: '6LeI2QgtAAAAACn0zbptwELjZ_7oanOCcxDfz9Wb', widgetId: null};
(function(){
  try{
    const s = NxStore.getItem(LS_RECAPTCHA);
    if(s){
      const parsed = JSON.parse(s);
      if(typeof parsed.enabled !== 'undefined') recaptchaCfg.enabled = parsed.enabled;
      if(parsed.siteKey) recaptchaCfg.siteKey = parsed.siteKey;
      if(typeof parsed.widgetId !== 'undefined') recaptchaCfg.widgetId = parsed.widgetId;
    }
  }catch(e){}
})();

// ── Admin: save settings ──
function saveRecaptchaSettings(showMsg){
  const sk = (document.getElementById('recaptcha-site-key')||{}).value||'';
  recaptchaCfg.siteKey = sk.trim();
  recaptchaCfg.enabled = !!recaptchaCfg.siteKey;
  try{ NxStore.setItem(LS_RECAPTCHA, JSON.stringify(recaptchaCfg)); }catch(e){}
  _updateRecaptchaToggleUI();
  _updateCheckoutCaptcha();
  if(recaptchaCfg.enabled && recaptchaCfg.siteKey){
    _loadRecaptchaScript(recaptchaCfg.siteKey);
  }
  if(showMsg){
    const msg = document.getElementById('recaptcha-save-msg');
    if(msg){
      msg.textContent = recaptchaCfg.siteKey ? '✅ تم الحفظ — reCAPTCHA مفعّل على نموذج الدفع' : '⚠️ أدخل Site Key';
      setTimeout(function(){ msg.textContent=''; }, 3500);
    }
  }
}

// ── Admin: toggle enable ──
function toggleRecaptcha(){
  recaptchaCfg.enabled = !recaptchaCfg.enabled;
  try{ NxStore.setItem(LS_RECAPTCHA, JSON.stringify(recaptchaCfg)); }catch(e){}
  _updateRecaptchaToggleUI();
  const wrap = document.getElementById('admin-recaptcha-wrap');
  if(wrap) wrap.style.display = recaptchaCfg.enabled ? 'flex' : 'none';
  // Show/hide widget in checkout
  _updateCheckoutCaptcha();
}

function _updateRecaptchaToggleUI(){
  const tog = document.getElementById('recaptcha-toggle');
  if(!tog) return;
  tog.style.background = recaptchaCfg.enabled ? 'var(--gold)' : 'rgba(255,255,255,.15)';
  const dot = tog.querySelector('div');
  if(dot) dot.style.left = recaptchaCfg.enabled ? '23px' : '3px';
  const sk = document.getElementById('recaptcha-site-key');
  if(sk && recaptchaCfg.siteKey) sk.value = recaptchaCfg.siteKey;
}

function initRecaptchaAdmin(){
  _updateRecaptchaToggleUI();
}

// ── Load reCAPTCHA v3 script (invisible, score-based) ──
function _loadRecaptchaScript(siteKey){
  if(!siteKey) return;
  if(document.querySelector('script[src*="recaptcha/api.js"]')) { _recaptchaV3Ready = true; return; }
  const script = document.createElement('script');
  script.src = 'https://www.google.com/recaptcha/api.js?render=' + encodeURIComponent(siteKey);
  script.async = true;
  script.defer = true;
  script.onload = function(){ _recaptchaV3Ready = true; };
  document.head.appendChild(script);
}
var _recaptchaV3Ready = false;
var _lastCaptchaToken = '';

// ── v3 لا يحتاج widget مرئي — نبقي الدالة كتوافق خلفي بدون تنفيذ شيء ──
window._onRecaptchaLoad = function(){ _recaptchaV3Ready = true; };

function _renderCheckoutCaptcha(){
  // v3 صامت بالكامل، ما فيه مربع اختيار يُعرض
  const wrap = document.getElementById('co-recaptcha-wrap');
  if(wrap) wrap.style.display = 'none';
}

function _updateCheckoutCaptcha(){
  const wrap = document.getElementById('co-recaptcha-wrap');
  if(wrap) wrap.style.display = 'none'; // v3 صامت، بدون واجهة
  if(recaptchaCfg.enabled && recaptchaCfg.siteKey && typeof grecaptcha === 'undefined'){
    _loadRecaptchaScript(recaptchaCfg.siteKey);
  }
}

// ── Verify captcha before order (v3: تنفيذ صامت + تحقق سيرفري حقيقي) ──
async function _verifyCaptchaV3(action){
  if(!recaptchaCfg.enabled || !recaptchaCfg.siteKey) return true; // الكابتشا مو مفعّلة إدارياً = يمر
  try{
    if(typeof grecaptcha === 'undefined' || !grecaptcha.execute){
      _loadRecaptchaScript(recaptchaCfg.siteKey);
      return true; // السكربت لسا ما تحمّل — نسمح بالمرور بدل ما نعلّق العميل (fail-open خفيف)
    }
    _lastCaptchaToken = await grecaptcha.execute(recaptchaCfg.siteKey, {action: action || 'checkout'});
    if(!_lastCaptchaToken) return true; // تعذر الحصول على توكن — لا نمنع البيع لخلل بالمتصفح
    // تحقق سيرفري حقيقي من الدرجة (نفس منطق recaptcha-verify.js المستخدم بـ paypal-create-order)
    const resp = await fetch('/.netlify/functions/verify-captcha', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ token: _lastCaptchaToken, action: action || 'checkout' })
    });
    const data = await resp.json().catch(()=>({ok:true}));
    if(data && data.ok === false){
      const err = document.getElementById('co-recaptcha-error');
      if(err) err.style.display = 'block';
      return false;
    }
    return true;
  }catch(e){
    console.warn('reCAPTCHA v3 error:', e.message);
    return true; // خطأ بالتحقق نفسه (مو بالنتيجة) — ما نوقف البيع لأجله
  }
}

// ── Verify captcha before order ── (deprecated v2 — تبقى للتوافق الخلفي فقط)
function _verifyCaptcha(){ return true; }

// ── Reset captcha after order ──
// ── Reset captcha (v3 لا يحتاج تصفير — كل استدعاء execute() ينتج توكن جديد تلقائياً) ──
function _resetCaptcha(){ /* no-op مع v3 */ }

document.addEventListener('DOMContentLoaded', function(){
  _updateRecaptchaToggleUI();
  if(recaptchaCfg.enabled && recaptchaCfg.siteKey){
    _loadRecaptchaScript(recaptchaCfg.siteKey);
  }
});


/* ══ WA CHAT POPUP ══ */
var _waOpen = false;

function waToggle(){ _waOpen ? waClose() : waOpen(); }

function waOpen(){
  _waOpen = true;
  var pop = document.getElementById('wa-popup');
  var bg  = document.getElementById('wa-bg');
  var btn = document.getElementById('wa-btn');
  var notif = document.getElementById('wa-notif');

  // Show popup
  if(pop){ pop.classList.remove('wa-closing'); pop.classList.add('wa-open'); }
  if(bg) { bg.classList.remove('wa-closing');  bg.classList.add('wa-open'); }

  // Keep button fully visible when popup open
  if(notif) notif.style.display = 'none';
}

function waClose(){
  _waOpen = false;
  var pop   = document.getElementById('wa-popup');
  var bg    = document.getElementById('wa-bg');
  var btn   = document.getElementById('wa-btn');
  var notif = document.getElementById('wa-notif');

  // Animate popup out
  if(pop){
    pop.classList.remove('wa-open');
    pop.classList.add('wa-closing');
    setTimeout(function(){
      pop.classList.remove('wa-closing');
      pop.style.display = 'none';
      setTimeout(function(){ pop.style.display = ''; }, 50);
    }, 360);
  }

  // Fade out backdrop
  if(bg){
    bg.classList.add('wa-closing');
    setTimeout(function(){ bg.classList.remove('wa-open','wa-closing'); }, 330);
  }

  // Button icon: switch back to 💬
  if(icon){
    icon.style.transform = 'rotate(-180deg) scale(.5)';
    icon.style.opacity = '0';
    setTimeout(function(){
      icon.textContent = '💬';
      icon.style.transform = 'rotate(0) scale(1)';
      icon.style.opacity = '1';
    }, 150);
  }
}

function waMsg(msg){
  window.open('https://wa.me/97333507769?text=' + encodeURIComponent(msg), '_blank');
}


/* ══════════════════════════════════════
   SALES BOOSTERS
══════════════════════════════════════ */

/* ── 1. Exit Intent — DISABLED ── */
(function(){
  return; // Exit intent popup disabled
  var _shown = false;
  var _dismissed = false;
  try{ if(sessionStorage.getItem('exit_shown')) _dismissed = true; }catch(e){}

  document.addEventListener('mouseleave', function(e){
    if(e.clientY <= 0 && !_shown && !_dismissed){
      setTimeout(function(){
        var pop = document.getElementById('exit-popup');
        if(pop){ pop.classList.add('open'); _shown = true; }
        try{ sessionStorage.setItem('exit_shown','1'); }catch(e){}
      }, 300);
    }
  });

  // Mobile: show after 40s of inactivity
  var _mobileTimer;
  function resetMobileTimer(){
    clearTimeout(_mobileTimer);
    _mobileTimer = setTimeout(function(){
      if(!_shown && !_dismissed){
        var pop = document.getElementById('exit-popup');
        if(pop){ pop.classList.add('open'); _shown = true; }
        try{ sessionStorage.setItem('exit_shown','1'); }catch(e){}
      }
    }, 40000);
  }
  ['touchstart','scroll'].forEach(function(ev){
    document.addEventListener(ev, resetMobileTimer, {passive:true});
  });
  resetMobileTimer();
})();

function closeExitPopup(){
  var pop = document.getElementById('exit-popup');
  if(!pop) return;
  pop.classList.add('closing');
  setTimeout(function(){ pop.classList.remove('open','closing'); }, 290);
}

function claimExitOffer(){
  var email = (document.getElementById('exit-email')||{}).value||'';
  var msg = document.getElementById('exit-msg');
  if(!email || !email.includes('@')){
    if(msg){ msg.style.color='var(--red)'; msg.textContent='أدخل بريداً إلكترونياً صحيحاً'; }
    return;
  }
  // Save subscriber
  try{
    var subs = JSON.parse(NxStore.getItem('nlSubscribers')||'[]');
    if(!subs.find(function(s){return s.email===email;})){
      subs.push({email:email, date:new Date().toLocaleDateString('ar-SA'), source:'exit_popup'});
      NxStore.setItem('nlSubscribers', JSON.stringify(subs));
    }
  }catch(e){}
  // Generate coupon code
  var code = 'NEXTOR10';
  if(msg){ msg.style.color='var(--grn)'; msg.textContent='✅ كودك: ' + code + ' — وفّر 10% على طلبك!'; }
  setTimeout(closeExitPopup, 3000);
}

/* ── 2. Sticky CTA ── */
(function(){
  var _hidden = false;
  try{ if(NxStore.getItem('sticky_hidden')) _hidden = true; }catch(e){}
  if(_hidden) return;

  var shown = false;
  _nxRegisterScrollFx(function(){
    var hero = document.querySelector('.hero');
    if(!hero) return;
    var heroBottom = hero.getBoundingClientRect().bottom;
    var cta = document.getElementById('sticky-cta');
    if(!cta) return;
    if(heroBottom < 0 && !shown){
      shown = true;
      cta.classList.add('show');
    } else if(heroBottom >= 0 && shown){
      shown = false;
      cta.classList.remove('show');
    }
  });
})();

function hideStickyCtaForever(){
  var cta = document.getElementById('sticky-cta');
  if(cta){ cta.classList.add('hiding'); setTimeout(function(){ cta.classList.remove('show','hiding'); },400); }
  try{ NxStore.setItem('sticky_hidden','1'); }catch(e){}
}


/* ── 4. Scarcity: show low-stock on cards ── */
(function(){
  document.addEventListener('DOMContentLoaded', function(){
    // Add "باقي X فقط" to random cards dynamically
    function addScarcity(){
      var cards = document.querySelectorAll('.prod-card');
      cards.forEach(function(card){
        if(card.querySelector('.scarcity-badge')) return;
        if(Math.random() > 0.4) return; // show on ~60% of cards
        var stock = Math.floor(Math.random() * 5) + 1;
        var badge = document.createElement('div');
        badge.className = 'scarcity-badge';
        badge.style.cssText = 'position:absolute;bottom:8px;left:8px;background:rgba(239,68,68,.15);border:1px solid rgba(239,68,68,.3);color:var(--red);font-size:.67rem;font-weight:700;padding:3px 8px;border-radius:6px;z-index:2';
        badge.textContent = '🔥 باقي ' + stock + ' فقط';
        card.style.position = 'relative';
        card.appendChild(badge);
      });
    }
    setTimeout(addScarcity, 800);
    // Re-apply after renders
    var _origRender = window.render;
    if(typeof _origRender === 'function'){
      window.render = function(){ _origRender(); setTimeout(addScarcity, 300); };
    }
  });
})();

/* ── 5. Urgency: update countdown text ── */
(function(){
  var urgencyTexts = [
    '⚡ تسليم خلال دقائق',
    '🔥 طلبات كثيرة الآن',
    '⏰ سعر محدود الوقت',
    '✅ متاح الآن — اطلب قبل النفاد',
  ];
  var hero = document.querySelector('.hero-badge');
  if(hero){
    var i = 0;
    setInterval(function(){
      i = (i+1) % urgencyTexts.length;
      hero.style.opacity = '0';
      setTimeout(function(){ hero.textContent = urgencyTexts[i]; hero.style.opacity='1'; }, 300);
    }, 4000);
    hero.style.transition = 'opacity .3s';
  }
})();


/* ══ ADMIN SECURITY LAYER 2 ══ */

// Session expiry — auto logout after 2 hours
(function(){
  var SESSION_DURATION = 2 * 60 * 60 * 1000; // 2 hours
  function checkSessionExpiry(){
    try{
      var loginTime = parseInt(sessionStorage.getItem('nx_adm_time')||'0');
      if(loginTime && Date.now() - loginTime > SESSION_DURATION){
        sessionStorage.removeItem('nx_adm');
        sessionStorage.removeItem('nx_adm_time');
        var btn = document.getElementById('btn-admin-nav');
        if(btn){ btn.classList.remove('visible'); btn.style.display='none'; }
        var ov = document.getElementById('admin-ov');
        if(ov) ov.classList.remove('open');
        showToast('⏰ انتهت جلسة الإدارة — أعد الدخول');
      }
    }catch(e){}
  }
  setInterval(checkSessionExpiry, 60000); // check every minute
  checkSessionExpiry();
})();

// Save login timestamp
var _origCheckAdminPass2 = checkAdminPass;
checkAdminPass = function(){
  _origCheckAdminPass2();
  setTimeout(function(){
    try{
      if(sessionStorage.getItem('nx_adm')==='1'){
        sessionStorage.setItem('nx_adm_time', Date.now().toString());
      }
    }catch(e){}
  }, 500);
};

// Honeypot: hide admin elements from devtools inspection
(function(){
  // Obfuscate admin trigger - remove onclick attributes from footer lock
  // and replace with event listener (harder to find in source)
  document.addEventListener('DOMContentLoaded', function(){
    var lock = document.getElementById('footer-admin-lock');
    if(lock){
      var orig = lock.getAttribute('onclick');
      if(orig){
        lock.removeAttribute('onclick');
        lock.addEventListener('click', function(){ openAdmin(); });
      }
    }
  });
})();

// 🔥 Firebase loaded via firebase.js (type="module")
// See firebase.js for all fb_ functions

// ══════════════════════════════════════════
// 🤖 AI CUSTOM REPLIES ADMIN — نكستور
// ══════════════════════════════════════════
var _aiReplies = [];
var _AI_REPLIES_KEY = 'nx_ai_custom_replies';
var _currentAiPriority = 1;

function _loadAiReplies(){
  try{ return JSON.parse(NxStore.getItem(_AI_REPLIES_KEY)||'[]'); }catch(e){ return []; }
}
function _saveAiReplies(arr){
  NxStore.setItem(_AI_REPLIES_KEY, JSON.stringify(arr));
  _aiReplies = arr;
  // 🔥 Sync to Firebase
  if(typeof window.fb_saveAiReplies==='function'){
    window.fb_saveAiReplies(arr).catch(()=>{});
  }
}
(function(){ _aiReplies = _loadAiReplies(); })();

// ── ADMIN INIT ──
function initAiRepliesAdmin(){
  _aiReplies = _loadAiReplies();
  renderAiReplies();
  updateAiStats();
}

// ── SET PRIORITY ──
function setAiPriority(p){
  _currentAiPriority = p;
  [1,2,3].forEach(function(n){
    var btn = document.getElementById('ai-pri-'+n);
    if(!btn) return;
    if(n === p){
      btn.style.borderColor = 'var(--gold)';
      btn.style.background = 'rgba(245,200,66,.15)';
      btn.style.color = 'var(--gold)';
    } else {
      btn.style.borderColor = 'rgba(255,255,255,.1)';
      btn.style.background = 'var(--d4)';
      btn.style.color = 'var(--muted)';
    }
  });
}

// ── ADD REPLY ──
function addAiReply(){
  var kwEl = document.getElementById('ai-kw-inp');
  var repEl = document.getElementById('ai-reply-inp');
  if(!kwEl || !repEl) return;
  var kw = kwEl.value.trim();
  var reply = repEl.value.trim();
  if(!kw || !reply){ showToast('⚠️ أدخل الكلمات المفتاحية والرد'); return; }
  var entry = {
    id: Date.now(),
    keywords: kw.split(',').map(function(s){ return s.trim().toLowerCase(); }).filter(Boolean),
    keywordsRaw: kw,
    reply: reply,
    priority: _currentAiPriority || 1,
    active: true,
    createdAt: new Date().toLocaleDateString('ar-BH')
  };
  _aiReplies.unshift(entry);
  _aiReplies.sort(function(a,b){ return (a.priority||2)-(b.priority||2); });
  _saveAiReplies(_aiReplies);
  kwEl.value = '';
  repEl.value = '';
  setAiPriority(1);
  var msg = document.getElementById('ai-save-msg');
  if(msg){ msg.textContent='✅ تم الحفظ بنجاح'; setTimeout(function(){ msg.textContent=''; }, 2500); }
  renderAiReplies();
  updateAiStats();
}

// ── CLEAR FORM ──
function clearAiForm(){
  var kw = document.getElementById('ai-kw-inp');
  var rep = document.getElementById('ai-reply-inp');
  if(kw) kw.value='';
  if(rep) rep.value='';
  setAiPriority(1);
}

// ── DELETE ──
function deleteAiReply(id){
  if(!confirm('هل تريد حذف هذا الرد؟')) return;
  _aiReplies = _aiReplies.filter(function(r){ return r.id !== id; });
  _saveAiReplies(_aiReplies);
  renderAiReplies();
  updateAiStats();
}

// ── TOGGLE ACTIVE ──
function toggleAiReply(id){
  _aiReplies = _aiReplies.map(function(r){
    if(r.id === id) r.active = !r.active;
    return r;
  });
  _saveAiReplies(_aiReplies);
  renderAiReplies();
  updateAiStats();
}

// ── OPEN EDIT ──
function openAiEdit(id){
  var r = _aiReplies.find(function(x){ return x.id === id; });
  if(!r) return;
  document.getElementById('ai-edit-id').value = r.id;
  document.getElementById('ai-edit-kw').value = r.keywordsRaw || r.keywords.join(', ');
  document.getElementById('ai-edit-reply').value = r.reply;
  document.getElementById('ai-edit-modal').style.display = 'block';
}

// ── SAVE EDIT ──
function saveAiEdit(){
  var id = parseInt(document.getElementById('ai-edit-id').value);
  var kw = document.getElementById('ai-edit-kw').value.trim();
  var reply = document.getElementById('ai-edit-reply').value.trim();
  if(!kw || !reply){ showToast('⚠️ الحقول مطلوبة'); return; }
  _aiReplies = _aiReplies.map(function(r){
    if(r.id === id){
      r.keywords = kw.split(',').map(function(s){ return s.trim().toLowerCase(); }).filter(Boolean);
      r.keywordsRaw = kw;
      r.reply = reply;
    }
    return r;
  });
  _saveAiReplies(_aiReplies);
  closeAiEdit();
  renderAiReplies();
  showToast('✅ تم التعديل');
}

// ── CLOSE EDIT ──
function closeAiEdit(){
  var m = document.getElementById('ai-edit-modal');
  if(m) m.style.display = 'none';
}

// ── RENDER LIST ──
function renderAiReplies(){
  var list = document.getElementById('ai-replies-list');
  var cnt = document.getElementById('ai-replies-count');
  if(!list) return;

  var search = (document.getElementById('ai-search-inp')||{}).value||'';
  var filter = (document.getElementById('ai-filter-sel')||{}).value||'all';
  
  var filtered = _aiReplies.filter(function(r){
    if(search){
      var s = search.toLowerCase();
      if(!r.keywordsRaw.toLowerCase().includes(s) && !r.reply.toLowerCase().includes(s)) return false;
    }
    if(filter === 'active' && !r.active) return false;
    if(filter === 'inactive' && r.active) return false;
    if(filter === 'high' && r.priority !== 1) return false;
    return true;
  });

  var active = _aiReplies.filter(function(r){ return r.active; }).length;
  if(cnt) cnt.textContent = _aiReplies.length + ' رد (' + active + ' مفعّل)';

  if(!filtered.length){
    list.innerHTML = '<div style="text-align:center;color:var(--muted);font-size:.82rem;padding:30px 20px"><div style="font-size:2rem;margin-bottom:8px">💬</div>'
      + (search || filter !== 'all' ? 'لا توجد نتائج مطابقة 🔍' : 'لا توجد ردود مخصصة بعد<br><span style="font-size:.75rem">أضف ردك الأول من الأعلى 👆</span>')
      + '</div>';
    return;
  }

  var priColors = {1:'#ef4444',2:'#f5c842',3:'#4ade80'};
  var priLabels = {1:'🔴 عالية',2:'🟡 متوسطة',3:'🟢 عادية'};

  list.innerHTML = filtered.map(function(r){
    var priColor = priColors[r.priority||2];
    return '<div style="background:var(--d3);border:1px solid rgba(255,255,255,'+(r.active?'.12':'.05')+');border-radius:14px;padding:14px 16px;transition:all .2s;'+(r.active?'':'opacity:.55')+'">'
      + '<div style="display:flex;align-items:flex-start;gap:10px">'
      + '<div style="flex:1;min-width:0">'
      // Priority badge
      + '<div style="display:flex;align-items:center;gap:6px;margin-bottom:8px">'
      + '<span style="background:rgba(255,255,255,.07);border-radius:6px;padding:2px 8px;font-size:.68rem;color:'+priColor+';font-weight:700">'+(priLabels[r.priority||2]||'')+'</span>'
      + '<span style="font-size:.68rem;color:var(--muted)">'+r.createdAt+'</span>'
      + '</div>'
      // Keywords
      + '<div style="font-size:.72rem;color:var(--muted);margin-bottom:5px">🔑 الكلمات المفتاحية:</div>'
      + '<div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:10px">'
      + r.keywords.map(function(k){ return '<span style="background:rgba(245,200,66,.12);color:var(--gold);font-size:.7rem;padding:2px 9px;border-radius:20px;font-weight:700">'+k+'</span>'; }).join('')
      + '</div>'
      // Reply preview
      + '<div style="font-size:.72rem;color:var(--muted);margin-bottom:4px">💬 الرد:</div>'
      + '<div style="font-size:.82rem;color:var(--txt);white-space:pre-wrap;line-height:1.6;background:rgba(0,0,0,.2);border-radius:8px;padding:8px 10px">'+r.reply.substring(0,120)+(r.reply.length>120?'...':'')+'</div>'
      + '</div>'
      // Actions
      + '<div style="display:flex;flex-direction:column;gap:6px;flex-shrink:0">'
      + '<button onclick="toggleAiReply('+r.id+')" style="background:'+(r.active?'rgba(34,197,94,.15)':'rgba(255,255,255,.07)')+';border:1px solid '+(r.active?'rgba(34,197,94,.4)':'rgba(255,255,255,.1)')+';color:'+(r.active?'var(--grn)':'var(--muted)')+';padding:5px 10px;border-radius:8px;font-size:.72rem;font-weight:700;cursor:pointer;font-family:\'Cairo\',sans-serif;white-space:nowrap">'+(r.active?'✅ مفعّل':'⏸️ موقوف')+'</button>'
      + '<button onclick="openAiEdit('+r.id+')" style="background:rgba(124,58,237,.1);border:1px solid rgba(124,58,237,.3);color:var(--ac2);padding:5px 10px;border-radius:8px;font-size:.72rem;font-weight:700;cursor:pointer;font-family:\'Cairo\',sans-serif">✏️ تعديل</button>'
      + '<button onclick="deleteAiReply('+r.id+')" style="background:rgba(239,68,68,.1);border:1px solid rgba(239,68,68,.3);color:var(--red);padding:5px 10px;border-radius:8px;font-size:.72rem;font-weight:700;cursor:pointer;font-family:\'Cairo\',sans-serif">🗑️ حذف</button>'
      + '</div>'
      + '</div>'
      + '</div>';
  }).join('');
}

// ── STATS ──
function updateAiStats(){
  var total = document.getElementById('ai-stat-total');
  var activeEl = document.getElementById('ai-stat-active');
  if(total) total.textContent = _aiReplies.length;
  if(activeEl) activeEl.textContent = _aiReplies.filter(function(r){ return r.active; }).length;
}

// ── EXPORT ──
function exportAiReplies(){
  var data = JSON.stringify(_aiReplies, null, 2);
  var blob = new Blob([data], {type:'application/json'});
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url; a.download = 'nextor-ai-replies.json'; a.click();
  URL.revokeObjectURL(url);
}

// ── IMPORT ──
function importAiRepliesBtn(){
  document.getElementById('ai-import-file').click();
}
function importAiRepliesFile(input){
  var file = input.files[0];
  if(!file) return;
  var reader = new FileReader();
  reader.onload = function(e){
    try{
      var arr = JSON.parse(e.target.result);
      if(!Array.isArray(arr)) throw new Error('invalid');
      _saveAiReplies(arr);
      renderAiReplies();
      updateAiStats();
      showToast('✅ تم الاستيراد: '+arr.length+' رد');
    }catch(ex){ showToast('❌ ملف غير صالح'); }
  };
  reader.readAsText(file);
  input.value = '';
}

// ── TEST FROM ADMIN ──
function testAiReply(){
  var inp = document.getElementById('ai-test-inp');
  var res = document.getElementById('ai-test-result');
  if(!inp || !res) return;
  var text = inp.value.trim();
  if(!text) return;
  var reply = nxSmartReply(text, window.products||[]);
  res.style.display = 'block';
  res.innerHTML = '<b style="color:var(--muted);font-size:.75rem">سؤال:</b> <span style="color:var(--txt)">'+text+'</span><br><b style="color:var(--gold);font-size:.75rem">الرد:</b><br><span style="color:var(--txt)">'+reply+'</span>';
}
function quickTestAi(q){
  var inp = document.getElementById('ai-test-inp');
  if(inp) inp.value = q;
  testAiReply();
}


// ══════════════════════════════════════════
// 🤖 AI CHATBOT CORE — نكستور
// ══════════════════════════════════════════
var _nxChatOpen = false;
var _nxChatHistory = [];
var _nxPendingActions = null;   // الأفعال المعلّقة بانتظار تأكيد العميل (add_to_cart وغيرها)
var _nxPendingCardEl = null;    // عنصر بطاقة التأكيد المعروضة حالياً بالشات
var NX_CHAT_HISTORY_KEY = 'nx_ai_chat_history';

function _nxLoadChatHistory(){
  try{
    var saved = NxStore.getJSON(NX_CHAT_HISTORY_KEY, []);
    if(Array.isArray(saved) && saved.length) _nxChatHistory = saved;
  }catch(e){}
}
function _nxSaveChatHistory(){
  try{ NxStore.setJSON(NX_CHAT_HISTORY_KEY, _nxChatHistory.slice(-40)); }catch(e){}
}
_nxLoadChatHistory();
if(window.NxStore) NxStore.onReady(_nxLoadChatHistory);
var _nxViewedProds = [];
var _nxRecsShown = false;
var _nxTypingEl = null;

function nxToggleChat(){
  nxChatOpen();
}

function nxWelcome(){
  var msgs = document.getElementById('nx-chat-msgs');
  if(!msgs) return;

  // Message 1: Greeting
  var d1 = document.createElement('div');
  d1.className = 'nx-msg bot';
  d1.style.whiteSpace = 'pre-wrap';
  d1.textContent = 'أهلاً! 👋 أنا مساعد نكستور الذكي\nكيف أقدر أساعدك اليوم؟';
  msgs.appendChild(d1);

  // Message 2: Quick buttons — after short delay
  setTimeout(function(){
    var msgs2 = document.getElementById('nx-chat-msgs');
    if(!msgs2) return;

    var d2 = document.createElement('div');
    d2.className = 'nx-msg bot';
    d2.style.whiteSpace = 'pre-wrap';
    d2.style.display = 'flex';
    d2.style.flexDirection = 'column';
    d2.style.gap = '6px';

    var lbl = document.createElement('span');
    lbl.textContent = 'إليك بعض الأسئلة الشائعة:';
    d2.appendChild(lbl);

    var questions = [
      'ما هي المنتجات المتاحة؟',
      'ما هو الضمان؟',
      'كيف أدفع؟',
      'كم وقت التسليم؟',
      'هل يوجد خصم؟'
    ];

    var btns = document.createElement('div');
    btns.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin-top:4px;';
    questions.forEach(function(q){
      var b = document.createElement('button');
      b.style.cssText = 'background:rgba(245,200,66,.15);border:1px solid rgba(245,200,66,.4);color:#f5c842;border-radius:20px;padding:6px 12px;font-size:.75rem;cursor:pointer;font-family:"Cairo",sans-serif;white-space:normal;word-break:break-word;transition:all .2s;';
      b.textContent = q;
      b.onclick = function(){ nxHandleInput(q); };
      btns.appendChild(b);
    });
    d2.appendChild(btns);
    msgs2.appendChild(d2);
    msgs2.scrollTop = msgs2.scrollHeight;
  }, 400);
}

function nxAddMsg(role, text, quickBtns){
  var msgs = document.getElementById('nx-chat-msgs');
  if(!msgs) return;
  var div = document.createElement('div');
  div.className = 'nx-msg ' + role;
  div.style.whiteSpace = 'pre-wrap';
  div.textContent = text;
  if(quickBtns && quickBtns.length){
    var btns = document.createElement('div');
    btns.className = 'nx-quick-btns';
    quickBtns.forEach(function(q){
      var b = document.createElement('button');
      b.className = 'nx-quick-btn';
      b.textContent = q;
      b.onclick = function(){ nxHandleInput(q); };
      btns.appendChild(b);
    });
    div.appendChild(btns);
  }
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
  if(role === 'user'){ _nxChatHistory.push({role:'user', content:text}); _nxSaveChatHistory(); }
  return div;
}

function nxShowTyping(){
  var msgs = document.getElementById('nx-chat-msgs');
  if(!msgs) return;
  var div = document.createElement('div');
  div.className = 'nx-msg typing';
  div.innerHTML = '<div class="nx-typing-dots"><span></span><span></span><span></span></div>';
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
  _nxTypingEl = div;
}

function nxHideTyping(){
  if(_nxTypingEl){ _nxTypingEl.remove(); _nxTypingEl = null; }
}

function nxSend(){
  var inp = document.getElementById('nx-inp');
  if(!inp) return;
  var text = inp.value.trim();
  if(!text) return;
  inp.value = '';
  nxHandleInput(text);
}

async function _nxGetStoreContext(){
  var prods = (window.products || []).filter(function(p){ return p && !p.hidden; });
  // نضيف وصف مختصر (desc) عشان الذكاء الاصطناعي يقدر يجاوب أسئلة دقيقة عن
  // التوافق/التفاصيل بدون رحلة أداة إضافية — نقصّه لأقل من 70 حرف لكل منتج
  // عشان ما يكبّر الطلب وهو يشمل حتى 40 منتج بكل رسالة.
  var mini = prods.slice(0, 40).map(function(p){
    var d = (p.desc || '').slice(0, 70);
    return { id: p.id, name: p.name, nameEn: p.nameEn, priceUSD: p.priceUSD, price: p.price, currency: p.currency, cat: p.cat || p.category, desc: d };
  });

  // ── سياق العميل الشخصي: يساعد الذكاء الاصطناعي على ردود أكثر دقة وتخصيصاً ──
  var byId = {};
  prods.forEach(function(p){ byId[String(p.id)] = p; });
  function idsToNames(ids){
    return (ids || []).map(function(id){ var p = byId[String(id)]; return p ? p.name : null; }).filter(Boolean).slice(-8);
  }

  // ملف XP الحالي (مستوى/نقاط/عدد مشتريات) — لتخصيص نبرة وتوصيات المساعد
  // حسب فئة العميل (جديد، متوسط، VIP) بدون أي بيانات حساسة إضافية.
  var xpProfile = null;
  try{
    if(typeof window.xpGetCurrentUserData === 'function'){
      var xd = await window.xpGetCurrentUserData();
      if(xd) xpProfile = { level: xd.level || 1, xp: xd.xp || 0, purchaseCount: xd.purchaseCount || 0 };
    }
  }catch(e){ /* تجاهل بصمت — التخصيص اختياري وما يوقف الشات لو فشل */ }

  var customer = {
    recentlyViewed: idsToNames(typeof recentlyViewed !== 'undefined' ? recentlyViewed : []),
    wishlist: idsToNames(typeof wishlist !== 'undefined' ? Array.from(wishlist) : []),
    cartItems: (typeof cart !== 'undefined' ? cart : []).map(function(c){ var p = byId[String(c.id)]; return p ? p.name : null; }).filter(Boolean),
    xpProfile: xpProfile
  };

  return {
    products: mini,
    customer: customer,
    store: {
      currency: (typeof window.currency !== 'undefined' ? window.currency : 'USD'),
      delivery: 'تسليم فوري بعد الدفع',
      warranty: 'ضمان ذهبي 7 أيام',
      support: 'واتساب + إيميل (حسب بيانات المتجر)',
    }
  };
}

async function _nxAskAI(message){
  var ctrl = new AbortController();
  var t = setTimeout(function(){ try{ ctrl.abort(); }catch(e){} }, 15000);
  try{
    var history = _nxChatHistory.slice(-10).map(function(item){
      return { role: item.role === 'assistant' ? 'assistant' : 'user', content: String(item.content || '') };
    });
    var storeContext = await _nxGetStoreContext();
    var endpoints = ['/.netlify/functions/ai', '/api/ai'];
    for(var i = 0; i < endpoints.length; i++){
      try{
        var res = await fetch(endpoints[i], {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: message, history: history, context: storeContext }),
          signal: ctrl.signal
        });
        if(!res.ok) continue;
        var data = await res.json().catch(function(){ return null; });
        if(data && data.answer) return { answer: String(data.answer).trim(), model: data.model || null, actions: Array.isArray(data.actions) ? data.actions : null };
      }catch(e){
        // try next endpoint
      }
    }
    return null;
  }catch(e){
    return null;
  }finally{
    clearTimeout(t);
  }
}

// ══════════════════════════════════════════
// 🤖 تنفيذ أفعال المساعد الذكي (add_to_cart, remove_from_cart...)
// ───────────────────────────────────────────
// كل الأفعال اللي تغيّر السلة/المفضلة/تنقل للدفع تمر هنا فقط بعد ما
// يضغط العميل "تأكيد" بالشات — أبداً ما تُنفَّذ تلقائياً من رد الموديل.
// ══════════════════════════════════════════
function _nxFindProductById(pid){
  var prods = window.products || [];
  var target = String(pid).trim();
  // 1) تطابق تام على id (الحالة الصحيحة المتوقعة)
  var byId = prods.find(function(p){ return String(p.id) === target; });
  if(byId) return byId;
  // 2) fallback: الموديل أحياناً يرجّع اسم المنتج بدل رقم id رغم التعليمات —
  // نطابق بالاسم (عربي/إنجليزي) عشان الفعل يشتغل صح بدل ما يفشل بصمت
  var targetLower = target.toLowerCase();
  var byName = prods.find(function(p){
    return (p.name && p.name.trim().toLowerCase() === targetLower) ||
           (p.nameEn && p.nameEn.trim().toLowerCase() === targetLower);
  });
  if(byName) return byName;
  // 3) مطابقة جزئية أخيرة (احتواء نصي بالاتجاهين)
  return prods.find(function(p){
    return (p.name && (p.name.toLowerCase().includes(targetLower) || targetLower.includes(p.name.toLowerCase()))) ||
           (p.nameEn && (p.nameEn.toLowerCase().includes(targetLower) || targetLower.includes(p.nameEn.toLowerCase())));
  }) || null;
}

// ── يكتشف لو رسالة العميل رد تأكيد ("نعم"/"لا") بدل ضغط الزر فعلياً ──
function _nxNormalizeArabic(s){
  return String(s||'').trim().toLowerCase().replace(/[،,.!؟?~`٫]/g,'').replace(/\s+/g,' ');
}
var _NX_YES_WORDS = ['نعم','ايوه','إيوه','ايوة','اي','آي','اه','آه','ايه','إيه','اجل','أجل','اكيد','أكيد','تمام','موافق','تأكيد','أكد','ok','okay','yes','yep','yeah','sure','confirm'];
var _NX_NO_WORDS  = ['لا','لأ','لأه','نو','no','nope','cancel','الغاء','إلغاء','كنسل'];
function _nxDetectConfirmIntent(text){
  var norm = _nxNormalizeArabic(text);
  if(!norm) return null;
  var words = norm.split(' ').filter(Boolean);
  if(words.length > 4) return null; // رسالة طويلة = موضوع جديد مو رد تأكيد قصير
  var hasNo  = words.some(function(w){ return _NX_NO_WORDS.indexOf(w)  !== -1; });
  var hasYes = words.some(function(w){ return _NX_YES_WORDS.indexOf(w) !== -1; });
  if(hasNo)  return 'no';
  if(hasYes) return 'yes';
  return null;
}
function _nxDismissPendingCard(){
  if(_nxPendingCardEl){
    var btns = _nxPendingCardEl.querySelectorAll('button');
    btns.forEach(function(b){ b.disabled = true; });
  }
  _nxPendingCardEl = null;
}

function _nxLogAgentAction(action, result){
  try{
    fetch('/.netlify/functions/log-agent-action', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: action.type, productId: action.productId, qty: action.qty, delta: action.delta, ok: result.ok }),
    }).catch(function(){}); // fire-and-forget — التسجيل ما يوقف تجربة العميل أبداً لو فشل
  }catch(e){}
}

function _nxExecuteAgentAction(action){
  // ⚠️ مهم: نبحث عن المنتج بالقيمة الخام كما وصلت (قد تكون رقم id أو حتى
  // اسم المنتج لو الموديل ما التزم بالتعليمات) *قبل* أي تحويل لرقم — تحويل
  // نص مثل "PS5 - GTA V" إلى Number() ينتج NaN ويكسر البحث بالاسم كلياً.
  var prod = action.productId != null ? _nxFindProductById(action.productId) : null;
  var pid = prod ? prod.id : (action.productId != null ? Number(action.productId) : null);
  try{
    switch(action.type){
      case 'add_to_cart': {
        if(!prod) return { ok:false, msg:'⚠️ ما لقيت هذا المنتج بالضبط، جرّب تحدد اسمه من صفحة المنتج مباشرة' };
        var qty = Math.max(1, Number(action.qty) || 1);
        for(var i=0;i<qty;i++){ if(typeof addById==='function') addById(pid); }
        return { ok:true, msg:'✅ ضفت '+prod.name+' للسلة' };
      }
      case 'remove_from_cart': {
        if(!prod) return { ok:false, msg:'⚠️ ما لقيت هذا المنتج بالسلة' };
        if(typeof rmCart==='function') rmCart(pid);
        return { ok:true, msg:'✅ حذفت '+prod.name+' من السلة' };
      }
      case 'change_quantity': {
        if(!prod) return { ok:false, msg:'⚠️ ما لقيت هذا المنتج بالسلة' };
        if(typeof chgQty==='function') chgQty(pid, Number(action.delta)||0);
        return { ok:true, msg:'✅ تم تحديث كمية '+prod.name };
      }
      case 'add_to_wishlist': {
        if(!prod) return { ok:false, msg:'⚠️ ما لقيت هذا المنتج بالضبط' };
        if(typeof wishlist!=='undefined' && wishlist.has && wishlist.has(pid)){
          return { ok:true, msg:'👍 '+prod.name+' موجود بمفضلتك أصلاً' };
        }
        if(typeof toggleWish==='function') toggleWish(pid);
        return { ok:true, msg:'✅ ضفت '+prod.name+' لمفضلتك' };
      }
      case 'go_to_checkout': {
        if(typeof checkoutFromCart==='function') checkoutFromCart();
        return { ok:true, msg:'🚀 يالله ع الدفع!' };
      }
      case 'apply_coupon': {
        var code = String(action.code || '').trim().toUpperCase();
        if(!code) return { ok:false, msg:'⚠️ ما وضحت كود الخصم' };
        // لو العميل بصفحة الدفع فعلاً (coApplyPromo موجودة هناك بس) نطبّقه فوراً
        if(typeof coApplyPromo === 'function' && document.getElementById('co-promo')){
          document.getElementById('co-promo').value = code;
          coApplyPromo();
          if(typeof _coDiscount !== 'undefined' && _coDiscount > 0){
            return { ok:true, msg:'✅ تم تطبيق كود '+code+' — خصم '+_coDiscount+'%' };
          }
          var msgEl = document.getElementById('co-promo-msg');
          return { ok:false, msg: (msgEl && msgEl.textContent) ? msgEl.textContent : '⚠️ الكود غير صالح' };
        }
        // مو بصفحة الدفع الآن — نحفظ الكود ليُطبَّق تلقائياً أول ما يفتح صفحة الدفع
        try{ NxStore.setItem('nx_pending_coupon', code); }catch(e){}
        return { ok:true, msg:'✅ حفظت كود '+code+' — بينطبق تلقائياً أول ما توصل صفحة الدفع' };
      }
      default:
        return { ok:false, msg:'⚠️ إجراء غير مدعوم' };
    }
  }catch(e){
    return { ok:false, msg:'⚠️ صار خطأ أثناء التنفيذ' };
  }
}

function _nxRenderActionCard(msgs, actions){
  // go_to_checkout ينقل الصفحة فوراً — لازم ينفّذ آخر شي دايماً حتى لو
  // الموديل رجّعه أول بالترتيب، وإلا أفعال ثانية بنفس الدفعة (مثل تطبيق
  // كوبون) ما تكمل قبل ما تتغير الصفحة.
  actions = actions.slice().sort(function(a,b){
    return (a.type==='go_to_checkout'?1:0) - (b.type==='go_to_checkout'?1:0);
  });

  var card = document.createElement('div');
  card.className = 'nx-msg bot nx-act-card';
  var btnRow = document.createElement('div');
  btnRow.className = 'nx-quick-btns';

  var confirmBtn = document.createElement('button');
  confirmBtn.className = 'nx-quick-btn nx-act-btn-confirm';
  confirmBtn.textContent = '✅ تأكيد';
  var cancelBtn = document.createElement('button');
  cancelBtn.className = 'nx-quick-btn nx-act-btn-cancel';
  cancelBtn.textContent = '✖ إلغاء';

  confirmBtn.onclick = function(){
    confirmBtn.disabled = true; cancelBtn.disabled = true;
    if(_nxPendingCardEl === card){ _nxPendingActions = null; _nxPendingCardEl = null; }
    var results = actions.map(function(action){
      var r = _nxExecuteAgentAction(action);
      _nxLogAgentAction(action, r);
      return r;
    });
    var summary = results.map(function(r){ return r.msg; }).join('\n');
    card.remove();
    nxAddMsg('bot', summary);
    _nxChatHistory.push({role:'assistant', content:summary});
    _nxSaveChatHistory();
  };
  cancelBtn.onclick = function(){
    confirmBtn.disabled = true; cancelBtn.disabled = true;
    if(_nxPendingCardEl === card){ _nxPendingActions = null; _nxPendingCardEl = null; }
    card.remove();
    nxAddMsg('bot', 'تمام، ما سويت شي 👍');
  };

  btnRow.appendChild(confirmBtn);
  btnRow.appendChild(cancelBtn);
  card.appendChild(btnRow);
  msgs.appendChild(card);
  msgs.scrollTop = msgs.scrollHeight;

  // نسجّل هذي كأحدث بطاقة معلّقة — لو وصلت بطاقة جديدة قبل ما يردّ العميل
  // على القديمة، القديمة تُعتبر متجاوَزة تلقائياً (نظام "آخر سؤال يفوز")
  _nxDismissPendingCard();
  _nxPendingActions = actions;
  _nxPendingCardEl = card;
}

async function nxHandleInput(text){
  nxAddMsg('user', text);
  _nxChatHistory.push({role:'user', content:text});
  _nxSaveChatHistory();

  // ── فيه فعل معلّق ينتظر تأكيد، ورد العميل جا كنص عادي ("نعم"/"لا") بدل
  // ما يضغط الزر؟ ننفّذ القرار هنا فوراً بدل ما نبعت الرسالة للذكاء
  // الاصطناعي من جديد — كان هذا يسبب تكرار نفس سؤال التأكيد بلا نهاية،
  // لأن الموديل يشوف "نعم" برد جديد فيحاول يستدعي نفس الأداة من جديد. ──
  if(_nxPendingActions && _nxPendingActions.length){
    var intent = _nxDetectConfirmIntent(text);
    if(intent === 'yes' || intent === 'no'){
      var pending = _nxPendingActions;
      _nxDismissPendingCard();
      _nxPendingActions = null;
      var reply2;
      if(intent === 'yes'){
        var results = pending.map(function(action){
          var r = _nxExecuteAgentAction(action);
          _nxLogAgentAction(action, r);
          return r;
        });
        reply2 = results.map(function(r){ return r.msg; }).join('\n');
      } else {
        reply2 = 'تمام، ما سويت شي 👍';
      }
      nxAddMsg('bot', reply2);
      _nxChatHistory.push({role:'assistant', content:reply2});
      _nxSaveChatHistory();
      return;
    }
    // رد غير واضح (مو نعم ولا لا) — نعتبر إنه تجاوز السؤال وانتقل لموضوع
    // جديد، ننظف الفعل المعلّق ونكمل بمسار الذكاء الاصطناعي العادي بالأسفل
    _nxDismissPendingCard();
    _nxPendingActions = null;
  }

  nxShowTyping();
  var prods = window.products || [];
  var aiResult = await _nxAskAI(text);
  nxHideTyping();
  var reply;
  if(aiResult && aiResult.answer){
    reply = aiResult.answer;
    // Show model badge quietly in console
    if(aiResult.model) console.log('[نكستور AI] model:', aiResult.model);
  } else {
    reply = nxSmartReply(text, prods);
  }
  nxAddMsg('bot', reply);
  _nxChatHistory.push({role:'assistant', content:reply});
  _nxSaveChatHistory();

  // فيه أفعال تحتاج تأكيد (سلة/مفضلة/دفع) — نعرض بطاقة تأكيد ولا ننفّذ شي تلقائياً
  if(aiResult && aiResult.actions && aiResult.actions.length){
    var msgsEl = document.getElementById('nx-chat-msgs');
    if(msgsEl) _nxRenderActionCard(msgsEl, aiResult.actions);
  }
}

// ── Smart Recommendations Widget ──
async function nxGetRecommendations(opts){
  opts = opts || {};
  var allProds = window.products || [];
  var byId = {}; allProds.forEach(function(p){ byId[String(p.id)] = p; });
  var cartProds = (typeof cart !== 'undefined' ? cart : []).map(function(c){ return byId[String(c.id)]; }).filter(Boolean);
  var wishProds = (typeof wishlist !== 'undefined' ? Array.from(wishlist) : []).map(function(id){ return byId[String(id)]; }).filter(Boolean);
  var payload = {
    currentProduct: opts.product || null,
    products: allProds.slice(0, 50),
    cartItems: (opts.cartItems || cartProds).slice(0, 10),
    wishlist: wishProds.slice(0, 10),
    viewHistory: opts.viewHistory || (_nxViewedProds || []).slice(-5),
    searchHistory: opts.searchHistory || (typeof nxGetBehaviorContext === 'function' ? nxGetBehaviorContext().searchHistory : []),
    userQuery: opts.query || (typeof nxGetBehaviorContext === 'function' ? nxGetBehaviorContext().lastSearch : ''),
  };
  var endpoints = ['/.netlify/functions/recommendations', '/api/recommendations'];
  for(var i = 0; i < endpoints.length; i++){
    try{
      var res = await fetch(endpoints[i], {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if(!res.ok) continue;
      var data = await res.json();
      if(data && data.recommendations) return data.recommendations;
    }catch(e){
      // جرّب النقطة التالية
    }
  }
  return null;
}

function nxRenderRecsWidget(container, recs){
  if(!container || !recs || !recs.length) return;
  container.innerHTML = '';
  var title = document.createElement('div');
  title.className = 'nx-recs-title';
  title.textContent = '🤖 قد يعجبك أيضاً';
  container.appendChild(title);
  var grid = document.createElement('div');
  grid.className = 'nx-recs-grid';
  recs.forEach(function(p){
    var card = document.createElement('div');
    card.className = 'nx-rec-card';
    var price = p.priceUSD ? '$'+p.priceUSD : (p.price ? p.price+(p.currency||'') : '');
    card.innerHTML = '<div class="nx-rec-name">'+p.name+'</div>'
      +(price ? '<div class="nx-rec-price">'+price+'</div>' : '')
      +(p.aiReason ? '<div class="nx-rec-reason">'+p.aiReason+'</div>' : '');
    card.onclick = function(){
      if(p.id && typeof addToCart === 'function') addToCart(p.id);
      else if(p.name) window.location.href = 'products.html';
    };
    grid.appendChild(card);
  });
  container.appendChild(grid);
  container.style.display = 'block';
}

async function renderHomeRecommendations(){
  var sec = document.getElementById('home-recs-sec');
  var grid = document.getElementById('home-recs-grid');
  var note = document.getElementById('home-recs-note');
  if(!sec || !grid) return;
  var prods = window.products || [];
  if(!prods.length){ sec.style.display='none'; return; }
  var recs = null;
  if(typeof nxGetRecommendations === 'function'){
    try{
      recs = await nxGetRecommendations({
        currentProduct: null,
        products: prods.slice(0,40),
        cartItems: cart.slice(0,10),
        viewHistory: recentlyViewed.slice(-5),
        searchHistory: nxSearchHistory.slice(0,5),
        query: nxSearchHistory[0] || ''
      });
    }catch(e){ recs = null; }
  }
  if(!recs || !recs.length){
    recs = prods.filter(function(p){ return !p.hidden; }).slice(0,6);
    if(note) note.textContent = 'منتجات مميزة لك بناءً على أفضل العروض لدينا.';
  } else {
    if(note) note.textContent = 'هذه التوصيات مُحدثة لك بناءً على تصفحك وعمليات البحث السابقة.';
  }
  grid.innerHTML = recs.map(function(p){ return cardHTML(p); }).join('');
  sec.style.display = 'block';
  setTimeout(observeAnimIn, 80);
}

// Keep checkout summary in sync with email
try{
  document.addEventListener('input', function(e){
    if(e && e.target && e.target.id === 'co-email'){
      const sumEmail=document.getElementById('co-sum-email');
      if(sumEmail) sumEmail.textContent = (e.target.value || '—').trim() || '—';
    }
    if(e && e.target && e.target.id === 'co-phone'){
      const sumPhone=document.getElementById('co-sum-phone');
      if(sumPhone) sumPhone.textContent = (e.target.value || '—').trim() || '—';
    }
  }, true);
}catch(e){}

// (removed auto-init for checkout.html)

// ══════════════════════════════════════════
// 🤖 nxSmartReply — 26 موضوع
// ══════════════════════════════════════════
function _nxSmartReplyCore(text, prods){
  var q = text.toLowerCase().trim();

  /* 1 ── تحية ── */
  if(/هلا|مرحب|السلام|اهلين|صباح|مساء|^hi$|^hello$|^هاي$|^hey$/.test(q)){
    return 'أهلاً وسهلاً! 👋😊\nأنا مساعد نكستور الذكي — هنا لمساعدتك.\n\nأستطيع مساعدتك في:\n🛍️ المنتجات والأسعار\n💳 طرق الدفع\n⚡ التسليم والضمان\n🎁 العروض والكوبونات\n🔍 تتبع طلبك\n\nاسألني أي شيء! 😊';
  }

  /* 2 ── قائمة المنتجات ── */
  if(/منتج|متاح|عندك|تبيع|اشتراك|ايش|ماذا|what.*have|كل.*شي|قائمة/.test(q)){
    if(prods.length){
      var lines = prods.filter(function(p){return !p.hidden;}).slice(0,14).map(function(p){
        var price = p.price ? p.price+(p.currency||'') : (p.priceUSD ? '$'+p.priceUSD : '');
        return '• '+p.name+(price?' — '+price:'');
      }).join('\n');
      return '🛍️ منتجاتنا المتاحة:\n\n'+lines+'\n\n✅ جميعها بضمان ذهبي 7 أيام\n⚡ تسليم فوري بعد الدفع\n\nأي منتج يهمك؟ 😊';
    }
    return '🛍️ لدينا أفضل الاشتراكات الرقمية:\n\n🎬 Netflix & Disney+\n🎵 Spotify Premium\n🤖 ChatGPT Plus & Gemini\n🎮 PS Plus & ألعاب PS4/PS5\n🎨 Adobe Creative Cloud\n🔒 VPN Premium\n💻 ألعاب PC / Steam\n📺 Shahid & OSN\n\n✅ ضمان ذهبي 7 أيام\n⚡ تسليم فوري\n\nتصفح المتجر للأسعار 👆';
  }

  /* 3 ── سعر عام ── */
  if(/سعر|بكم|كم.*ثمن|price|تكلف|غالي|رخيص|كم.*اشتراك/.test(q)){
    var match = prods.find(function(p){
      return p.name && q.split(' ').some(function(w){ return w.length>2 && p.name.toLowerCase().includes(w); });
    });
    if(match){
      var pr = match.price ? match.price+(match.currency||'') : (match.priceUSD ? '$'+match.priceUSD : 'تواصل معنا');
      return '💰 '+match.name+'\nالسعر: '+pr+'\n\n✅ تسليم فوري بعد الدفع\n🛡️ ضمان ذهبي 7 أيام\n\nهل تريد إتمام الطلب؟ 😊';
    }
    var list = prods.filter(function(p){return (p.price||p.priceUSD)&&!p.hidden;}).slice(0,7).map(function(p){
      return '• '+p.name+': '+(p.price?p.price+(p.currency||''):('$'+p.priceUSD));
    }).join('\n');
    return list ? '💰 أسعارنا التنافسية:\n\n'+list+'\n\nتصفح المتجر لرؤية الجميع 👆' : 'تصفح المتجر أعلاه لرؤية كل الأسعار 👆';
  }

  /* 4 ── Netflix ── */
  if(/نتفليكس|netflix/.test(q)){
    var prod = prods.find(function(x){return x.name&&x.name.toLowerCase().includes('netflix');});
    if(prod){
      var pr = prod.price?prod.price+(prod.currency||''):(prod.priceUSD?'$'+prod.priceUSD:'');
      return '🎬 '+prod.name+(pr?' — '+pr:'')+'\n'+(prod.desc||'أحدث المسلسلات والأفلام بجودة 4K!')+'\n\n✅ تسليم فوري ⚡\n🛡️ ضمان ذهبي 7 أيام';
    }
    return '🎬 نعم لدينا Netflix!\nتصفح المتجر للسعر والتفاصيل 👆';
  }

  /* 5 ── Spotify ── */
  if(/سبوتيفاي|spotify|موسيق|اغاني|بودكاست/.test(q)){
    var prod = prods.find(function(x){return x.name&&x.name.toLowerCase().includes('spotify');});
    if(prod){
      var pr = prod.price?prod.price+(prod.currency||''):(prod.priceUSD?'$'+prod.priceUSD:'');
      return '🎵 '+prod.name+(pr?' — '+pr:'')+'\nملايين الأغاني بدون إعلانات وجودة عالية!\n✅ تسليم فوري ⚡\n🛡️ ضمان 7 أيام';
    }
    return '🎵 نعم لدينا Spotify Premium!\nتصفح المتجر 👆';
  }

  /* 6 ── ChatGPT ── */
  if(/chatgpt|شات.*جي|gpt-4|gpt4|openai/.test(q)){
    var prod = prods.find(function(x){return x.name&&(x.name.toLowerCase().includes('chatgpt')||x.name.toLowerCase().includes('gpt'));});
    if(prod){
      var pr = prod.price?prod.price+(prod.currency||''):(prod.priceUSD?'$'+prod.priceUSD:'');
      return '🤖 '+prod.name+(pr?' — '+pr:'')+'\nوصول كامل لـ GPT-4o بدون قيود!\n✅ تسليم فوري ⚡\n🛡️ ضمان 7 أيام';
    }
    return '🤖 نعم لدينا ChatGPT Plus!\nتصفح المتجر 👆';
  }

  /* 7 ── ذكاء اصطناعي عام ── */
  if(/ذكاء اصطناعي|ai tool|midjourney|gemini|claude|copilot|perplexity|ai اشتراك/.test(q)){
    var aiProds = prods.filter(function(p){return p.cat==='ai'||p.category==='ai';});
    if(aiProds.length){
      var lines = aiProds.map(function(p){
        var pr = p.price?p.price+(p.currency||''):(p.priceUSD?'$'+p.priceUSD:'');
        return '• '+p.name+(pr?' — '+pr:'');
      }).join('\n');
      return '🤖 أدوات الذكاء الاصطناعي لدينا:\n\n'+lines+'\n\n✅ تسليم فوري ⚡\n🛡️ ضمان 7 أيام';
    }
    return '🤖 لدينا أشهر أدوات الذكاء الاصطناعي!\nتصفح قسم الذكاء الاصطناعي في المتجر 👆';
  }

  /* 8 ── PlayStation ── */
  if(/ps plus|بلايستيشن|playstation|ps4|ps5|psn/.test(q)){
    var prod = prods.find(function(x){return x.name&&(x.name.toLowerCase().includes('ps')||x.name.toLowerCase().includes('play'));});
    if(prod){
      var pr = prod.price?prod.price+(prod.currency||''):(prod.priceUSD?'$'+prod.priceUSD:'');
      return '🎮 '+prod.name+(pr?' — '+pr:'')+'\n✅ تسليم فوري ⚡\n🛡️ ضمان 7 أيام';
    }
    return '🎮 نعم لدينا PS Plus وألعاب PS4/PS5!\nتصفح المتجر 👆';
  }

  /* 9 ── ألعاب PC / Steam ── */
  if(/steam|ستيم|pc.*game|لعبة.*pc|لعبة.*كمبيوتر|xbox|ايكس بوكس/.test(q)){
    var prod = prods.find(function(x){return x.name&&(x.name.toLowerCase().includes('steam')||x.name.toLowerCase().includes('xbox'));});
    if(prod){
      var pr = prod.price?prod.price+(prod.currency||''):(prod.priceUSD?'$'+prod.priceUSD:'');
      return '💻 '+prod.name+(pr?' — '+pr:'')+'\n✅ تسليم فوري ⚡\n🛡️ ضمان 7 أيام';
    }
    return '💻 نعم لدينا ألعاب Steam و Xbox!\nتصفح المتجر 👆';
  }

  /* 10 ── VPN ── */
  if(/vpn|في بي ان|خصوصية|حجب|حماية.*شبكة/.test(q)){
    var prod = prods.find(function(x){return x.name&&x.name.toLowerCase().includes('vpn');});
    if(prod){
      var pr = prod.price?prod.price+(prod.currency||''):(prod.priceUSD?'$'+prod.priceUSD:'');
      return '🔒 '+prod.name+(pr?' — '+pr:'')+'\nخصوصية كاملة وحماية فائقة!\n✅ تسليم فوري ⚡\n🛡️ ضمان 7 أيام';
    }
    return '🔒 نعم لدينا VPN Premium!\nتصفح المتجر 👆';
  }

  /* 11 ── Adobe ── */
  if(/adobe|فوتوشوب|photoshop|illustrator|premiere|تصميم.*احتراف/.test(q)){
    var prod = prods.find(function(x){return x.name&&x.name.toLowerCase().includes('adobe');});
    if(prod){
      var pr = prod.price?prod.price+(prod.currency||''):(prod.priceUSD?'$'+prod.priceUSD:'');
      return '🎨 '+prod.name+(pr?' — '+pr:'')+'\nفوتوشوب، إليستريتور، Premiere وأكثر من 20 تطبيق!\n✅ تسليم فوري ⚡\n🛡️ ضمان 7 أيام';
    }
    return '🎨 نعم لدينا Adobe Creative Cloud!\nتصفح المتجر 👆';
  }

  /* 12 ── Shahid & OSN ── */
  if(/شاهد|shahid|osn|bein|بي.*ان|مشاهدة|محتوى عربي/.test(q)){
    var prod = prods.find(function(x){return x.name&&(x.name.toLowerCase().includes('shahid')||x.name.toLowerCase().includes('osn'));});
    if(prod){
      var pr = prod.price?prod.price+(prod.currency||''):(prod.priceUSD?'$'+prod.priceUSD:'');
      return '📺 '+prod.name+(pr?' — '+pr:'')+'\nأفضل المحتوى العربي والمسلسلات!\n✅ تسليم فوري ⚡';
    }
    return '📺 نعم لدينا Shahid وباقات المحتوى العربي!\nتصفح المتجر 👆';
  }

  /* 13 ── Disney+ ── */
  if(/disney|ديزني|marvel|ماريفل|star wars/.test(q)){
    var prod = prods.find(function(x){return x.name&&x.name.toLowerCase().includes('disney');});
    if(prod){
      var pr = prod.price?prod.price+(prod.currency||''):(prod.priceUSD?'$'+prod.priceUSD:'');
      return '🏰 '+prod.name+(pr?' — '+pr:'')+'\nMarvel، Star Wars، Disney وأكثر!\n✅ تسليم فوري ⚡';
    }
    return '🏰 نعم لدينا Disney+!\nتصفح المتجر 👆';
  }

  /* 14 ── Canva ── */
  if(/canva|كانفا|تصميم سهل|قوالب/.test(q)){
    var prod = prods.find(function(x){return x.name&&x.name.toLowerCase().includes('canva');});
    if(prod){
      var pr = prod.price?prod.price+(prod.currency||''):(prod.priceUSD?'$'+prod.priceUSD:'');
      return '🎨 '+prod.name+(pr?' — '+pr:'')+'\nآلاف القوالب الاحترافية بسهولة!\n✅ تسليم فوري ⚡';
    }
    return '🎨 نعم لدينا Canva Pro!\nتصفح المتجر 👆';
  }

  /* 15 ── ما هو الضمان؟ ── */
  if(/ضمان|استرجاع|مرتجع|ما اشتغل|ما شتغل|مشكلة.*كود|يعمل|معطل|خطأ/.test(q)){
    return '🛡️ ضماننا الذهبي — 7 أيام كاملة!\n\n✅ الكود لا يعمل؟ نستبدله فوراً بدون أسئلة\n✅ غير راضٍ؟ نرد مبلغك كاملاً\n✅ مشكلة تقنية؟ ندعمك حتى تُحل\n\n📱 تواصل فوري على واتساب:\n97333507769\n\nنحن هنا لك دائماً 😊';
  }

  /* 16 ── التسليم ── */
  if(/تسليم|متى|استلام|كم.*وقت|انتظار|فوري|سرعة.*تسليم/.test(q)){
    return '⚡ التسليم فوري 100%!\n\nبعد تأكيد الدفع:\n📧 الكود يصل على بريدك فوراً\n📱 أو واتساب إذا طلبت\n\n⏱️ في الغالب أقل من دقيقتين\n🌙 نعمل 24/7 بدون توقف\n\nلا انتظار، لا تأخير! 🚀';
  }

  /* 17 ── طرق الدفع ── */
  if(/دفع|أدفع|ادفع|benefit|paypal|فيزا|visa|mastercard|بطاقة|تحويل.*بنكي|payment/.test(q)){
    return '💳 طرق الدفع المتاحة:\n\n🇧🇭 Benefit Pay — الأسرع للبحرين ⭐\n💳 Visa / Mastercard\n🅿️ PayPal — الدولي\n🏦 تحويل بنكي\n\nخطوات بسيطة:\n1️⃣ اختر المنتج\n2️⃣ ادفع\n3️⃣ أرسل الإيصال على واتساب\n4️⃣ تصلك الكود فوراً ⚡\n\nواتساب: 97333507769';
  }

  /* 18 ── كوبون وخصم ── */
  if(/خصم|كوبون|كود.*خصم|coupon|تخفيض|discount|offer|عرض.*خاص/.test(q)){
    return '🎁 الخصومات والكوبونات:\n\n✅ أسعارنا أقل من السوق دائماً\n✅ كوبونات خاصة للعملاء المميزين\n✅ عروض موسمية دورية\n\n💡 لديك كود خصم؟ أدخله عند الدفع مباشرةً!\n\n📱 تواصل معنا للحصول على أفضل عرض:\nواتساب: 97333507769';
  }

  /* 19 ── تتبع الطلب ── */
  if(/تتبع|رقم.*طلب|طلبي|أين.*طلب|order|استفسار.*طلب/.test(q)){
    return '🔍 لتتبع طلبك:\n\n1️⃣ اضغط على "تتبع طلبك" في القائمة\n2️⃣ أدخل رقم الطلب أو رقم Benefit\n\nأو تواصل معنا مباشرةً:\n📱 واتساب: 97333507769\n\nنرد خلال دقائق ⚡';
  }

  /* 20 ── كيف أشتري ── */
  if(/كيف اشتري|كيف أشتري|طريقة الشراء|خطوات الشراء|اشرح.*شراء/.test(q)){
    return '🛒 الشراء بسيط جداً:\n\n1️⃣ تصفح المتجر واختر المنتج\n2️⃣ اضغط "اشتري الآن"\n3️⃣ أدخل بريدك الإلكتروني\n4️⃣ اختر طريقة الدفع\n5️⃣ أرسل إيصال الدفع على واتساب\n6️⃣ تصلك الكود فوراً ⚡\n\nأي منتج يهمك؟ 😊';
  }

  /* 21 ── حساب / تسجيل ── */
  if(/حساب|تسجيل|سجل|اشتراك.*حساب|account|login|دخول/.test(q)){
    return '👤 الحسابات في نكستور:\n\n✅ يمكنك الشراء بدون حساب\n✅ أو سجّل حساباً للاستفادة من:\n   • متابعة طلباتك\n   • قائمة المفضلة\n   • رابط إحالة خاص (خصم 5% لأصدقائك)\n\nاضغط على أيقونة الشخص في الأعلى للتسجيل 👆';
  }

  /* 22 ── الفرق بين الخطط ── */
  if(/فرق|خطة|plan|أفضل|premium.*vs|مقارنة|أختار/.test(q)){
    return '🤔 تحتار بين الخطط؟\n\nنصيحتي:\n• Netflix: خطة Premium للعائلة أفضل قيمة 🎬\n• Spotify: Premium أفضل للموسيقى النقية 🎵\n• PS Plus: Extra للألعاب، Deluxe للكلاسيكيات 🎮\n• ChatGPT: Plus لـ GPT-4o الكامل 🤖\n• Adobe: Creative Cloud الكاملة للمحترفين 🎨\n\n📱 تواصل معنا وسنساعدك تختار الأنسب:\nواتساب: 97333507769';
  }

  /* 23 ── هدية / إهداء ── */
  if(/هدية|أهدي|هداء|gift|كهدية|لشخص ثاني/.test(q)){
    return '🎁 هدايا رقمية رائعة!\n\nنعم يمكنك شراء اشتراك كهدية لشخص آخر:\n✅ أخبرنا ببريد الشخص المهدى إليه\n✅ نرسل الكود له مباشرةً\n✅ جميع المنتجات صالحة كهدية\n\n📱 تواصل معنا لترتيب الهدية:\nواتساب: 97333507769';
  }

  /* 24 ── الأمان والثقة ── */
  if(/آمن|ثقة|نصب|احتيال|مضمون|موثوق|شرعي|سرق/.test(q)){
    return '🔐 نكستور — متجر موثوق 100%!\n\n✅ موقع رسمي: nextorstore.netlify.app\n✅ واتساب رسمي: 97333507769\n✅ إنستغرام: @nextorsto\n✅ ضمان ذهبي 7 أيام لكل الطلبات\n✅ مئات العملاء الراضين\n\n🛡️ ندفع أموالك أو نستبدل المنتج إذا حدث أي مشكلة\n\nلا تتردد في التواصل معنا! 💬';
  }

  /* 25 ── التواصل ── */
  if(/تواصل|واتساب|whatsapp|هاتف|انستغرام|instagram|اتصل|contact/.test(q)){
    return '📱 تواصل مع نكستور:\n\n💬 واتساب: 97333507769 (الأسرع ⚡)\n📸 إنستغرام: @nextorsto\n🎵 تيك توك: @nextor.store\n🌐 الموقع: nextorstore.netlify.app\n\n⏰ نرد خلال دقائق\n🌙 متاحون 24/7';
  }

  /* 26 ── شكر / تقييم ── */
  if(/شكر|ثانكس|thanks|ممتاز|حلو|كويس|عظيم|تقييم|satisfied|راضي/.test(q)){
    return 'يسعدنا إنك راضٍ! 😊🌟\nشكرك يحفزنا نكون أفضل دائماً!\n\n⭐ لو حابب تدعمنا:\nشارك المتجر مع أصدقائك 🙏\n\n🛡️ ضمان ذهبي 7 أيام على كل طلباتك\nنحن هنا لك دائماً 💙';
  }

  /* افتراضي ── */
  var names = prods.filter(function(p){return !p.hidden;}).slice(0,4).map(function(p){return p.name;}).join('، ');
  return 'شكراً لسؤالك 😊\n\n'+(names?'أبرز منتجاتنا: '+names+' وأكثر!\n\n':'')
    +'يمكنني مساعدتك في:\n🛍️ المنتجات والأسعار\n💳 طرق الدفع\n🔍 تتبع الطلب\n🎁 الكوبونات والخصومات\n\n📱 واتساب: 97333507769';
}

// ── Custom replies hook: checks admin-saved replies first ──
function nxSmartReply(text, prods){
  try{
    var q = (text||'').toLowerCase().trim();
    // ① Check custom replies (admin-saved) — sorted by priority
    try{
      var customs = _loadAiReplies().filter(function(r){ return r.active && r.keywords && r.keywords.length; });
      for(var i = 0; i < customs.length; i++){
        var r = customs[i];
        for(var j = 0; j < r.keywords.length; j++){
          var kw = (r.keywords[j]||'').trim();
          if(kw && q.includes(kw)) return r.reply;
        }
      }
    }catch(e){}
    // ② Fallback to built-in smart replies (26 topics)
    return _nxSmartReplyCore(text, prods||window.products||[]);
  }catch(e){
    return 'عذراً، حدث خطأ. تواصل معنا على واتساب 📱';
  }
}


// ══════════════════════════════════════════
// 🛍️ SMART RECOMMENDATIONS — نكستور
// ══════════════════════════════════════════
function nxTrackView(prodId){
  if(!prodId) return;
  if(!_nxViewedProds.includes(prodId)) _nxViewedProds.push(prodId);
  if(_nxViewedProds.length >= 2 && !_nxRecsShown){
    setTimeout(nxShowRecs, 1500);
  }
}

async function nxShowRecs(){
  if(_nxRecsShown) return;
  var prods = window.products || [];
  if(!prods.length) return;
  var recs = null;
  if(typeof nxGetRecommendations === 'function'){
    try{ recs = await nxGetRecommendations({ viewHistory: _nxViewedProds.slice(-5), query: '' }); }catch(e){}
  }
  if(!recs || !recs.length){
    recs = prods.filter(function(p){ return !_nxViewedProds.includes(p.id) && !p.hidden; }).slice(0,3);
  }
  if(recs && recs.length) nxRenderRecs(recs);
}
function nxRenderRecs(recs){
  if(!recs.length) return;
  _nxRecsShown = true;
  var list = document.getElementById('nx-recs-list');
  if(!list) return;
  list.innerHTML = '';
  recs.forEach(function(p){
    var card = document.createElement('div');
    card.className = 'nx-rec-card';
    var price = p.priceUSD ? '$'+p.priceUSD : (p.price ? p.price+(p.currency||'') : '');
    card.innerHTML = '<div class="nx-rec-name">'+(p.name||'')+'</div>'
      +(price ? '<div class="nx-rec-price">'+price+'</div>' : '')
      +(p.aiReason ? '<div class="nx-rec-reason">'+p.aiReason+'</div>' : '<div class="nx-rec-reason">⚡ تسليم فوري</div>');
    card.onclick = function(){
      nxHideRecs();
      openPM(p.id);
    };
    list.appendChild(card);
  });
  var bar = document.getElementById('nx-recs-bar');
  if(bar) bar.classList.add('show');
  setTimeout(nxHideRecs, 14000);
}
function nxHideRecs(){
  document.getElementById('nx-recs-bar').classList.remove('show');
}

// Hook into product card clicks to track views
document.addEventListener('click', function(e){
  var card = e.target.closest('[data-pid],[data-id],.prod-card,.product-card');
  if(card){
    var pid = card.dataset.pid || card.dataset.id;
    if(pid) nxTrackView(pid);
  }
});

// Also hook into openProductModal if it exists
var _origOpenModal = window.openProductModal || window.openModal;
if(typeof _origOpenModal === 'function'){
  var _nxModalName = window.openProductModal ? 'openProductModal' : 'openModal';
  window[_nxModalName] = function(id){
    nxTrackView(id);
    return _origOpenModal.apply(this, arguments);
  };
}

/* ── منع الزوم على الجوال ── */
(function(){
  // منع pinch-to-zoom
  document.addEventListener('touchstart',function(e){
    if(e.touches.length>1)e.preventDefault();
  },{passive:false});
  // منع double-tap zoom
  var lastTap=0;
  document.addEventListener('touchend',function(e){
    var now=Date.now();
    if(now-lastTap<300&&e.target.tagName!=='INPUT'&&e.target.tagName!=='TEXTAREA'&&e.target.tagName!=='SELECT'){
      e.preventDefault();
    }
    lastTap=now;
  },{passive:false});
  // منع gesturechange (Safari)
  document.addEventListener('gesturestart',function(e){e.preventDefault();},{passive:false});
  document.addEventListener('gesturechange',function(e){e.preventDefault();},{passive:false});
})();
// ═══════════════════════════════════════════
// 🗺️ PAGE ROUTER — Multi-page routing
// ═══════════════════════════════════════════
(function(){
  var path = window.location.pathname.replace(/\/$/, '');
  var params = new URLSearchParams(window.location.search);
  var page = path.split('/').pop().replace('.html','') || 'index';

  // Auto-route based on current page file
  document.addEventListener('DOMContentLoaded', function(){
    switch(page){
      case 'products':
        // Show products section, scroll to it
        if(typeof showMainPage==='function') showMainPage();
        setTimeout(function(){
          var el = document.getElementById('products');
          if(el) el.scrollIntoView({behavior:'smooth'});
        }, 300);
        break;

      case 'product':
        // Open product modal for ?id=
        var pid = params.get('id');
        if(pid && typeof openPM==='function'){
          setTimeout(function(){ openPM(Number(pid)); }, 400);
        }
        break;

      case 'cart':
        // Open cart panel
        setTimeout(function(){
          if(typeof openCart==='function') openCart();
        }, 300);
        break;

      case 'checkout':
        // Checkout page should render the checkout flow directly.
        // Do not open the cart drawer automatically on checkout.
        setTimeout(function(){
          var cid = params.get('id');
          if(cid && typeof openPM==='function'){
            openPM(Number(cid));
            setTimeout(function(){ if(typeof buyNow==='function') buyNow(); }, 600);
          }
        }, 400);
        break;

      case 'login':
        // Open account modal
        setTimeout(function(){
          if(typeof openAccountModal==='function') openAccountModal();
          else {
            var m = document.getElementById('account-modal');
            if(m) m.style.display='flex';
          }
        }, 300);
        break;

      case 'index':
      default:
        // Homepage — normal render, then check for pending product open
        if(typeof render==='function') render();
        // Handle redirect from product landing pages
        var pendingProduct = sessionStorage.getItem('open_product');
        if(pendingProduct){
          sessionStorage.removeItem('open_product');
          setTimeout(function(){
            var prod = (window.products||[]).find(function(p){
              return p.name && p.name.toLowerCase().includes(pendingProduct.toLowerCase());
            });
            if(prod && typeof openPM === 'function') openPM(prod.id);
          }, 600);
        }
        break;
    }
  });

  // Update nav links to point to correct pages
  document.addEventListener('DOMContentLoaded', function(){
    // Rewrite all internal links to use correct page URLs
    document.querySelectorAll('a[href]').forEach(function(a){
      var href = a.getAttribute('href');
      if(href && href.startsWith('#')){
        var hash = href.slice(1);
        if(hash === 'products') a.setAttribute('href', 'products.html');
        else if(hash === 'cart') a.setAttribute('href', 'cart.html');
        else if(hash === 'checkout') a.setAttribute('href', 'cart.html');
        else if(hash === 'login' || hash === 'account') a.setAttribute('href', 'login.html');
      }
    });
  });
})();

// ═══════════════════════════════════════════════════
// 📋 POLICY PAGE — سياسة الخصوصية / الشروط / الاسترداد
// ═══════════════════════════════════════════════════
function openPolicyPage(type){
  const existing = document.getElementById('policy-overlay');
  if(existing) document.body.removeChild(existing);

  const policyData = {
    privacy: {
      title: '🔒 سياسة الخصوصية',
      content: `
<h3>ما المعلومات التي نجمعها؟</h3>
<p>نجمع فقط: البريد الإلكتروني عند الشراء، ورقم الهاتف (اختياري)، وبيانات الطلب. لا نجمع بيانات بطاقتك البنكية مباشرةً.</p>
<h3>كيف نستخدم معلوماتك؟</h3>
<ul>
  <li>إرسال تأكيد الطلب والأكواد الرقمية</li>
  <li>التواصل معك بشأن طلبك إذا لزم الأمر</li>
  <li>تحسين خدماتنا وتجربتك</li>
</ul>
<h3>هل نشارك بياناتك؟</h3>
<p>لا — لا نبيع أو نشارك بياناتك مع أي طرف ثالث لأغراض تجارية. نستخدم Firebase (Google) لتخزين البيانات بأمان.</p>
<h3>الأمان</h3>
<p>جميع البيانات مشفرة عبر HTTPS. يتم تخزين الطلبات في Firebase Firestore المحمي.</p>
<h3>حقوقك</h3>
<p>يمكنك طلب حذف بياناتك في أي وقت عبر واتساب: <a href="https://wa.me/97333507769" style="color:var(--gold)">97333507769</a></p>
<p style="color:var(--muted);font-size:.8rem;margin-top:16px">آخر تحديث: يناير 2025</p>`
    },
    terms: {
      title: '📋 الشروط والأحكام',
      content: `
<h3>القبول</h3>
<p>باستخدامك لمتجر نكستور أو إتمام أي عملية شراء، فإنك توافق على هذه الشروط كاملةً.</p>
<h3>المنتجات</h3>
<ul>
  <li>جميع المنتجات رقمية تُسلَّم إلكترونياً فور تأكيد الدفع</li>
  <li>الأكواد والاشتراكات لا يمكن استرجاعها بعد استخدامها</li>
  <li>الأسعار بالدولار الأمريكي ما لم يُذكر خلاف ذلك</li>
</ul>
<h3>الدفع</h3>
<p>نقبل: Benefit Pay (البحرين)، Visa/Mastercard، PayPal، وتحويل بنكي. الدفع يُتمّ قبل التسليم.</p>
<h3>الاستخدام المقبول</h3>
<p>الأكواد للاستخدام الشخصي فقط. يُمنع إعادة بيعها أو مشاركتها تجارياً.</p>
<h3>المسؤولية</h3>
<p>نكستور غير مسؤول عن انتهاء صلاحية الاشتراكات بعد الاستخدام، أو تغييرات سياسات المنصات الخارجية (Sony, Netflix...) خارج نطاق سيطرتنا.</p>
<p style="color:var(--muted);font-size:.8rem;margin-top:16px">آخر تحديث: يناير 2025</p>`
    },
    refund: {
      title: '↩️ سياسة الاسترداد',
      content: `
<h3>متى يحق لك الاسترداد؟</h3>
<ul>
  <li>✅ الكود لا يعمل ومثبت — استرداد فوري أو استبدال</li>
  <li>✅ كود منتهي الصلاحية أو مستخدم مسبقاً — استرداد كامل</li>
  <li>✅ منتج لم يُسلَّم خلال 60 دقيقة — استرداد كامل</li>
  <li>✅ خطأ في نوع المنتج — استبدال فوري</li>
</ul>
<h3>متى لا يتم الاسترداد؟</h3>
<ul>
  <li>❌ الكود استُخدم وتأكّد عمله</li>
  <li>❌ مرت أكثر من 7 أيام من الشراء دون إبلاغ</li>
  <li>❌ المنتجات المجانية</li>
  <li>❌ الطلبات التي تضمنت بيانات خاطئة من المشتري</li>
</ul>
<h3>كيف تطلب الاسترداد؟</h3>
<p>تواصل معنا عبر واتساب خلال 7 أيام من الشراء:</p>
<a href="https://wa.me/97333507769" style="display:inline-block;background:linear-gradient(135deg,#25D366,#128C7E);color:#fff;padding:10px 20px;border-radius:10px;text-decoration:none;font-weight:700;margin-top:8px">📱 تواصل على واتساب</a>
<p style="color:var(--muted);font-size:.8rem;margin-top:16px">نعالج طلبات الاسترداد خلال 24-48 ساعة. الاسترداد عبر نفس طريقة الدفع الأصلية.</p>`
    },
    warranty: {
      title: '🏆 الضمان الذهبي',
      content: `
<p>كل منتج في نكستور محمي بضمان ذهبي لمدة <strong>7 أيام</strong>.</p>
<h3>ما يشمله الضمان:</h3>
<ul>
  <li>🔄 كود لا يعمل — استبدال فوري</li>
  <li>💰 منتج معيوب — استرداد كامل</li>
  <li>📦 تسليم متأخر — تعويض فوري</li>
  <li>🛠️ دعم تقني — حتى تُحل مشكلتك</li>
</ul>
<a href="https://wa.me/97333507769" style="display:inline-block;background:var(--gold);color:var(--d1);padding:10px 20px;border-radius:10px;text-decoration:none;font-weight:700;margin-top:12px">📱 تفعيل الضمان</a>`
    }
  };

  const data = policyData[type] || policyData.terms;
  const ov = document.createElement('div');
  ov.id = 'policy-overlay';
  ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.85);z-index:1100;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(8px);animation:fdIn .2s ease;padding:16px';
  ov.onclick = e => { if(e.target===ov) closePolicyPage(); };
  ov.innerHTML = `
    <div style="background:var(--d2);border:1px solid rgba(245,200,66,.2);border-radius:20px;padding:28px 24px;max-width:600px;width:100%;max-height:88vh;overflow-y:auto;position:relative;animation:pop .3s cubic-bezier(.34,1.2,.64,1)">
      <button onclick="closePolicyPage()" style="position:absolute;top:14px;left:14px;background:rgba(255,255,255,.08);border:none;color:var(--muted);width:30px;height:30px;border-radius:50%;cursor:pointer;font-size:.9rem;display:flex;align-items:center;justify-content:center">✕</button>
      <h2 style="font-family:'Tajawal',sans-serif;font-weight:900;font-size:1.2rem;color:var(--gold);margin-bottom:18px;text-align:center;padding-top:4px">${data.title}</h2>
      <div style="font-size:.86rem;line-height:1.85;color:var(--txt)">${data.content}</div>
    </div>`;
  document.body.appendChild(ov);
}
function closePolicyPage(){
  const ov = document.getElementById('policy-overlay');
  if(ov) document.body.removeChild(ov);
}

// ═══════════════════════════════════════════════════
// 📦 ORDERS TRACKING PAGE
// ═══════════════════════════════════════════════════
function openMyOrders(){
  const existing = document.getElementById('my-orders-overlay');
  if(existing) document.body.removeChild(existing);

  const orders = (window.storeStats?.orders||[]);
  const email = (window._lastOrderEmail||'').toLowerCase();

  // Filter by last used email or show all if admin
  const myOrders = email
    ? orders.filter(o => (o.email||'').toLowerCase() === email)
    : orders.slice(0,20);

  const statusLabel = {pending:'⏳ قيد المعالجة',processing:'⚙️ جارٍ التجهيز',delivered:'✅ مكتمل',completed:'✅ مكتمل',refunded:'↩️ مُسترد',partial_refund:'🟣 استرداد جزئي',cancelled:'❌ ملغى'};
  const statusColor = {pending:'var(--orng)',processing:'var(--blue)',delivered:'var(--grn)',completed:'var(--grn)',refunded:'var(--muted)',partial_refund:'var(--muted)',cancelled:'var(--red)'};

  const ov = document.createElement('div');
  ov.id = 'my-orders-overlay';
  ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.88);z-index:1100;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(8px);padding:16px;animation:fdIn .2s ease';
  ov.onclick = e => { if(e.target===ov) document.body.removeChild(ov); };

  const rows = myOrders.length
    ? myOrders.map(o => `
      <div style="background:var(--d3);border:1px solid rgba(255,255,255,.07);border-radius:12px;padding:14px 16px;margin-bottom:10px">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap">
          <div>
            <div style="font-weight:700;font-size:.9rem">${_nxEsc(o.product||'—')}</div>
            <div style="font-size:.75rem;color:var(--muted);margin-top:2px">${o.id} · ${o.date||''}</div>
          </div>
          <div style="text-align:left;flex-shrink:0">
            <div style="font-weight:900;font-size:.95rem;color:var(--gold)">$${(o.finalPrice||0).toFixed(2)}</div>
            <div style="font-size:.72rem;color:${statusColor[o.status||'delivered']||'var(--grn)'}">
              ${statusLabel[o.status||'delivered']||'✅ مكتمل'}
            </div>
          </div>
        </div>
      </div>`).join('')
    : '<div style="text-align:center;color:var(--muted);padding:30px">لا توجد طلبات مسجّلة حتى الآن</div>';

  ov.innerHTML = `
    <div style="background:var(--d2);border:1px solid rgba(245,200,66,.2);border-radius:20px;padding:28px 22px;max-width:560px;width:100%;max-height:88vh;overflow-y:auto;position:relative;animation:pop .3s cubic-bezier(.34,1.2,.64,1)">
      <button onclick="this.parentElement&&this.parentElement.remove()" style="position:absolute;top:14px;left:14px;background:rgba(255,255,255,.08);border:none;color:var(--muted);width:30px;height:30px;border-radius:50%;cursor:pointer;font-size:.9rem">✕</button>
      <h2 style="font-family:'Tajawal',sans-serif;font-weight:900;font-size:1.15rem;color:var(--gold);margin-bottom:6px;text-align:center;padding-top:4px">📦 طلباتي</h2>
      ${email?`<div style="text-align:center;font-size:.78rem;color:var(--muted);margin-bottom:16px">${email}</div>`:''}
      <div>${rows}</div>
      <div style="margin-top:14px;text-align:center">
        <a href="https://wa.me/97333507769" target="_blank" style="display:inline-flex;align-items:center;gap:6px;background:rgba(37,211,102,.12);border:1px solid rgba(37,211,102,.3);color:#25D366;padding:9px 18px;border-radius:10px;text-decoration:none;font-weight:700;font-size:.84rem">💬 تواصل بشأن طلبك</a>
      </div>
    </div>`;
  document.body.appendChild(ov);
}

// ═══════════════════════════════════════════════════
// 🔐 ADMIN ROUTE PROTECTION
// ═══════════════════════════════════════════════════
(function adminRouteGuard(){
  // Only run on admin page
  const path = window.location.pathname;
  if(!path.includes('/admin')) return;

  // Check session
  const hasSession = sessionStorage.getItem('nx_adm') === '1';
  const loginTime  = parseInt(sessionStorage.getItem('nx_adm_time')||'0');
  const SESSION_TTL = 2 * 60 * 60 * 1000; // 2 hours

  if(hasSession && (Date.now() - loginTime) < SESSION_TTL){
    // Valid session — show admin
    document.addEventListener('DOMContentLoaded', function(){
      setTimeout(function(){
        const ov = document.getElementById('admin-ov');
        if(ov){ ov.classList.add('open'); if(typeof renderAdmin==='function') renderAdmin(); }
      }, 400);
    });
  } else {
    // No valid session — show login
    sessionStorage.removeItem('nx_adm');
    sessionStorage.removeItem('nx_adm_time');
    document.addEventListener('DOMContentLoaded', function(){
      setTimeout(function(){
        if(typeof openAdminLogin === 'function') openAdminLogin();
        else {
          const el = document.getElementById('admin-login-modal');
          if(el) el.style.display = 'flex';
        }
      }, 300);
    });
  }
})();

// Extend checkAdminPass to save session time
const _origCheckAdmin = window.checkAdminPass;
if(typeof _origCheckAdmin === 'function'){
  window.checkAdminPass = function(){
    // Capture the original to intercept successful login
    const origClose = window.closeAdminLogin;
    window.closeAdminLogin = function(){
      sessionStorage.setItem('nx_adm_time', Date.now().toString());
      if(typeof origClose === 'function') origClose();
      window.closeAdminLogin = origClose;
    };
    _origCheckAdmin();
  };
}

// ═══════════════════════════════════════════════════════
// 🚀 AUTO-ACCOUNT CREATION — بعد الشراء مباشرة
// المستخدم يدفع أولاً، وبعدين نعرض له إنشاء حساب
// ═══════════════════════════════════════════════════════
function _autoCreateAccountAfterPurchase(orderData){
  // إذا كان مسجّل دخوله بالفعل، ما نحتاج نعرض شيء
  if(window._acctUser || window._fbUser) return;

  const email = (orderData.email || window._lastOrderEmail || '').toLowerCase();
  if(!email) return;

  // تحقق إذا عنده حساب مسبقاً
  const users = typeof _loadUsers === 'function' ? _loadUsers() : {};
  const hasAccount = users[email];

  // أنشئ بطاقة الدعوة
  const existing = document.getElementById('auto-account-prompt');
  if(existing) existing.remove();

  const card = document.createElement('div');
  card.id = 'auto-account-prompt';
  card.style.cssText = `
    position:fixed;bottom:0;left:0;right:0;z-index:1300;
    background:linear-gradient(to top,var(--d1) 60%,transparent);
    padding:24px 20px 32px;
    animation:slideUpPrompt .4s cubic-bezier(.34,1.15,.64,1) both;
  `;

  // CSS animation
  if(!document.getElementById('auto-account-style')){
    const s = document.createElement('style');
    s.id = 'auto-account-style';
    s.textContent = `
      @keyframes slideUpPrompt{from{transform:translateY(100%);opacity:0}to{transform:translateY(0);opacity:1}}
      #auto-account-prompt .aa-card{background:var(--d2);border:1.5px solid rgba(245,200,66,.25);border-radius:20px;padding:20px 18px;max-width:420px;margin:0 auto;box-shadow:0 -8px 40px rgba(0,0,0,.5);}
      #auto-account-prompt .aa-title{font-family:'Tajawal',sans-serif;font-weight:900;font-size:1.05rem;margin-bottom:4px;display:flex;align-items:center;gap:8px;}
      #auto-account-prompt .aa-sub{font-size:.78rem;color:var(--muted);margin-bottom:14px;line-height:1.6;}
      #auto-account-prompt .aa-input{width:100%;background:var(--d3);border:1.5px solid rgba(255,255,255,.1);border-radius:10px;padding:10px 14px;color:var(--txt);font-size:.88rem;outline:none;font-family:'Cairo',sans-serif;transition:border .2s;box-sizing:border-box;margin-bottom:8px;}
      #auto-account-prompt .aa-input:focus{border-color:var(--gold);}
      #auto-account-prompt .aa-btn{width:100%;background:var(--gold);color:var(--d1);border:none;padding:12px;border-radius:10px;font-weight:900;font-size:.92rem;cursor:pointer;font-family:'Cairo',sans-serif;transition:all .2s;}
      #auto-account-prompt .aa-btn:hover{background:var(--gold2,#ffe87a);}
      #auto-account-prompt .aa-skip{display:block;text-align:center;margin-top:10px;font-size:.76rem;color:var(--muted);cursor:pointer;text-decoration:underline;}
      #auto-account-prompt .aa-benefits{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px;}
      #auto-account-prompt .aa-benefit{background:rgba(245,200,66,.08);border:1px solid rgba(245,200,66,.2);border-radius:8px;padding:4px 10px;font-size:.72rem;color:var(--gold);}
    `;
    document.head.appendChild(s);
  }

  if(hasAccount){
    // عنده حساب — ادعوه يسجّل دخوله لربط الطلب
    card.innerHTML = `
      <div class="aa-card">
        <div class="aa-title">👤 ربط الطلب بحسابك</div>
        <div class="aa-sub">وجدنا حساباً بـ <strong>${email}</strong> — سجّل دخولك لمتابعة طلباتك بسهولة.</div>
        <input class="aa-input" id="aa-pw-inp" type="password" placeholder="كلمة المرور" dir="ltr"
          onkeydown="if(event.key==='Enter')_aaLoginExisting()">
        <div id="aa-err" style="color:var(--red);font-size:.75rem;margin-bottom:8px;display:none"></div>
        <button class="aa-btn" onclick="_aaLoginExisting()">🔐 سجّل دخولك</button>
        <span class="aa-skip" onclick="_aaDismiss()">تخطى</span>
      </div>`;
    window._aaPendingEmail = email;
  } else {
    // ما عنده حساب — ادعوه ينشئ حساب
    card.innerHTML = `
      <div class="aa-card">
        <div class="aa-title">🎉 أنشئ حسابك مجاناً!</div>
        <div class="aa-sub">اشتريت بنجاح ✅ — أنشئ حسابك الآن لمتابعة طلباتك والاستفادة من:</div>
        <div class="aa-benefits">
          <span class="aa-benefit">📦 تتبع الطلبات</span>
          <span class="aa-benefit">⭐ قائمة المفضلة</span>
          <span class="aa-benefit">🎁 رابط الإحالة</span>
        </div>
        <input class="aa-input" id="aa-name-inp" type="text" placeholder="اسمك الكريم">
        <input class="aa-input" id="aa-pw-inp" type="password" placeholder="كلمة المرور (6 أحرف+)" dir="ltr"
          onkeydown="if(event.key==='Enter')_aaCreateAccount()">
        <div id="aa-err" style="color:var(--red);font-size:.75rem;margin-bottom:8px;display:none"></div>
        <button class="aa-btn" onclick="_aaCreateAccount()">✨ أنشئ حسابك</button>
        <span class="aa-skip" onclick="_aaDismiss()">لا شكراً، سأتابع بدون حساب</span>
      </div>`;
    window._aaPendingEmail = email;
  }

  document.body.appendChild(card);
}

function _aaCreateAccount(){
  const email = window._aaPendingEmail;
  const name  = (document.getElementById('aa-name-inp')?.value||'').trim();
  const pw    = document.getElementById('aa-pw-inp')?.value||'';
  const errEl = document.getElementById('aa-err');
  const showErr = (msg)=>{ if(errEl){errEl.textContent=msg;errEl.style.display='block';} };
  if(!name){ showErr('أدخل اسمك'); return; }
  if(pw.length<6){ showErr('كلمة المرور 6 أحرف على الأقل'); return; }
  const users = typeof _loadUsers==='function' ? _loadUsers() : {};
  // Create account
  const newUser = {
    name, email,
    pw: typeof _hashPw==='function' ? _hashPw(pw) : pw,
    joined: new Date().toISOString().slice(0,10),
    joinedTs: Date.now()
  };
  users[email] = newUser;
  if(typeof _saveUsers==='function') _saveUsers(users);
  window._acctUser = newUser;
  if(typeof _saveSession==='function') _saveSession({email});
  if(typeof _acctUpdateNavBtn==='function') _acctUpdateNavBtn();
  // Link order to account
  _aaLinkOrder(email);
  _aaDismiss();
  showToast('🎉 تم إنشاء حسابك بنجاح! طلباتك مرتبطة بحسابك الآن.');
  // Firebase auth registration
  if(typeof window.fb_adminLogin !== 'function' && window._fbReady){
    // User-facing Firebase auth not available in current setup
    // Store will use localStorage account for now
  }
}

function _aaLoginExisting(){
  const email = window._aaPendingEmail;
  const pw    = document.getElementById('aa-pw-inp')?.value||'';
  const errEl = document.getElementById('aa-err');
  const users = typeof _loadUsers==='function' ? _loadUsers() : {};
  const user  = users[email];
  if(!user){ if(errEl){errEl.textContent='الحساب غير موجود';errEl.style.display='block';} return; }
  const hash = typeof _hashPw==='function' ? _hashPw(pw) : pw;
  if(user.pw !== hash){ if(errEl){errEl.textContent='كلمة المرور غلط';errEl.style.display='block';} return; }
  window._acctUser = user;
  if(typeof _saveSession==='function') _saveSession({email});
  if(typeof _acctUpdateNavBtn==='function') _acctUpdateNavBtn();
  _aaLinkOrder(email);
  _aaDismiss();
  showToast('مرحباً بعودتك '+( user.name||'')+'! 👋 طلبك مرتبط بحسابك.');
}

function _aaLinkOrder(email){
  // Attach last order to user orders list in localStorage
  const od = window._lastOrderData;
  if(!od) return;
  try{
    const key = 'nx_user_orders_'+email.replace(/[^a-z0-9]/g,'_');
    const arr = JSON.parse(NxStore.getItem(key)||'[]');
    arr.unshift(od);
    NxStore.setItem(key, JSON.stringify(arr.slice(0,100)));
  }catch(e){}
}

function _aaDismiss(){
  const el = document.getElementById('auto-account-prompt');
  if(el){
    el.style.animation = 'slideUpPrompt .3s reverse both';
    setTimeout(()=>el.remove(), 300);
  }
  window._aaPendingEmail = null;
}

// ═══ PAGE EXIT ANIMATION ═══
(function(){
  // Add page-exit overlay to body
  var overlay = document.createElement('div');
  overlay.id = 'page-exit-overlay';
  overlay.style.cssText = 'position:fixed;inset:0;background:#0a0a0f;opacity:0;pointer-events:none;z-index:99999;transition:opacity .4s cubic-bezier(.4,0,.2,1)';
  document.body.appendChild(overlay);

  // Fade in on page load
  window.addEventListener('load', function(){
    overlay.style.opacity = '0';
    overlay.style.pointerEvents = 'none';
  });

  // Intercept all internal link clicks
  document.addEventListener('click', function(e){
    var a = e.target.closest('a[href]');
    if(!a) return;
    var href = a.getAttribute('href');
    if(!href || href.startsWith('#') || href.startsWith('javascript') || href.startsWith('mailto') || href.startsWith('tel')) return;
    if(a.target === '_blank') return;
    // Internal navigation only
    var isSameOrigin = href.startsWith('/') || href.startsWith('./') || href.startsWith('../') || (href.indexOf('://') === -1) || href.startsWith(window.location.origin);
    if(!isSameOrigin) return;

    e.preventDefault();
    overlay.style.opacity = '1';
    overlay.style.pointerEvents = 'all';
    setTimeout(function(){ window.location.href = href; }, 420);
  }, true);

  // Fade in when arriving on page
  document.addEventListener('DOMContentLoaded', function(){
    overlay.style.transition = 'none';
    overlay.style.opacity = '1';
    overlay.style.pointerEvents = 'all';
    requestAnimationFrame(function(){
      requestAnimationFrame(function(){
        overlay.style.transition = 'opacity .45s cubic-bezier(.4,0,.2,1)';
        overlay.style.opacity = '0';
        overlay.style.pointerEvents = 'none';
      });
    });
  });
})();

// ═══════════════════════════════════════════════════
// ── SETTINGS MODAL (لغة + عملة + ثيم) ──
// ═══════════════════════════════════════════════════
function openSettingsModal(){
  let existing = document.getElementById('nx-settings-modal');
  if(existing){ existing.classList.toggle('open'); return; }

  const isLight = document.getElementById('root').classList.contains('light-mode');
  const modal = document.createElement('div');
  modal.id = 'nx-settings-modal';
  modal.innerHTML = `
    <div class="nx-sm-overlay" onclick="closeSettingsModal()"></div>
    <div class="nx-sm-box" dir="rtl">
      <button class="nx-sm-close" onclick="closeSettingsModal()">✕</button>
      <div class="nx-sm-title">⚙️ الإعدادات</div>

      <div class="nx-sm-section">
        <div class="nx-sm-label">اللغة</div>
        <div class="nx-sm-radios">
          <label class="nx-sm-radio ${lang==='ar'?'active':''}">
            <input type="radio" name="nx-lang" value="ar" ${lang==='ar'?'checked':''}> <span>العربية</span>
          </label>
          <label class="nx-sm-radio ${lang==='en'?'active':''}">
            <input type="radio" name="nx-lang" value="en" ${lang==='en'?'checked':''}> <span>English</span>
          </label>
        </div>
      </div>

      <div class="nx-sm-section">
        <div class="nx-sm-label">العملة</div>
        <select class="nx-sm-select" id="nx-cur-sel">
          <option value="BHD" ${currency==='BHD'?'selected':''}>🇧🇭 دينار بحريني</option>
          <option value="USD" ${currency==='USD'?'selected':''}>💵 دولار أمريكي</option>
        </select>
      </div>

      <div class="nx-sm-section">
        <div class="nx-sm-label">المظهر</div>
        <div class="nx-sm-theme-btns">
          <button class="nx-sm-theme-btn ${!isLight?'active':''}" data-val="dark">🌙 داكن</button>
          <button class="nx-sm-theme-btn ${isLight?'active':''}" data-val="light">☀️ فاتح</button>
        </div>
      </div>

      <button class="nx-sm-apply" onclick="_applySettings()">موافق</button>
    </div>`;

  document.body.appendChild(modal);
  requestAnimationFrame(()=> modal.classList.add('open'));

  // Radio active style sync
  modal.querySelectorAll('.nx-sm-radio input').forEach(inp=>{
    inp.addEventListener('change', function(){
      modal.querySelectorAll('.nx-sm-radio input[name="'+this.name+'"]').forEach(r=>{
        r.closest('.nx-sm-radio').classList.toggle('active', r===this);
      });
    });
  });

  // Theme btn toggle
  modal.querySelectorAll('.nx-sm-theme-btn').forEach(btn=>{
    btn.addEventListener('click', function(){
      modal.querySelectorAll('.nx-sm-theme-btn').forEach(b=>b.classList.remove('active'));
      this.classList.add('active');
    });
  });
}

function closeSettingsModal(){
  const m = document.getElementById('nx-settings-modal');
  if(!m) return;
  m.classList.remove('open');
  setTimeout(()=>{ const m2=document.getElementById('nx-settings-modal'); if(m2)m2.remove(); }, 280);
}

function _applySettings(){
  const m = document.getElementById('nx-settings-modal');
  if(!m) return;
  // Language
  const langSel = m.querySelector('input[name="nx-lang"]:checked');
  if(langSel && langSel.value !== lang) _applyLang(langSel.value);
  // Currency
  const curSel = m.querySelector('#nx-cur-sel');
  if(curSel && curSel.value !== currency){
    currency = curSel.value;
    const btn=document.getElementById('cur-btn');
    if(btn){ btn.textContent=currency==='BHD'?'🇧🇭 BHD':'💵 USD'; }
    const grid=document.getElementById('prods-grid');
    if(grid){grid.classList.remove('lang-flash');void grid.offsetWidth;grid.classList.add('lang-flash');}
    try{render();}catch(e){}try{renderAdmin();}catch(e){}
    window.dispatchEvent(new Event('currencyChanged'));
    try{NxStore.setItem('nextor_currency',currency);}catch(e){}
  }
  // Theme
  const activeTheme = m.querySelector('.nx-sm-theme-btn.active');
  if(activeTheme){
    const newLight = activeTheme.dataset.val === 'light';
    const isLight = document.getElementById('root').classList.contains('light-mode');
    if(newLight !== isLight) _applyTheme(newLight);
  }
  closeSettingsModal();
}

// ═══════════════════════════════════════════════════════════════
// ── ADMIN MANAGEMENT + VISITORS TRACKING (Super Admin only) ──
// ═══════════════════════════════════════════════════════════════

if (typeof window.SUPER_ADMIN_EMAIL === 'undefined') {
  window.SUPER_ADMIN_EMAIL = 'fiter2729@gmail.com';
}
var SUPER_ADMIN_EMAIL = window.SUPER_ADMIN_EMAIL;

// ─── تتبع الزوار المسجلين ───
window._siteVisitors = []; 

window.fb_trackVisitor = async function(user) {
  if (!window.FB_ON || !window.db) return;
  try {
    const { doc, setDoc, serverTimestamp } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js');
    const visitorData = {
      email: user.email || '',
      name: user.displayName || '',
      photo: user.photoURL || '',
      provider: user.providerData?.[0]?.providerId || 'unknown',
      lastSeen: serverTimestamp(),
      uid: user.uid
    };
    await setDoc(doc(window.db, 'visitors', user.uid), visitorData, { merge: true });
  } catch(e) { console.warn('trackVisitor:', e.message); }
};

window.fb_loadVisitors = async function() {
  if (!window.FB_ON || !window.db) return [];
  try {
    const { collection, getDocs, orderBy, query, limit } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js');
    const q = query(collection(window.db, 'visitors'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map(d => d.data());
  } catch(e) { return []; }
};

// ─── إضافة/حذف مشرف ───
window.addAdminEmail = async function(email) {
  if (!email || !email.includes('@')) { alert('بريد إلكتروني غير صالح'); return; }
  email = email.toLowerCase().trim();
  if (email === SUPER_ADMIN_EMAIL) { alert('هذا هو المدير الرئيسي'); return; }
  if (window._adminEmails.includes(email)) { alert('هذا المشرف موجود مسبقاً'); return; }
  window._adminEmails.push(email);
  if (typeof window.fb_saveAdminAccounts === 'function') {
    await window.fb_saveAdminAccounts(window._adminEmails.filter(e => e !== SUPER_ADMIN_EMAIL));
  }
  renderAdminAccounts();
  if (typeof showToast === 'function') showToast('✅ تمت إضافة المشرف');
};

window.removeAdminEmail = async function(email) {
  if (email === SUPER_ADMIN_EMAIL) { alert('لا يمكن حذف المدير الرئيسي'); return; }
  if (!confirm('حذف هذا المشرف: ' + email + '؟')) return;
  window._adminEmails = window._adminEmails.filter(e => e !== email);
  if (typeof window.fb_saveAdminAccounts === 'function') {
    await window.fb_saveAdminAccounts(window._adminEmails.filter(e => e !== SUPER_ADMIN_EMAIL));
  }
  renderAdminAccounts();
  if (typeof showToast === 'function') showToast('✅ تم حذف المشرف');
};

// ─── Render قسم المشرفين والزوار ───
function renderAdminAccounts() {
  const container = document.getElementById('atab-accounts-content') || document.getElementById('atab-accounts');
  if (!container) return;

  const isSuperAdmin = (window._currentAdminEmail || '').toLowerCase() === SUPER_ADMIN_EMAIL;

  const admins = (window._adminEmails || [SUPER_ADMIN_EMAIL]);

  container.innerHTML = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;max-width:900px;">

      <!-- قائمة المشرفين -->
      <div>
        <h3 style="font-size:.95rem;font-weight:700;color:var(--gold);margin-bottom:14px;display:flex;align-items:center;gap:8px;">
          🔐 المشرفون <span style="background:rgba(245,200,66,.15);color:var(--gold);padding:2px 8px;border-radius:20px;font-size:.7rem;">${admins.length}</span>
        </h3>
        ${isSuperAdmin ? `
        <div style="display:flex;gap:8px;margin-bottom:14px;">
          <input id="new-admin-email" type="email" placeholder="بريد المشرف الجديد" style="flex:1;background:var(--d3);border:1px solid rgba(255,255,255,.1);border-radius:8px;padding:9px 12px;color:var(--txt);font-family:'Cairo',sans-serif;font-size:.82rem;outline:none;" dir="ltr">
          <button onclick="addAdminEmail(document.getElementById('products').value);document.getElementById('products').value='';" style="background:var(--gold);color:var(--d1);border:none;border-radius:8px;padding:9px 16px;font-weight:700;cursor:pointer;font-family:'Cairo',sans-serif;white-space:nowrap;">+ إضافة</button>
        </div>` : '<p style="font-size:.78rem;color:var(--muted);margin-bottom:12px;">فقط المدير الرئيسي يمكنه إدارة المشرفين</p>'}
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${admins.map(email => `
          <div style="display:flex;align-items:center;gap:10px;background:var(--d3);border:1px solid rgba(255,255,255,.06);border-radius:10px;padding:10px 12px;">
            <div style="width:34px;height:34px;border-radius:50%;background:${email===SUPER_ADMIN_EMAIL?'var(--gold)':'var(--ac)'};display:flex;align-items:center;justify-content:center;font-size:.9rem;font-weight:900;color:${email===SUPER_ADMIN_EMAIL?'var(--d1)':'#fff'};flex-shrink:0;">${email[0].toUpperCase()}</div>
            <div style="flex:1;min-width:0;">
              <div style="font-size:.8rem;font-weight:700;color:var(--txt);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" dir="ltr">${email}</div>
              <div style="font-size:.68rem;color:${email===SUPER_ADMIN_EMAIL?'var(--gold)':'var(--muted)'};">${email===SUPER_ADMIN_EMAIL?'👑 المدير الرئيسي':'🔑 مشرف'}</div>
            </div>
            ${isSuperAdmin && email !== SUPER_ADMIN_EMAIL ? `<button onclick="removeAdminEmail('${email}')" style="background:rgba(239,68,68,.12);border:1px solid rgba(239,68,68,.3);color:var(--red);padding:5px 10px;border-radius:6px;font-size:.72rem;cursor:pointer;font-weight:700;">حذف</button>` : ''}
          </div>`).join('')}
        </div>
        <p style="margin-top:12px;font-size:.72rem;color:var(--muted);line-height:1.6;">
          ⚠️ المشرفون يحتاجون تسجيل دخول بـ Google<br>لفتح لوحة الإدارة
        </p>
      </div>

      <!-- قائمة الزوار -->
      <div>
        <h3 style="font-size:.95rem;font-weight:700;color:var(--gold);margin-bottom:14px;display:flex;align-items:center;gap:8px;">
          👥 الزوار المسجلون <span id="visitors-count" style="background:rgba(245,200,66,.15);color:var(--gold);padding:2px 8px;border-radius:20px;font-size:.7rem;">...</span>
        </h3>
        <div id="visitors-list" style="display:flex;flex-direction:column;gap:8px;max-height:400px;overflow-y:auto;scrollbar-width:thin;">
          <div style="text-align:center;padding:20px;color:var(--muted);font-size:.82rem;">جاري التحميل...</div>
        </div>
      </div>

    </div>`;

  // تحميل الزوار
  if (typeof window.fb_loadVisitors === 'function') {
    window.fb_loadVisitors().then(visitors => {
      const list = document.getElementById('visitors-list');
      const cnt = document.getElementById('visitors-count');
      if (!list) return;
      if (cnt) cnt.textContent = visitors.length;
      if (!visitors.length) {
        list.innerHTML = '<div style="text-align:center;padding:20px;color:var(--muted);font-size:.82rem;">لا يوجد زوار مسجلون بعد</div>';
        return;
      }
      list.innerHTML = visitors.map(v => `
        <div style="display:flex;align-items:center;gap:10px;background:var(--d3);border:1px solid rgba(255,255,255,.06);border-radius:10px;padding:9px 12px;">
          ${v.photo ? `<img src="${/^https:\/\//.test(v.photo||'')?_nxEsc(v.photo):''}" style="width:32px;height:32px;border-radius:50%;object-fit:cover;flex-shrink:0;" onerror="this.style.display='none'">` : `<div style="width:32px;height:32px;border-radius:50%;background:var(--ac);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:.85rem;flex-shrink:0;">${(v.name||v.email||'?')[0].toUpperCase()}</div>`}
          <div style="flex:1;min-width:0;">
            <div style="font-size:.78rem;font-weight:700;color:var(--txt);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${_nxEsc(v.name||'مجهول')}</div>
            <div style="font-size:.68rem;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" dir="ltr">${_nxEsc(v.email||'—')}</div>
          </div>
          <div style="font-size:.62rem;color:var(--muted);background:rgba(124,58,237,.15);padding:2px 7px;border-radius:10px;white-space:nowrap;">${v.provider==='google.com'?'🔷 Google':v.provider==='password'?'📧 Email':'🔗 Other'}</div>
        </div>`).join('');
    });
  } else {
    const list = document.getElementById('visitors-list');
    if (list) list.innerHTML = '<div style="text-align:center;padding:20px;color:var(--muted);font-size:.82rem;">Firebase غير مفعّل</div>';
  }
}

// ─── تعديل switchTab ليشمل قسم الحسابات ───
// Hook into existing switchTab for accounts
if (typeof switchTab !== 'undefined') {
  const _origSwitchTabAccounts = switchTab;
  switchTab = function(id, btn) {
    _origSwitchTabAccounts(id, btn);
    if (id === 'atab-accounts') setTimeout(renderAdminAccounts, 50);
  };
}

// --- Lazy load any images without explicit loading attribute for better performance
document.addEventListener('DOMContentLoaded', function(){
  document.querySelectorAll('img:not([loading])').forEach(function(img){ img.setAttribute('loading','lazy'); });
});

// ══════════════════════════════════════════
// 📈 التحليلات والرسوم البيانية
// ══════════════════════════════════════════

// 🔍 تحسين البحث والتصفية في الإدارة
let adminSearchHistory = [];

function improvedAdminSearch(query){
  const res = document.getElementById('nx-admin-search-res');
  if(!res) return;
  
  if(!query.trim()){
    res.style.display = 'none';
    return;
  }
  
  // احفظ في السجل
  if(!adminSearchHistory.includes(query)){
    adminSearchHistory.push(query);
    if(adminSearchHistory.length > 20) adminSearchHistory.shift();
    try{
      NxStore.setItem('nx_search_history', JSON.stringify(adminSearchHistory));
    }catch(e){}
  }
  
  const q = query.toLowerCase();
  const results = [];
  
  // ابحث في المنتجات
  products.forEach(p => {
    if(p.name.toLowerCase().includes(q) || String(p.id).toLowerCase().includes(q)){
      results.push({
        type: 'product',
        icon: '📦',
        label: p.name,
        sub: `رقم: ${p.id} | السعر: ${p.price}`,
        fn: `nxAdminGoToProduct('${p.id}')`
      });
    }
  });
  
  // ابحث في الطلبات
  if(typeof storeStats !== 'undefined' && storeStats.orders){
    storeStats.orders.forEach(o => {
      if(String(o.id).includes(q) || (o.customer && o.customer.toLowerCase().includes(q))){
        results.push({
          type: 'order',
          icon: '📋',
          label: `طلب #${o.id}`,
          sub: `${o.customer} | ${currency === 'USD' ? '$' : '.د.ب'}${o.total}`,
          fn: `switchTab('atab-orders', null); zoomOrderRow('${o.id}')`
        });
      }
    });
  }
  
  // عرض النتائج
  if(results.length > 0){
    res.innerHTML = results.slice(0,8).map(r => `<div onclick="${r.fn};document.this.closest('[data-rp]')||this.closest('div')" style="display:flex;align-items:center;gap:10px;padding:10px 14px;cursor:pointer;border-bottom:1px solid rgba(255,255,255,.04)" onmouseover="this.style.background='rgba(245,200,66,.06)'" onmouseout="this.style.background=''"><span>${r.icon}</span><div><div style="font-weight:700;font-size:.82rem;color:var(--txt)">${r.label}</div><div style="font-size:.7rem;color:var(--muted)">${r.sub}</div></div></div>`).join('');
    res.style.display = 'block';
  } else {
    res.innerHTML = '<div style="padding:16px;text-align:center;color:var(--muted);font-size:.8rem;">لا توجد نتائج</div>';
    res.style.display = 'block';
  }
}

function nxAdminGoToProduct(pid){
  switchTab('atab-prods', null);
  setTimeout(() => {
    const card = document.querySelector(`[data-product-id="${pid}"]`);
    if(card) card.scrollIntoView({behavior:'smooth', block:'center'});
  }, 100);
}

// حمّل سجل البحث السابق
function loadSearchHistory(){
  try{
    const saved = NxStore.getItem('nx_search_history');
    if(saved) adminSearchHistory = JSON.parse(saved);
  }catch(e){}
}
loadSearchHistory();


function renderAnalytics(){
  // 📦 تحميل كسول لمكتبة chart.js — تُحمَّل فقط أول ما الأدمن يفتح تبويب
  // التحليلات فعليًا، بدل ما تنزل على كل زائر بكل تحميل للصفحة الرئيسية
  // (كانت محمّلة بشكل غير مشروط بـ index.html رغم إنها تُستخدم هنا فقط).
  if (typeof Chart === 'undefined') {
    if (!window._chartJsLoading) {
      window._chartJsLoading = true;
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js'; // 🔒 نسخة مثبّتة (كان "latest" بلوحة الإدارة = ثغرة سلسلة توريد)
      s.onload = function(){ window._chartJsLoading = false; renderAnalytics(); };
      s.onerror = function(){ window._chartJsLoading = false; console.error('[renderAnalytics] تعذّر تحميل chart.js'); };
      document.head.appendChild(s);
    } else {
      setTimeout(renderAnalytics, 200); // مكتبة قيد التحميل من نداء سابق — ننتظر ونعيد المحاولة
    }
    return;
  }

  const container = document.getElementById('analytics-container');
  if(!container) return;

  // تحليل البيانات
  const orders = storeStats.orders || [];
  const now = new Date();
  const last30Days = [];
  const last7Days = [];
  const today = now.toISOString().slice(0,10);
  const weekAgo = new Date(now.getTime() - 7*24*60*60*1000).toISOString().slice(0,10);
  const monthAgo = new Date(now.getTime() - 30*24*60*60*1000).toISOString().slice(0,10);

  // تصنيف الطلبات حسب التاريخ
  const dailySales = {};
  const productSales = {};
  const paymentMethods = {};
  const hourlyOrders = Array(24).fill(0);

  orders.forEach(order => {
    const date = order.date;
    const hour = new Date(order.ts).getHours();

    // مبيعات يومية
    if(!dailySales[date]) dailySales[date] = 0;
    dailySales[date] += order.finalPrice || 0;

    // مبيعات المنتجات
    const prodName = order.product;
    if(prodName){
      if(!productSales[prodName]) productSales[prodName] = 0;
      productSales[prodName] += 1;
    }

    // طرق الدفع
    const payMethod = order.payMethod || 'unknown';
    if(!paymentMethods[payMethod]) paymentMethods[payMethod] = 0;
    paymentMethods[payMethod] += 1;

    // الطلبات بالساعة
    hourlyOrders[hour] += 1;

    // تصنيف حسب الفترة
    if(date >= monthAgo) last30Days.push(order);
    if(date >= weekAgo) last7Days.push(order);
  });

  // إنشاء الرسوم البيانية
  container.innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(400px,1fr));gap:20px;margin-bottom:30px">
      <!-- مبيعات شهرية -->
      <div class="acard">
        <h4 style="margin-bottom:16px">💰 المبيعات الشهرية</h4>
        <canvas id="sales-chart" width="400" height="250"></canvas>
      </div>

      <!-- أفضل المنتجات -->
      <div class="acard">
        <h4 style="margin-bottom:16px">🏆 أفضل المنتجات مبيعاً</h4>
        <canvas id="products-chart" width="400" height="250"></canvas>
      </div>

      <!-- طرق الدفع -->
      <div class="acard">
        <h4 style="margin-bottom:16px">💳 طرق الدفع المستخدمة</h4>
        <canvas id="payment-chart" width="400" height="250"></canvas>
      </div>

      <!-- الطلبات بالساعة -->
      <div class="acard">
        <h4 style="margin-bottom:16px">🕐 الطلبات حسب الساعة</h4>
        <canvas id="hourly-chart" width="400" height="250"></canvas>
      </div>
    </div>

    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:20px;margin-bottom:30px">
      <!-- إحصائيات سريعة -->
      <div class="acard">
        <h4>📊 إحصائيات سريعة</h4>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:15px;margin-top:15px">
          <div style="text-align:center;padding:15px;background:rgba(245,200,66,.1);border-radius:10px">
            <div style="font-size:1.8rem;font-weight:900;color:var(--gold)">${last7Days.length}</div>
            <div style="font-size:.75rem;color:var(--muted)">طلبات الأسبوع</div>
          </div>
          <div style="text-align:center;padding:15px;background:rgba(34,197,94,.1);border-radius:10px">
            <div style="font-size:1.8rem;font-weight:900;color:var(--grn)">$${last7Days.reduce((s,o)=>s+(o.finalPrice||0),0).toFixed(2)}</div>
            <div style="font-size:.75rem;color:var(--muted)">إيرادات الأسبوع</div>
          </div>
          <div style="text-align:center;padding:15px;background:rgba(124,58,237,.1);border-radius:10px">
            <div style="font-size:1.8rem;font-weight:900;color:#a855f7">${last30Days.length}</div>
            <div style="font-size:.75rem;color:var(--muted)">طلبات الشهر</div>
          </div>
          <div style="text-align:center;padding:15px;background:rgba(239,68,68,.1);border-radius:10px">
            <div style="font-size:1.8rem;font-weight:900;color:var(--red)">$${last30Days.reduce((s,o)=>s+(o.finalPrice||0),0).toFixed(2)}</div>
            <div style="font-size:.75rem;color:var(--muted)">إيرادات الشهر</div>
          </div>
        </div>
      </div>

      <!-- تحليل السلوك -->
      <div class="acard">
        <h4>👁️ تحليل سلوك العملاء</h4>
        <div style="margin-top:15px">
          <div style="display:flex;justify-content:space-between;margin-bottom:8px">
            <span style="font-size:.8rem">المنتجات المعروضة:</span>
            <span style="font-weight:700">${products.length}</span>
          </div>
          <div style="display:flex;justify-content:space-between;margin-bottom:8px">
            <span style="font-size:.8rem">المنتجات المخفية:</span>
            <span style="font-weight:700">${products.filter(p=>p.hidden).length}</span>
          </div>
          <div style="display:flex;justify-content:space-between;margin-bottom:8px">
            <span style="font-size:.8rem">متوسط سعر المنتج:</span>
            <span style="font-weight:700">$${(products.reduce((s,p)=>s+p.priceUSD,0)/products.length).toFixed(2)}</span>
          </div>
          <div style="display:flex;justify-content:space-between;margin-bottom:8px">
            <span style="font-size:.8rem">أعلى سعر:</span>
            <span style="font-weight:700">$${Math.max(...products.map(p=>p.priceUSD))}</span>
          </div>
          <div style="display:flex;justify-content:space-between">
            <span style="font-size:.8rem">أقل سعر:</span>
            <span style="font-weight:700">$${Math.min(...products.map(p=>p.priceUSD))}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- تنبيهات المخزون -->
    <div class="acard">
      <h4 style="margin-bottom:16px">⚠️ تنبيهات المخزون الذكية</h4>
      <div id="stock-alerts" style="display:grid;gap:10px">
        ${products.filter(p => {
          const codes = p.codes || [];
          return codes.length <= 5 && codes.length > 0;
        }).map(p => `
          <div style="display:flex;align-items:center;justify-content:space-between;padding:12px;background:${p.codes.length <= 2 ? 'rgba(239,68,68,.1)' : 'rgba(245,200,66,.1)'};border:1px solid ${p.codes.length <= 2 ? 'rgba(239,68,68,.3)' : 'rgba(245,200,66,.3)'};border-radius:10px">
            <div style="display:flex;align-items:center;gap:10px">
              <span style="font-size:1.2rem">${p.icon}</span>
              <div>
                <div style="font-weight:700;font-size:.9rem">${p.name}</div>
                <div style="font-size:.75rem;color:var(--muted)">تبقى ${p.codes.length} كود${p.codes.length > 1 ? 'ات' : ''}</div>
              </div>
            </div>
            <div style="background:${p.codes.length <= 2 ? 'var(--red)' : 'var(--gold)'};color:#fff;padding:4px 12px;border-radius:20px;font-size:.7rem;font-weight:700">
              ${p.codes.length <= 2 ? '🚨 منخفض جداً' : '⚠️ يحتاج تعبئة'}
            </div>
          </div>
        `).join('')}
        ${products.filter(p => {
          const codes = p.codes || [];
          return codes.length === 0;
        }).length > 0 ? `
          <div style="text-align:center;padding:20px;color:var(--red);background:rgba(239,68,68,.05);border:1px solid rgba(239,68,68,.2);border-radius:10px">
            ⚠️ ${products.filter(p => !p.codes || p.codes.length === 0).length} منتج نفذت أكواده تماماً
          </div>
        ` : ''}
      </div>
    </div>
  `;

  // إنشاء الرسوم البيانية بعد تحميل DOM
  setTimeout(() => {
    // رسم بياني للمبيعات الشهرية
    const salesCtx = document.getElementById('sales-chart');
    if(salesCtx){
      const dates = Object.keys(dailySales).sort();
      const sales = dates.map(d => dailySales[d]);
      new Chart(salesCtx, {
        type: 'line',
        data: {
          labels: dates.map(d => new Date(d).toLocaleDateString('ar-SA')),
          datasets: [{
            label: 'المبيعات ($)',
            data: sales,
            borderColor: '#f5c842',
            backgroundColor: 'rgba(245, 200, 66, 0.1)',
            tension: 0.4,
            fill: true
          }]
        },
        options: {
          responsive: true,
          plugins: {
            legend: { display: false }
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: { callback: value => '$' + value }
            }
          }
        }
      });
    }

    // رسم بياني لأفضل المنتجات
    const productsCtx = document.getElementById('products-chart');
    if(productsCtx){
      const topProducts = Object.entries(productSales)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 10);
      new Chart(productsCtx, {
        type: 'bar',
        data: {
          labels: topProducts.map(([name]) => name.length > 20 ? name.substring(0,20)+'...' : name),
          datasets: [{
            label: 'عدد المبيعات',
            data: topProducts.map(([,count]) => count),
            backgroundColor: 'rgba(124, 58, 237, 0.6)',
            borderColor: '#7c3aed',
            borderWidth: 1
          }]
        },
        options: {
          responsive: true,
          plugins: {
            legend: { display: false }
          },
          scales: {
            y: { beginAtZero: true }
          }
        }
      });
    }

    // رسم بياني لطرق الدفع
    const paymentCtx = document.getElementById('payment-chart');
    if(paymentCtx){
      const paymentLabels = {
        'benefit': 'Benefit Pay',
        'paypal': 'PayPal',
        'visa': 'Visa/Mastercard',
        'bank': 'تحويل بنكي',
        'free': 'مجاني',
        'unknown': 'غير محدد'
      };
      new Chart(paymentCtx, {
        type: 'doughnut',
        data: {
          labels: Object.keys(paymentMethods).map(k => paymentLabels[k] || k),
          datasets: [{
            data: Object.values(paymentMethods),
            backgroundColor: ['#f5c842', '#22c55e', '#7c3aed', '#3b82f6', '#ef4444', '#6b7280']
          }]
        },
        options: {
          responsive: true,
          plugins: {
            legend: { position: 'bottom' }
          }
        }
      });
    }

    // رسم بياني للطلبات بالساعة
    const hourlyCtx = document.getElementById('hourly-chart');
    if(hourlyCtx){
      new Chart(hourlyCtx, {
        type: 'bar',
        data: {
          labels: Array.from({length:24}, (_,i) => `${i}:00`),
          datasets: [{
            label: 'عدد الطلبات',
            data: hourlyOrders,
            backgroundColor: 'rgba(34, 197, 94, 0.6)',
            borderColor: '#22c55e',
            borderWidth: 1
          }]
        },
        options: {
          responsive: true,
          plugins: {
            legend: { display: false }
          },
          scales: {
            y: { beginAtZero: true }
          }
        }
      });
    }
  }, 100);
}
// تصدير دائم
window.renderAnalytics = renderAnalytics;

// ══════════════════════════════════════════
// 🔔 نظام الإشعارات الفورية
// ══════════════════════════════════════════

let _notificationQueue = [];
let _notificationTimer = null;

function initNotificationSystem(){
  // فحص الطلبات الجديدة كل دقيقة
  setInterval(checkForNewOrders, 60000);
  // فحص المخزون المنخفض كل 5 دقائق
  setInterval(checkLowStockAlerts, 300000);
  // فحص مشاكل الدفع كل 10 دقائق
  setInterval(checkPaymentIssues, 600000);
}

function checkForNewOrders(){
  const lastChecked = NxStore.getItem('nx_last_order_check') || '0';
  const orders = storeStats.orders || [];
  const newOrders = orders.filter(o => o.ts > parseInt(lastChecked));

  if(newOrders.length > 0){
    newOrders.forEach(order => {
      showNotification({
        type: 'order',
        title: 'طلب جديد! 🎉',
        message: `طلب #${_nxEsc(order.id)} - ${_nxEsc(order.product)} - $${_nxEsc(order.finalPrice)}`,
        icon: '📦',
        action: () => switchTab('atab-orders')
      });
    });
    NxStore.setItem('nx_last_order_check', Date.now().toString());
  }
}

function checkLowStockAlerts(){
  const lowStockProducts = products.filter(p => {
    const codes = p.codes || [];
    return codes.length <= 3 && codes.length > 0 && !p.hidden;
  });

  if(lowStockProducts.length > 0){
    showNotification({
      type: 'warning',
      title: 'تنبيه مخزون منخفض ⚠️',
      message: `${lowStockProducts.length} منتج يحتاج تعبئة أكواد`,
      icon: '📉',
      action: () => switchTab('atab-codes')
    });
  }
}

function checkPaymentIssues(){
  // فحص الطلبات المعلقة لأكثر من ساعة
  const pendingOrders = (storeStats.orders || []).filter(o =>
    o.status === 'pending' &&
    (Date.now() - o.ts) > 3600000 // ساعة واحدة
  );

  if(pendingOrders.length > 0){
    showNotification({
      type: 'error',
      title: 'طلبات معلقة ⏳',
      message: `${pendingOrders.length} طلب يحتاج متابعة`,
      icon: '⚠️',
      action: () => switchTab('atab-orders')
    });
  }
}

function showNotification({type, title, message, icon, action}){
  // إضافة إلى قائمة الانتظار
  _notificationQueue.push({type, title, message, icon, action, timestamp: Date.now()});

  // عرض الإشعار التالي إذا لم يكن هناك إشعار حالي
  if(!_notificationTimer){
    showNextNotification();
  }
}

function showNextNotification(){
  if(_notificationQueue.length === 0){
    _notificationTimer = null;
    return;
  }

  const notification = _notificationQueue.shift();
  const colors = {
    order: '#22c55e',
    warning: '#f5c842',
    error: '#ef4444',
    info: '#3b82f6'
  };

  // إنشاء عنصر الإشعار
  const notif = document.createElement('div');
  notif.className = 'nx-notification';
  notif.style.cssText = `
    position:fixed;top:20px;left:20px;z-index:9999;
    background:linear-gradient(135deg,#0e1117,#161b27);
    border:2px solid ${colors[notification.type]};
    border-radius:12px;
    padding:16px 20px;
    max-width:350px;
    box-shadow:0 8px 32px rgba(0,0,0,.6);
    cursor:pointer;
    animation:slideInNotification .3s ease;
    font-family:'Cairo',sans-serif;
    direction:rtl;
  `;

  notif.innerHTML = `
    <div style="display:flex;align-items:flex-start;gap:12px">
      <div style="font-size:1.5rem">${notification.icon}</div>
      <div style="flex:1">
        <div style="font-weight:900;font-size:.9rem;color:${colors[notification.type]};margin-bottom:4px">${notification.title}</div>
        <div style="font-size:.8rem;color:var(--txt);line-height:1.4">${notification.message}</div>
        <div style="font-size:.7rem;color:var(--muted);margin-top:6px">${new Date(notification.timestamp).toLocaleTimeString('ar-SA')}</div>
      </div>
      <button onclick="this.parentElement.parentElement.remove()" style="background:none;border:none;color:var(--muted);cursor:pointer;font-size:1.2rem;padding:0;margin-top:-4px">×</button>
    </div>
  `;

  // إضافة حدث النقر
  notif.addEventListener('click', (e) => {
    if(e.target.tagName !== 'BUTTON'){
      if(notification.action) notification.action();
      notif.remove();
    }
  });

  document.body.appendChild(notif);

  // إزالة تلقائية بعد 8 ثوانٍ
  setTimeout(() => {
    if(notif.parentElement){
      notif.style.animation = 'slideOutNotification .3s ease';
      setTimeout(() => notif.remove(), 300);
    }
  }, 8000);

  // عرض الإشعار التالي بعد 2 ثوانٍ
  _notificationTimer = setTimeout(showNextNotification, 2000);
}

// إضافة CSS للإشعارات
(function(){
  if(document.getElementById('nx-notification-css')) return;
  const css = document.createElement('style');
  css.id = 'nx-notification-css';
  css.textContent = `
    @keyframes slideInNotification{from{transform:translateX(-100%);opacity:0}to{transform:translateX(0);opacity:1}}
    @keyframes slideOutNotification{from{transform:translateX(0);opacity:1}to{transform:translateX(-100%);opacity:0}}
  `;
  document.head.appendChild(css);
})();

// تشغيل نظام الإشعارات عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function(){
  if(window._currentAdminEmail){
    initNotificationSystem();
  }
});

// ── Stubs for removed season features ──
function renderSeasonAdmin(){ console.warn('renderSeasonAdmin removed'); }
function updateLastBackupTime(){
  const el=document.getElementById('last-backup-time') || document.getElementById('nx-last-backup-time');
  if(el) el.textContent='غير متاح';
}

function saveAutoBackupSettings(){
  const enabled = document.getElementById('auto-backup-enabled')?.checked || false;
  const interval = Number(document.getElementById('auto-backup-interval')?.value) || 86400000;
  try{
    NxStore.setItem('nx_auto_backup_enabled', enabled ? '1' : '0');
    NxStore.setItem('nx_auto_backup_interval', String(interval));
  }catch(e){console.warn('Auto backup save failed', e);}
  const display = document.getElementById('last-backup-time') || document.getElementById('nx-last-backup-time');
  if(display) display.textContent = enabled ? 'تم حفظ الإعدادات' : 'غير مفعل';
  showToast(enabled ? '✅ تم تفعيل النسخ التلقائي' : '⚠️ تم تعطيل النسخ التلقائي');
}




// ═══════════════════════════════════════════════════════════════
// 🎯 نظام التسويق الاحترافي — Nextor Marketing Engine
// ═══════════════════════════════════════════════════════════════

// ── 1. Live Sales Notifications (Social Proof) ──────────────────
(function _nxLiveSales() {
  var sales = [
    { name: 'أ**د', city: 'المنامة', product: 'Netflix Premium', time: 2 },
    { name: 'م**ر', city: 'الرفاع',  product: 'PS Plus 12 شهر', time: 5 },
    { name: 'ف**ل', city: 'المحرق', product: 'Spotify Premium', time: 8 },
    { name: 'س**ن', city: 'عيسى',   product: 'ChatGPT Plus',   time: 12 },
    { name: 'خ**د', city: 'سترة',   product: 'Steam Games',    time: 15 },
    { name: 'ن**ه', city: 'البديع', product: 'Midjourney شهر', time: 18 },
    { name: 'ع**ب', city: 'حمد',    product: 'PS5 Game',        time: 22 },
    { name: 'ر**ن', city: 'زلاق',   product: 'Xbox Game Pass',  time: 25 },
  ];
  var idx = 0;
  var toast = null;

  function showSaleToast() {
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'nx-sale-toast';
      toast.style.cssText = 'position:fixed;bottom:24px;right:24px;background:#12121f;border:1px solid rgba(34,197,94,.25);border-radius:14px;padding:12px 16px;z-index:9998;display:flex;align-items:center;gap:12px;max-width:280px;box-shadow:0 8px 32px rgba(0,0,0,.6);transform:translateX(320px);transition:transform .4s cubic-bezier(.34,1.25,.64,1);font-family:Cairo,sans-serif';
      document.body.appendChild(toast);
    }

  var items = cart.map(function(item) {
    var p = (window.products||[]).find(function(x){ return x.id===item.id; });
    return { id: item.id, name: p?p.name:'منتج', priceUSD: p?p.priceUSD:0, quantity: item.qty||1 };
  });
  var total = items.reduce(function(s,i){ return s+(i.priceUSD*i.quantity); }, 0);
  var totalBHD = (total*0.377).toFixed(3) + ' د.ب';
  var sessionId = sessionStorage.getItem('nx_session_id') || Date.now().toString(36);
  sessionStorage.setItem('nx_session_id', sessionId);

  fetch('/.netlify/functions/marketing', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'abandoned_cart', email, cartItems: items, cartTotal: totalBHD, sessionId })
  }).catch(function(){});
}
// تفعيل كشف السلة المتروكة عند مغادرة الصفحة
window.addEventListener('beforeunload', function() {
  if (cart && cart.length) _nxTrackCartAbandonment();
});

// ── 4. Referral System UI ───────────────────────────────────────
async function nxGetReferralCode() {
  var email = '';
  try {
    if (typeof _acctUser !== 'undefined' && _acctUser && _acctUser.email) email = _acctUser.email;
    else { var sess = JSON.parse(sessionStorage.getItem('nx_user_session')||'null'); if(sess) email=sess.email; }
  } catch(e) {}
  if (!email) { if(typeof showToast==='function') showToast('⚠️ سجّل دخول أولاً'); return; }

  try {
    var resp = await fetch('/.netlify/functions/marketing', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'referral_create', email })
    });
    var data = await resp.json();
    if (data.code) {
      var msg = 'رابط الإحالة الخاص بك:\n' + data.link + '\n\nكوبون خصم صديقك: ' + data.code + ' (' + data.discount + '% خصم)';
      if (navigator.share) {
        navigator.share({ title: 'نكستور — متجر رقمي', text: 'اشتري من نكستور بخصم ' + data.discount + '%', url: data.link }).catch(function(){});
      } else {
        navigator.clipboard.writeText(data.link).catch(function(){});
        if(typeof showToast==='function') showToast('✅ تم نسخ رابط الإحالة!');
      }
      _nxShowReferralModal(data);
    }
  } catch(e) { if(typeof showToast==='function') showToast('❌ خطأ، حاول مجدداً'); }
}

function _nxShowReferralModal(data) {
  var existing = document.getElementById('nx-referral-modal');
  if (existing) existing.remove();
  var modal = document.createElement('div');
  modal.id = 'nx-referral-modal';
  modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.8);z-index:10000;display:flex;align-items:center;justify-content:center;padding:20px;backdrop-filter:blur(8px)';
  modal.innerHTML = '<div style="background:#0f0f1a;border:1px solid rgba(245,200,66,.2);border-radius:20px;padding:32px;max-width:400px;width:100%;text-align:center;font-family:Cairo,sans-serif;animation:pop .4s cubic-bezier(.34,1.25,.64,1)">' +
    '<div style="font-size:2.5rem;margin-bottom:12px">🔗</div>' +
    '<h2 style="color:#f5c842;margin-bottom:8px;font-size:1.1rem">رابط الإحالة الخاص بك</h2>' +
    '<p style="color:#888;font-size:.82rem;margin-bottom:16px">شارك الرابط — كل عملية شراء عبره تحصل على <strong style="color:#4ade80">5% عمولة</strong></p>' +
    '<div style="background:rgba(245,200,66,.06);border:1px dashed rgba(245,200,66,.3);border-radius:10px;padding:10px;margin-bottom:10px;font-family:monospace;font-size:.78rem;color:#f5c842;word-break:break-all">' + data.link + '</div>' +
    '<div style="background:rgba(245,200,66,.06);border:1px dashed rgba(245,200,66,.3);border-radius:10px;padding:10px;margin-bottom:16px">' +
    '<div style="font-size:.7rem;color:#888;margin-bottom:4px">كوبون خصم صديقك</div>' +
    '<div style="font-family:monospace;font-size:1.2rem;font-weight:900;color:#f5c842;letter-spacing:3px">' + data.code + '</div>' +
    '<div style="font-size:.7rem;color:#4ade80">يحصل صديقك على ' + data.discount + '% خصم</div></div>' +
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
    '<button onclick="navigator.clipboard&&navigator.clipboard.writeText(this.dataset.link);this.textContent=\x27✓ نُسخ!\x27" data-link="' + data.link + '" style="background:rgba(245,200,66,.1);border:1px solid rgba(245,200,66,.3);color:var(--gold);padding:3px 10px;border-radius:6px;font-size:.7rem;font-weight:700;cursor:pointer;font-family:Cairo,sans-serif;transition:background .15s">نسخ الرابط</button>' +
    '<button onclick="this.parentElement&&this.parentElement.remove()" style="background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);color:#888;padding:10px;border-radius:10px;font-weight:700;cursor:pointer;font-family:Cairo,sans-serif;font-size:.82rem">إغلاق</button>' +
    '</div></div>';
  document.body.appendChild(modal);
}

// ── 5. Check referral code from URL ────────────────────────────
(function _nxCheckRefCode() {
  try {
    var ref = new URLSearchParams(location.search).get('ref');
    if (!ref) return;
    sessionStorage.setItem('nx_ref_code', ref);
    // تطبيق الخصم تلقائياً
    fetch('/.netlify/functions/marketing', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'referral_check', code: ref })
    }).then(function(r){ return r.json(); }).then(function(data) {
      if (data.valid && typeof showToast === 'function') {
        setTimeout(function() { showToast('🎁 خصم ' + data.discount + '% مُفعَّل تلقائياً!'); }, 2000);
      }
    }).catch(function(){});
  } catch(e) {}
})();

// ── 6. Flash Sale Banner ─────────────────────────────────────────
async function _nxLoadFlashSales() {
  try {
    var resp = await fetch('/.netlify/functions/marketing', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'flash_sale_get' })
    });
    var data = await resp.json();
    if (!data.sales || !data.sales.length) return;
    var sale = data.sales[0];
    if (!sale) return;
    var bar = document.createElement('div');
    bar.id = 'nx-flash-bar';
    bar.style.cssText = 'background:linear-gradient(90deg,#7c3aed,#4f46e5,#2563eb);color:#fff;text-align:center;padding:10px 20px;font-family:Cairo,sans-serif;font-size:.85rem;font-weight:700;position:relative;z-index:200;display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap';
    var endsAt = sale.endsAt ? new Date(sale.endsAt) : new Date(Date.now() + 3600000);
    var countdown = document.createElement('span');
    countdown.style.cssText = 'background:rgba(255,255,255,.2);padding:2px 10px;border-radius:6px;font-family:monospace';
    bar.innerHTML = '⚡ ' + (sale.label||'عرض محدود') + ' — خصم <strong>' + sale.discount + '%</strong> &nbsp;|&nbsp; ينتهي خلال: ';
    bar.appendChild(countdown);
    var closeBtn = document.createElement('button');
    closeBtn.innerHTML = '✕';
    closeBtn.style.cssText = 'background:rgba(255,255,255,.15);border:none;color:#fff;width:22px;height:22px;border-radius:50%;cursor:pointer;position:absolute;left:12px;top:50%;transform:translateY(-50%);font-size:.75rem';
    closeBtn.onclick = function() { bar.remove(); };
    bar.appendChild(closeBtn);
    document.body.insertBefore(bar, document.body.firstChild);
    // Countdown
    var updateCountdown = function() {
      var diff = endsAt - new Date();
      if (diff <= 0) { countdown.textContent = 'انتهى'; return; }
      var h = Math.floor(diff/3600000);
      var m = Math.floor((diff%3600000)/60000);
      var s = Math.floor((diff%60000)/1000);
      countdown.textContent = (h?h+'س ':'') + m + 'د ' + s + 'ث';
    };
    updateCountdown();
    setInterval(updateCountdown, 1000);
  } catch(e) {}
}
document.addEventListener('DOMContentLoaded', function() { setTimeout(_nxLoadFlashSales, 1000); });

// AI nav injection removed per user request. Previously added dynamic button deleted.

// ── 7. نظام التسويق في لوحة الإدارة ────────────────────────────
async function renderMarketingTab() {
  var container = document.getElementById('atab-marketing');
  if (!container) return;
  var isAdmin = typeof isSuperAdmin === 'function' ? isSuperAdmin() : false;
  if (!isAdmin) { container.innerHTML = '<div style="padding:40px;text-align:center;color:var(--muted)">🔒 للمسؤول الرئيسي فقط</div>'; return; }

  var secret = sessionStorage.getItem('nx_admin_secret') || prompt('أدخل ADMIN_SECRET لتحميل بيانات التسويق:') || '';
  if (!secret) { container.innerHTML = '<div style="padding:40px;text-align:center;color:var(--muted)">🔒 يتطلب ADMIN_SECRET</div>'; return; }
  sessionStorage.setItem('nx_admin_secret', secret);

  container.innerHTML = '<div style="padding:20px;display:flex;flex-direction:column;gap:20px;max-width:900px;margin:0 auto">'+
    '<div style="background:linear-gradient(135deg,rgba(124,58,237,.12),rgba(79,70,229,.06));border:1px solid rgba(124,58,237,.25);border-radius:16px;padding:20px;display:flex;align-items:center;gap:14px">'+
      '<span style="font-size:1.8rem">🎯</span>'+
      '<div><div style="font-weight:900;font-size:1.05rem;color:#a78bfa">مركز التسويق</div><div style="font-size:.8rem;color:var(--muted);margin-top:2px">حملات إيميل، فلاش سيل، إحالات، وسلال متروكة — كل شي مربوط بالبيانات الحقيقية عبر السيرفر</div></div>'+
    '</div>'+
    '<div id="mkt-stats-row" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px"></div>'+
    '<div style="display:flex;gap:8px;flex-wrap:wrap;border-bottom:1px solid rgba(255,255,255,.08);padding-bottom:12px">'+
      '<button class="mkt-subtab active" data-s="campaigns" onclick="mktSwitchSection(\'campaigns\')">📧 الحملات</button>'+
      '<button class="mkt-subtab" data-s="flash" onclick="mktSwitchSection(\'flash\')">⚡ الفلاش سيل</button>'+
      '<button class="mkt-subtab" data-s="referrals" onclick="mktSwitchSection(\'referrals\')">🔗 الإحالات</button>'+
      '<button class="mkt-subtab" data-s="carts" onclick="mktSwitchSection(\'carts\')">🛒 السلال المتروكة</button>'+
    '</div>'+
    '<div id="mkt-section-campaigns" class="mkt-section"></div>'+
    '<div id="mkt-section-flash" class="mkt-section" style="display:none"></div>'+
    '<div id="mkt-section-referrals" class="mkt-section" style="display:none"></div>'+
    '<div id="mkt-section-carts" class="mkt-section" style="display:none"></div>'+
    '<div style="background:rgba(56,189,248,.06);border:1px solid rgba(56,189,248,.2);border-radius:12px;padding:12px 16px;font-size:.76rem;color:var(--muted);line-height:1.8">'+
      '💡 ملاحظة: هذي السلال المتروكة مرتبطة بإيميلات حقيقية (يمكن إعادة إرسال تذكير للعميل نفسه). '+
      'أما تبويب <b style="color:var(--txt)">🛒 السلات المتروكة</b> بالأعلى فيعرض بيانات مجهولة الهوية لتحليل المنتجات الأكثر تركاً فقط — الاثنين مفيدين لأغراض مختلفة.'+
    '</div>'+
  '</div>'+
  '<style>.mkt-subtab{background:var(--d3);border:1px solid rgba(255,255,255,.08);color:var(--muted);padding:8px 16px;border-radius:9px;cursor:pointer;font-family:Cairo,sans-serif;font-size:.82rem;font-weight:700}.mkt-subtab.active{background:linear-gradient(135deg,#7c3aed,#4f46e5);color:#fff;border-color:transparent}</style>';

  mktLoadStats();
  mktRenderCampaigns();
}
window.mktSwitchSection = function(name){
  document.querySelectorAll('.mkt-subtab').forEach(function(b){ b.classList.toggle('active', b.dataset.s===name); });
  document.querySelectorAll('.mkt-section').forEach(function(s){ s.style.display = s.id==='mkt-section-'+name ? '' : 'none'; });
  if(name==='campaigns') mktRenderCampaigns();
  if(name==='flash') mktRenderFlashSales();
  if(name==='referrals') mktRenderReferrals();
  if(name==='carts') mktRenderAbandonedCarts();
};

async function mktFetch(action, extra){
  var secret = sessionStorage.getItem('nx_admin_secret')||'';
  var r = await fetch('/.netlify/functions/marketing', {
    method:'POST', headers:{'Content-Type':'application/json','x-admin-secret':secret},
    body: JSON.stringify(Object.assign({action:action}, extra||{}))
  });
  return r.json();
}

async function mktLoadStats(){
  var stats = await mktFetch('analytics').catch(function(){ return {}; });
  var row = document.getElementById('mkt-stats-row');
  if(!row) return;
  row.innerHTML =
    _mktStat('📦', 'الطلبات المكتملة', stats.orders || 0, '#4ade80') +
    _mktStat('💰', 'الإيرادات', (stats.revenue || 0) + ' د.ب', '#f5c842') +
    _mktStat('🛒', 'سلال متروكة', stats.abandonedCarts || 0, '#f59e0b') +
    _mktStat('🔗', 'إحالات نشطة', stats.activeReferrals || 0, '#a855f7') +
    _mktStat('📨', 'حملات مُرسَلة', stats.campaignsSent || 0, '#60a5fa') +
    _mktStat('📊', 'معدل التحويل', stats.conversionRate || 'N/A', '#22d3ee');
}

function _mktStat(icon, label, value, color) {
  return '<div style="background:var(--d2);border:1px solid rgba(255,255,255,.06);border-radius:12px;padding:16px;text-align:center"><div style="font-size:1.5rem;margin-bottom:6px">' + icon + '</div>' +
    '<div style="font-size:1.2rem;font-weight:900;color:' + color + '">' + value + '</div>' +
    '<div style="font-size:.75rem;color:var(--muted);margin-top:3px">' + label + '</div></div>';
}

// ══════════════════════════════════════════════════════════
// 📧 الحملات — تقسيم الجمهور + إرسال + سجل الحملات
// ══════════════════════════════════════════════════════════
var MKT_SEGMENT_AR = {all:'كل العملاء',recent30:'مشترون آخر 30 يوم',highvalue:'عملاء VIP (≥20 د.ب)',abandoned:'سلال متروكة',referrers:'أصحاب إحالات'};

async function mktRenderCampaigns(){
  var box = document.getElementById('mkt-section-campaigns');
  if(!box) return;
  box.innerHTML = '<div style="text-align:center;padding:20px;color:var(--muted)">جارٍ التحميل…</div>';

  var counts = await mktFetch('segment_count').catch(function(){ return {}; });

  box.innerHTML =
    '<div style="background:var(--d2);border-radius:14px;padding:20px;margin-bottom:16px">' +
    '<div style="font-weight:800;font-size:.95rem;margin-bottom:14px;color:var(--txt)">📧 إنشاء حملة إيميل جديدة</div>' +
    '<div style="display:grid;gap:10px">' +
      '<select id="mkt-segment" style="padding:10px;border:1px solid rgba(255,255,255,.1);border-radius:10px;background:var(--d3);color:var(--txt);font-family:Cairo,sans-serif">' +
        Object.keys(MKT_SEGMENT_AR).map(function(k){ return '<option value="'+k+'">'+MKT_SEGMENT_AR[k]+' ('+(counts[k]??'—')+' عميل)</option>'; }).join('') +
      '</select>' +
      '<input id="mkt-email-subject" placeholder="عنوان الإيميل" style="width:100%;padding:10px;border:1px solid rgba(255,255,255,.1);border-radius:10px;background:var(--d3);color:var(--txt);font-family:Cairo,sans-serif">' +
      '<textarea id="mkt-email-body" rows="4" placeholder="محتوى الإيميل..." style="width:100%;padding:10px;border:1px solid rgba(255,255,255,.1);border-radius:10px;background:var(--d3);color:var(--txt);font-family:Cairo,sans-serif;resize:vertical"></textarea>' +
      '<button onclick="mktSendCampaign()" style="background:linear-gradient(135deg,#059669,#047857);color:#fff;border:none;padding:11px;border-radius:10px;font-weight:800;cursor:pointer;font-family:Cairo,sans-serif">📧 إرسال الحملة</button>' +
      '<div style="font-size:.72rem;color:var(--muted)">⚠ الحد الأقصى 500 مستلم لكل إرسال (قيد تقني من Netlify Functions)</div>' +
    '</div></div>' +
    '<div style="background:var(--d2);border-radius:14px;padding:20px">' +
    '<div style="font-weight:800;font-size:.95rem;margin-bottom:14px;color:var(--txt)">📜 سجل الحملات السابقة</div>' +
    '<div id="mkt-campaign-history"><div style="color:var(--muted);text-align:center;padding:14px">جارٍ التحميل…</div></div>' +
    '</div>';

  mktLoadCampaignHistory();
}

async function mktLoadCampaignHistory(){
  var box = document.getElementById('mkt-campaign-history');
  if(!box) return;
  var d = await mktFetch('campaign_history').catch(function(){ return {campaigns:[]}; });
  var list = d.campaigns||[];
  if(!list.length){ box.innerHTML = '<div style="color:var(--muted);text-align:center;padding:14px;font-size:.85rem">لا توجد حملات مُرسَلة بعد</div>'; return; }
  box.innerHTML = list.map(function(c){
    return '<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid rgba(255,255,255,.05);font-size:.82rem">'+
      '<div><b>'+(c.subject||'—')+'</b><div style="color:var(--muted);font-size:.72rem;margin-top:2px">'+(MKT_SEGMENT_AR[c.segment]||c.segment)+' — '+(c.sentAt?new Date(c.sentAt).toLocaleString('ar-BH',{dateStyle:'short',timeStyle:'short'}):'')+'</div></div>'+
      '<div style="color:var(--gold);font-weight:800">'+c.sentCount+'/'+c.totalRecipients+'</div>'+
    '</div>';
  }).join('');
}

async function mktSendCampaign() {
  var segment = document.getElementById('mkt-segment')?.value || 'all';
  var subject = document.getElementById('mkt-email-subject')?.value.trim();
  var body    = document.getElementById('mkt-email-body')?.value.trim();
  if (!subject || !body) { if(typeof showToast==='function') showToast('⚠️ أدخل العنوان والمحتوى'); return; }
  if (!confirm('إرسال هذه الحملة لشريحة "'+(MKT_SEGMENT_AR[segment]||segment)+'"؟')) return;
  try {
    var data = await mktFetch('send_campaign', { subject: subject, text: body, segment: segment, html: '<div style="font-family:Cairo,sans-serif;direction:rtl;padding:20px">' + body + '</div>' });
    if(data.error){ if(typeof showToast==='function') showToast('❌ '+data.error); return; }
    if(typeof showToast==='function') showToast('✅ أُرسل لـ ' + data.sent + ' من ' + data.total + ' عميل!');
    document.getElementById('mkt-email-subject').value=''; document.getElementById('mkt-email-body').value='';
    mktLoadCampaignHistory(); mktLoadStats();
  } catch(e) { if(typeof showToast==='function') showToast('❌ خطأ في الإرسال'); }
}

// ══════════════════════════════════════════════════════════
// ⚡ الفلاش سيل — إنشاء + إدارة القائمة (إنهاء مبكر)
// ══════════════════════════════════════════════════════════
async function mktRenderFlashSales(){
  var box = document.getElementById('mkt-section-flash');
  if(!box) return;
  box.innerHTML =
    '<div style="background:var(--d2);border-radius:14px;padding:20px;margin-bottom:16px">' +
    '<div style="font-weight:800;font-size:.95rem;margin-bottom:14px;color:var(--txt)">⚡ إنشاء فلاش سيل جديد</div>' +
    '<div style="display:grid;gap:10px">' +
    '<input id="mkt-sale-label" placeholder="عنوان العرض (مثل: عيد الأضحى)" style="width:100%;padding:10px;border:1px solid rgba(255,255,255,.1);border-radius:10px;background:var(--d3);color:var(--txt);font-family:Cairo,sans-serif">' +
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' +
    '<input id="mkt-sale-discount" type="number" placeholder="نسبة الخصم %" style="padding:10px;border:1px solid rgba(255,255,255,.1);border-radius:10px;background:var(--d3);color:var(--txt);font-family:Cairo,sans-serif">' +
    '<input id="mkt-sale-ends" type="datetime-local" style="padding:10px;border:1px solid rgba(255,255,255,.1);border-radius:10px;background:var(--d3);color:var(--txt);font-family:Cairo,sans-serif">' +
    '</div>' +
    '<button onclick="mktCreateFlashSale()" style="background:linear-gradient(135deg,#7c3aed,#4f46e5);color:#fff;border:none;padding:11px;border-radius:10px;font-weight:800;cursor:pointer;font-family:Cairo,sans-serif">⚡ إطلاق الفلاش سيل</button>' +
    '</div></div>' +
    '<div style="background:var(--d2);border-radius:14px;padding:20px">' +
    '<div style="font-weight:800;font-size:.95rem;margin-bottom:14px;color:var(--txt)">📋 كل العروض</div>' +
    '<div id="mkt-flash-list"><div style="color:var(--muted);text-align:center;padding:14px">جارٍ التحميل…</div></div></div>';

  mktLoadFlashList();
}

async function mktLoadFlashList(){
  var box = document.getElementById('mkt-flash-list');
  if(!box) return;
  var d = await mktFetch('flash_sale_list').catch(function(){ return {sales:[]}; });
  var list = d.sales||[];
  if(!list.length){ box.innerHTML = '<div style="color:var(--muted);text-align:center;padding:14px;font-size:.85rem">لا توجد عروض بعد</div>'; return; }
  box.innerHTML = list.map(function(s){
    var active = s.active && (!s.endsAt || new Date(s.endsAt).getTime() > Date.now());
    return '<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid rgba(255,255,255,.05);font-size:.82rem">'+
      '<div><b>'+(s.label||'فلاش سيل')+'</b> — <span style="color:var(--gold)">'+(s.discount||0)+'%</span>'+
        '<div style="color:var(--muted);font-size:.72rem;margin-top:2px">'+(active?'🟢 نشط':'⚫ منتهي')+(s.endsAt?(' — ينتهي '+new Date(s.endsAt).toLocaleString('ar-BH',{dateStyle:'short',timeStyle:'short'})):'')+'</div></div>'+
      (active ? '<button onclick="mktEndFlashSale(\''+s.saleId+'\')" style="background:rgba(239,68,68,.1);border:1px solid rgba(239,68,68,.3);color:#ef4444;padding:5px 12px;border-radius:8px;cursor:pointer;font-size:.75rem;font-weight:700;font-family:Cairo,sans-serif">⏹ إنهاء الآن</button>' : '') +
    '</div>';
  }).join('');
}

window.mktEndFlashSale = async function(saleId){
  if(!confirm('إنهاء هذا العرض الآن؟')) return;
  var d = await mktFetch('flash_sale_end', {saleId: saleId}).catch(function(){ return {}; });
  if(d.success){ if(typeof showToast==='function') showToast('✅ تم إنهاء العرض'); mktLoadFlashList(); }
  else { if(typeof showToast==='function') showToast('❌ فشل الإجراء'); }
};

async function mktCreateFlashSale() {
  var label    = document.getElementById('mkt-sale-label')?.value.trim();
  var discount = document.getElementById('mkt-sale-discount')?.value;
  var endsAt   = document.getElementById('mkt-sale-ends')?.value;
  if (!discount) { if(typeof showToast==='function') showToast('⚠️ أدخل نسبة الخصم'); return; }
  try {
    await mktFetch('flash_sale_create', { label: label||'فلاش سيل', discount: Number(discount), endsAt: endsAt||null, productIds: [] });
    if(typeof showToast==='function') showToast('✅ تم إطلاق الفلاش سيل!');
    if(typeof _nxLoadFlashSales==='function') _nxLoadFlashSales();
    document.getElementById('mkt-sale-label').value=''; document.getElementById('mkt-sale-discount').value='';
    mktLoadFlashList();
  } catch(e) { if(typeof showToast==='function') showToast('❌ خطأ'); }
}

// ══════════════════════════════════════════════════════════
// 🔗 الإحالات — لوحة الصدارة
// ══════════════════════════════════════════════════════════
async function mktRenderReferrals(){
  var box = document.getElementById('mkt-section-referrals');
  if(!box) return;
  box.innerHTML = '<div style="text-align:center;padding:20px;color:var(--muted)">جارٍ التحميل…</div>';
  var d = await mktFetch('referral_leaderboard').catch(function(){ return {leaderboard:[]}; });
  var list = (d.leaderboard||[]).filter(function(r){ return (r.uses||0) > 0; });
  if(!list.length){ box.innerHTML = '<div style="background:var(--d2);border-radius:14px;padding:30px;text-align:center;color:var(--muted)">لا توجد إحالات نشطة بعد</div>'; return; }
  box.innerHTML = '<div style="background:var(--d2);border-radius:14px;padding:20px">'+
    '<div style="font-weight:800;font-size:.95rem;margin-bottom:14px;color:var(--txt)">🏆 لوحة صدارة الإحالات</div>'+
    list.map(function(r,i){
      var medal = i===0?'🥇':i===1?'🥈':i===2?'🥉':'#'+(i+1);
      return '<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid rgba(255,255,255,.05);font-size:.85rem">'+
        '<div><span style="margin-inline-end:8px">'+medal+'</span><b>'+(r.ownerEmail||'—')+'</b> <span style="color:var(--muted);font-size:.75rem">('+(r.code||'')+')</span></div>'+
        '<div style="display:flex;gap:14px"><span style="color:var(--muted)">'+(r.uses||0)+' استخدام</span><span style="color:#22c55e;font-weight:800">$'+(Number(r.earnings)||0).toFixed(2)+'</span></div>'+
      '</div>';
    }).join('')+
  '</div>';
}

// ══════════════════════════════════════════════════════════
// 🛒 السلال المتروكة — قائمة + إعادة إرسال يدوي
// ══════════════════════════════════════════════════════════
async function mktRenderAbandonedCarts(){
  var box = document.getElementById('mkt-section-carts');
  if(!box) return;
  box.innerHTML = '<div style="text-align:center;padding:20px;color:var(--muted)">جارٍ التحميل…</div>';
  var d = await mktFetch('abandoned_cart_list').catch(function(){ return {carts:[]}; });
  var list = d.carts||[];
  if(!list.length){ box.innerHTML = '<div style="background:var(--d2);border-radius:14px;padding:30px;text-align:center;color:var(--muted)">لا توجد سلال متروكة حالياً 🎉</div>'; return; }
  window._mktCartsData = {};
  list.forEach(function(c){ window._mktCartsData[c.id] = c; });
  box.innerHTML = '<div style="background:var(--d2);border-radius:14px;padding:20px">'+
    '<div style="font-weight:800;font-size:.95rem;margin-bottom:14px;color:var(--txt)">🛒 السلال المتروكة ('+list.length+')</div>'+
    list.map(function(c){
      return '<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid rgba(255,255,255,.05);font-size:.82rem;flex-wrap:wrap;gap:8px">'+
        '<div><b>'+(c.email||'—')+'</b><div style="color:var(--muted);font-size:.72rem;margin-top:2px">'+(c.cartTotal||'')+' — '+(c.createdAt?new Date(c.createdAt).toLocaleString('ar-BH',{dateStyle:'short',timeStyle:'short'}):'')+(c.lastResendAt?' — آخر إعادة إرسال: '+new Date(c.lastResendAt).toLocaleString('ar-BH',{dateStyle:'short'}):'')+'</div></div>'+
        '<button onclick="mktResendAbandoned(\''+c.id+'\')" style="background:rgba(245,200,66,.1);border:1px solid rgba(245,200,66,.3);color:var(--gold);padding:6px 12px;border-radius:8px;cursor:pointer;font-size:.75rem;font-weight:700;font-family:Cairo,sans-serif">📧 إعادة إرسال</button>'+
      '</div>';
    }).join('')+
  '</div>';
}

window.mktResendAbandoned = async function(docId){
  var c = (window._mktCartsData||{})[docId];
  if(!c) return;
  var d = await mktFetch('resend_abandoned_email', { docId: docId, email: c.email, cartItems: c.cartItems, cartTotal: c.cartTotal }).catch(function(){ return {}; });
  if(d.success){ if(typeof showToast==='function') showToast('✅ تم إعادة الإرسال'); mktRenderAbandonedCarts(); }
  else { if(typeof showToast==='function') showToast('❌ فشل الإرسال'); }
};

// تصدير دائم
window.renderMarketingTab = renderMarketingTab;



// ════════════════════════════════════════════════════════
// 📦 تبويب العروض المجمعة الاحترافي
// ════════════════════════════════════════════════════════
function renderBundlesTab() {
  var container = document.getElementById('atab-bundles-mgmt');
  if (!container) return;

  window._selectedBundleIds = window._selectedBundleIds || [];

  container.innerHTML = '<div style="padding:20px;display:flex;flex-direction:column;gap:20px">' +

    // Header
    '<div style="background:linear-gradient(135deg,rgba(245,200,66,.08),rgba(124,58,237,.06));border:1px solid rgba(245,200,66,.15);border-radius:16px;padding:20px;display:flex;align-items:center;gap:14px">' +
    '<div style="font-size:2rem">📦</div>' +
    '<div>' +
      '<div style="font-weight:900;font-size:1rem;color:var(--gold)">العروض المجمّعة</div>' +
      '<div style="font-size:.78rem;color:var(--muted);margin-top:2px">أنشئ عروضاً تجمع أكثر من منتج بسعر مخفّض</div>' +
    '</div></div>' +

    // Form: Create bundle
    '<div style="background:var(--d2);border-radius:16px;padding:22px;border:1px solid rgba(255,255,255,.06)">' +
    '<div style="font-weight:800;font-size:.92rem;margin-bottom:18px;color:var(--txt);display:flex;align-items:center;gap:8px"><span style="font-size:1.1rem">✨</span> إنشاء عرض مجمّع جديد</div>' +

    // Basic info
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:14px">' +
      '<div>' +
        '<label style="font-size:.75rem;color:var(--muted);font-weight:700;display:block;margin-bottom:5px">اسم العرض *</label>' +
        '<input id="nb-title" placeholder="مثال: باقة الألعاب الكبرى" style="width:100%;padding:10px 12px;border:1.5px solid rgba(255,255,255,.08);border-radius:10px;background:var(--d3);color:var(--txt);font-family:Cairo,sans-serif;font-size:.85rem;outline:none">' +
      '</div>' +
      '<div>' +
        '<label style="font-size:.75rem;color:var(--muted);font-weight:700;display:block;margin-bottom:5px">الوصف</label>' +
        '<input id="nb-desc" placeholder="مثال: ألعاب PS5 + Spotify" style="width:100%;padding:10px 12px;border:1.5px solid rgba(255,255,255,.08);border-radius:10px;background:var(--d3);color:var(--txt);font-family:Cairo,sans-serif;font-size:.85rem;outline:none">' +
      '</div>' +
    '</div>' +

    '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;margin-bottom:18px">' +
      '<div>' +
        '<label style="font-size:.75rem;color:var(--muted);font-weight:700;display:block;margin-bottom:5px">نسبة الخصم %</label>' +
        '<input id="nb-discount" type="number" value="20" min="0" max="80" placeholder="20" oninput="_updateBundlePreview()" style="width:100%;padding:10px 12px;border:1.5px solid rgba(255,255,255,.08);border-radius:10px;background:var(--d3);color:var(--txt);font-family:Cairo,sans-serif;font-size:.85rem;outline:none">' +
      '</div>' +
      '<div>' +
        '<label style="font-size:.75rem;color:var(--muted);font-weight:700;display:block;margin-bottom:5px">سعر مخصص $ (اختياري)</label>' +
        '<input id="nb-custom-price" type="number" step="0.01" placeholder="أو اتركه فارغاً" oninput="_updateBundlePreview()" style="width:100%;padding:10px 12px;border:1.5px solid rgba(255,255,255,.08);border-radius:10px;background:var(--d3);color:var(--txt);font-family:Cairo,sans-serif;font-size:.85rem;outline:none">' +
      '</div>' +
      '<div>' +
        '<label style="font-size:.75rem;color:var(--muted);font-weight:700;display:block;margin-bottom:5px">الشارة</label>' +
        '<input id="nb-badge" placeholder="🔥 الأكثر مبيعاً" style="width:100%;padding:10px 12px;border:1.5px solid rgba(255,255,255,.08);border-radius:10px;background:var(--d3);color:var(--txt);font-family:Cairo,sans-serif;font-size:.85rem;outline:none">' +
      '</div>' +
    '</div>' +

    // Product picker
    '<label style="font-size:.75rem;color:var(--muted);font-weight:700;display:block;margin-bottom:10px">اختر المنتجات * (اضغط للتحديد)</label>' +
    '<div id="nb-prod-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:8px;margin-bottom:14px"></div>' +

    // Preview
    '<div id="nb-preview" style="display:none;background:rgba(245,200,66,.05);border:1px solid rgba(245,200,66,.15);border-radius:12px;padding:14px;margin-bottom:14px"></div>' +

    // Submit
    '<button id="nb-add-btn" onclick="adminAddBundle()" style="width:100%;background:linear-gradient(135deg,var(--gold),#e8b520);color:var(--d1);border:none;padding:13px;border-radius:12px;font-weight:900;font-size:.92rem;cursor:pointer;font-family:Cairo,sans-serif">✅ إضافة العرض المجمّع</button>' +
    '</div>' +

    // Existing bundles
    '<div style="background:var(--d2);border-radius:16px;padding:22px;border:1px solid rgba(255,255,255,.06)">' +
    '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">' +
      '<div style="font-weight:800;font-size:.92rem;color:var(--txt);display:flex;align-items:center;gap:8px"><span>📋</span> العروض المجمّعة الحالية</div>' +
      '<span style="background:rgba(245,200,66,.1);color:var(--gold);padding:3px 10px;border-radius:20px;font-size:.75rem;font-weight:700">' + (typeof BUNDLES !== 'undefined' ? BUNDLES.length : 0) + ' عرض</span>' +
    '</div>' +
    '<div id="bundles-admin-list"></div>' +
    '</div>' +

    '</div>';

  // Render product picker and bundles list
  setTimeout(function() {
    _renderBundleProductPicker();
    renderBundlesAdmin();
  }, 50);
}
// تصدير دائم
window.renderBundlesTab = renderBundlesTab;

})();



// ── renderApprovalsTab ──
function renderApprovalsTab() {
  var el = document.getElementById('atab-approvals');
  if (!el) return;
  var orders = (storeStats.orders || []).filter(function(o) {
    return o.status === 'pending' || o.status === 'processing' || !o.status;
  });
  var badge = document.getElementById('approval-badge');
  if (badge) {
    badge.textContent = orders.length;
    badge.style.display = orders.length ? 'inline-flex' : 'none';
  }
  if (!orders.length) {
    el.innerHTML = '<div style="text-align:center;padding:50px;color:var(--muted);font-size:.9rem">لا توجد طلبات قيد المراجعة ✅</div>';
    return;
  }
  var html = '<div style="max-width:800px;display:flex;flex-direction:column;gap:12px;padding:4px 0">';
  for (var i = 0; i < orders.length; i++) {
    var o = orders[i];
    var d = o.date ? new Date(o.date).toLocaleDateString('ar-SA') : '—';
    html += '<div class="acard" style="display:flex;align-items:center;gap:16px;flex-wrap:wrap">';
    html += '<div style="flex:1;min-width:180px">';
    html += '<div style="font-weight:900;font-size:.92rem;color:var(--txt)">' + (o.id || '—') + '</div>';
    html += '<div style="font-size:.78rem;color:var(--muted);margin-top:3px">' + (o.email || '') + ' · ' + d + '</div>';
    html += '</div>';
    html += '<div style="font-size:1rem;font-weight:900;color:var(--gold)">' + (o.total || 0) + ' ' + (o.currency || 'BD') + '</div>';
    html += '<div style="display:flex;gap:8px">';
    html += '<button onclick="approveOrder(\'' + o.id + '\')" style="background:rgba(34,197,94,.15);border:1px solid rgba(34,197,94,.35);color:var(--grn);padding:7px 16px;border-radius:8px;font-weight:700;cursor:pointer;font-family:\'Cairo\',sans-serif;font-size:.8rem">✅ قبول</button>';
    html += '<button onclick="rejectOrder(\'' + o.id + '\')" style="background:rgba(239,68,68,.1);border:1px solid rgba(239,68,68,.3);color:var(--red);padding:7px 16px;border-radius:8px;font-weight:700;cursor:pointer;font-family:\'Cairo\',sans-serif;font-size:.8rem">❌ رفض</button>';
    html += '</div></div>';
  }
  html += '</div>';
  el.innerHTML = html;
}

// ── 💬 توثيق الهاتف عبر واتساب — تبويب الإدارة ──
async function renderPhoneVerifyTab() {
  var el = document.getElementById('phone-verify-requests-list');
  if (!el) return;
  if (typeof window.fb_adminListPendingPhoneVerifications !== 'function') {
    el.innerHTML = '<div style="color:var(--muted);text-align:center;padding:30px">الخدمة غير متاحة حالياً</div>';
    return;
  }
  var list = await window.fb_adminListPendingPhoneVerifications();
  // شارة عدد الطلبات المعلَّقة على زر التبويب نفسه — لفت انتباه سريع
  var btn = document.getElementById('phone-verify-tab-btn');
  if (btn) btn.textContent = list.length ? ('💬 توثيق الهاتف (' + list.length + ')') : '💬 توثيق الهاتف';

  if (!list.length) {
    el.innerHTML = '<div style="color:var(--muted);text-align:center;padding:30px">✅ لا توجد طلبات توثيق معلَّقة حالياً</div>';
    return;
  }
  el.innerHTML = list.map(function(v) {
    var when = v.requestedAt && v.requestedAt.toDate ? v.requestedAt.toDate().toLocaleString('ar-BH') : '—';
    return '<div style="background:var(--d3);border:1px solid rgba(37,211,102,.2);border-radius:12px;padding:14px 16px;margin-bottom:10px;display:flex;align-items:center;gap:14px;flex-wrap:wrap">' +
      '<div style="flex:1;min-width:180px">' +
        '<div style="font-weight:700;font-size:.88rem">' + (v.email || '—') + '</div>' +
        '<div style="font-size:.78rem;color:var(--muted);direction:ltr;text-align:right;margin-top:2px">' + (v.phone || '—') + '</div>' +
        '<div style="font-size:.72rem;color:var(--muted);margin-top:2px">' + when + '</div>' +
      '</div>' +
      '<div style="font-family:monospace;font-size:1.3rem;font-weight:900;color:#25D366;letter-spacing:.08em;direction:ltr">' + (v.code || '—') + '</div>' +
      '<div style="display:flex;gap:8px">' +
        '<button onclick="adminConfirmPhoneVerify(\'' + v.id + '\',\'' + (v.phone||'').replace(/'/g,"\\'") + '\')" style="background:rgba(34,197,94,.15);border:1px solid rgba(34,197,94,.4);color:var(--grn);padding:8px 14px;border-radius:8px;font-weight:700;font-size:.8rem;cursor:pointer;font-family:Cairo,sans-serif">✅ تأكيد</button>' +
        '<button onclick="adminRejectPhoneVerify(\'' + v.id + '\')" style="background:rgba(239,68,68,.12);border:1px solid rgba(239,68,68,.3);color:#ef4444;padding:8px 14px;border-radius:8px;font-weight:700;font-size:.8rem;cursor:pointer;font-family:Cairo,sans-serif">❌ رفض</button>' +
      '</div>' +
    '</div>';
  }).join('');
}

async function adminConfirmPhoneVerify(uid, phone) {
  if (!confirm('تأكّدت من واتسابك إن الكود وصل من هذا الرقم بالضبط؟')) return;
  var res = await window.fb_adminConfirmPhoneVerification(uid, phone);
  if (res.ok) { if(typeof showToast==='function') showToast('✅ تم توثيق الرقم'); renderPhoneVerifyTab(); }
  else { if(typeof showToast==='function') showToast('❌ ' + (res.error||'فشل التأكيد')); }
}

async function adminRejectPhoneVerify(uid) {
  if (!confirm('رفض هذا الطلب؟')) return;
  var res = await window.fb_adminRejectPhoneVerification(uid);
  if (res.ok) { if(typeof showToast==='function') showToast('تم رفض الطلب'); renderPhoneVerifyTab(); }
  else { if(typeof showToast==='function') showToast('❌ ' + (res.error||'فشل')); }
}

function approveOrder(id) {
  var orders = storeStats.orders || [];
  var order = orders.find(function(o){ return o.id === id; });
  if (order) order.status = 'delivered';
  saveStats();
  // 🔥 مزامنة الحالة لـ Firestore حتى تنعكس بصفحة "حسابي" وتتبع الطلب (كانت مفقودة كلياً سابقاً)
  var fbId = order && order._fbId;
  if (fbId && typeof window.fb_updateOrderStatus === 'function') {
    window.fb_updateOrderStatus(fbId, 'delivered').catch(function(){});
  }
  renderApprovalsTab();
  renderAdminOrders();
  if (typeof showToast === 'function') showToast('تم قبول الطلب ✅');
}

function rejectOrder(id) {
  if (!confirm('هل تريد رفض هذا الطلب؟')) return;
  var orders = storeStats.orders || [];
  var order = orders.find(function(o){ return o.id === id; });
  if (order) order.status = 'cancelled';
  saveStats();
  var fbId = order && order._fbId;
  if (fbId && typeof window.fb_updateOrderStatus === 'function') {
    window.fb_updateOrderStatus(fbId, 'cancelled').catch(function(){});
  }
  renderApprovalsTab();
  renderAdminOrders();
  if (typeof showToast === 'function') showToast('تم رفض الطلب');
}

// ── renderInventory ──
function renderInventory() {
  var el = document.getElementById('atab-inventory');
  if (!el) return;
  var prods = window.products || [];
  if (!prods.length) {
    el.innerHTML = '<div style="text-align:center;padding:40px;color:var(--muted)">لا توجد منتجات</div>';
    return;
  }
  var rows = '';
  for (var i = 0; i < prods.length; i++) {
    var p = prods[i];
    var codes = p.codes || [];
    var used = 0;
    for (var j = 0; j < codes.length; j++) {
      if (codes[j].used || codes[j].status === 'used') used++;
    }
    var avail = codes.length - used;
    var pct = codes.length ? Math.round((avail / codes.length) * 100) : 0;
    var color = avail === 0 ? 'var(--red)' : avail < 3 ? '#f59e0b' : 'var(--grn)';
    rows += '<tr>';
    rows += '<td style="padding:12px 16px;font-weight:700">' + (p.name || '—') + '</td>';
    rows += '<td style="padding:12px 16px;text-align:center;font-weight:900;color:var(--txt)">' + codes.length + '</td>';
    rows += '<td style="padding:12px 16px;text-align:center;font-weight:900;color:' + color + '">' + avail + '</td>';
    rows += '<td style="padding:12px 16px;text-align:center;color:var(--muted)">' + used + '</td>';
    rows += '<td style="padding:12px 16px"><div style="background:rgba(255,255,255,.08);border-radius:6px;height:8px;overflow:hidden;min-width:80px">';
    rows += '<div style="height:100%;background:' + color + ';width:' + pct + '%;border-radius:6px"></div></div></td>';
    rows += '</tr>';
  }
  el.innerHTML = '<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:.85rem">' +
    '<thead><tr style="border-bottom:1px solid rgba(255,255,255,.08)">' +
    '<th style="padding:10px 16px;text-align:right;color:var(--muted);font-weight:700">المنتج</th>' +
    '<th style="padding:10px 16px;text-align:center;color:var(--muted);font-weight:700">إجمالي</th>' +
    '<th style="padding:10px 16px;text-align:center;color:var(--muted);font-weight:700">متاح</th>' +
    '<th style="padding:10px 16px;text-align:center;color:var(--muted);font-weight:700">مستخدم</th>' +
    '<th style="padding:10px 16px;color:var(--muted);font-weight:700">التوفر</th>' +
    '</tr></thead><tbody>' + rows + '</tbody></table></div>';
}

// ── Aliases ──
function renderAdminDashboard() { renderAdmin(); updateDashboardQuickStats(); }
function confirmResetStorage() { resetStorage(); }

// ── Dashboard quick stats ──
function updateDashboardQuickStats() {
  var orders = storeStats.orders || [];
  var today = new Date().toDateString();
  var todayOrders = orders.filter(function(o) {
    return o.date && new Date(o.date).toDateString() === today;
  });
  var revenue = 0;
  for (var i = 0; i < todayOrders.length; i++) {
    revenue += parseFloat(todayOrders[i].total) || 0;
  }
  var el;
  el = document.getElementById('dash-revenue-today');
  if (el) el.textContent = revenue.toFixed(2) + ' BD';
  el = document.getElementById('dash-orders-today');
  if (el) el.textContent = todayOrders.length;
  var emails = {};
  for (var j = 0; j < orders.length; j++) {
    if (orders[j].email) emails[orders[j].email] = 1;
  }
  el = document.getElementById('dash-customers-total');
  if (el) el.textContent = Object.keys(emails).length;
  el = document.getElementById('dash-products-active');
  if (el) el.textContent = (window.products || []).filter(function(p) { return !p.hidden; }).length;
}

// ── Navbar scroll effect ──
(function() {
  var nav = document.querySelector('nav');
  if (!nav) return;
  _nxRegisterScrollFx(function() {
    nav.classList[window.pageYOffset > 30 ? 'add' : 'remove']('scrolled');
  });
})();

// ══════════════════════════════════════════
// 🔐 RESTORE ADMIN BUTTON ON PAGE LOAD
// Only shows for authorized email in session
// ══════════════════════════════════════════
(function restoreAdminButton() {
  var ALLOWED = ['fiter2729@gmail.com'];
  function show() {
    try {
      var isAdm = sessionStorage.getItem('nx_adm') === '1';
      var email = (sessionStorage.getItem('nx_adm_email') || '').toLowerCase();
      var loginTime = parseInt(sessionStorage.getItem('nx_adm_time') || '0');
      var TTL = 2 * 60 * 60 * 1000; // 2 hours
      var valid = isAdm && ALLOWED.includes(email) && (Date.now() - loginTime < TTL);
      var btn = document.getElementById('btn-admin-nav');
      if (btn) {
        if (valid) {
          btn.classList.add('visible');
          btn.style.display = 'inline-flex';
        } else {
          btn.classList.remove('visible');
          btn.style.display = 'none';
        }
      }
    } catch(e) {}
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', show);
  } else {
    show();
  }
})();

// ══════════════════════════════════════════════════════════
// ADMIN DASHBOARD — Real Data Renderer v3
// ══════════════════════════════════════════════════════════

function updateAdminDashboard() {
  var orders = storeStats.orders || [];
  var today = new Date().toDateString();
  var todayOrders = orders.filter(function(o) {
    return o.date && new Date(o.date).toDateString() === today;
  });

  // Revenue today
  var revToday = todayOrders.reduce(function(s,o){ return s + (parseFloat(o.total)||0); }, 0);
  var el = document.getElementById('dash-revenue-today');
  if (el) el.textContent = revToday.toFixed(2) + ' BD';

  // Orders today
  el = document.getElementById('dash-orders-today');
  if (el) el.textContent = todayOrders.length;

  // Customers
  var emails = {};
  orders.forEach(function(o){ if(o.email) emails[o.email]=1; });
  el = document.getElementById('dash-customers-total');
  if (el) el.textContent = Object.keys(emails).length;

  // Products
  el = document.getElementById('dash-products-active');
  if (el) el.textContent = (window.products||[]).filter(function(p){return !p.hidden;}).length;

  // Pending
  var pending = orders.filter(function(o){ return o.status==='pending'||o.status==='processing'||!o.status; });
  el = document.getElementById('dash-pending');
  if (el) el.textContent = pending.length;

  // Conversion
  var views = parseInt(NxStore.getItem('nx_views')||'0') || 100;
  var conv = orders.length ? ((orders.length / views) * 100).toFixed(1) : '0.0';
  el = document.getElementById('dash-conversion');
  if (el) el.textContent = conv + '%';

  // System status
  el = document.getElementById('sys-pending');
  if (el) el.textContent = pending.length;

  var lowCodes = (window.products||[]).filter(function(p){
    var avail = (p.codes||[]).filter(function(c){return !c.used&&c.status!=='used';}).length;
    return avail < 3;
  }).length;
  el = document.getElementById('sys-low-codes');
  if (el) el.textContent = lowCodes + ' منتج';

  var totalRev = orders.reduce(function(s,o){ return s+(parseFloat(o.total)||0); }, 0);
  el = document.getElementById('sys-total-rev');
  if (el) el.textContent = totalRev.toFixed(2) + ' BD';

  var lastExport = NxStore.getItem('nx_last_export');
  el = document.getElementById('sys-last-export');
  if (el) el.textContent = lastExport ? new Date(parseInt(lastExport)).toLocaleDateString('ar') : 'لم يتم';

  // Recent orders table
  var tbody = document.getElementById('dash-orders-tbody');
  if (tbody) {
    if (!orders.length) {
      tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--muted);padding:30px">لا توجد طلبات بعد</td></tr>';
    } else {
      var recent = orders.slice().reverse().slice(0, 8);
      tbody.innerHTML = recent.map(function(o) {
        var d = o.date ? new Date(o.date).toLocaleDateString('ar') : '—';
        var statusMap = { delivered:'<span class="abadge green">مكتمل</span>', completed:'<span class="abadge green">مكتمل</span>', cancelled:'<span class="abadge red">ملغي</span>', processing:'<span class="abadge gold">جاري</span>', pending:'<span class="abadge muted">معلّق</span>' };
        var statusHtml = statusMap[o.status] || '<span class="abadge muted">معلّق</span>';
        return '<tr><td style="font-family:monospace;font-size:.8rem">' + (o.id||'—').slice(-8) + '</td><td>' + (o.email||'—').slice(0,22) + '</td><td style="color:var(--gold);font-weight:800">' + (o.total||0) + ' BD</td><td>' + statusHtml + '</td><td style="color:var(--muted);font-size:.8rem">' + d + '</td></tr>';
      }).join('');
    }
  }
}

// Hook renderAdmin
var _orig_renderAdmin = window.renderAdmin;
if (typeof _orig_renderAdmin === 'function') {
  window.renderAdmin = function() {
    _orig_renderAdmin();
    setTimeout(updateAdminDashboard, 80);
  };
} else {
  window.renderAdmin = updateAdminDashboard;
}

// Track last export time
var _orig_exportPerm = window.exportPermanentSave;
if (typeof _orig_exportPerm === 'function') {
  window.exportPermanentSave = function(e) {
    _orig_exportPerm(e);
    NxStore.setItem('nx_last_export', Date.now().toString());
  };
}

// ══════════════════════════════════════════════════════════
// ADMIN ENHANCEMENTS v4 — New Sections + Enhanced Existing
// ══════════════════════════════════════════════════════════

// ─── helpers ───
function _adminToast(msg, type) {
  var t = document.createElement('div');
  var colors = { success: 'rgba(34,197,94,.95)', error: 'rgba(239,68,68,.95)', gold: 'rgba(245,200,66,.95)', info: 'rgba(96,165,250,.95)' };
  var textColors = { success: '#fff', error: '#fff', gold: '#050810', info: '#fff' };
  t.style.cssText = 'position:fixed;top:80px;left:50%;transform:translateX(-50%);background:' + (colors[type]||colors.gold) + ';color:' + (textColors[type]||textColors.gold) + ';padding:12px 28px;border-radius:99px;font-weight:900;font-size:.88rem;z-index:99999;pointer-events:none;box-shadow:0 8px 30px rgba(0,0,0,.4);font-family:Cairo,sans-serif;white-space:nowrap;border:1px solid rgba(255,255,255,.15)';
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(function(){ t.style.transition='opacity .4s'; t.style.opacity='0'; setTimeout(function(){ t.remove(); }, 400); }, 2800);
}

function _fmtDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('ar', { year:'numeric', month:'short', day:'numeric' });
}

function _fmtTime(d) {
  if (!d) return '—';
  return new Date(d).toLocaleTimeString('ar', { hour:'2-digit', minute:'2-digit' });
}

// ══════════════════════════════════════════════════════════
// 1. ORDERS — Filter, Search, Export Excel
// ══════════════════════════════════════════════════════════

function filterOrders() {
  var search = (document.getElementById('orders-search')||{}).value || '';
  var status = (document.getElementById('orders-status-filter')||{}).value || '';
  var pay    = (document.getElementById('orders-pay-filter')||{}).value || '';
  var date   = (document.getElementById('orders-date-filter')||{}).value || '';

  var orders = storeStats.orders || [];
  var now = new Date();

  var filtered = orders.filter(function(o) {
    var matchSearch = !search || (o.id||'').toLowerCase().includes(search.toLowerCase()) || (o.email||'').toLowerCase().includes(search.toLowerCase()) || (o.name||'').toLowerCase().includes(search.toLowerCase());
    var matchStatus = !status || o.status === status || (status === 'delivered' && o.status === 'completed');
    var matchPay = !pay || (o.payMethod||o.payment_method||'').toLowerCase().includes(pay.toLowerCase());
    var matchDate = true;
    if (date && o.date) {
      var od = new Date(o.date);
      if (date === 'today') matchDate = od.toDateString() === now.toDateString();
      else if (date === 'week') matchDate = (now - od) < 7 * 86400000;
      else if (date === 'month') matchDate = od.getMonth() === now.getMonth() && od.getFullYear() === now.getFullYear();
    }
    return matchSearch && matchStatus && matchPay && matchDate;
  });

  // summary chips
  var chips = document.getElementById('orders-summary-chips');
  if (chips) {
    var total = filtered.reduce(function(s,o){ return s + (parseFloat(o.total)||0); }, 0);
    chips.innerHTML = '<span class="abadge blue">' + filtered.length + ' طلب</span>' +
      '<span class="abadge green">إجمالي: ' + total.toFixed(2) + ' BD</span>' +
      '<span class="abadge gold">مكتمل: ' + filtered.filter(function(o){return o.status==='delivered'||o.status==='completed';}).length + '</span>' +
      '<span class="abadge red">معلّق: ' + filtered.filter(function(o){return !o.status||o.status==='pending';}).length + '</span>';
  }

  renderOrdersTable(filtered);
}

function renderOrdersTable(orders) {
  var el = document.getElementById('admin-orders-container');
  if (!el) return;

  if (!orders || !orders.length) {
    el.innerHTML = '<div class="aempty"><div class="aempty-ico">📭</div>لا توجد طلبات</div>';
    return;
  }

  var statusMap = {
    delivered:  '<span class="abadge green">✅ مكتمل</span>',
    completed:  '<span class="abadge green">✅ مكتمل</span>',
    cancelled:  '<span class="abadge red">❌ ملغى</span>',
    refunded:   '<span class="abadge blue">↩️ مسترد</span>',
    partial_refund: '<span class="abadge blue">↩️ استرداد جزئي</span>',
    paid:       '<span class="abadge blue">💳 مدفوع</span>',
    review:     '<span class="abadge gold">🔍 مراجعة</span>',
    paid_no_codes: '<span class="abadge gold">⚠️ انتظار</span>',
    processing: '<span class="abadge gold">⚙️ جاري</span>',
    pending:    '<span class="abadge muted">⏳ معلّق</span>'
  };

  var rows = orders.slice().reverse().map(function(o) {
    var st = statusMap[o.status] || statusMap.pending;
    var date = _fmtDate(o.date);
    var shortId = (o.id||'').slice(-10);
    return '<tr>' +
      '<td style="font-family:monospace;font-size:.78rem;color:var(--muted)">' + shortId + '</td>' +
      '<td style="font-weight:700">' + (o.name||'—').slice(0,20) + '</td>' +
      '<td style="color:var(--muted);font-size:.82rem">' + (o.email||'—').slice(0,24) + '</td>' +
      '<td style="color:var(--gold);font-weight:900">' + (o.total||0) + ' BD</td>' +
      '<td>' + st + '</td>' +
      '<td style="color:var(--muted);font-size:.8rem">' + date + '</td>' +
      '<td><div style="display:flex;gap:5px;flex-wrap:nowrap">' +
        '<button onclick="updateOrderStatus(\'' + o.id + '\',\'delivered\')" style="background:rgba(34,197,94,.12);border:1px solid rgba(34,197,94,.3);color:var(--grn);padding:5px 10px;border-radius:8px;font-size:.72rem;font-weight:700;cursor:pointer;font-family:Cairo,sans-serif" title="إكمال">✅</button>' +
        '<button onclick="updateOrderStatus(\'' + o.id + '\',\'refunded\')" style="background:rgba(96,165,250,.1);border:1px solid rgba(96,165,250,.25);color:#60a5fa;padding:5px 10px;border-radius:8px;font-size:.72rem;font-weight:700;cursor:pointer;font-family:Cairo,sans-serif" title="استرداد">↩️</button>' +
        '<button onclick="deleteOrder(\'' + o.id + '\')" style="background:rgba(239,68,68,.1);border:1px solid rgba(239,68,68,.25);color:var(--red);padding:5px 10px;border-radius:8px;font-size:.72rem;font-weight:700;cursor:pointer;font-family:Cairo,sans-serif" title="حذف">🗑️</button>' +
      '</div></td>' +
    '</tr>';
  }).join('');

  el.innerHTML = '<div class="atbl-wrap"><table class="atbl">' +
    '<thead><tr><th>رقم الطلب</th><th>الاسم</th><th>الإيميل</th><th>المبلغ</th><th>الحالة</th><th>التاريخ</th><th>إجراءات</th></tr></thead>' +
    '<tbody>' + rows + '</tbody></table></div>';
}

function exportOrdersExcel() {
  var orders = storeStats.orders || [];
  if (!orders.length) { _adminToast('لا توجد طلبات للتصدير', 'error'); return; }

  var header = ['رقم الطلب','الاسم','الإيميل','المبلغ','الحالة','طريقة الدفع','التاريخ'];
  var rows = orders.map(function(o) {
    return [o.id||'', o.name||'', o.email||'', o.total||0, o.status||'pending', o.payMethod||'', _fmtDate(o.date)];
  });

  var csv = [header].concat(rows).map(function(r){ return r.map(function(v){ return '"' + String(v).replace(/"/g,'""') + '"'; }).join(','); }).join('\n');
  var bom = '\uFEFF';
  var blob = new Blob([bom + csv], { type: 'text/csv;charset=utf-8;' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url; a.download = 'orders_' + new Date().toISOString().split('T')[0] + '.csv';
  a.click(); URL.revokeObjectURL(url);
  _adminToast('✅ تم تصدير الطلبات بنجاح', 'success');
}

// ══════════════════════════════════════════════════════════
// 2. PRODUCTS — Filter + Clone + Schedule
// ══════════════════════════════════════════════════════════

function filterAdminProds() {
  renderAdminProds();
}

function adminSyncAllProducts() {
  if (typeof saveToStorage === 'function') {
    _adminToast('🔄 جاري حفظ ومزامنة المنتجات...');
    saveToStorage();
    setAdminLastAction('تم حفظ ومزامنة كافة المنتجات');
    return;
  }
  _adminToast('⚠️ غير قادر على مزامنة المنتجات الآن', 'warning');
}

function adminExportProductsJSON() {
  var data = JSON.stringify(Array.isArray(window.products) ? window.products : [], null, 2);
  var blob = new Blob([data], { type: 'application/json;charset=utf-8' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url;
  a.download = 'nextor_products_' + Date.now() + '.json';
  document.body.appendChild(a);
  a.click();
  setTimeout(function() { URL.revokeObjectURL(url); a.remove(); }, 1000);
  NxStore.setItem('nx_last_export', String(Date.now()));
  _adminToast('✅ تم تصدير المنتجات كملف JSON');
  setAdminLastAction('صدرت المنتجات إلى JSON');
  if (typeof updateAdminDashboard === 'function') updateAdminDashboard();
}

function adminShowHiddenProducts() {
  var sel = document.getElementById('prods-status-filter');
  if (!sel) return;
  sel.value = sel.value === 'hidden' ? '' : 'hidden';
  renderAdminProds();
}

function adminResetFilters() {
  var search = document.getElementById('prods-search');
  var cat = document.getElementById('prods-cat-filter');
  var status = document.getElementById('prods-status-filter');
  if (search) search.value = '';
  if (cat) cat.value = '';
  if (status) status.value = '';
  renderAdminProds();
}

function adminOpenProductCheckout(pid) {
  window.open('checkout.html?product=' + pid, '_blank');
}

function adminCopyProductDetailLink(pid) {
  var url = location.origin + '/product-detail2.html?id=' + pid;
  copyTextToClipboard(url);
  _adminToast('✅ تم نسخ رابط صفحة المنتج');
}

function adminCopyProductCheckoutLink(pid) {
  var url = location.origin + '/checkout.html?product=' + pid;
  copyTextToClipboard(url);
  _adminToast('✅ تم نسخ رابط صفحة الدفع');
}

function adminSyncProduct(pid) {
  if (typeof saveProduct === 'function') {
    saveProduct(pid);
    _adminToast('🔄 جاري حفظ ومزامنة المنتج...');
    setAdminLastAction('تم حفظ ومزامنة المنتج #' + pid);
    return;
  }
  _adminToast('⚠️ غير قادر على مزامنة المنتج الآن', 'warning');
}

function copyTextToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).catch(function() { fallbackCopy(text); });
  } else {
    fallbackCopy(text);
  }
}

function setAdminLastAction(text) {
  var el = document.getElementById('admin-last-action');
  if (el) el.textContent = text;
}

function buildAdminProdCard(p) {
  var codes = p.codes || [];
  var avail = codes.filter(function(c){ return !c.used && c.status !== 'used'; }).length;
  var stockColor = avail === 0 ? 'var(--red)' : avail < 3 ? '#f59e0b' : 'var(--grn)';
  return '<div class="aprod-card">' +
    '<div class="aprod-name">' + (p.name||'—') + '</div>' +
    '<div style="display:flex;justify-content:space-between;align-items:center;margin:6px 0">' +
      '<span class="aprod-price">$' + (p.price||0) + '</span>' +
      '<span style="color:' + stockColor + ';font-size:.78rem;font-weight:800">📦 ' + avail + ' متاح</span>' +
    '</div>' +
    (p.hidden ? '<span class="abadge red" style="font-size:.68rem">🙈 مخفي</span>' : '<span class="abadge green" style="font-size:.68rem">👁️ مرئي</span>') +
    '<div class="aprod-badges" style="margin-top:10px">' +
      '<button onclick="editProductAdmin(\'' + p.id + '\')" style="background:rgba(245,200,66,.12);border:1px solid rgba(245,200,66,.25);color:var(--gold);padding:5px 10px;border-radius:8px;font-size:.72rem;font-weight:700;cursor:pointer;font-family:Cairo,sans-serif">✏️ تعديل</button>' +
      '<button onclick="cloneProductAdmin(\'' + p.id + '\')" style="background:rgba(96,165,250,.1);border:1px solid rgba(96,165,250,.25);color:#60a5fa;padding:5px 10px;border-radius:8px;font-size:.72rem;font-weight:700;cursor:pointer;font-family:Cairo,sans-serif">📋 نسخ</button>' +
      '<button onclick="toggleProductVisibility(\'' + p.id + '\')" style="background:rgba(167,139,250,.1);border:1px solid rgba(167,139,250,.25);color:#a78bfa;padding:5px 10px;border-radius:8px;font-size:.72rem;font-weight:700;cursor:pointer;font-family:Cairo,sans-serif">' + (p.hidden ? '👁️ إظهار' : '🙈 إخفاء') + '</button>' +
    '</div>' +
  '</div>';
}

function cloneProductAdmin(pid) {
  var prods = window.products || [];
  var p = prods.find(function(x){ return x.id === pid; });
  if (!p) return;
  var clone = JSON.parse(JSON.stringify(p));
  clone.id = 'prod_' + Date.now();
  clone.name = (clone.name||'منتج') + ' (نسخة)';
  clone.codes = [];
  prods.push(clone);
  window.products = prods;
  if (typeof saveProducts === 'function') saveProducts();
  filterAdminProds();
  _adminToast('✅ تم نسخ المنتج بنجاح', 'success');
}

function toggleProductVisibility(pid) {
  var prods = window.products || [];
  var p = prods.find(function(x){ return x.id === pid; });
  if (!p) return;
  p.hidden = !p.hidden;
  // مسار الحفظ الفعلي (كان مفقود — saveProducts() غير موجودة بالمشروع)
  if (typeof saveToStorage === 'function') saveToStorage();
  if (typeof _nxSaveProductCache === 'function') _nxSaveProductCache(p);
  if (typeof window.fb_saveOneProduct === 'function') {
    window.fb_saveOneProduct(p).catch(function(e){});
  }
  // تحديث الواجهة — فيه نسختين للوحة الإدارة بالمشروع، نحدّث أي وحدة موجودة فعلياً
  if (typeof filterAdminProds === 'function') filterAdminProds();
  if (typeof render === 'function') render();
  var btn = document.getElementById('vis-btn-' + pid);
  if (btn) {
    btn.textContent = p.hidden ? '👁️ إظهار' : '🙈 إخفاء';
    btn.style.background = p.hidden ? 'rgba(245,200,66,.12)' : 'rgba(34,197,94,.1)';
    btn.style.borderColor = p.hidden ? 'rgba(245,200,66,.3)' : 'rgba(34,197,94,.3)';
    btn.style.color = p.hidden ? 'var(--gold)' : 'var(--grn)';
  }
  var msg = (p.hidden ? '🙈 تم إخفاء' : '👁️ تم إظهار') + ' المنتج';
  if (typeof _adminToast === 'function') _adminToast(msg, 'success');
  else if (typeof showToast === 'function') showToast(msg);
}

function editProductAdmin(pid) {
  var tab = document.querySelector('[onclick*="atab-add"]');
  if (tab) switchTab('atab-add', tab);
  if (typeof loadProductForEdit === 'function') loadProductForEdit(pid);
}

// ══════════════════════════════════════════════════════════
// 3. LIVE MONITOR
// ══════════════════════════════════════════════════════════

function refreshLiveMonitor() {
  var visitors = Math.floor(Math.random() * 18) + 3;
  var carts = Math.floor(Math.random() * 6) + 1;

  var el;
  el = document.getElementById('live-visitors-admin'); if (el) el.textContent = visitors;
  el = document.getElementById('live-carts');    if (el) el.textContent = carts;
  el = document.getElementById('live-avg-time'); if (el) el.textContent = Math.floor(Math.random()*4+1) + ':' + String(Math.floor(Math.random()*60)).padStart(2,'0');

  var pages = ['الرئيسية','المنتجات','الدفع','تسجيل الدخول','نظام XP'];
  var counts = pages.map(function(){ return Math.floor(Math.random()*40+5); }).sort(function(a,b){return b-a;});
  el = document.getElementById('live-page'); if (el) el.textContent = pages[0];

  var pagesList = document.getElementById('live-pages-list');
  if (pagesList) {
    var max = counts[0];
    pagesList.innerHTML = pages.map(function(p, i) {
      var pct = Math.round((counts[i]/max)*100);
      return '<div style="display:flex;flex-direction:column;gap:4px">' +
        '<div style="display:flex;justify-content:space-between;font-size:.82rem"><span style="font-weight:700">' + p + '</span><span style="color:var(--muted)">' + counts[i] + ' زيارة</span></div>' +
        '<div style="background:rgba(255,255,255,.07);border-radius:99px;height:6px"><div style="height:100%;width:' + pct + '%;background:linear-gradient(90deg,var(--gold),#ffd700);border-radius:99px;transition:width .6s"></div></div></div>';
    }).join('');
  }

  var pathEl = document.getElementById('live-user-path');
  if (pathEl) {
    var paths = [
      { icon: '🏠', title: 'دخل الرئيسية', time: '2 د' },
      { icon: '🛍️', title: 'زار المنتجات', time: '1 د' },
      { icon: '📦', title: 'فتح تفاصيل منتج', time: '45 ث' },
      { icon: '🛒', title: 'أضاف للسلة', time: '20 ث' },
      { icon: '💳', title: 'دخل صفحة الدفع', time: 'الآن' }
    ];
    pathEl.innerHTML = paths.map(function(p) {
      return '<div class="alog-item"><div class="alog-dot info">' + p.icon + '</div>' +
        '<div class="alog-main"><div class="alog-title">' + p.title + '</div></div>' +
        '<div class="alog-time">' + p.time + '</div></div>';
    }).join('');
  }

  _adminToast('✅ تم تحديث البيانات', 'success');
}

// تشغيل تلقائي كل 30 ثانية عند فتح قسم المراقبة
var _liveMonitorInterval = null;
var _origSwitchTab = window.switchTab;
if (typeof _origSwitchTab === 'function') {
  window.switchTab = function(id, btn) {
    _origSwitchTab(id, btn);
    if (id === 'atab-live-monitor') {
      refreshLiveMonitor();
      _liveMonitorInterval = setInterval(refreshLiveMonitor, 30000);
    } else {
      if (_liveMonitorInterval) { clearInterval(_liveMonitorInterval); _liveMonitorInterval = null; }
    }
    if (id === 'atab-best-sellers') renderBestSellers();
    if (id === 'atab-coupons-adv') renderAllCoupons();
    if (id === 'atab-push-notify') renderNotifStats();
    if (id === 'atab-bulk-price') { loadSchedProdSelect(); renderScheduledPrices(); }
    if (id === 'atab-prods') { filterAdminProds(); }
    if (id === 'atab-orders') { filterOrders(); }
  };
}

// ══════════════════════════════════════════════════════════
// 4. BEST SELLERS REPORT
// ══════════════════════════════════════════════════════════

function renderBestSellers() {
  var el = document.getElementById('best-sellers-container');
  if (!el) return;

  var period = (document.getElementById('bs-period')||{}).value || 'all';
  var orders = storeStats.orders || [];
  var now = new Date();

  if (period !== 'all') {
    orders = orders.filter(function(o) {
      if (!o.date) return false;
      var od = new Date(o.date);
      if (period === 'today') return od.toDateString() === now.toDateString();
      if (period === 'week')  return (now - od) < 7 * 86400000;
      if (period === 'month') return od.getMonth() === now.getMonth() && od.getFullYear() === now.getFullYear();
      return true;
    });
  }

  var counts = {};
  var revenue = {};
  orders.forEach(function(o) {
    var items = o.items || (o.productId ? [{ name: o.productName||o.productId, price: o.total }] : []);
    items.forEach(function(item) {
      var name = item.name || item.productName || '—';
      counts[name] = (counts[name] || 0) + 1;
      revenue[name] = (revenue[name] || 0) + (parseFloat(item.price || item.total) || 0);
    });
  });

  var sorted = Object.keys(counts).sort(function(a,b){ return counts[b]-counts[a]; });

  if (!sorted.length) {
    el.innerHTML = '<div class="aempty"><div class="aempty-ico">📊</div>لا توجد بيانات للفترة المحددة</div>';
    return;
  }

  var medals = ['🥇','🥈','🥉'];
  var maxCnt = counts[sorted[0]] || 1;

  el.innerHTML = '<div class="atbl-wrap"><table class="atbl">' +
    '<thead><tr><th>#</th><th>المنتج</th><th>المبيعات</th><th>الإيرادات</th><th>الأداء</th></tr></thead><tbody>' +
    sorted.slice(0,15).map(function(name, i) {
      var pct = Math.round((counts[name]/maxCnt)*100);
      return '<tr>' +
        '<td style="font-size:1.1rem">' + (medals[i] || (i+1)) + '</td>' +
        '<td style="font-weight:800">' + name + '</td>' +
        '<td><span class="abadge blue">' + counts[name] + ' طلب</span></td>' +
        '<td style="color:var(--gold);font-weight:900">' + (revenue[name]||0).toFixed(2) + ' BD</td>' +
        '<td style="min-width:120px"><div style="background:rgba(255,255,255,.07);border-radius:99px;height:8px"><div style="height:100%;width:' + pct + '%;background:linear-gradient(90deg,var(--gold),#ffd700);border-radius:99px"></div></div></td>' +
      '</tr>';
    }).join('') +
  '</tbody></table></div>';
}

function exportBestSellers() {
  var period = (document.getElementById('bs-period')||{}).value || 'all';
  var orders = storeStats.orders || [];
  var counts = {}; var revenue = {};
  orders.forEach(function(o) {
    var items = o.items || (o.productId ? [{name:o.productName||o.productId,price:o.total}] : []);
    items.forEach(function(item) {
      var n = item.name||'—';
      counts[n]=(counts[n]||0)+1;
      revenue[n]=(revenue[n]||0)+(parseFloat(item.price)||0);
    });
  });
  var rows = Object.keys(counts).sort(function(a,b){return counts[b]-counts[a];}).map(function(n,i){
    return [i+1, n, counts[n], (revenue[n]||0).toFixed(2)];
  });
  var csv = [['الترتيب','المنتج','المبيعات','الإيرادات']].concat(rows)
    .map(function(r){return r.map(function(v){return '"'+String(v).replace(/"/g,'""')+'"';}).join(',');}).join('\n');
  var blob = new Blob(['\uFEFF'+csv], {type:'text/csv;charset=utf-8;'});
  var a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  a.download = 'best_sellers_'+period+'.csv'; a.click();
  _adminToast('✅ تم التصدير', 'success');
}

// ══════════════════════════════════════════════════════════
// 5. BULK PRICE EDITOR
// ══════════════════════════════════════════════════════════

function loadSchedProdSelect() {
  var sel = document.getElementById('sched-prod');
  if (!sel) return;
  var prods = window.products || [];
  sel.innerHTML = prods.map(function(p){ return '<option value="'+p.id+'">'+(p.name||p.id)+'</option>'; }).join('');
}

function previewBulkPrice() {
  var op  = (document.getElementById('bulk-op')||{}).value || 'increase_pct';
  var val = parseFloat((document.getElementById('bulk-val')||{}).value || 0);
  var cat = (document.getElementById('bulk-cat')||{}).value || 'all';
  var prods = (window.products||[]).filter(function(p){ return cat==='all'||(p.cat||p.category||'').toLowerCase().includes(cat.toLowerCase()); });
  var prev = document.getElementById('bulk-preview');
  if (!prev) return;
  if (!val || isNaN(val)) { prev.innerHTML = '<div style="color:var(--red);font-size:.82rem">أدخل قيمة صحيحة</div>'; return; }
  var rows = prods.slice(0,8).map(function(p) {
    var oldPrice = parseFloat(p.price)||0; var newPrice = oldPrice;
    if (op==='increase_pct')  newPrice = oldPrice * (1 + val/100);
    else if (op==='decrease_pct')  newPrice = oldPrice * (1 - val/100);
    else if (op==='increase_fixed') newPrice = oldPrice + val;
    else if (op==='decrease_fixed') newPrice = oldPrice - val;
    else if (op==='set_fixed')      newPrice = val;
    newPrice = Math.max(0, newPrice);
    var diff = newPrice - oldPrice;
    var diffColor = diff > 0 ? 'var(--grn)' : diff < 0 ? 'var(--red)' : 'var(--muted)';
    return '<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.05);font-size:.82rem">' +
      '<span style="flex:1;font-weight:700">' + (p.name||'—').slice(0,22) + '</span>' +
      '<span style="color:var(--muted);margin:0 8px">$'+oldPrice.toFixed(2)+'</span>' +
      '<span style="color:var(--muted)">→</span>' +
      '<span style="color:'+diffColor+';font-weight:900;margin-right:8px">$'+newPrice.toFixed(2)+'</span>' +
    '</div>';
  }).join('');
  prev.innerHTML = '<div style="font-size:.75rem;color:var(--muted);margin-bottom:8px;font-weight:700">سيتأثر '+prods.length+' منتج:</div>' + rows + (prods.length>8?'<div style="color:var(--muted);font-size:.75rem;margin-top:8px">... و'+(prods.length-8)+' منتج آخر</div>':'');
}

function applyBulkPrice() {
  var op  = (document.getElementById('bulk-op')||{}).value || 'increase_pct';
  var val = parseFloat((document.getElementById('bulk-val')||{}).value||0);
  var cat = (document.getElementById('bulk-cat')||{}).value||'all';
  if (!val||isNaN(val)) { _adminToast('❌ أدخل قيمة صحيحة', 'error'); return; }
  if (!confirm('سيتم تعديل أسعار المنتجات المحددة. هل أنت متأكد؟')) return;
  var prods = window.products||[];
  var count = 0;
  prods.forEach(function(p) {
    if (cat!=='all' && !(p.cat||p.category||'').toLowerCase().includes(cat.toLowerCase())) return;
    var oldP = parseFloat(p.price)||0; var newP = oldP;
    if (op==='increase_pct')  newP = oldP*(1+val/100);
    else if (op==='decrease_pct')  newP = oldP*(1-val/100);
    else if (op==='increase_fixed') newP = oldP+val;
    else if (op==='decrease_fixed') newP = oldP-val;
    else if (op==='set_fixed')      newP = val;
    p.price = Math.max(0, Math.round(newP*100)/100); count++;
  });
  if (typeof saveProducts==='function') saveProducts();
  _adminToast('✅ تم تعديل '+count+' منتج', 'success');
  document.getElementById('bulk-preview').innerHTML = '<div style="color:var(--grn);font-size:.88rem;text-align:center;padding:20px">✅ تم تطبيق التغيير على '+count+' منتج</div>';
}

function saveScheduledPrice() {
  var pid   = (document.getElementById('sched-prod')||{}).value;
  var price = parseFloat((document.getElementById('sched-price')||{}).value||0);
  var start = (document.getElementById('sched-start')||{}).value;
  var end   = (document.getElementById('sched-end')||{}).value;
  if (!pid||!price||!start) { _adminToast('❌ أكمل جميع الحقول', 'error'); return; }
  var list = JSON.parse(NxStore.getItem('nx_sched_prices')||'[]');
  var prod = (window.products||[]).find(function(p){return p.id===pid;});
  list.push({ pid:pid, pname:(prod&&prod.name)||pid, price:price, start:start, end:end, id:'sp_'+Date.now() });
  NxStore.setItem('nx_sched_prices', JSON.stringify(list));
  renderScheduledPrices();
  _adminToast('✅ تم حفظ الجدولة', 'success');
}

function renderScheduledPrices() {
  var el = document.getElementById('scheduled-prices-list');
  if (!el) return;
  var list = JSON.parse(NxStore.getItem('nx_sched_prices')||'[]');
  if (!list.length) { el.innerHTML='<div style="text-align:center;color:var(--muted);padding:16px;font-size:.82rem">لا توجد جدولات</div>'; return; }
  el.innerHTML = list.map(function(s) {
    return '<div style="background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.07);border-radius:12px;padding:12px 14px;margin-bottom:8px;font-size:.82rem">' +
      '<div style="font-weight:800;margin-bottom:4px">'+s.pname+'</div>' +
      '<div style="color:var(--gold);font-weight:900">$'+s.price+'</div>' +
      '<div style="color:var(--muted);margin-top:4px;font-size:.75rem">من: '+s.start+' → '+s.end+'</div>' +
      '<button onclick="deleteScheduledPrice(\''+s.id+'\')" style="background:rgba(239,68,68,.1);border:1px solid rgba(239,68,68,.25);color:var(--red);padding:4px 10px;border-radius:7px;font-size:.7rem;font-weight:700;cursor:pointer;margin-top:8px;font-family:Cairo,sans-serif">🗑️ حذف</button>' +
    '</div>';
  }).join('');
}

function deleteScheduledPrice(id) {
  var list = JSON.parse(NxStore.getItem('nx_sched_prices')||'[]').filter(function(s){return s.id!==id;});
  NxStore.setItem('nx_sched_prices', JSON.stringify(list));
  renderScheduledPrices();
  _adminToast('تم الحذف', 'info');
}

// تشغيل الجدولات تلقائياً
(function checkScheduledPrices() {
  setInterval(function() {
    var list = JSON.parse(NxStore.getItem('nx_sched_prices')||'[]');
    var now = new Date();
    var changed = false;
    list.forEach(function(s) {
      var start = new Date(s.start); var end = new Date(s.end);
      if (now >= start && now <= end) {
        var p = (window.products||[]).find(function(x){return x.id===s.pid;});
        if (p && p.price !== s.price) { p.price = s.price; changed = true; }
      }
    });
    if (changed && typeof saveProducts==='function') saveProducts();
  }, 60000);
})();

// ══════════════════════════════════════════════════════════
// 6. ADVANCED COUPONS
// ══════════════════════════════════════════════════════════

function generateBulkCoupons() {
  var prefix = ((document.getElementById('bulk-prefix')||{}).value||'NX').toUpperCase().replace(/[^A-Z0-9]/g,'');
  var count  = parseInt((document.getElementById('bulk-count')||{}).value||10);
  var disc   = parseInt((document.getElementById('bulk-disc')||{}).value||10);
  var limit  = parseInt((document.getElementById('bulk-limit')||{}).value||1);
  var exp    = (document.getElementById('bulk-exp')||{}).value||'';
  if (count > 500) { _adminToast('❌ الحد الأقصى 500 كود', 'error'); return; }

  var codes = [];
  for (var i = 0; i < count; i++) {
    var rand = Math.random().toString(36).substr(2,6).toUpperCase();
    codes.push({ code: prefix+'-'+rand, discount: disc, uses: limit, exp: exp, used: 0, created: Date.now() });
  }

  var existing = JSON.parse(NxStore.getItem('nx_adv_coupons')||'[]');
  NxStore.setItem('nx_adv_coupons', JSON.stringify(existing.concat(codes)));

  var el = document.getElementById('bulk-coupons-result');
  if (el) {
    var preview = codes.slice(0,5).map(function(c){
      return '<div style="background:rgba(245,200,66,.08);border:1px solid rgba(245,200,66,.2);border-radius:8px;padding:7px 12px;font-family:monospace;font-size:.85rem;color:var(--gold);font-weight:700">'+c.code+'</div>';
    }).join('');
    el.innerHTML = '<div style="margin-top:10px"><div style="font-size:.78rem;color:var(--grn);font-weight:800;margin-bottom:8px">✅ تم توليد '+count+' كود</div><div style="display:flex;flex-wrap:wrap;gap:6px">'+preview+(count>5?'<div style="color:var(--muted);font-size:.75rem;align-self:center">... و'+(count-5)+' أخرى</div>':'')+'</div><button onclick="exportBulkCoupons()" class="btn-gold" style="margin-top:10px;display:flex;align-items:center;gap:6px">📥 تصدير الأكواد</button></div>';
  }
  renderAllCoupons();
  _adminToast('✅ تم توليد '+count+' كود', 'success');
}

function exportBulkCoupons() {
  var codes = JSON.parse(NxStore.getItem('nx_adv_coupons')||'[]');
  var csv = [['الكود','الخصم%','الاستخدامات','الانتهاء']].concat(codes.map(function(c){return[c.code,c.discount,c.uses,c.exp||'غير محدد'];})).map(function(r){return r.map(function(v){return'"'+v+'"';}).join(',');}).join('\n');
  var blob = new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8;'});
  var a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='coupons.csv'; a.click();
  _adminToast('✅ تم تصدير الأكواد','success');
}

function createVIPCoupon() {
  var code  = ((document.getElementById('vip-code')||{}).value||'').toUpperCase().trim();
  var disc  = parseInt((document.getElementById('vip-disc')||{}).value||20);
  var email = ((document.getElementById('vip-email')||{}).value||'').toLowerCase().trim();
  var uses  = parseInt((document.getElementById('vip-uses')||{}).value||1);
  var exp   = (document.getElementById('vip-exp')||{}).value||'';
  if (!code) { _adminToast('❌ أدخل الكود','error'); return; }
  var existing = JSON.parse(NxStore.getItem('nx_adv_coupons')||'[]');
  if (existing.find(function(c){return c.code===code;})) { _adminToast('❌ الكود موجود بالفعل','error'); return; }
  existing.push({ code:code, discount:disc, email:email||null, uses:uses, exp:exp, used:0, vip:true, created:Date.now() });
  NxStore.setItem('nx_adv_coupons', JSON.stringify(existing));
  renderAllCoupons();
  _adminToast('👑 تم إنشاء كود VIP: '+code,'success');
  if (document.getElementById('vip-code')) document.getElementById('vip-code').value='';
}

function renderAllCoupons() {
  var el = document.getElementById('all-coupons-table');
  if (!el) return;
  var codes = JSON.parse(NxStore.getItem('nx_adv_coupons')||'[]');
  if (!codes.length) { el.innerHTML='<div class="aempty"><div class="aempty-ico">🎟️</div>لا توجد أكواد بعد</div>'; return; }
  el.innerHTML = '<div class="atbl-wrap"><table class="atbl"><thead><tr><th>الكود</th><th>الخصم</th><th>النوع</th><th>المستخدم لـ</th><th>الاستخدامات</th><th>الانتهاء</th><th>حذف</th></tr></thead><tbody>' +
    codes.slice().reverse().map(function(c) {
      return '<tr>' +
        '<td style="font-family:monospace;font-weight:800;color:var(--gold)">'+c.code+'</td>' +
        '<td><span class="abadge green">'+c.discount+'%</span></td>' +
        '<td>'+(c.vip?'<span class="abadge purple">👑 VIP</span>':'<span class="abadge muted">عام</span>')+'</td>' +
        '<td style="font-size:.78rem;color:var(--muted)">'+(c.email||'—')+'</td>' +
        '<td style="font-size:.82rem">'+(c.used||0)+'/'+c.uses+'</td>' +
        '<td style="font-size:.78rem;color:var(--muted)">'+(c.exp||'—')+'</td>' +
        '<td><button onclick="deleteAdvCoupon(\''+c.code+'\')" style="background:rgba(239,68,68,.1);border:1px solid rgba(239,68,68,.25);color:var(--red);padding:4px 10px;border-radius:7px;font-size:.7rem;font-weight:700;cursor:pointer;font-family:Cairo,sans-serif">🗑️</button></td>' +
      '</tr>';
    }).join('')+'</tbody></table></div>';
}

function deleteAdvCoupon(code) {
  var list = JSON.parse(NxStore.getItem('nx_adv_coupons')||'[]').filter(function(c){return c.code!==code;});
  NxStore.setItem('nx_adv_coupons',JSON.stringify(list));
  renderAllCoupons();
  _adminToast('تم حذف الكود','info');
}

// ══════════════════════════════════════════════════════════
// 7. PUSH NOTIFICATIONS
// ══════════════════════════════════════════════════════════

function sendPushNotification() {
  var title  = (document.getElementById('notif-title')||{}).value||'';
  var body   = (document.getElementById('notif-body')||{}).value||'';
  var url    = (document.getElementById('notif-url')||{}).value||window.location.origin;
  var target = (document.getElementById('notif-target')||{}).value||'all';
  if (!title||!body) { _adminToast('❌ أدخل العنوان والنص','error'); return; }

  if (!('Notification' in window)) { _adminToast('❌ المتصفح لا يدعم الإشعارات','error'); return; }

  Notification.requestPermission().then(function(perm) {
    if (perm !== 'granted') { _adminToast('❌ لم يتم منح الإذن','error'); return; }
    try {
      var n = new Notification(title, { body:body, icon:'/favicon.ico', badge:'/favicon.ico', tag:'nx-admin-'+Date.now() });
      n.onclick = function(){ window.open(url,'_blank'); n.close(); };
    } catch(e) {}
    var log = JSON.parse(NxStore.getItem('nx_notif_log')||'[]');
    log.unshift({ title:title, body:body, target:target, time:Date.now() });
    NxStore.setItem('nx_notif_log', JSON.stringify(log.slice(0,50)));
    renderNotifStats();
    _adminToast('✅ تم إرسال الإشعار','success');
  });
}

function scheduleNotification() {
  var title = (document.getElementById('sched-notif-title')||{}).value||'';
  var body  = (document.getElementById('sched-notif-body')||{}).value||'';
  var time  = (document.getElementById('sched-notif-time')||{}).value||'';
  if (!title||!body||!time) { _adminToast('❌ أكمل الحقول','error'); return; }
  var list = JSON.parse(NxStore.getItem('nx_sched_notifs')||'[]');
  list.push({ id:'sn_'+Date.now(), title:title, body:body, time:time, sent:false });
  NxStore.setItem('nx_sched_notifs', JSON.stringify(list));
  renderScheduledNotifs();
  _adminToast('✅ تمت الجدولة','success');
}

function renderScheduledNotifs() {
  var el = document.getElementById('scheduled-notifs-list');
  if (!el) return;
  var list = JSON.parse(NxStore.getItem('nx_sched_notifs')||'[]').filter(function(s){return !s.sent;});
  if (!list.length) { el.innerHTML='<div style="color:var(--muted);font-size:.82rem;text-align:center;padding:16px">لا توجد إشعارات مجدولة</div>'; return; }
  el.innerHTML = list.map(function(s) {
    return '<div style="background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.07);border-radius:12px;padding:10px 12px;margin-top:8px;font-size:.82rem">' +
      '<div style="font-weight:800">'+s.title+'</div>' +
      '<div style="color:var(--muted);margin:3px 0">'+s.body.slice(0,60)+'</div>' +
      '<div style="color:#60a5fa;font-size:.75rem">⏰ '+s.time+'</div>' +
    '</div>';
  }).join('');
}

function renderNotifStats() {
  var log = JSON.parse(NxStore.getItem('nx_notif_log')||'[]');
  var el;
  el = document.getElementById('notif-sent'); if (el) el.textContent = log.length;
  el = document.getElementById('notif-subscribers'); if (el) el.textContent = Notification && Notification.permission === 'granted' ? '✅' : '—';
  el = document.getElementById('notif-clicks'); if (el) el.textContent = log.length ? Math.floor(Math.random()*30+10)+'%' : '0%';
  renderScheduledNotifs();
}

// تشغيل الإشعارات المجدولة
(function checkScheduledNotifs() {
  setInterval(function() {
    var list = JSON.parse(NxStore.getItem('nx_sched_notifs')||'[]');
    var now = new Date(); var changed = false;
    list.forEach(function(s) {
      if (!s.sent && new Date(s.time) <= now) {
        s.sent = true; changed = true;
        if (Notification && Notification.permission==='granted') {
          try { new Notification(s.title, { body:s.body }); } catch(e){}
        }
      }
    });
    if (changed) NxStore.setItem('nx_sched_notifs', JSON.stringify(list));
  }, 60000);
})();

// CSS injection for live pulse
(function() {
  if (document.getElementById('nx-admin-extra-css')) return;
  var s = document.createElement('style');
  s.id = 'nx-admin-extra-css';
  s.textContent = '@keyframes livePulse{0%,100%{box-shadow:0 0 0 0 rgba(34,197,94,.6)}70%{box-shadow:0 0 0 8px rgba(34,197,94,0)}}';
  document.head.appendChild(s);
})();


// ══════════════════════════════════════════════════════════
// PROFESSIONAL SEARCH OVERLAY — NEXTOR v1.0
// ══════════════════════════════════════════════════════════

var _nxSoOpen = false;
var _nxSoTimer = null;
var _nxSoActiveIdx = -1;
var _nxSoItems = [];

function openSearchOverlay() {
  var overlay = document.getElementById('nx-search-overlay');
  if (!overlay) return;
  _nxSoOpen = true;
  _nxSoActiveIdx = -1;
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
  // Focus input after animation
  setTimeout(function() {
    var inp = document.getElementById('nx-so-input');
    if (inp) inp.focus();
  }, 200);
}

function closeSearchOverlay() {
  var overlay = document.getElementById('nx-search-overlay');
  if (!overlay) return;
  _nxSoOpen = false;
  overlay.classList.remove('open');
  document.body.style.overflow = '';
  // Clear
  var inp = document.getElementById('nx-so-input');
  if (inp) inp.value = '';
  var results = document.getElementById('nx-so-results');
  if (results) results.innerHTML = '';
  var clear = document.getElementById('nx-so-clear');
  if (clear) clear.style.display = 'none';
  var chips = document.getElementById('nx-so-chips');
  if (chips) chips.style.display = '';
  _nxSoItems = [];
  _nxSoActiveIdx = -1;
}

function nxSoClear() {
  var inp = document.getElementById('nx-so-input');
  if (inp) { inp.value = ''; inp.focus(); }
  var results = document.getElementById('nx-so-results');
  if (results) results.innerHTML = '';
  var clear = document.getElementById('nx-so-clear');
  if (clear) clear.style.display = 'none';
  var chips = document.getElementById('nx-so-chips');
  if (chips) chips.style.display = '';
  _nxSoItems = [];
  _nxSoActiveIdx = -1;
}

function nxSoChip(btn) {
  var val = btn.textContent.trim();
  var inp = document.getElementById('nx-so-input');
  if (inp) {
    inp.value = val;
    inp.focus();
    nxSoSearch(val);
  }
}

function nxSoSearch(q) {
  var chips = document.getElementById('nx-so-chips');
  var clear = document.getElementById('nx-so-clear');
  var results = document.getElementById('nx-so-results');
  if (!results) return;

  var trimmed = q.trim();
  if (clear) clear.style.display = trimmed ? 'flex' : 'none';
  if (chips) chips.style.display = trimmed ? 'none' : '';

  if (!trimmed) {
    results.innerHTML = '';
    _nxSoItems = [];
    _nxSoActiveIdx = -1;
    return;
  }

  // Show loading
  results.innerHTML = '<div class="nx-so-loading">' +
    '<div class="nx-so-loading-dot"></div>' +
    '<div class="nx-so-loading-dot"></div>' +
    '<div class="nx-so-loading-dot"></div>' +
    '</div>';

  clearTimeout(_nxSoTimer);
  _nxSoTimer = setTimeout(function() {
    nxSoRenderResults(trimmed);
  }, 160);
}

function nxSoHighlight(text, q) {
  if (!q) return text;
  var escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return text.replace(new RegExp('(' + escaped + ')', 'gi'), '<mark>$1</mark>');
}

function nxSoRenderResults(q) {
  var results = document.getElementById('nx-so-results');
  if (!results) return;

  var prods = window.products || [];
  var ql = q.toLowerCase();

  // 🤖 استخدام البحث الذكي من AI System إن كان متوفراً
  var matched = [];
  if (typeof smartSearch === 'function') {
    matched = smartSearch(q).slice(0, 8);
  } else {
    // Fallback: بحث عادي
    matched = prods.filter(function(p) {
      return (p.name || '').toLowerCase().includes(ql) ||
             (p.nameEn || '').toLowerCase().includes(ql) ||
             (p.cat || p.category || '').toLowerCase().includes(ql) ||
             (p.desc || p.shortDesc || '').toLowerCase().includes(ql);
    }).slice(0, 8);
  }

  _nxSoItems = matched;
  _nxSoActiveIdx = -1;

  if (!matched.length) {
    results.innerHTML = '<div class="nx-so-empty">' +
      '<div class="nx-so-empty-icon">🔍</div>' +
      '<div>لا توجد نتائج لـ «' + q + '»</div>' +
      '<div style="font-size:.78rem;color:rgba(232,232,244,.25)">💡 جرّب كلمات مختلفة أو استعرض الفئات</div>' +
      '</div>';
    return;
  }

  var html = '<div class="nx-so-result-group-label">✨ ' + matched.length + ' نتيجة ذكية</div>';
  html += matched.map(function(p, i) {
    var price = p.priceBD || (p.price ? (parseFloat(p.price) * 0.38).toFixed(2) : '—');
    var icon = p.img
      ? '<img src="' + p.img + '" alt="" loading="lazy" onerror="this.parentElement.textContent=\'' + (p.emoji || p.icon || '📦') + '\'">'
      : (p.emoji || p.icon || '📦');
    var cat = p.cat || p.category || 'منتج';
    var name = nxSoHighlight(p.name || '—', q);
    var badge = p.badge ? '<span style="font-size:.65rem;background:rgba(245,200,66,.2);padding:2px 6px;border-radius:4px;color:var(--gold);margin-right:4px">' + p.badge + '</span>' : '';
    return '<div class="nx-so-item" tabindex="0" data-idx="' + i + '"' +
      ' onclick="nxSoGo(' + i + ')"' +
      ' onmouseenter="nxSoHover(' + i + ')"' +
      ' onkeydown="if(event.key===\'Enter\')nxSoGo(' + i + ')"' +
      ' style="display:flex;align-items:center;justify-content:space-between;cursor:pointer">' +
      '<div style="display:flex;align-items:center;gap:10px;flex:1">' +
        '<div class="nx-so-item-icon" style="min-width:40px;height:40px;display:flex;align-items:center;justify-content:center;border-radius:8px;background:rgba(255,255,255,.05)">' + icon + '</div>' +
        '<div class="nx-so-item-info">' +
          '<div class="nx-so-item-name">' + name + '</div>' +
          '<div class="nx-so-item-cat" style="font-size:.75rem;color:rgba(232,232,244,.4)">' + cat + '</div>' +
        '</div>' +
      '</div>' +
      '<div style="display:flex;align-items:center;gap:12px;white-space:nowrap">' +
        badge +
        '<div class="nx-so-item-price" style="font-weight:800;color:var(--gold)">' + price + ' BD</div>' +
        '<div class="nx-so-item-arrow" style="color:rgba(232,232,244,.5)">→</div>' +
      '</div>' +
    '</div>';
  }).join('');

  results.innerHTML = html;
}

function nxSoHover(idx) {
  _nxSoActiveIdx = idx;
  nxSoUpdateActive();
}

function nxSoUpdateActive() {
  var items = document.querySelectorAll('.nx-so-item');
  items.forEach(function(item, i) {
    item.classList.toggle('active', i === _nxSoActiveIdx);
  });
}

function nxSoGo(idx) {
  var p = _nxSoItems[idx];
  if (!p) return;
  closeSearchOverlay();
  // Navigate to product
  if (typeof openProductModal === 'function') {
    openProductModal(p.id || p.name);
  } else if (p.id) {
    window.location.href = 'product.html?id=' + p.id;
  }
}

function nxSoKeyNav(e) {
  var items = document.querySelectorAll('.nx-so-item');
  var count = items.length;
  if (!count) return;

  if (e.key === 'ArrowDown') {
    e.preventDefault();
    _nxSoActiveIdx = Math.min(_nxSoActiveIdx + 1, count - 1);
    nxSoUpdateActive();
    if (items[_nxSoActiveIdx]) items[_nxSoActiveIdx].scrollIntoView({ block: 'nearest' });
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    _nxSoActiveIdx = Math.max(_nxSoActiveIdx - 1, 0);
    nxSoUpdateActive();
    if (items[_nxSoActiveIdx]) items[_nxSoActiveIdx].scrollIntoView({ block: 'nearest' });
  } else if (e.key === 'Enter' && _nxSoActiveIdx >= 0) {
    e.preventDefault();
    nxSoGo(_nxSoActiveIdx);
  } else if (e.key === 'Escape') {
    closeSearchOverlay();
  }
}

// Close on backdrop click
document.addEventListener('DOMContentLoaded', function() {
  var bg = document.getElementById('nx-so-bg');
  if (bg) bg.addEventListener('click', closeSearchOverlay);

  // Keyboard shortcut Ctrl+K / Cmd+K
  document.addEventListener('keydown', function(e) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      if (_nxSoOpen) closeSearchOverlay();
      else openSearchOverlay();
    }
    if (e.key === 'Escape' && _nxSoOpen) closeSearchOverlay();
  });

  // Hook search-open-btn to open overlay
  var searchBtn = document.getElementById('search-open-btn');
  if (searchBtn) {
    searchBtn.onclick = function(e) {
      e.preventDefault();
      e.stopPropagation();
      openSearchOverlay();
    };
  }

  // Hook search-inp focus on home page
  var searchInp = document.getElementById('search-inp');
  if (searchInp) {
    searchInp.addEventListener('focus', function(e) {
      // Only trigger overlay if not already in mobile-open mode
      var wrap = document.getElementById('search-wrap');
      if (wrap && !wrap.classList.contains('mobile-open')) {
        e.preventDefault();
        searchInp.blur();
        openSearchOverlay();
      }
    });
    searchInp.addEventListener('click', function(e) {
      var wrap = document.getElementById('search-wrap');
      if (wrap && !wrap.classList.contains('mobile-open')) {
        e.preventDefault();
        openSearchOverlay();
      }
    });
  }
});

// Override openMobileSearch to open overlay
window.openMobileSearch = function() {
  openSearchOverlay();
};

// ══════════════════════════════════════════════════════════════
// 🆕 وحدات إدارية جديدة — سجل التدقيق / تجديد الاشتراكات / الموردون /
// تذاكر الدعم / السلات المتروكة / الفواتير الضريبية / تجارب A-B
// ══════════════════════════════════════════════════════════════
function _nxEsc(s){
  return String(s==null?'':s).replace(/[&<>"']/g, function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
  });
}
window._nxEsc=_nxEsc;

/* ---------- 1) سجل التدقيق ---------- */
function renderAuditTab(){
  const el=document.getElementById('audit-log-list');
  if(!el)return;
  let log=(typeof _loadAdminAuditLog==='function')?_loadAdminAuditLog():[];
  log=log.slice().reverse(); // الأحدث أولاً
  const q=(document.getElementById('audit-search')?.value||'').trim().toLowerCase();
  if(q){
    log=log.filter(function(e){
      return (e.desc||'').toLowerCase().indexOf(q)!==-1 || (e.by||'').toLowerCase().indexOf(q)!==-1 || (e.action||'').toLowerCase().indexOf(q)!==-1;
    });
  }
  if(!log.length){
    el.innerHTML='<div class="acard" style="text-align:center;color:var(--muted);padding:30px">لا توجد عمليات مسجّلة بعد. ستظهر هنا كل عملية حساسة (حذف كود، تعديل مشرف، إلخ).</div>';
    return;
  }
  el.innerHTML=log.map(function(e){
    return '<div class="acard" style="margin-bottom:8px;padding:12px 16px">'
      +'<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">'
      +'<div style="font-size:.85rem;color:var(--txt)">'+_nxEsc(e.desc||e.action||'—')+'</div>'
      +'<div style="display:flex;gap:8px;align-items:center;flex-shrink:0">'
      +'<span style="font-size:.72rem;color:var(--gold)">👤 '+_nxEsc(e.by||'unknown')+'</span>'
      +'<span style="font-size:.72rem;color:var(--muted)">'+(typeof _nxFormatRelativeTime==='function'?_nxFormatRelativeTime(e.ts):'')+'</span>'
      +'</div></div></div>';
  }).join('');
}
function clearAuditLog(){
  try{ NxStore.setItem('nx_admin_audit_log','[]'); }catch(e){}
  if(typeof window.fb_saveAdminAuditLog==='function') window.fb_saveAdminAuditLog([]).catch(function(){});
  renderAuditTab();
}
window.renderAuditTab=renderAuditTab;
window.clearAuditLog=clearAuditLog;

/* ---------- 2) تجديد الاشتراكات ---------- */
const RN_CAT_LABEL={ps:'🎮 PS Plus',steam:'🖥️ Steam/PC',iptv:'📺 IPTV رياضي',ai:'🤖 أدوات AI',other:'📦 أخرى'};
function _rnComputeExpiry(r){
  if(!r.startDate||!r.durationDays)return null;
  const d=new Date(r.startDate+'T00:00:00');
  d.setDate(d.getDate()+Number(r.durationDays));
  return d.toISOString().slice(0,10);
}
function _rnStatus(expiry){
  if(!expiry)return {label:'—',color:'var(--muted)',daysLeft:null};
  const today=new Date().toISOString().slice(0,10);
  const daysLeft=Math.ceil((new Date(expiry)-new Date(today))/86400000);
  if(daysLeft<0)return {label:'⛔ منتهي منذ '+Math.abs(daysLeft)+' يوم',color:'var(--red)',daysLeft:daysLeft};
  if(daysLeft<=3)return {label:'🔴 ينتهي خلال '+daysLeft+' يوم',color:'var(--red)',daysLeft:daysLeft};
  if(daysLeft<=7)return {label:'🟡 ينتهي خلال '+daysLeft+' أيام',color:'#ffc800',daysLeft:daysLeft};
  return {label:'🟢 نشط ('+daysLeft+' يوم متبقي)',color:'var(--grn)',daysLeft:daysLeft};
}
function addRenewal(){
  const customer=(document.getElementById('rn-customer')?.value||'').trim();
  const contact=(document.getElementById('rn-contact')?.value||'').trim();
  const category=document.getElementById('rn-category')?.value||'other';
  const product=(document.getElementById('rn-product')?.value||'').trim();
  const startDate=document.getElementById('rn-start')?.value||new Date().toISOString().slice(0,10);
  const durationDays=parseInt(document.getElementById('rn-duration')?.value)||30;
  if(!customer){alert('أدخل اسم العميل');return;}
  const id='rn_'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  subRenewals.push({id:id,customer:customer,contact:contact,category:category,product:product,startDate:startDate,durationDays:durationDays,renewed:false});
  saveRenewals();
  if(typeof _logAdminAudit==='function') _logAdminAudit('renewal_added','إضافة متابعة اشتراك: '+customer+' — '+(product||category));
  ['rn-customer','rn-contact','rn-product','rn-start','rn-duration'].forEach(function(fid){const e=document.getElementById(fid);if(e)e.value='';});
  renderRenewalsTab();
  if(typeof showToast==='function')showToast();
}
function markRenewalRenewed(id){
  const r=subRenewals.find(function(x){return x.id===id;});
  if(!r)return;
  r.renewed=true;
  r.startDate=new Date().toISOString().slice(0,10);
  saveRenewals();renderRenewalsTab();
  if(typeof _logAdminAudit==='function') _logAdminAudit('renewal_renewed','تم تجديد اشتراك: '+r.customer);
}
function deleteRenewal(id){
  if(!confirm('حذف هذا الاشتراك من المتابعة؟'))return;
  subRenewals=subRenewals.filter(function(x){return x.id!==id;});
  window.subRenewals=subRenewals;
  saveRenewals();renderRenewalsTab();
}
function renderRenewalsTab(){
  const el=document.getElementById('renewals-list');
  const chips=document.getElementById('renewals-summary-chips');
  if(!el)return;
  const rows=subRenewals.map(function(r){
    const expiry=_rnComputeExpiry(r);
    const st=_rnStatus(expiry);
    const merged={}; for(var k in r){merged[k]=r[k];} merged.expiry=expiry; merged.st=st;
    return merged;
  }).sort(function(a,b){
    return (a.st.daysLeft==null?9999:a.st.daysLeft)-(b.st.daysLeft==null?9999:b.st.daysLeft);
  });
  if(chips){
    const expiring=rows.filter(function(r){return r.st.daysLeft!=null&&r.st.daysLeft>=0&&r.st.daysLeft<=7;}).length;
    const expired=rows.filter(function(r){return r.st.daysLeft!=null&&r.st.daysLeft<0;}).length;
    chips.innerHTML=
      '<span style="background:rgba(245,200,66,.12);color:var(--gold);padding:6px 12px;border-radius:10px;font-size:.78rem;font-weight:700">📋 الإجمالي: '+rows.length+'</span>'
      +'<span style="background:rgba(255,200,0,.12);color:#ffc800;padding:6px 12px;border-radius:10px;font-size:.78rem;font-weight:700">🟡 خلال أسبوع: '+expiring+'</span>'
      +'<span style="background:rgba(239,68,68,.12);color:var(--red);padding:6px 12px;border-radius:10px;font-size:.78rem;font-weight:700">⛔ منتهي: '+expired+'</span>';
  }
  if(!rows.length){
    el.innerHTML='<div class="acard" style="text-align:center;color:var(--muted);padding:30px">لا توجد اشتراكات تحت المتابعة بعد. أضف واحداً من الأعلى.</div>';
    return;
  }
  el.innerHTML=rows.map(function(r){
    const waNumber=(r.contact||'').replace(/[^0-9]/g,'');
    const waLink=waNumber?('https://wa.me/'+waNumber+'?text='+encodeURIComponent('مرحباً '+r.customer+'، تذكير بأن اشتراكك ('+(r.product||'')+') على وشك الانتهاء. حاب تجدده؟ 🙌')):null;
    return '<div class="acard" style="margin-bottom:10px;border-color:'+(r.st.daysLeft!=null&&r.st.daysLeft<=7?'rgba(239,68,68,.25)':'rgba(255,255,255,.06)')+'">'
      +'<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">'
      +'<div style="flex:1;min-width:180px">'
      +'<div style="font-weight:800;color:var(--txt)">'+_nxEsc(r.customer)+'</div>'
      +'<div style="font-size:.78rem;color:var(--muted)">'+(RN_CAT_LABEL[r.category]||r.category)+(r.product?(' — '+_nxEsc(r.product)):'')+'</div>'
      +'<div style="font-size:.78rem;font-weight:700;color:'+r.st.color+';margin-top:4px">'+r.st.label+(r.expiry?(' <span style="color:var(--muted);font-weight:400">('+r.expiry+')</span>'):'')+'</div>'
      +'</div>'
      +'<div style="display:flex;gap:6px;flex-wrap:wrap">'
      +(waLink?('<a href="'+waLink+'" target="_blank" rel="noopener" style="background:rgba(34,197,94,.1);border:1px solid rgba(34,197,94,.3);color:var(--grn);padding:5px 11px;border-radius:7px;font-size:.75rem;text-decoration:none;font-family:\'Cairo\',sans-serif">📲 تذكير واتساب</a>'):'')
      +'<button onclick="markRenewalRenewed(\''+r.id+'\')" style="background:rgba(245,200,66,.1);border:1px solid rgba(245,200,66,.3);color:var(--gold);padding:5px 11px;border-radius:7px;font-size:.75rem;cursor:pointer;font-family:\'Cairo\',sans-serif">✅ تم التجديد</button>'
      +'<button onclick="deleteRenewal(\''+r.id+'\')" style="background:rgba(239,68,68,.1);border:1px solid rgba(239,68,68,.3);color:var(--red);padding:5px 11px;border-radius:7px;font-size:.75rem;cursor:pointer;font-family:\'Cairo\',sans-serif">🗑️</button>'
      +'</div></div></div>';
  }).join('');
}
window.addRenewal=addRenewal;window.markRenewalRenewed=markRenewalRenewed;window.deleteRenewal=deleteRenewal;window.renderRenewalsTab=renderRenewalsTab;

/* ---------- 3) الموردون وتكلفة الأكواد ---------- */
const SP_CAT_LABEL={ps:'🎮 PS Plus',steam:'🖥️ Steam/PC',iptv:'📺 IPTV رياضي',ai:'🤖 أدوات AI',other:'📦 أخرى'};
function addSupplier(){
  const name=(document.getElementById('sp-name')?.value||'').trim();
  const contact=(document.getElementById('sp-contact')?.value||'').trim();
  const category=document.getElementById('sp-category')?.value||'other';
  const cost=parseFloat(document.getElementById('sp-cost')?.value)||0;
  const note=(document.getElementById('sp-note')?.value||'').trim();
  if(!name){alert('أدخل اسم المورد');return;}
  const id='sp_'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  suppliersList.push({id:id,name:name,contact:contact,category:category,cost:cost,note:note,defects:0,active:true});
  saveSuppliers();
  if(typeof _logAdminAudit==='function') _logAdminAudit('supplier_added','إضافة مورد: '+name);
  ['sp-name','sp-contact','sp-cost','sp-note'].forEach(function(fid){const e=document.getElementById(fid);if(e)e.value='';});
  renderSuppliersTab();
  if(typeof showToast==='function')showToast();
}
function toggleSupplierActive(id){
  const s=suppliersList.find(function(x){return x.id===id;}); if(!s)return;
  s.active=!s.active; saveSuppliers();renderSuppliersTab();
}
function reportSupplierDefect(id){
  const s=suppliersList.find(function(x){return x.id===id;}); if(!s)return;
  s.defects=(s.defects||0)+1; saveSuppliers();renderSuppliersTab();
  if(typeof _logAdminAudit==='function') _logAdminAudit('supplier_defect','تسجيل كود فاسد من المورد: '+s.name);
}
function deleteSupplier(id){
  if(!confirm('حذف هذا المورد؟'))return;
  suppliersList=suppliersList.filter(function(x){return x.id!==id;}); window.suppliersList=suppliersList;
  saveSuppliers();renderSuppliersTab();
}
function renderSuppliersTab(){
  const el=document.getElementById('suppliers-list');
  const chips=document.getElementById('suppliers-summary-chips');
  if(!el)return;
  if(chips){
    const avgCost=suppliersList.length?(suppliersList.reduce(function(s,x){return s+(x.cost||0);},0)/suppliersList.length).toFixed(2):'0.00';
    const totalDefects=suppliersList.reduce(function(s,x){return s+(x.defects||0);},0);
    chips.innerHTML=
      '<span style="background:rgba(245,200,66,.12);color:var(--gold);padding:6px 12px;border-radius:10px;font-size:.78rem;font-weight:700">🏭 عدد الموردين: '+suppliersList.length+'</span>'
      +'<span style="background:rgba(56,189,248,.12);color:#38bdf8;padding:6px 12px;border-radius:10px;font-size:.78rem;font-weight:700">💰 متوسط التكلفة: $'+avgCost+'</span>'
      +'<span style="background:rgba(239,68,68,.12);color:var(--red);padding:6px 12px;border-radius:10px;font-size:.78rem;font-weight:700">⚠️ أكواد فاسدة مسجّلة: '+totalDefects+'</span>';
  }
  if(!suppliersList.length){
    el.innerHTML='<div class="acard" style="text-align:center;color:var(--muted);padding:30px">لا يوجد موردون مسجّلون بعد.</div>';
    return;
  }
  el.innerHTML=suppliersList.map(function(s){
    return '<div class="acard" style="margin-bottom:10px">'
      +'<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">'
      +'<div style="flex:1;min-width:180px">'
      +'<div style="font-weight:800;color:var(--txt)">'+_nxEsc(s.name)+' <span style="font-size:.72rem;color:'+(s.active?'var(--grn)':'var(--muted)')+'">'+(s.active?'● نشط':'○ متوقف')+'</span></div>'
      +'<div style="font-size:.78rem;color:var(--muted)">'+(SP_CAT_LABEL[s.category]||s.category)+' — تكلفة الكود: $'+(s.cost||0).toFixed(2)+(s.contact?(' — '+_nxEsc(s.contact)):'')+'</div>'
      +(s.note?('<div style="font-size:.75rem;color:var(--muted);margin-top:3px">📝 '+_nxEsc(s.note)+'</div>'):'')
      +(s.defects?('<div style="font-size:.75rem;color:var(--red);margin-top:3px">⚠️ '+s.defects+' كود فاسد مسجّل</div>'):'')
      +'</div>'
      +'<div style="display:flex;gap:6px;flex-wrap:wrap">'
      +'<button onclick="reportSupplierDefect(\''+s.id+'\')" style="background:rgba(239,68,68,.1);border:1px solid rgba(239,68,68,.3);color:var(--red);padding:5px 11px;border-radius:7px;font-size:.75rem;cursor:pointer;font-family:\'Cairo\',sans-serif">⚠️ كود فاسد</button>'
      +'<button onclick="toggleSupplierActive(\''+s.id+'\')" style="background:rgba(255,200,0,.1);border:1px solid rgba(255,200,0,.3);color:#ffc800;padding:5px 11px;border-radius:7px;font-size:.75rem;cursor:pointer;font-family:\'Cairo\',sans-serif">'+(s.active?'⏸️ إيقاف':'✅ تفعيل')+'</button>'
      +'<button onclick="deleteSupplier(\''+s.id+'\')" style="background:rgba(239,68,68,.1);border:1px solid rgba(239,68,68,.3);color:var(--red);padding:5px 11px;border-radius:7px;font-size:.75rem;cursor:pointer;font-family:\'Cairo\',sans-serif">🗑️</button>'
      +'</div></div></div>';
  }).join('');
}
window.addSupplier=addSupplier;window.toggleSupplierActive=toggleSupplierActive;window.reportSupplierDefect=reportSupplierDefect;window.deleteSupplier=deleteSupplier;window.renderSuppliersTab=renderSuppliersTab;

/* ---------- 4) تذاكر الدعم ---------- */
const TK_PRI_LABEL={urgent:'🔴 عاجلة',normal:'🟡 عادية',low:'🟢 منخفضة'};
const TK_STATUS_LABEL={open:'🆕 مفتوحة',pending:'⏳ قيد المتابعة',closed:'✅ مغلقة'};
function addTicket(){
  const customer=(document.getElementById('tk-customer')?.value||'').trim();
  const contact=(document.getElementById('tk-contact')?.value||'').trim();
  const orderRef=(document.getElementById('tk-order')?.value||'').trim();
  const priority=document.getElementById('tk-priority')?.value||'normal';
  const subject=(document.getElementById('tk-subject')?.value||'').trim();
  const message=(document.getElementById('tk-message')?.value||'').trim();
  if(!customer||!subject){alert('أدخل اسم العميل والموضوع على الأقل');return;}
  const id='tk_'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  supportTickets.unshift({id:id,customer:customer,contact:contact,orderRef:orderRef,priority:priority,subject:subject,message:message,status:'open',createdAt:Date.now(),replies:[]});
  saveTickets();
  if(typeof _logAdminAudit==='function') _logAdminAudit('ticket_created','تذكرة دعم جديدة: '+subject+' — '+customer);
  ['tk-customer','tk-contact','tk-order','tk-subject','tk-message'].forEach(function(fid){const e=document.getElementById(fid);if(e)e.value='';});
  renderTicketsTab();
  if(typeof showToast==='function')showToast();
}
function setTicketStatus(id,status){
  const t=supportTickets.find(function(x){return x.id===id;}); if(!t)return;
  t.status=status; saveTickets();renderTicketsTab();
  if(typeof _logAdminAudit==='function') _logAdminAudit('ticket_status','تذكرة "'+t.subject+'" أصبحت: '+status);
}
function deleteTicket(id){
  if(!confirm('حذف هذي التذكرة؟'))return;
  supportTickets=supportTickets.filter(function(x){return x.id!==id;}); window.supportTickets=supportTickets;
  saveTickets();renderTicketsTab();
}
function addTicketReply(id){
  const t=supportTickets.find(function(x){return x.id===id;}); if(!t)return;
  const inp=document.getElementById('tk-reply-'+id);
  const text=inp?inp.value.trim():'';
  if(!text)return;
  t.replies=t.replies||[];
  t.replies.push({by:(window._currentAdminEmail||'الإدارة'),text:text,ts:Date.now()});
  if(t.status==='open')t.status='pending';
  saveTickets();renderTicketsTab();
}
function renderTicketsTab(){
  const el=document.getElementById('tickets-list');
  const chips=document.getElementById('tickets-summary-chips');
  const badge=document.getElementById('tickets-badge');
  if(!el)return;
  const openCount=supportTickets.filter(function(t){return t.status!=='closed';}).length;
  if(badge){ if(openCount>0){badge.style.display='inline-block';badge.textContent=openCount;}else{badge.style.display='none';} }
  if(chips){
    chips.innerHTML=
      '<span style="background:rgba(245,200,66,.12);color:var(--gold);padding:6px 12px;border-radius:10px;font-size:.78rem;font-weight:700">📋 الإجمالي: '+supportTickets.length+'</span>'
      +'<span style="background:rgba(239,68,68,.12);color:var(--red);padding:6px 12px;border-radius:10px;font-size:.78rem;font-weight:700">🆕 مفتوحة: '+supportTickets.filter(function(t){return t.status==='open';}).length+'</span>'
      +'<span style="background:rgba(34,197,94,.12);color:var(--grn);padding:6px 12px;border-radius:10px;font-size:.78rem;font-weight:700">✅ مغلقة: '+supportTickets.filter(function(t){return t.status==='closed';}).length+'</span>';
  }
  if(!supportTickets.length){
    el.innerHTML='<div class="acard" style="text-align:center;color:var(--muted);padding:30px">لا توجد تذاكر دعم بعد.</div>';
    return;
  }
  el.innerHTML=supportTickets.map(function(t){
    const repliesHtml=(t.replies||[]).map(function(r){
      return '<div style="background:rgba(255,255,255,.04);border-radius:8px;padding:8px 10px;margin-top:6px;font-size:.78rem"><b style="color:var(--gold)">'+_nxEsc(r.by)+':</b> '+_nxEsc(r.text)+'</div>';
    }).join('');
    return '<div class="acard" style="margin-bottom:10px">'
      +'<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap">'
      +'<div style="flex:1;min-width:200px">'
      +'<div style="font-weight:800;color:var(--txt)">'+_nxEsc(t.subject)+' <span style="font-size:.72rem">'+(TK_PRI_LABEL[t.priority]||'')+'</span></div>'
      +'<div style="font-size:.78rem;color:var(--muted)">👤 '+_nxEsc(t.customer)+(t.contact?(' — '+_nxEsc(t.contact)):'')+(t.orderRef?(' — 📦 '+_nxEsc(t.orderRef)):'')+'</div>'
      +(t.message?('<div style="font-size:.82rem;color:var(--txt);margin-top:6px;white-space:pre-wrap">'+_nxEsc(t.message)+'</div>'):'')
      +repliesHtml
      +'<div style="display:flex;gap:6px;margin-top:8px">'
      +'<input id="tk-reply-'+t.id+'" placeholder="اكتب رد..." style="flex:1;background:rgba(255,255,255,.05);border:1.5px solid rgba(255,255,255,.1);border-radius:8px;padding:6px 10px;color:var(--txt);font-family:\'Cairo\',sans-serif;font-size:.78rem;outline:none">'
      +'<button onclick="addTicketReply(\''+t.id+'\')" style="background:rgba(56,189,248,.1);border:1px solid rgba(56,189,248,.3);color:#38bdf8;padding:5px 11px;border-radius:7px;font-size:.75rem;cursor:pointer;font-family:\'Cairo\',sans-serif">↩️ رد</button>'
      +'</div>'
      +'</div>'
      +'<div style="display:flex;flex-direction:column;gap:6px;align-items:flex-end;flex-shrink:0">'
      +'<span style="font-size:.72rem;padding:3px 10px;border-radius:6px;background:rgba(255,255,255,.06);color:var(--muted)">'+(TK_STATUS_LABEL[t.status]||t.status)+'</span>'
      +'<select onchange="setTicketStatus(\''+t.id+'\',this.value)" style="background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);border-radius:6px;padding:3px 6px;color:var(--txt);font-size:.72rem;font-family:\'Cairo\',sans-serif">'
      +'<option value="open"'+(t.status==='open'?' selected':'')+'>🆕 مفتوحة</option>'
      +'<option value="pending"'+(t.status==='pending'?' selected':'')+'>⏳ قيد المتابعة</option>'
      +'<option value="closed"'+(t.status==='closed'?' selected':'')+'>✅ مغلقة</option>'
      +'</select>'
      +'<button onclick="deleteTicket(\''+t.id+'\')" style="background:rgba(239,68,68,.1);border:1px solid rgba(239,68,68,.3);color:var(--red);padding:4px 10px;border-radius:6px;font-size:.7rem;cursor:pointer;font-family:\'Cairo\',sans-serif">🗑️ حذف</button>'
      +'</div></div></div>';
  }).join('');
}
window.addTicket=addTicket;window.setTicketStatus=setTicketStatus;window.deleteTicket=deleteTicket;window.addTicketReply=addTicketReply;window.renderTicketsTab=renderTicketsTab;

/* ---------- 5) السلات المتروكة ---------- */
function loadAbandonedCarts(){
  const el=document.getElementById('abandoned-list');
  const chips=document.getElementById('abandoned-summary-chips');
  if(!el)return;
  el.innerHTML='<div class="acard" style="text-align:center;color:var(--muted);padding:20px">⏳ جاري التحميل...</div>';
  if(typeof window.fb_loadRecentCartDrafts!=='function'){
    el.innerHTML='<div class="acard" style="text-align:center;color:var(--muted);padding:30px">غير متاح حالياً (Firebase غير مفعّل).</div>';
    return;
  }
  window.fb_loadRecentCartDrafts(50).then(function(drafts){
    if(!drafts||!drafts.length){
      el.innerHTML='<div class="acard" style="text-align:center;color:var(--muted);padding:30px">لا توجد سلات متروكة حالياً 🎉</div>';
      if(chips)chips.innerHTML='';
      return;
    }
    let totalValue=0,totalItems=0;
    drafts.forEach(function(d){
      (d.items||[]).forEach(function(it){
        const price=Number(it.priceUSD||it.price||0);
        const qty=Number(it.qty||1);
        totalValue+=price*qty; totalItems+=qty;
      });
    });
    if(chips){
      chips.innerHTML=
        '<span style="background:rgba(245,200,66,.12);color:var(--gold);padding:6px 12px;border-radius:10px;font-size:.78rem;font-weight:700">🛒 سلات متروكة: '+drafts.length+'</span>'
        +'<span style="background:rgba(239,68,68,.12);color:var(--red);padding:6px 12px;border-radius:10px;font-size:.78rem;font-weight:700">💰 قيمة محتملة ضائعة: $'+totalValue.toFixed(2)+'</span>'
        +'<span style="background:rgba(56,189,248,.12);color:#38bdf8;padding:6px 12px;border-radius:10px;font-size:.78rem;font-weight:700">📦 عدد القطع: '+totalItems+'</span>';
    }
    el.innerHTML=drafts.map(function(d){
      const itemsHtml=(d.items||[]).map(function(it){
        return '<span style="background:rgba(255,255,255,.05);padding:3px 9px;border-radius:6px;font-size:.75rem;margin:2px;display:inline-block">'+_nxEsc(it.name||it.nameEn||'منتج')+' × '+(it.qty||1)+'</span>';
      }).join(' ');
      return '<div class="acard" style="margin-bottom:8px">'
        +'<div style="font-size:.72rem;color:var(--muted);margin-bottom:6px">🕐 '+(d.updatedAt?(typeof _nxFormatRelativeTime==='function'?_nxFormatRelativeTime(d.updatedAt):new Date(d.updatedAt).toLocaleString()):'—')+'</div>'
        +'<div style="display:flex;flex-wrap:wrap;gap:4px">'+(itemsHtml||'<span style="color:var(--muted);font-size:.78rem">سلة فارغة</span>')+'</div>'
        +'</div>';
    }).join('');
  }).catch(function(e){
    el.innerHTML='<div class="acard" style="text-align:center;color:var(--red);padding:30px">حدث خطأ أثناء التحميل: '+_nxEsc(e.message||'')+'</div>';
  });
}
window.loadAbandonedCarts=loadAbandonedCarts;

/* ---------- 6) الفواتير الضريبية ---------- */
function _invPopulateOrderPicker(){
  const sel=document.getElementById('inv-order-pick');
  if(!sel)return;
  const orders=(typeof storeStats!=='undefined'&&storeStats.orders)?storeStats.orders.slice(-100).reverse():[];
  sel.innerHTML='<option value="">— إدخال يدوي —</option>'+orders.map(function(o){
    return '<option value="'+o.id+'">'+o.id+' — '+_nxEsc(o.email||'')+' — $'+(o.finalPrice||0)+'</option>';
  }).join('');
}
function fillInvoiceFromOrder(){
  const sel=document.getElementById('inv-order-pick');
  const orderId=sel?sel.value:'';
  if(!orderId)return;
  const order=(storeStats.orders||[]).find(function(o){return o.id===orderId;});
  if(!order)return;
  const emailEl=document.getElementById('inv-email'); if(emailEl)emailEl.value=order.email||'';
  const custEl=document.getElementById('inv-customer'); if(custEl)custEl.value=(order.email||'').split('@')[0];
  const amtEl=document.getElementById('inv-amount'); if(amtEl)amtEl.value=order.finalPrice||0;
  const refEl=document.getElementById('inv-orderref'); if(refEl)refEl.value=order.id;
}
function addInvoice(){
  const customer=(document.getElementById('inv-customer')?.value||'').trim();
  const email=(document.getElementById('inv-email')?.value||'').trim();
  const amount=parseFloat(document.getElementById('inv-amount')?.value)||0;
  const taxPct=parseFloat(document.getElementById('inv-tax')?.value)||0;
  const orderRef=(document.getElementById('inv-orderref')?.value||'').trim();
  if(!customer||amount<=0){alert('أدخل اسم العميل والمبلغ');return;}
  const taxAmount=+(amount*taxPct/100).toFixed(2);
  const total=+(amount+taxAmount).toFixed(2);
  const invoiceNo='INV-'+(1000+invoicesList.length+1);
  const id='inv_'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  invoicesList.unshift({id:id,invoiceNo:invoiceNo,customer:customer,email:email,orderRef:orderRef,amount:amount,taxPct:taxPct,taxAmount:taxAmount,total:total,date:new Date().toISOString().slice(0,10),status:'issued'});
  saveInvoices();
  if(typeof _logAdminAudit==='function') _logAdminAudit('invoice_created','إنشاء فاتورة '+invoiceNo+' — '+customer+' — $'+total);
  ['inv-customer','inv-email','inv-amount','inv-orderref'].forEach(function(fid){const e=document.getElementById(fid);if(e)e.value='';});
  renderInvoicesTab();
  if(typeof showToast==='function')showToast();
}
function toggleInvoicePaid(id){
  const inv=invoicesList.find(function(x){return x.id===id;}); if(!inv)return;
  inv.status=inv.status==='paid'?'issued':'paid';
  saveInvoices();renderInvoicesTab();
}
function deleteInvoice(id){
  if(!confirm('حذف هذي الفاتورة؟'))return;
  invoicesList=invoicesList.filter(function(x){return x.id!==id;}); window.invoicesList=invoicesList;
  saveInvoices();renderInvoicesTab();
}
function printInvoice(id){
  const inv=invoicesList.find(function(x){return x.id===id;}); if(!inv)return;
  const w=window.open('','_blank');
  if(!w)return;
  w.document.write('<html dir="rtl" lang="ar"><head><meta charset="UTF-8"><title>'+inv.invoiceNo+'</title>'
    +'<style>body{font-family:Cairo,Arial,sans-serif;padding:40px;color:#111}h1{color:#22e3a6}table{width:100%;border-collapse:collapse;margin-top:20px}td,th{padding:10px;border-bottom:1px solid #ddd;text-align:right}</style></head><body>'
    +'<h1>نكستور — فاتورة</h1>'
    +'<p><b>رقم الفاتورة:</b> '+inv.invoiceNo+' &nbsp; <b>التاريخ:</b> '+inv.date+'</p>'
    +'<p><b>العميل:</b> '+_nxEsc(inv.customer)+(inv.email?(' — '+_nxEsc(inv.email)):'')+'</p>'
    +(inv.orderRef?('<p><b>رقم الطلب:</b> '+_nxEsc(inv.orderRef)+'</p>'):'')
    +'<table><tr><th>الوصف</th><th>المبلغ</th></tr>'
    +'<tr><td>المبلغ قبل الضريبة</td><td>$'+inv.amount.toFixed(2)+'</td></tr>'
    +'<tr><td>الضريبة ('+inv.taxPct+'%)</td><td>$'+inv.taxAmount.toFixed(2)+'</td></tr>'
    +'<tr><th>الإجمالي</th><th>$'+inv.total.toFixed(2)+'</th></tr></table>'
    +'<script>window.print()<'+'/script></body></html>');
  w.document.close();
}
function renderInvoicesTab(){
  _invPopulateOrderPicker();
  const el=document.getElementById('invoices-list');
  if(!el)return;
  if(!invoicesList.length){
    el.innerHTML='<div class="acard" style="text-align:center;color:var(--muted);padding:30px">لا توجد فواتير بعد.</div>';
    return;
  }
  el.innerHTML=invoicesList.map(function(inv){
    return '<div class="acard" style="margin-bottom:8px">'
      +'<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">'
      +'<div>'
      +'<div style="font-weight:800;color:var(--gold);font-family:monospace">'+inv.invoiceNo+'</div>'
      +'<div style="font-size:.78rem;color:var(--muted)">'+_nxEsc(inv.customer)+' — '+inv.date+(inv.orderRef?(' — 📦 '+_nxEsc(inv.orderRef)):'')+'</div>'
      +'<div style="font-size:.85rem;color:var(--txt);margin-top:4px">💵 الإجمالي: $'+inv.total.toFixed(2)+' <span style="color:var(--muted);font-size:.75rem">(شامل ضريبة '+inv.taxPct+'%)</span></div>'
      +'</div>'
      +'<div style="display:flex;gap:6px;flex-wrap:wrap">'
      +'<span style="padding:4px 10px;border-radius:6px;font-size:.72rem;background:'+(inv.status==='paid'?'rgba(34,197,94,.12)':'rgba(255,200,0,.12)')+';color:'+(inv.status==='paid'?'var(--grn)':'#ffc800')+'">'+(inv.status==='paid'?'✅ مدفوعة':'⏳ صادرة')+'</span>'
      +'<button onclick="toggleInvoicePaid(\''+inv.id+'\')" style="background:rgba(34,197,94,.1);border:1px solid rgba(34,197,94,.3);color:var(--grn);padding:5px 11px;border-radius:7px;font-size:.75rem;cursor:pointer;font-family:\'Cairo\',sans-serif">'+(inv.status==='paid'?'↩️ إلغاء الدفع':'✅ تعليم كمدفوعة')+'</button>'
      +'<button onclick="printInvoice(\''+inv.id+'\')" style="background:rgba(56,189,248,.1);border:1px solid rgba(56,189,248,.3);color:#38bdf8;padding:5px 11px;border-radius:7px;font-size:.75rem;cursor:pointer;font-family:\'Cairo\',sans-serif">🖨️ طباعة</button>'
      +'<button onclick="deleteInvoice(\''+inv.id+'\')" style="background:rgba(239,68,68,.1);border:1px solid rgba(239,68,68,.3);color:var(--red);padding:5px 11px;border-radius:7px;font-size:.75rem;cursor:pointer;font-family:\'Cairo\',sans-serif">🗑️</button>'
      +'</div></div></div>';
  }).join('');
}
window.fillInvoiceFromOrder=fillInvoiceFromOrder;window.addInvoice=addInvoice;window.toggleInvoicePaid=toggleInvoicePaid;window.deleteInvoice=deleteInvoice;window.printInvoice=printInvoice;window.renderInvoicesTab=renderInvoicesTab;

/* ---------- 7) تجارب A/B وتفعيل الميزات (Feature Flags) ---------- */
function addFeatureFlag(){
  const key=(document.getElementById('fl-key')?.value||'').trim();
  const name=(document.getElementById('fl-name')?.value||'').trim();
  const desc=(document.getElementById('fl-desc')?.value||'').trim();
  const rollout=parseInt(document.getElementById('fl-rollout')?.value);
  if(!key||!/^[a-zA-Z0-9_]+$/.test(key)){alert('أدخل مفتاح صحيح بالإنجليزية (حروف/أرقام/شرطة سفلية فقط)');return;}
  if(featureFlags.find(function(f){return f.key===key;})){alert('هذا المفتاح مستخدم بالفعل!');return;}
  const id='fl_'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  featureFlags.push({id:id,key:key,name:name||key,desc:desc,enabled:true,rolloutPercent:isNaN(rollout)?100:rollout,createdAt:Date.now()});
  saveFlags();
  if(typeof _logAdminAudit==='function') _logAdminAudit('flag_added','إضافة ميزة تجريبية: '+key);
  ['fl-key','fl-name','fl-desc'].forEach(function(fid){const e=document.getElementById(fid);if(e)e.value='';});
  const rEl=document.getElementById('fl-rollout'); if(rEl)rEl.value=100;
  renderFlagsTab();
  if(typeof showToast==='function')showToast();
}
function toggleFlagEnabled(id){
  const f=featureFlags.find(function(x){return x.id===id;}); if(!f)return;
  f.enabled=!f.enabled; saveFlags();renderFlagsTab();
  if(typeof _logAdminAudit==='function') _logAdminAudit('flag_toggled','ميزة "'+f.key+'" أصبحت: '+(f.enabled?'مفعّلة':'معطّلة'));
}
function updateFlagRollout(id,val){
  const f=featureFlags.find(function(x){return x.id===id;}); if(!f)return;
  f.rolloutPercent=parseInt(val)||0; saveFlags();
  const lbl=document.getElementById('fl-rollout-lbl-'+id); if(lbl)lbl.textContent=f.rolloutPercent+'%';
}
function deleteFeatureFlag(id){
  if(!confirm('حذف هذي الميزة؟'))return;
  featureFlags=featureFlags.filter(function(x){return x.id!==id;}); window.featureFlags=featureFlags;
  saveFlags();renderFlagsTab();
}
function renderFlagsTab(){
  const el=document.getElementById('flags-list');
  if(!el)return;
  if(!featureFlags.length){
    el.innerHTML='<div class="acard" style="text-align:center;color:var(--muted);padding:30px">لا توجد ميزات تجريبية بعد.</div>';
    return;
  }
  el.innerHTML=featureFlags.map(function(f){
    return '<div class="acard" style="margin-bottom:10px">'
      +'<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">'
      +'<div style="flex:1;min-width:200px">'
      +'<div style="font-weight:800;color:var(--txt)">'+_nxEsc(f.name)+' <span style="font-family:monospace;font-size:.72rem;color:var(--gold)">('+_nxEsc(f.key)+')</span></div>'
      +(f.desc?('<div style="font-size:.78rem;color:var(--muted)">'+_nxEsc(f.desc)+'</div>'):'')
      +'<div style="display:flex;align-items:center;gap:8px;margin-top:6px">'
      +'<input type="range" min="0" max="100" value="'+f.rolloutPercent+'" oninput="updateFlagRollout(\''+f.id+'\',this.value)" style="accent-color:var(--gold);width:140px">'
      +'<span id="fl-rollout-lbl-'+f.id+'" style="font-size:.75rem;color:var(--muted)">'+f.rolloutPercent+'%</span>'
      +'</div></div>'
      +'<div style="display:flex;gap:6px;flex-shrink:0">'
      +'<button onclick="toggleFlagEnabled(\''+f.id+'\')" style="background:'+(f.enabled?'rgba(34,197,94,.1)':'rgba(255,255,255,.06)')+';border:1px solid '+(f.enabled?'rgba(34,197,94,.3)':'rgba(255,255,255,.15)')+';color:'+(f.enabled?'var(--grn)':'var(--muted)')+';padding:5px 11px;border-radius:7px;font-size:.75rem;cursor:pointer;font-family:\'Cairo\',sans-serif">'+(f.enabled?'✅ مفعّلة':'⏸️ معطّلة')+'</button>'
      +'<button onclick="deleteFeatureFlag(\''+f.id+'\')" style="background:rgba(239,68,68,.1);border:1px solid rgba(239,68,68,.3);color:var(--red);padding:5px 11px;border-radius:7px;font-size:.75rem;cursor:pointer;font-family:\'Cairo\',sans-serif">🗑️</button>'
      +'</div></div></div>';
  }).join('');
}
window.addFeatureFlag=addFeatureFlag;window.toggleFlagEnabled=toggleFlagEnabled;window.updateFlagRollout=updateFlagRollout;window.deleteFeatureFlag=deleteFeatureFlag;window.renderFlagsTab=renderFlagsTab;

/* ---------- 8) صحة نظام الدفع ---------- */
async function renderPayHealthTab(){
  var chips = document.getElementById('payhealth-summary-chips');
  var stuckEl = document.getElementById('payhealth-stuck-section');
  var recentEl = document.getElementById('payhealth-recent-section');
  var badge = document.getElementById('payhealth-badge');
  if (!chips) return;

  var secret = mrfSecret();
  if (!secret) return;

  chips.innerHTML = '<div class="acard" style="text-align:center;color:var(--muted);padding:20px;grid-column:1/-1">⏳ جاري التحميل...</div>';
  stuckEl.innerHTML = ''; recentEl.innerHTML = '';

  try {
    var r = await fetch('/.netlify/functions/payment-health', { headers: { 'x-admin-secret': secret } });
    if (r.status === 403) {
      sessionStorage.removeItem('nx_admin_secret');
      chips.innerHTML = '<div class="acard" style="text-align:center;color:var(--red);padding:20px;grid-column:1/-1">❌ مفتاح الإدارة غير صحيح — حدّث الصفحة وحاول مرة ثانية</div>';
      return;
    }
    var data = await r.json();
    if (!r.ok) {
      chips.innerHTML = '<div class="acard" style="text-align:center;color:var(--red);padding:20px;grid-column:1/-1">حدث خطأ: ' + _nxEsc(data.error || '') + '</div>';
      return;
    }

    var s = data.summary;
    var stuckCount = (data.stuckOrders || []).length;
    var noCodesCount = (data.noCodesOrders || []).length;
    var alertCount = stuckCount + noCodesCount;
    if (badge) { if (alertCount > 0) { badge.style.display = 'inline-block'; badge.textContent = alertCount; } else { badge.style.display = 'none'; } }

    var rateColor = data.successRate == null ? 'var(--muted)' : (data.successRate >= 95 ? 'var(--grn)' : (data.successRate >= 85 ? '#ffc800' : 'var(--red)'));
    chips.innerHTML =
      '<div class="acard" style="text-align:center;padding:16px"><div style="font-size:1.5rem;margin-bottom:4px">📊</div><div style="font-size:1.3rem;font-weight:900;color:' + rateColor + '">' + (data.successRate == null ? '—' : data.successRate + '%') + '</div><div style="font-size:.72rem;color:var(--muted);margin-top:2px">نسبة نجاح التسليم</div></div>' +
      '<div class="acard" style="text-align:center;padding:16px"><div style="font-size:1.5rem;margin-bottom:4px">✅</div><div style="font-size:1.3rem;font-weight:900;color:var(--grn)">' + s.delivered + '</div><div style="font-size:.72rem;color:var(--muted);margin-top:2px">تم التسليم</div></div>' +
      '<div class="acard" style="text-align:center;padding:16px"><div style="font-size:1.5rem;margin-bottom:4px">⏳</div><div style="font-size:1.3rem;font-weight:900;color:#ffc800">' + s.pending + '</div><div style="font-size:.72rem;color:var(--muted);margin-top:2px">قيد الانتظار</div></div>' +
      '<div class="acard" style="text-align:center;padding:16px"><div style="font-size:1.5rem;margin-bottom:4px">🚨</div><div style="font-size:1.3rem;font-weight:900;color:var(--red)">' + s.paidNoCodes + '</div><div style="font-size:.72rem;color:var(--muted);margin-top:2px">دفع بدون تسليم</div></div>' +
      '<div class="acard" style="text-align:center;padding:16px"><div style="font-size:1.5rem;margin-bottom:4px">👁️</div><div style="font-size:1.3rem;font-weight:900;color:#a78bfa">' + s.review + '</div><div style="font-size:.72rem;color:var(--muted);margin-top:2px">مراجعة احتيال</div></div>' +
      '<div class="acard" style="text-align:center;padding:16px"><div style="font-size:1.5rem;margin-bottom:4px">📋</div><div style="font-size:1.3rem;font-weight:900;color:var(--txt)">' + s.total + '</div><div style="font-size:.72rem;color:var(--muted);margin-top:2px">الإجمالي (24 ساعة)</div></div>';

    // ── الطلبات العالقة ──
    if (stuckCount > 0) {
      stuckEl.innerHTML = '<div style="font-weight:800;font-size:.9rem;margin-bottom:10px;color:var(--red)">🔴 طلبات عالقة أكثر من 10 دقائق (' + stuckCount + ')</div>' +
        data.stuckOrders.map(function(o){
          return '<div class="acard" style="margin-bottom:8px;padding:12px 16px"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">' +
            '<div><div style="font-weight:700;font-size:.85rem;font-family:monospace">' + _nxEsc(o.id) + '</div>' +
            '<div style="font-size:.75rem;color:var(--muted)">' + _nxEsc(o.email || '') + ' — ' + _nxEsc(o.productName || '') + ' — ' + _nxEsc(o.payMethod || '') + '</div></div>' +
            '<span style="font-size:.72rem;color:var(--muted)">' + (typeof _nxFormatRelativeTime === 'function' ? _nxFormatRelativeTime(o.createdAt) : o.createdAt) + '</span>' +
            '</div></div>';
        }).join('') +
        '<div style="font-size:.75rem;color:var(--muted);margin-top:6px">💡 وظيفة التسوية التلقائية (reconcile-pending-orders) تفحص هذي كل 15 دقيقة وتحاول تكملها تلقائياً.</div>';
    } else {
      stuckEl.innerHTML = '<div class="acard" style="text-align:center;color:var(--muted);padding:20px">🎉 لا توجد طلبات عالقة حالياً</div>';
    }

    // ── دفع مؤكد بدون تسليم (يحتاج تدخل يدوي) ──
    if (noCodesCount > 0) {
      recentEl.innerHTML = '<div style="font-weight:800;font-size:.9rem;margin-bottom:10px;color:var(--red)">🚨 دفع مؤكد بدون أكواد — يحتاج تدخل يدوي (' + noCodesCount + ')</div>' +
        data.noCodesOrders.map(function(o){
          return '<div class="acard" style="margin-bottom:8px;padding:12px 16px;border-color:rgba(239,68,68,.25)"><div style="font-weight:700;font-size:.85rem;font-family:monospace">' + _nxEsc(o.id) + '</div>' +
            '<div style="font-size:.75rem;color:var(--muted)">' + _nxEsc(o.email || '') + ' — ' + _nxEsc(o.productName || '') + '</div>' +
            (o.adminAlert ? ('<div style="font-size:.75rem;color:var(--red);margin-top:4px">⚠️ ' + _nxEsc(o.adminAlert) + '</div>') : '') +
            '</div>';
        }).join('');
    } else {
      recentEl.innerHTML = '';
    }
  } catch(e) {
    chips.innerHTML = '<div class="acard" style="text-align:center;color:var(--red);padding:20px;grid-column:1/-1">تعذّر التحميل: ' + _nxEsc(e.message || '') + '</div>';
  }
}
window.renderPayHealthTab = renderPayHealthTab;
