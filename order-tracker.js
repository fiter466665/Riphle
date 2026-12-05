// ═══════════════════════════════════════════════════════════════
// order-tracker.js — نظام تتبع الطلبات (استُخرج من shared.js)
// ───────────────────────────────────────────────────────────────
// جزء من مشروع تقسيم shared.js (17,000+ سطر) لملفات أصغر وأسهل صيانة.
// ⚠️ يشارك نفس النطاق العام (window scope) مع shared.js تماماً كما كان
// قبل الاستخراج — لازم يُحمَّل بعد data.js/shared.js بنفس الصفحات (نفس
// المتغيرات العامة زي products، cart، lang متاحة له كما كانت).
// ═══════════════════════════════════════════════════════════════

// ═══ ORDER TRACKER ═══
function openOrderTracker(){
  const bg=document.getElementById('order-tracker-bg');
  if(!bg)return;
  const box=document.getElementById('tracker-box');
  // Reset animation
  if(box){box.classList.remove('tracker-box-in','tracker-box-out');void box.offsetWidth;box.classList.add('tracker-box-in');}
  bg.style.display='flex';
  bg.style.animation='overlayFadeIn .28s ease both';
  // Show user's own orders
  const myOrders=(storeStats.orders||[]).filter(o=>
    o.email===window._lastOrderEmail||
    o.email===document.getElementById('co-email')?.value?.toLowerCase()
  ).slice(-5).reverse();
  const myList=document.getElementById('tracker-my-list');
  const myWrap=document.getElementById('tracker-my-orders');
  if(myOrders.length&&myList&&myWrap){
    myWrap.style.display='block';
    myList.innerHTML=myOrders.map(o=>`
      <div onclick="document.getElementById('products').value='${o.id}';trackOrder()"
        style="background:var(--d3);border:1px solid rgba(255,255,255,.07);border-radius:8px;padding:8px 12px;cursor:pointer;display:flex;justify-content:space-between;align-items:center;transition:border-color .2s"
        onmouseover="this.style.borderColor='rgba(245,200,66,.3)'" onmouseout="this.style.borderColor='rgba(255,255,255,.07)'">
        <div>
          <div style="font-size:.8rem;font-weight:700;font-family:monospace;color:var(--gold)">${o.id}</div>
          <div style="font-size:.72rem;color:var(--muted)">${_nxEsc(o.product||'—')} · ${o.date||''}</div>
        </div>
        <div style="font-size:.78rem;color:var(--grn);font-weight:700">$${(o.finalPrice||0).toFixed(2)}</div>
      </div>`).join('');
  }
  // Pre-fill last order
  if(window._lastOrderId){
    const inp=document.getElementById('tracker-inp');
    if(inp)inp.value=window._lastOrderId;
    trackOrder();
  }
  lockScroll();
}
function openTrackedOrderFromQuery(){
  try {
    var params = new URLSearchParams(window.location.search);
    var order = (params.get('track') || params.get('order') || params.get('oid') || '').trim();
    if (!order) return;
    if (typeof openOrderTracker === 'function') {
      openOrderTracker();
      var inp = document.getElementById('tracker-inp');
      if (inp) {
        inp.value = order.toUpperCase();
        trackOrder();
      }
    }
  } catch (e) {
    console.warn('Track order query parse failed', e);
  }
}
window.addEventListener('load', openTrackedOrderFromQuery);
function closeOrderTracker(){
  const bg=document.getElementById('order-tracker-bg');
  if(!bg)return;
  const box=document.getElementById('tracker-box');
  if(box){
    box.classList.remove('tracker-box-in');
    box.classList.add('tracker-box-out');
  }
  bg.style.animation='overlayFadeOut .26s ease forwards';
  setTimeout(()=>{
    bg.style.display='none';
    bg.style.animation='';
    if(box){box.classList.remove('tracker-box-out');box.classList.add('tracker-box-in');}
  },260);
  unlockScroll();
}

