function toggleDrawer(){
  const dr=document.getElementById('side-drawer');
  const ov=document.getElementById('drawer-ov');
  const hbg=document.getElementById('hamburger');
  const isOpen=dr&&dr.classList.contains('open');
  if(isOpen){
    closeDrawer();
    return;
  }
  if(dr) dr.classList.add('open');
  if(ov) ov.classList.add('open');
  if(hbg){
    hbg.classList.add('open');
    hbg.setAttribute('aria-expanded','true');
    if(!hbg.hasAttribute('aria-label')){
      hbg.setAttribute('aria-label','إظهار القائمة');
    }
  }
  if(typeof lockScroll==='function') lockScroll();
  const items=dr?Array.from(dr.querySelectorAll('.drawer-nav a,.drawer-nav .drawer-section-lbl,.drawer-nav .drawer-divider')):[];
  items.forEach((el,i)=>{
    el.classList.remove('drawer-item-anim');
    void el.offsetWidth;
    el.style.animationDelay=(i*38)+'ms';
    el.classList.add('drawer-item-anim');
  });
  if(dr){
    const firstControl = dr.querySelector('button, a');
    if(firstControl) firstControl.focus();
  }
}
function closeDrawer(){
  const dr=document.getElementById('side-drawer');
  const ov=document.getElementById('drawer-ov');
  const hbg=document.getElementById('hamburger');
  if(dr) dr.classList.remove('open');
  if(ov) ov.classList.remove('open');
  if(hbg){
    hbg.classList.remove('open');
    hbg.setAttribute('aria-expanded','false');
  }
  if(typeof unlockScroll==='function') unlockScroll();
}
function closeMobileMenu(){closeDrawer();}
function updateActiveNavLinks(){
  const path=window.location.pathname.split('/').pop().toLowerCase()||'index.html';
  const pageName=path.split('?')[0].split('#')[0]||'index.html';
  const links=Array.from(document.querySelectorAll('.nav-links a, .drawer-nav a'));
  links.forEach(link=>{
    const href=(link.getAttribute('href')||'').split('?')[0].split('#')[0].toLowerCase();
    link.classList.remove('active');
    if(!href||href==='javascript:void(0)') return;
    if(href===pageName || (pageName==='index.html'&&href==='index.html')){
      link.classList.add('active');
    }
  });
}
window.openMobileSearch=function(){
  const wrap=document.getElementById('search-wrap');
  if(!wrap) return;
  wrap.classList.toggle('mobile-open');
  const inp=document.getElementById('search-inp');
  if(inp && wrap.classList.contains('mobile-open')){
    setTimeout(()=>inp.focus(),150);
  }
};
document.addEventListener('DOMContentLoaded', function(){
  const logoLink=document.querySelector('.logo a');
  if(logoLink && !logoLink.textContent.trim()){
    logoLink.textContent='🛍️';
  }
  const hamburger=document.getElementById('hamburger');
  if(hamburger){
    if(!hamburger.hasAttribute('aria-label')){
      hamburger.setAttribute('aria-label','فتح القائمة');
    }
    hamburger.setAttribute('aria-expanded','false');
  }
  document.querySelectorAll('.drawer-nav a').forEach(link=>{
    link.addEventListener('click', closeDrawer);
  });
  document.addEventListener('keydown', function(event){
    if(event.key==='Escape') closeDrawer();
  });
  updateActiveNavLinks();
});
window.addEventListener('popstate', updateActiveNavLinks);

// ═══════════════════════════════════════════════════════════════
// NEXTOR UNIFIED NAVBAR — يُحقن تلقائياً في كل الصفحات
// ═══════════════════════════════════════════════════════════════