// ── ADMIN ORDER LOOKUP ──
function initOrderLookup(){
  const recentEl=document.getElementById('admin-lookup-recent');
  if(!recentEl)return;
  const orders=[...(storeStats.orders||[])].reverse().slice(0,20);
  if(!orders.length){recentEl.innerHTML='<div style="color:var(--muted);font-size:.82rem;text-align:center;padding:16px">لا توجد طلبات بعد</div>';return;}
  const payL={'visa':'💳 Visa','paypal':'🅿️ PayPal','benefit':'🇧🇭 Benefit','bank':'🏛️ بنك','free':'🎁 مجاني'};
  recentEl.innerHTML=orders.map(o=>`
    <div onclick="document.getElementById('products').value='${o.id}';adminLookupOrder()"
      style="background:var(--d3);border:1px solid rgba(255,255,255,.07);border-radius:10px;padding:10px 14px;cursor:pointer;transition:border-color .2s"
      onmouseover="this.style.borderColor='rgba(245,200,66,.3)'" onmouseout="this.style.borderColor='rgba(255,255,255,.07)'">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px">
        <div>
          <div style="font-family:monospace;font-size:.82rem;font-weight:700;color:var(--gold)">${o.id}</div>
          <div style="font-size:.76rem;color:var(--muted);margin-top:2px">${_nxEsc(o.product||'—')} · ${o.date||''}</div>
          ${o.benefitRef?`<div style="font-size:.72rem;color:#a855f7;margin-top:2px">🇧🇭 ${o.benefitRef}</div>`:''}
        </div>
        <div style="text-align:left">
          <div style="font-size:.82rem;font-weight:700;color:var(--grn)">$${(o.finalPrice||0).toFixed(2)}</div>
          <div style="font-size:.72rem;color:var(--muted)">${payL[o.payMethod]||o.payMethod||'—'}</div>
        </div>
      </div>
    </div>`).join('');
}