(function injectUnifiedNav() {
  // تحديد الصفحة الحالية
  var page = window.location.pathname.split('/').pop().replace('.html','') || 'index';

  // ── بناء HTML الـ navbar والـ drawer ──
  var navHTML = `
<div id="scroll-progress"></div>

<nav id="nx-nav" class="${page === 'index' ? 'home-nav' : ''}">
  <!-- Right: hamburger + buttons -->
  <div class="nav-right-wrap">
    <button class="hamburger" id="hamburger" onclick="toggleDrawer()" aria-label="القائمة" aria-expanded="false">
      <span></span><span></span><span></span>
    </button>
    <button class="btn-sm" id="search-open-btn" onclick="typeof openMobileSearch==='function'&&openMobileSearch()" title="بحث" style="display:${page==='index'?'':'none'}">🔍</button>
    <button class="btn-cart" id="cart-btn" onclick="typeof openCart==='function'&&openCart()">🛒 <span class="cart-count" id="cart-count">0</span></button>
    <button class="btn-sm" id="cur-btn" onclick="typeof toggleCurrency==='function'&&toggleCurrency()">💵 USD</button>
    <button class="btn-sm" id="account-nav-btn" onclick="typeof handleAccountBtn==='function'?handleAccountBtn():(window.location.href='login.html')" title="حسابي">
      <span id="acct-nav-label">👤</span>
    </button>
    <button class="btn-admin" id="btn-admin-nav" onclick="typeof openAdmin==='function'&&openAdmin()" style="display:none">⚙️ الإدارة</button>
  </div>

  <!-- Center: search (index فقط) -->
  <div class="nav-center" id="nav-center-search">
    ${page === 'index' ? `
    <div class="search-wrap" id="search-wrap">
      <button class="search-overlay-close" id="search-overlay-close" type="button" onclick="typeof openMobileSearch==='function'&&openMobileSearch()">✕</button>
      <div class="search-overlay-inner">
        <div class="search-header">
          <h2 class="search-title">ابحث عن المنتج المثالي</h2>
        </div>
        <div class="search-inner">
          <span class="search-icon">🔎</span>
          <div class="search-input-box">
            <input class="search-inp" id="search-inp" placeholder="اكتب اسم المنتج..." autocomplete="off"
              oninput="typeof handleSearch==='function'&&handleSearch(this.value)"
              onkeydown="typeof searchKeyNav==='function'&&searchKeyNav(event)"
              onfocus="typeof handleSearch==='function'&&handleSearch(this.value)">
            <button class="search-ai-btn" id="search-ai-btn" type="button" onclick="typeof handleAISearch==='function'&&handleAISearch()" title="بحث ذكي">🤖</button>
            <button class="search-clear" id="search-clear" onclick="typeof clearSearch==='function'&&clearSearch()">✕</button>
          </div>
        </div>
        <div class="search-results" id="search-results"></div>
      </div>
    </div>` : ''}
  </div>

  <!-- Left: logo + links (desktop) -->
  <div class="nav-left">
    <div class="logo">
      <a href="index.html" style="display:flex;align-items:center;gap:10px;text-decoration:none;position:relative">
        <div id="nx-logo3d-mount" style="position:absolute;inset:0;width:38px;height:38px;pointer-events:none;z-index:2;opacity:0;transition:opacity .5s ease;"></div>
        <img src="/nextor-logo-nav.png"
             alt="نكستور" id="nx-logo-static" style="width:38px;height:38px;border-radius:10px;object-fit:cover;transition:opacity .5s ease">
      </a>
    </div>
    <ul class="nav-links">
      <li><a href="index.html" class="${page==='index'?'active':''}">🏠 الرئيسية</a></li>
      <li><a href="index.html" class="${page==='products'?'active':''}">🛍️ المنتجات</a></li>
      <li><a href="sports-iptv.html" class="${page==='sports-iptv'?'active':''}" style="color:${page==='sports-iptv'?'var(--gold)':''}">📺 IPTV</a></li>
      <li><a href="contact.html" class="${page==='contact'?'active':''}">🛟 مركز الدعم</a></li>
    </ul>
  </div>
</nav>
<div class="nav-placeholder"></div>

<!-- DRAWER OVERLAY -->
<div class="drawer-ov" id="drawer-ov" onclick="closeDrawer()"></div>

<!-- SIDE DRAWER -->
<div class="side-drawer" id="side-drawer">
  <div class="drawer-header">
    <div style="display:flex;align-items:center;gap:10px;flex:1">
      <img src="/nextor-logo-nav.png" alt="نكستور" style="width:38px;height:38px;border-radius:10px;object-fit:cover">
      <div>
        <div style="font-size:.68rem;color:var(--muted)">المتجر الرقمي الأول 🇧🇭</div>
      </div>
    </div>
    <button class="drawer-close-btn" onclick="closeDrawer()">✕</button>
  </div>

  <div class="drawer-nav">
    <!-- ── الرئيسية ── -->
    <div class="drawer-section-lbl">الرئيسية</div>
    <a href="index.html" onclick="closeDrawer()" ${page==='index'?'style="color:var(--gold);background:rgba(245,200,66,.07)"':''}>
      <span class="di">🏠</span><span>الرئيسية</span>
    </a>
    <a href="index.html" onclick="closeDrawer()" ${page==='products'?'style="color:var(--gold);background:rgba(245,200,66,.07)"':''}>
      <span class="di">🛍️</span><span>جميع المنتجات</span>
    </a>

    <!-- ── IPTV (بارز ومميز) ── -->
    <div class="drawer-divider"></div>
    <a href="sports-iptv.html" onclick="closeDrawer()" style="background:linear-gradient(135deg,rgba(34,197,94,.1),rgba(245,200,66,.06));border:1px solid rgba(34,197,94,.25);border-radius:14px;margin:4px 0;text-decoration:none;display:flex;align-items:center;gap:10px;padding:12px 14px;${page==='sports-iptv'?'border-color:rgba(34,197,94,.5);':''}">
      <span class="di" style="font-size:1.3rem">📺</span>
      <div style="flex:1">
        <div style="font-weight:800;font-size:.9rem;color:var(--txt)">اشتراكات IPTV الرياضي</div>
        <div style="font-size:.68rem;color:#4dff89;margin-top:2px">⚽ كأس العالم 2026 · تفعيل 12 ثانية</div>
      </div>
      <div style="background:rgba(34,197,94,.15);border:1px solid rgba(34,197,94,.3);border-radius:6px;padding:2px 8px;font-size:.65rem;font-weight:900;color:#4dff89;white-space:nowrap">جديد 🔥</div>
    </a>
    <div class="drawer-divider"></div>

    <!-- ── الأقسام ── -->
    <div class="drawer-section-lbl">الأقسام</div>
    <a href="#" onclick="closeDrawer();typeof openSubPS==='function'&&openSubPS();return false;">
      <span class="di">🎮</span><span>ألعاب بلايستيشن</span>
    </a>
    <a href="#" onclick="closeDrawer();typeof openCatPage==='function'&&openCatPage('pc');return false;">
      <span class="di">💻</span><span>ألعاب PC / Steam</span>
    </a>
    <a href="#" onclick="closeDrawer();typeof openCatPage==='function'&&openCatPage('ai');return false;">
      <span class="di">🤖</span><span>ذكاء اصطناعي</span>
    </a>
    <a href="#" onclick="closeDrawer();typeof openSubPlus==='function'&&openSubPlus();return false;">
      <span class="di">⭐</span><span>اشتراك بلس</span>
    </a>
    <a href="#" onclick="closeDrawer();typeof openCatPage==='function'&&openCatPage('free');return false;">
      <span class="di">🎁</span><span>منتجات مجانية</span>
    </a>

    <div class="drawer-divider"></div>

    <!-- ── روابط إضافية ── -->
    <div class="drawer-section-lbl">روابط</div>
    <a href="account.html" onclick="closeDrawer()" ${page==='account'?'style="color:var(--gold);background:rgba(245,200,66,.07)"':''}>
      <span class="di">👤</span><span>حسابي</span>
    </a>
    <a href="#" onclick="event.stopPropagation();closeDrawer();typeof window.openRefundChat==='function'&&(function(){try{var t=JSON.parse(NxStore.getItem('nx_refund_tickets')||'[]');if(t.length)window.openRefundChat(t[t.length-1].requestId,t[t.length-1].email);}catch(e){}})();return false;" id="drawer-refund-chat-link" style="display:none">
      <span class="di">💬</span><span>محادثة الاسترداد</span>
      <span id="drawer-refund-chat-badge" style="margin-right:auto;margin-left:8px;width:8px;height:8px;border-radius:50%;background:var(--red,#ef4444);display:none"></span>
    </a>
    <a href="#" onclick="event.stopPropagation();closeDrawer();typeof toggleSmartNotifPanel==='function'&&toggleSmartNotifPanel();return false;">
      <span class="di">🔔</span><span>الإشعارات</span>
      <span id="drawer-notif-badge" style="margin-right:auto;margin-left:8px;background:var(--red,#ef4444);color:#fff;font-size:.6rem;font-weight:900;padding:1px 6px;border-radius:10px;display:none"></span>
    </a>
    <a href="#" onclick="event.stopPropagation();closeDrawer();typeof openWishlistPage==='function'&&openWishlistPage();return false;">
      <span class="di">♥</span><span>المفضلة</span>
      <span id="drawer-wish-badge" style="margin-right:auto;margin-left:8px;background:var(--red,#ef4444);color:#fff;font-size:.6rem;font-weight:900;padding:1px 6px;border-radius:10px;display:none"></span>
    </a>
    <a href="#" onclick="event.stopPropagation();closeDrawer();typeof openOrderTracker==='function'&&openOrderTracker();return false;">
      <span class="di">🔍</span><span>تتبع طلبك</span>
    </a>
    <a href="contact.html" onclick="closeDrawer()" ${page==='contact'?'style="color:var(--gold)"':''}>
      <span class="di">🛟</span><span>مركز الدعم</span>
    </a>

    <!-- ── نظام اللفل (XP) ── يظهر دائماً: حالة زائر أو حالة إحصائيات فعلية ── -->
    <a href="xp.html" onclick="closeDrawer()" id="drawer-xp-guest" style="display:flex;align-items:center;gap:10px;padding:12px 14px;margin:4px 0;background:linear-gradient(135deg,rgba(245,200,66,.08),rgba(124,58,237,.06));border:1px solid rgba(245,200,66,.2);border-radius:14px;text-decoration:none">
      <span style="font-size:1.2rem">🏆</span>
      <div style="flex:1">
        <div style="font-weight:800;font-size:.85rem;color:var(--txt)">نظام النقاط والمستويات</div>
        <div style="font-size:.68rem;color:var(--muted);margin-top:1px">سجّل دخولك لرصد نقاطك ومستواك</div>
      </div>
      <span style="font-size:.9rem;color:var(--muted)">←</span>
    </a>
    <a href="xp.html" onclick="closeDrawer()" id="drawer-xp-link" style="display:none;flex-direction:column;align-items:stretch;gap:0;padding:12px 14px;margin:4px 0;background:linear-gradient(135deg,rgba(245,200,66,.08),rgba(124,58,237,.06));border:1px solid rgba(245,200,66,.2);border-radius:14px;text-decoration:none">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
        <span style="font-size:1.1rem">🏆</span>
        <span style="font-weight:800;font-size:.85rem;color:var(--txt)">نقاط XP الخاصة بك</span>
        <span style="margin-right:auto;font-size:.65rem;color:var(--muted)">← التفاصيل</span>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
        <div style="background:rgba(0,0,0,.2);border-radius:8px;padding:7px 10px;text-align:center">
          <div style="font-size:1.1rem;font-weight:900;color:var(--gold);font-family:'Tajawal',sans-serif" id="drawer-xp-value-side">0</div>
          <div style="font-size:.6rem;color:var(--muted)">نقاط XP</div>
        </div>
        <div style="background:rgba(0,0,0,.2);border-radius:8px;padding:7px 10px;text-align:center">
          <div style="font-size:1.1rem;font-weight:900;color:var(--ac2,#a78bfa);font-family:'Tajawal',sans-serif" id="drawer-xp-level-side">1</div>
          <div style="font-size:.6rem;color:var(--muted)">المستوى</div>
        </div>
      </div>
      <div style="margin-top:8px;background:rgba(0,0,0,.2);border-radius:6px;height:5px;overflow:hidden">
        <div id="drawer-xp-bar" style="height:100%;background:linear-gradient(90deg,var(--gold),var(--ac2,#a78bfa));border-radius:6px;width:0%;transition:width .6s ease"></div>
      </div>
      <div id="drawer-xp-next-side" style="font-size:.65rem;color:var(--muted);text-align:center;margin-top:4px">0 XP للمستوى التالي</div>
    </a>
  </div>


  <div class="drawer-footer">
    <a href="https://wa.me/97333507769" target="_blank" rel="noopener"><span>📱</span><span>واتساب</span></a>
    <a href="https://www.instagram.com/nextorsto" target="_blank" rel="noopener"><span>📸</span><span>انستغرام</span></a>
    <a href="https://www.tiktok.com/@nextor.store" target="_blank" rel="noopener"><span>🎵</span><span>تيك توك</span></a>
  </div>
</div>
`;

  // حقن الـ navbar في بداية body
  // Bottom nav HTML
  var bnHTML = `<nav id="nx-bottom-nav" class="nx-bottom-nav" style="display:none" aria-label="التنقل السفلي">
  <a href="index.html" class="nx-bn-item" id="nx-bn-home" aria-label="الرئيسية">
    <span class="nx-bn-icon">🏠</span>
    <span>الرئيسية</span>
  </a>
  <a href="index.html" class="nx-bn-item" id="nx-bn-shop" aria-label="المتجر">
    <span class="nx-bn-icon">🛍️</span>
    <span>المتجر</span>
  </a>
  <button class="nx-bn-item nx-bn-search" id="nx-bn-search-btn" aria-label="بحث" onclick="typeof openSearchOverlay==='function'&&openSearchOverlay()" style="background:none;border:none;cursor:pointer;font-family:Cairo,sans-serif;">
    <span class="nx-bn-icon">🔍</span>
    <span>بحث</span>
  </button>
  <button class="nx-bn-item" id="nx-bn-cart-btn" aria-label="السلة" onclick="typeof openCart==='function'&&openCart()" style="background:none;border:none;cursor:pointer;font-family:Cairo,sans-serif;position:relative;">
    <span class="nx-bn-icon">🛒</span>
    <span>السلة</span>
    <span class="nx-bn-badge" id="nx-bn-cart-badge"></span>
  </button>
  <button class="nx-bn-item" id="nx-bn-menu-btn" aria-label="القائمة" onclick="typeof toggleDrawer==='function'&&toggleDrawer()" style="background:none;border:none;cursor:pointer;font-family:Cairo,sans-serif;">
    <span class="nx-bn-icon">☰</span>
    <span>القائمة</span>
  </button>
</nav>`;
  var bnMount = document.getElementById('nx-bottom-nav-mount');
  if(bnMount){ bnMount.outerHTML = bnHTML; }
  else{
    var bnTmp = document.createElement('div');
    bnTmp.innerHTML = bnHTML;
    document.body.appendChild(bnTmp.firstElementChild);
  }

  var mount = document.getElementById('nx-nav-mount');
  if (mount) {
    mount.innerHTML = navHTML;
  } else {
    // fallback: إذا لم يوجد mount — أضف في بداية body
    var tmp = document.createElement('div');
    tmp.innerHTML = navHTML;
    document.body.insertBefore(tmp, document.body.firstChild);
  }

  // ══════════════════════════════════════════════════════════
  // 🎬 شعار نكستور ثلاثي الأبعاد — عرض تجميع مرة واحدة بكل جلسة متصفح
  // ------------------------------------------------------------------
  // احترافي ومتحفظ بقصد: مرة وحدة بس بكل جلسة (مو بكل صفحة يفتحها الزائر)،
  // وعلى الديسكتوب فقط (>=769px — نفس حد الموقع بكل مكان) — صفر تحميل لأي
  // مكتبة على الجوال إطلاقاً. الشعار الحقيقي القابل للنقر يبقى شغّال طول
  // الوقت تحت الكانفس (pointer-events:none على الكانفس نفسه).
  // ══════════════════════════════════════════════════════════
  (function initLogo3D(){
    var isDesktop = window.innerWidth >= 769;
    var alreadySeen = sessionStorage.getItem('nx_logo3d_seen');
    if (!isDesktop || alreadySeen) return;

    var mountEl = document.getElementById('nx-logo3d-mount');
    var staticImg = document.getElementById('nx-logo-static');
    if (!mountEl || !staticImg) return;

    sessionStorage.setItem('nx_logo3d_seen', '1');

    function loadScript(src){
      return new Promise(function(resolve, reject){
        var s = document.createElement('script');
        s.src = src; s.onload = resolve; s.onerror = reject;
        document.head.appendChild(s);
      });
    }

    Promise.all([
      typeof THREE === 'undefined' ? loadScript('https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js') : Promise.resolve(),
      typeof gsap  === 'undefined' ? loadScript('https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js')     : Promise.resolve(),
    ]).then(function(){
      return typeof NextorLogo3D === 'undefined' ? loadScript('nextor-logo-3d.js') : Promise.resolve();
    }).then(function(){
      if (!window.NextorLogo3D) return;
      staticImg.style.opacity = '0';
      mountEl.style.opacity = '1';
      var logoHandle = null;
      NextorLogo3D.mount(mountEl, {
        mode: 'compact',
        onDone: function(){
          staticImg.style.opacity = '1';
          setTimeout(function(){
            mountEl.style.opacity = '0';
            // ننظّف مشهد Three.js بعد اكتمال التلاشي — بدل ما يبقى يرسم
            // إطارات بالخلفية بدون داعٍ لبقية عمر الصفحة (هدر أداء/بطارية)
            setTimeout(function(){ if (logoHandle) logoHandle.destroy(); }, 550);
          }, 550);
        }
      }).then(function(handle){ logoHandle = handle; });
    }).catch(function(e){
      console.warn('[Logo3D] تعذّر تحميل رسوم الشعار — الشعار الثابت يبقى ظاهراً كالمعتاد', e);
    });
  })();

  // scroll progress bar
  window.addEventListener('scroll', function() {
    var bar = document.getElementById('scroll-progress');
    if (!bar) return;
    var total = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = 'scaleX(' + (total > 0 ? window.scrollY / total : 0) + ')';
    var nav = document.getElementById('nx-nav');
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 20);
  }, { passive: true });

  // تحديث عداد السلة
  function refreshCartCount() {
    try {
      var cart = JSON.parse(NxStore.getItem('nextor_cart_v1') || '[]');
      var count = cart.reduce(function(s, i) { return s + (Number(i.qty) || 1); }, 0);
      var el = document.getElementById('cart-count');
      if (el) el.textContent = count;
      var btn = document.getElementById('cart-btn');
      if (btn) btn.style.display = count > 0 ? '' : '';
    } catch(e) {}
  }
  refreshCartCount();
  window.addEventListener('storage', refreshCartCount);
  window.addEventListener('cart-updated', refreshCartCount);

})();