function adminLookupOrder(){
  const val=(document.getElementById('admin-lookup-inp')?.value||'').trim().toUpperCase();
  const res=document.getElementById('admin-lookup-result');
  if(!res)return;
  if(!val){res.innerHTML='<div style="color:var(--muted);font-size:.82rem;text-align:center">أدخل رقم الطلب أو رقم Benefit</div>';return;}
  const orders=(window.storeStats && Array.isArray(window.storeStats.orders) ? window.storeStats.orders : []);
  const order=orders.find(o=>(o.id||'').toUpperCase()===val||(o.benefitRef||'').toUpperCase()===val);
  const payL={'visa':'💳 Visa','paypal':'🅿️ PayPal','benefit':'🇧🇭 Benefit','bank':'🏛️ بنك','free':'🎁 مجاني'};
  if(!order){
    res.innerHTML=`<div style="background:rgba(239,68,68,.08);border:1px solid rgba(239,68,68,.2);border-radius:10px;padding:16px;text-align:center">
      <div style="font-size:1.5rem;margin-bottom:6px">❌</div>
      <div style="font-size:.86rem;font-weight:700">لم يُعثر على هذا الطلب</div>
      <div style="font-size:.78rem;color:var(--muted);margin-top:4px">تحقق من الرقم وأعد المحاولة</div>
    </div>`;return;
  }
  const storeProducts = Array.isArray(window.storeData?.products) ? window.storeData.products : Array.isArray(window.products) ? window.products : [];
  const prod=storeProducts.find(p=>p.id===order.productId)||null;
  const prodImg=prod?.img||'';
  const prodCodes=prod?.codes||[];
  res.innerHTML=`
    <div style="background:rgba(34,197,94,.06);border:1px solid rgba(34,197,94,.25);border-radius:14px;padding:18px;animation:fdUp .25s ease">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px">
        <span style="font-size:1.4rem">✅</span>
        <span style="font-weight:700;font-size:1rem;color:var(--grn)">طلب مؤكد</span>
      </div>
      ${prodImg?`<div style="display:flex;align-items:center;gap:12px;background:var(--d3);border-radius:10px;padding:12px;margin-bottom:14px">
        <img src="${prodImg}" style="width:52px;height:52px;border-radius:8px;object-fit:cover;flex-shrink:0" onerror="this.style.display='none'">
        <div>
          <div style="font-size:.9rem;font-weight:700">${_nxEsc(order.product||prod?.name||'—')}</div>
          ${prod?`<div style="font-size:.75rem;color:var(--muted);margin-top:2px">الكودات المتبقية: <span style="color:var(--gold);font-weight:700">${prodCodes.length}</span></div>`:''}
        </div>
      </div>`:''}
      <div style="display:flex;flex-direction:column;gap:8px;font-size:.84rem">
        <div style="display:flex;justify-content:space-between"><span style="color:var(--muted)">رقم الطلب</span><span style="font-family:monospace;color:var(--gold);font-weight:700">${order.id}</span></div>
        ${order.benefitRef?`<div style="display:flex;justify-content:space-between"><span style="color:var(--muted)">رقم Benefit</span><span style="font-family:monospace;color:#a855f7;font-weight:700;letter-spacing:1px">${order.benefitRef}</span></div>`:''}
        <div style="display:flex;justify-content:space-between"><span style="color:var(--muted)">المنتج</span><span style="font-weight:700">${_nxEsc(order.product||'—')}</span></div>
        <div style="display:flex;justify-content:space-between"><span style="color:var(--muted)">البريد</span><span style="font-size:.78rem">${_nxEsc(order.email||'—')}</span></div>
        <div style="display:flex;justify-content:space-between"><span style="color:var(--muted)">التاريخ</span><span>${order.date||'—'}</span></div>
        <div style="display:flex;justify-content:space-between"><span style="color:var(--muted)">المبلغ</span><span style="color:var(--grn);font-weight:700">$${(order.finalPrice||0).toFixed(2)}</span></div>
        <div style="display:flex;justify-content:space-between"><span style="color:var(--muted)">طريقة الدفع</span><span>${payL[order.payMethod]||order.payMethod||'—'}</span></div>
        ${order.coupon?`<div style="display:flex;justify-content:space-between"><span style="color:var(--muted)">كود الخصم</span><span style="color:var(--gold);font-family:monospace">${order.coupon}</span></div>`:''}
      </div>
    </div>`;
}

function trackOrder(){
  const id=(document.getElementById('tracker-inp')?.value||'').trim().toUpperCase();
  const res=document.getElementById('tracker-result');
  if(!res)return;
  if(!id){res.innerHTML='<div style="color:var(--muted);font-size:.82rem;text-align:center">أدخل رقم الطلب أو رقم BNF-...</div>';return;}
  // Search in-memory storeStats first, then fallback to localStorage directly
  let allOrders=storeStats.orders||[];
  // Fallback: load from localStorage if storeStats is empty (different session)
  if(!allOrders.length){
    try{
      const raw=NxStore.getItem('nextor_stats_v1');
      if(raw){const parsed=JSON.parse(raw);if(parsed&&parsed.orders)allOrders=parsed.orders;}
    }catch(e){}
  }
  let order=allOrders.find(o=>
    (o.id||'').toUpperCase()===id ||
    (o.benefitRef||'').toUpperCase()===id ||
    (id.startsWith('BNF') && (o.benefitRef||'').toUpperCase().includes(id))
  );
  // Search bnf_sessions (covers pending benefit orders not yet completed)
  if(!order && id.startsWith('BNF')){
    try{
      const sessions=JSON.parse(NxStore.getItem('nextor_bnf_sessions')||'[]');
      const sess=sessions.find(s=>(s.ref||'').toUpperCase()===id||(s.ref||'').toUpperCase().includes(id));
      if(sess && sess.orderId) order=allOrders.find(o=>o.id===sess.orderId);
      // If still no order but session exists — show pending state
      if(!order && sess){
        const prod=sess.productName||'';
        const amt=sess.amountBHD||'';
        res.innerHTML=`<div style="background:rgba(245,200,66,.06);border:1px solid rgba(245,200,66,.25);border-radius:12px;padding:16px;animation:fdUp .25s ease">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:12px">
            <span style="font-size:1.3rem">⏳</span>
            <span style="font-weight:800;color:var(--gold);font-size:.95rem">في انتظار تأكيد الدفع</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:7px;font-size:.82rem">
            <div style="display:flex;justify-content:space-between"><span style="color:var(--muted)">رقم Benefit</span><span style="font-family:monospace;color:#a855f7;font-weight:700">${id}</span></div>
            ${prod?`<div style="display:flex;justify-content:space-between"><span style="color:var(--muted)">المنتج</span><span style="font-weight:700">${prod}</span></div>`:''}
            ${amt?`<div style="display:flex;justify-content:space-between"><span style="color:var(--muted)">المبلغ</span><span style="color:var(--grn);font-weight:700">${amt} BHD</span></div>`:''}
          </div>
          <a href="https://wa.me/97333507769?text=${encodeURIComponent('مرحباً، أريد تأكيد دفع Benefit\nرقم المرجع: '+id)}" target="_blank"
            style="display:block;text-align:center;margin-top:12px;background:rgba(34,197,94,.15);border:1px solid rgba(34,197,94,.3);color:var(--grn);padding:8px;border-radius:8px;font-size:.8rem;font-weight:700;text-decoration:none">
            📱 تواصل لتأكيد الطلب
          </a>
        </div>`;
        return;
      }
    }catch(e){}
  }
  if(!order){
    // ⚠️ ما لقيناه بالكاش المحلي (storeStats/localStorage) — هذا متوقع لو العميل
    // يتتبع من جهاز/متصفح مختلف عن اللي اشترى منه. نجرب السيرفر مباشرة قبل ما نستسلم.
    res.innerHTML='<div style="color:var(--muted);font-size:.82rem;text-align:center;padding:10px">⏳ جاري البحث...</div>';
    fetch('/.netlify/functions/track-order?id='+encodeURIComponent(id))
      .then(function(r){ return r.json().then(function(d){ return {ok:r.ok, data:d}; }); })
      .then(function(result){
        if(!result.ok || !result.data || result.data.error){
          res.innerHTML=`<div style="background:rgba(239,68,68,.08);border:1px solid rgba(239,68,68,.2);border-radius:10px;padding:14px;text-align:center">
            <div style="font-size:1.4rem;margin-bottom:6px">❌</div>
            <div style="font-size:.84rem;font-weight:700">لم يُعثر على هذا الطلب</div>
            <div style="font-size:.76rem;color:var(--muted);margin-top:4px">تأكد من رقم الطلب أو رقم BNF أو تواصل معنا على الواتساب</div>
          </div>`;
          return;
        }
        var d=result.data;
        var sc2=statusConfig[d.status]||statusConfig.pending;
        res.innerHTML=`
          <div style="background:${sc2.bg};border:1px solid ${sc2.border};border-radius:12px;padding:16px;animation:fdUp .25s ease">
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
              <span style="font-size:1.3rem">${sc2.icon}</span>
              <span style="font-weight:800;color:${sc2.color};font-size:.95rem">${d.statusLabel||sc2.label}</span>
            </div>
            <div style="display:flex;flex-direction:column;gap:7px;font-size:.82rem;border-top:1px solid rgba(255,255,255,.07);padding-top:10px;margin-top:10px">
              <div style="display:flex;justify-content:space-between"><span style="color:var(--muted)">رقم الطلب</span><span style="font-family:monospace;color:var(--gold);font-weight:700">${d.id}</span></div>
              ${d.productName?`<div style="display:flex;justify-content:space-between"><span style="color:var(--muted)">المنتج</span><span style="font-weight:700">${_nxEsc(d.productName)}</span></div>`:''}
              ${d.amountBHD?`<div style="display:flex;justify-content:space-between"><span style="color:var(--muted)">المبلغ</span><span style="color:var(--grn);font-weight:700">${d.amountBHD} د.ب</span></div>`:''}
              ${d.email?`<div style="display:flex;justify-content:space-between"><span style="color:var(--muted)">البريد</span><span style="font-size:.75rem">${_nxEsc(d.email)}</span></div>`:''}
            </div>
            ${d.adminAlert?`<div style="margin-top:10px;font-size:.78rem;color:${sc2.color}">ℹ️ ${d.adminAlert}</div>`:''}
            <a href="https://wa.me/97333507769?text=${encodeURIComponent('مرحباً، أريد الاستفسار عن طلب رقم: '+d.id)}" target="_blank"
              style="display:block;text-align:center;margin-top:12px;background:rgba(34,197,94,.15);border:1px solid rgba(34,197,94,.3);color:var(--grn);padding:8px;border-radius:8px;font-size:.8rem;font-weight:700;text-decoration:none">
              📱 تواصل معنا بخصوص هذا الطلب
            </a>
          </div>`;
      })
      .catch(function(){
        res.innerHTML=`<div style="background:rgba(239,68,68,.08);border:1px solid rgba(239,68,68,.2);border-radius:10px;padding:14px;text-align:center">
          <div style="font-size:1.4rem;margin-bottom:6px">❌</div>
          <div style="font-size:.84rem;font-weight:700">لم يُعثر على هذا الطلب</div>
          <div style="font-size:.76rem;color:var(--muted);margin-top:4px">تأكد من رقم الطلب أو تواصل معنا على الواتساب</div>
        </div>`;
      });
    return;
  }
  const payLabels={'visa':'💳 Visa','paypal':'🅿️ PayPal','benefit':'🇧🇭 Benefit','bank':'🏛️ بنكي','free':'🎁 مجاني'};
  // Status system
  const status=order.status||'completed';
  const statusConfig={
    pending:   {icon:'⏳',label:'قيد المعالجة',color:'#f5c842',bg:'rgba(245,200,66,.08)',border:'rgba(245,200,66,.25)'},
    processing:{icon:'⚙️',label:'جارٍ التجهيز',color:'#0891B2',bg:'rgba(8,145,178,.08)',border:'rgba(8,145,178,.25)'},
    paid:      {icon:'💳',label:'تم تأكيد الدفع',color:'#0891B2',bg:'rgba(8,145,178,.08)',border:'rgba(8,145,178,.25)'},
    review:    {icon:'👁️',label:'قيد المراجعة',color:'#a78bfa',bg:'rgba(167,139,250,.08)',border:'rgba(167,139,250,.25)'},
    delivered: {icon:'✅',label:'مكتمل - تم التسليم',color:'var(--grn)',bg:'rgba(34,197,94,.06)',border:'rgba(34,197,94,.2)'},
    completed: {icon:'✅',label:'مكتمل - تم التسليم',color:'var(--grn)',bg:'rgba(34,197,94,.06)',border:'rgba(34,197,94,.2)'},
    // ⚠️ حالة مهمة: دفع مؤكد لكن التسليم لسه ما صار (نادرة، فريقنا يتابعها) —
    // سابقاً ما كانت بهذي القائمة فكانت تُعرض غلط كـ"مكتمل" رغم إن العميل ما استلم شي فعلياً!
    paid_no_codes: {icon:'🔄',label:'تم الدفع — التسليم قيد المتابعة',color:'#f5c842',bg:'rgba(245,200,66,.08)',border:'rgba(245,200,66,.3)'},
    refunded:  {icon:'↩️',label:'تم الاسترداد',color:'#a855f7',bg:'rgba(168,85,247,.08)',border:'rgba(168,85,247,.25)'},
    cancelled: {icon:'❌',label:'ملغى',color:'var(--red)',bg:'rgba(239,68,68,.08)',border:'rgba(239,68,68,.2)'},
    abandoned: {icon:'⌛',label:'منتهي الصلاحية',color:'var(--muted)',bg:'rgba(255,255,255,.04)',border:'rgba(255,255,255,.1)'},
    subscription_active:    {icon:'🔁',label:'اشتراك نشط',color:'var(--grn)',bg:'rgba(34,197,94,.06)',border:'rgba(34,197,94,.2)'},
    subscription_cancelled: {icon:'⏹️',label:'اشتراك ملغى',color:'var(--muted)',bg:'rgba(255,255,255,.04)',border:'rgba(255,255,255,.1)'},
    subscription_suspended: {icon:'⏸️',label:'اشتراك موقوف',color:'#f5c842',bg:'rgba(245,200,66,.08)',border:'rgba(245,200,66,.25)'},
    subscription_payment_failed: {icon:'⚠️',label:'فشل تجديد الاشتراك',color:'var(--red)',bg:'rgba(239,68,68,.08)',border:'rgba(239,68,68,.2)'},
  };
  const sc=statusConfig[status]||statusConfig.pending; // ⚠️ سابقاً كان الافتراضي "completed" — أي حالة غير معروفة كانت تُعرض للعميل كأنها اكتملت! الآن الافتراضي الآمن "قيد المعالجة"
  // Timeline steps — نطابق كل الحالات الموسّعة على 3 خطوات أساسية (pending/processing/completed)
  const allSteps=['pending','processing','completed'];
  const STEP_ALIAS={pending:'pending', paid:'processing', review:'processing', paid_no_codes:'processing', delivered:'completed', completed:'completed', subscription_active:'completed'};
  const NO_TIMELINE_STATUSES=['refunded','cancelled','abandoned','subscription_cancelled','subscription_suspended','subscription_payment_failed'];
  const curIdx=allSteps.indexOf(STEP_ALIAS[status]||status);
  const timelineHTML=!NO_TIMELINE_STATUSES.includes(status)?`
  <div style="margin:14px 0 10px;display:flex;align-items:center;gap:4px">
    ${allSteps.map((s,i)=>{
      const sc2=statusConfig[s];
      const done=i<=curIdx;
      const active=i===curIdx;
      return`<div style="display:flex;align-items:center;flex:1">
        <div style="display:flex;flex-direction:column;align-items:center;flex:1">
          <div style="width:28px;height:28px;border-radius:50%;background:${done?sc2.color:'rgba(255,255,255,.1)'};display:flex;align-items:center;justify-content:center;font-size:${active?.9:.75}rem;border:2px solid ${done?sc2.color:'rgba(255,255,255,.1)'};transition:all .3s;${active?'box-shadow:0 0 0 4px '+sc2.color+'22':''}">${done?sc2.icon:'○'}</div>
          <div style="font-size:.62rem;margin-top:3px;color:${done?'var(--txt)':'var(--muted)'};font-weight:${active?700:400};text-align:center;white-space:nowrap">${sc2.label}</div>
        </div>
        ${i<allSteps.length-1?`<div style="height:2px;flex:1;background:${i<curIdx?'var(--grn)':'rgba(255,255,255,.1)'};margin-bottom:16px;border-radius:2px"></div>`:''}
      </div>`;
    }).join('')}
  </div>`:'';
  res.innerHTML=`
    <div style="background:${sc.bg};border:1px solid ${sc.border};border-radius:12px;padding:16px;animation:fdUp .25s ease">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
        <span style="font-size:1.3rem">${sc.icon}</span>
        <span style="font-weight:800;color:${sc.color};font-size:.95rem">${sc.label}</span>
      </div>
      ${timelineHTML}
      <div style="display:flex;flex-direction:column;gap:7px;font-size:.82rem;border-top:1px solid rgba(255,255,255,.07);padding-top:10px">
        <div style="display:flex;justify-content:space-between"><span style="color:var(--muted)">رقم الطلب</span><span style="font-family:monospace;color:var(--gold);font-weight:700">${order.id}</span></div>
        <div style="display:flex;justify-content:space-between"><span style="color:var(--muted)">المنتج</span><span style="font-weight:700">${_nxEsc(order.product||'—')}</span></div>
        <div style="display:flex;justify-content:space-between"><span style="color:var(--muted)">التاريخ</span><span>${order.date||'—'}</span></div>
        <div style="display:flex;justify-content:space-between"><span style="color:var(--muted)">المبلغ</span><span style="color:var(--grn);font-weight:700">$${(order.finalPrice||0).toFixed(2)}</span></div>
        <div style="display:flex;justify-content:space-between"><span style="color:var(--muted)">الدفع</span><span>${payLabels[order.payMethod]||order.payMethod||'—'}</span></div>
        ${order.benefitRef?`<div style="display:flex;justify-content:space-between;align-items:center"><span style="color:var(--muted)">رقم Benefit</span><span style="font-family:monospace;color:#a855f7;font-weight:700;font-size:.9rem;letter-spacing:1px">${order.benefitRef}</span></div>`:''}
        ${order.email?`<div style="display:flex;justify-content:space-between"><span style="color:var(--muted)">البريد</span><span style="font-size:.75rem">${_nxEsc(order.email)}</span></div>`:''}
      </div>
      <a href="https://wa.me/97333507769?text=${encodeURIComponent('مرحباً، أريد الاستفسار عن طلب رقم: '+order.id)}" target="_blank"
        style="display:block;text-align:center;margin-top:12px;background:rgba(34,197,94,.15);border:1px solid rgba(34,197,94,.3);color:var(--grn);padding:8px;border-radius:8px;font-size:.8rem;font-weight:700;text-decoration:none">
        📱 تواصل معنا بخصوص هذا الطلب
      </a>
    </div>`;
}