// ════════════════════════════════════════════════════════════
// BOTTOM NAV — تفعيل وتحديث
// ════════════════════════════════════════════════════════════
(function initBottomNav(){
  'use strict';

  function updateBottomNav(){
    var bn = document.getElementById('nx-bottom-nav');
    if(!bn) return;

    // حدد الصفحة الحالية من URL
    var path = location.pathname.split('/').pop().replace('.html','') || 'index';
    var pageMap = { '':'index','index':'index','products':'shop','product':'shop','product-detail2':'shop','chatgpt-plus':'shop','netflix':'shop','spotify':'shop','ps-plus':'shop' };
    var activePage = pageMap[path] || '';

    bn.querySelectorAll('.nx-bn-item').forEach(function(el){ el.classList.remove('active'); });
    if(activePage === 'index'){ var h = document.getElementById('nx-bn-home'); if(h) h.classList.add('active'); }
    if(activePage === 'shop'){ var s = document.getElementById('nx-bn-shop'); if(s) s.classList.add('active'); }

    // تحديث badge السلة
    var cartBadge = document.getElementById('nx-bn-cart-badge');
    if(cartBadge){
      var count = 0;
      try{
        var cart = JSON.parse(NxStore.getItem('nx_cart')||'[]');
        count = Array.isArray(cart) ? cart.reduce(function(s,i){ return s+(Number(i.quantity)||1); },0) : 0;
      }catch(e){}
      cartBadge.textContent = count > 0 ? (count > 9 ? '9+' : count) : '';
      cartBadge.classList.toggle('show', count > 0);
    }
  }

  // تشغيل بعد تحميل الصفحة
  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', function(){
      setTimeout(updateBottomNav, 200);
    });
  } else {
    setTimeout(updateBottomNav, 200);
  }

  // تحديث عند تغيير السلة
  window.addEventListener('storage', function(e){
    if(e.key === 'nx_cart') updateBottomNav();
  });

  // تصدير للاستخدام الخارجي
  window.updateBottomNavBadge = updateBottomNav;
})();

// ════════════════════════════════════════════════════════════
// DRAWER TOUCH GESTURES — سحب لإغلاق القائمة
// ════════════════════════════════════════════════════════════
(function(){
  var startX = 0, isDragging = false;
  document.addEventListener('touchstart', function(e){
    var drawer = document.getElementById('side-drawer');
    if(!drawer || !drawer.classList.contains('open')) return;
    startX = e.touches[0].clientX;
    isDragging = true;
  }, { passive: true });

  document.addEventListener('touchmove', function(e){
    if(!isDragging) return;
    var drawer = document.getElementById('side-drawer');
    if(!drawer) return;
    var diff = e.touches[0].clientX - startX;
    if(diff > 0){
      drawer.style.transform = 'translateX(' + diff + 'px)';
      drawer.style.transition = 'none';
    }
  }, { passive: true });

  document.addEventListener('touchend', function(e){
    if(!isDragging) return;
    isDragging = false;
    var drawer = document.getElementById('side-drawer');
    if(!drawer) return;
    var diff = e.changedTouches[0].clientX - startX;
    drawer.style.transform = '';
    drawer.style.transition = '';
    if(diff > 80 && typeof closeDrawer === 'function') closeDrawer();
  });
})();