// ── TRACKER TAB SWITCH & EMAIL SEARCH ──
function switchTrackerTab(tab){
  var isId=tab==='id';
  var pid=document.getElementById('tracker-panel-id');
  var pem=document.getElementById('tracker-panel-email');
  var tid=document.getElementById('tracker-tab-id');
  var tem=document.getElementById('tracker-tab-email');
  if(pid) pid.style.display=isId?'block':'none';
  if(pem) pem.style.display=isId?'none':'block';
  if(tid){tid.style.background=isId?'var(--gold)':'transparent';tid.style.color=isId?'var(--d1)':'var(--muted)';}
  if(tem){tem.style.background=isId?'transparent':'var(--gold)';tem.style.color=isId?'var(--muted)':'var(--d1)';}
  document.getElementById('tracker-result').innerHTML='';
}

function trackByBenefit(){
  const ref=(document.getElementById('tracker-benefit-inp')?.value||'').trim().toUpperCase();
  const res=document.getElementById('tracker-result');
  if(!res)return;
  if(!ref){res.innerHTML='<div style="color:var(--muted);font-size:.82rem;text-align:center">أدخل رقم Benefit</div>';return;}
  const orders=storeStats.orders||[];
  // Search by benefitRef directly
  let order=orders.find(o=>(o.benefitRef||'').toUpperCase()===ref||(o.benefitRef||'').toUpperCase().includes(ref));
  // Also check bnf sessions
  if(!order){
    try{
      const sessions=JSON.parse(NxStore.getItem('nextor_bnf_sessions')||'[]');
      const sess=sessions.find(s=>(s.ref||'').toUpperCase()===ref||(s.ref||'').toUpperCase().includes(ref));
      if(sess) order=orders.find(o=>o.id===sess.orderId);
    }catch(e){}
  }
  if(!order){
    res.innerHTML=`<div style="background:rgba(239,68,68,.08);border:1px solid rgba(239,68,68,.2);border-radius:10px;padding:16px;text-align:center">
      <div style="font-size:1.4rem;margin-bottom:6px">❌</div>
      <div style="font-size:.84rem;font-weight:700">لم يُعثر على رقم Benefit هذا</div>
      <div style="font-size:.76rem;color:var(--muted);margin-top:4px">تأكد من الرقم أو تواصل معنا</div>
      <a href="https://wa.me/97333507769?text=${encodeURIComponent('مرحباً، رقم Benefit الخاص بي: '+ref+' ولم أجد طلبي')}" target="_blank"
        style="display:inline-block;margin-top:10px;background:rgba(34,197,94,.15);border:1px solid rgba(34,197,94,.3);color:var(--grn);padding:6px 16px;border-radius:8px;font-size:.78rem;font-weight:700;text-decoration:none">📱 تواصل معنا</a>
    </div>`;return;
  }
  // Show full order details using same trackOrder result builder
  document.getElementById('tracker-inp').value=order.id;
  trackOrder();
}

function trackByEmail(){
  const email=(document.getElementById('tracker-email-inp')?.value||'').trim().toLowerCase();
  const res=document.getElementById('tracker-result');
  if(!res)return;
  if(!email||!email.includes('@')){res.innerHTML='<div style="color:var(--muted);font-size:.82rem;text-align:center">أدخل بريداً إلكترونياً صحيحاً</div>';return;}
  const orders=(storeStats.orders||[]).filter(o=>(o.email||'').toLowerCase()===email).slice(-20).reverse();
  if(!orders.length){
    res.innerHTML=`<div style="background:rgba(239,68,68,.08);border:1px solid rgba(239,68,68,.2);border-radius:10px;padding:14px;text-align:center">
      <div style="font-size:1.4rem;margin-bottom:6px">📭</div>
      <div style="font-size:.84rem;font-weight:700">لا توجد طلبات لهذا البريد</div>
      <div style="font-size:.76rem;color:var(--muted);margin-top:4px">تأكد من البريد أو تواصل معنا على الواتساب</div>
    </div>`;return;
  }
  res.innerHTML=`<div style="font-size:.78rem;color:var(--muted);margin-bottom:8px;font-weight:700">وُجد ${orders.length} طلب لهذا البريد:</div>`+
    orders.map(o=>`<div style="background:var(--d3);border:1px solid rgba(255,255,255,.07);border-radius:9px;padding:10px 14px;margin-bottom:8px;cursor:pointer;transition:border-color .2s"
      onclick="switchTrackerTab('id');document.getElementById('products').value='${o.id}';trackOrder()"
      onmouseover="this.style.borderColor='rgba(245,200,66,.3)'" onmouseout="this.style.borderColor='rgba(255,255,255,.07)'">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <div><div style="font-size:.8rem;font-weight:700;font-family:monospace;color:var(--gold)">${o.id}</div>
        <div style="font-size:.72rem;color:var(--muted)">${_nxEsc(o.product||'—')} · ${o.date||''}</div></div>
        <div style="font-size:.8rem;color:var(--grn);font-weight:700">$${(o.finalPrice||0).toFixed(2)}</div>
      </div></div>`).join('');
}

// ── ABOUT PAGE ──
function updateAboutStats(){
  const el=document.getElementById('about-stat-customers');
  if(!el)return;
  // Count = number of reviews only, starting from 0
  const total=userReviews.length||0;
  el.textContent=total>0?'+'+total.toLocaleString('ar-EG'):'0';
}

function openAboutPage(){
  // Redirect to about page in a new standard way
  if(window.location.pathname !== '/about.html') {
    window.location.href = 'about.html';
  }
}
function closeAboutPage(){
  // Legacy cleanup for modal (now unused)
  const inner=document.getElementById('about-page-inner');
  if(inner){
    inner.style.animation='pageSlideOut .28s ease forwards';
    setTimeout(()=>{document.getElementById('about-page').style.display='none';inner.style.animation='';},280);
  } else {
    document.getElementById('about-page').style.display='none';
  }
  unlockScroll();
}

// ══════════════════════════════════
