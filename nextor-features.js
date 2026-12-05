/**
 * nextor-features.js — نكستور
 * جميع ميزات لوحة الإدارة المحسّنة — ملف واحد نظيف
 * يعمل بعد shared.js بدون أي تعارض
 */
(function(w){
'use strict';

// ════════════════════════════════════════════════════════
//  CONSTANTS
// ════════════════════════════════════════════════════════
var NX_SUPER     = 'fiter2729@gmail.com';
var NX_ROLES_KEY = 'nx_admin_permissions_v2';
var NX_AUDIT_KEY = 'nx_audit_log_v2';
var NX_SESSION_MS= 30*60*1000; // 30 min
var NX_CUSTOMIZE = 'nx_customize_v3';
var NX_NOTIF_CFG = 'nx_smart_notifs_v3';
var NX_BEHAVIOR  = 'nx_behavior_v3';
var NX_BACKUP_TS = 'nx_last_backup_v3';

// ════════════════════════════════════════════════════════
//  SESSION TIMEOUT
// ════════════════════════════════════════════════════════
var _sessionTimer=null;
function nxResetSession(){
  if(_sessionTimer) clearTimeout(_sessionTimer);
  _sessionTimer=setTimeout(function(){
    var ov=document.getElementById('admin-ov');
    if(!ov||!ov.classList.contains('open')) return;
    if(typeof w.closeAdmin==='function') w.closeAdmin();
    var m=document.createElement('div');
    m.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.88);z-index:999999;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:16px;font-family:Cairo,sans-serif';
    m.innerHTML='<div style="font-size:3rem">⏰</div><div style="color:#fff;font-size:1.1rem;font-weight:700">انتهت جلسة الإدارة بعد 30 دقيقة خمول</div><button onclick="this.parentElement.remove();if(typeof openAdmin===\'function\')openAdmin()" style="background:#f5c842;color:#0a0a0f;border:none;padding:12px 30px;border-radius:14px;font-weight:900;cursor:pointer;font-size:.95rem;font-family:Cairo,sans-serif">🔐 دخول مجدداً</button>';
    document.body.appendChild(m);
    nxAuditLog('session_expired','انتهت الجلسة تلقائياً');
  },NX_SESSION_MS);
}
['click','keydown','mousemove','touchstart'].forEach(function(ev){
  document.addEventListener(ev,function(){if(w._currentAdminEmail) nxResetSession();},{passive:true});
});

// ════════════════════════════════════════════════════════
//  AUDIT LOG
// ════════════════════════════════════════════════════════
function nxAuditLog(action,detail){
  var email=w._currentAdminEmail||'unknown';
  var ts=new Date().toLocaleString('ar-BH',{hour:'2-digit',minute:'2-digit',day:'numeric',month:'short'});
  var log=[];
  try{log=JSON.parse(NxStore.getItem(NX_AUDIT_KEY)||'[]');}catch(e){}
  log.unshift({action,detail,email,ts,time:Date.now()});
  if(log.length>500) log=log.slice(0,500);
  try{NxStore.setItem(NX_AUDIT_KEY,JSON.stringify(log));}catch(e){}
}
w.nxAuditLog=nxAuditLog;

// ════════════════════════════════════════════════════════
//  ROLES & PERMISSIONS
// ════════════════════════════════════════════════════════
var NX_ROLES_DEF={
  super_admin:{label:'Super Admin — مالك المتجر',icon:'👑',color:'#a855f7',perms:'*'},
  admin:{label:'Admin — مدير',icon:'🔵',color:'#3b82f6',perms:['dashboard','products.view','products.edit','products.add','products.delete','products.codes','orders.view','orders.edit','orders.delete','orders.status','analytics.view','analytics.export','reviews.view','reviews.edit','reviews.delete','backup.export','settings.view','settings.email','settings.payments','flash','upsell','catbar','badges','fx','xp','inventory','vip','email-bulk','coupon','notifications','customers.view']},
  moderator:{label:'Moderator — مشرف',icon:'🟢',color:'#22c55e',perms:['dashboard','products.view','orders.view','orders.edit','orders.status','reviews.view','reviews.edit','reviews.delete','analytics.view','customers.view']},
  viewer:{label:'Viewer — مراقب',icon:'⚫',color:'#6b7280',perms:['dashboard','analytics.view','orders.view','products.view','reviews.view']}
};

var NX_TAB_PERMS={
  'atab-dashboard':'dashboard','atab-prods':'products.view','atab-codes':'products.codes',
  'atab-add':'products.add','atab-inventory':'inventory','atab-discounts':'products.codes',
  'atab-coupon-gen':'coupon','atab-orders':'orders.view','atab-order-lookup':'orders.view',
  'atab-notifications':'notifications','atab-stats':'analytics.view',
  'atab-analytics':'analytics.view','atab-customers':'customers.view','atab-vip':'vip',
  'atab-email-bulk':'email-bulk','atab-reviews':'reviews.view','atab-reviews-mgmt':'reviews.view',
  'atab-flash':'flash','atab-upsell':'upsell','atab-catbar':'catbar',
  'atab-store-badges':'badges','atab-fx':'fx','atab-card-size':'settings.view',
  'atab-progress-bar':'settings.view','atab-season':'fx','atab-xp-admin':'xp',
  'atab-email-cfg':'settings.email','atab-recaptcha-cfg':'settings.view',
  'atab-ai-replies':'settings.view','atab-security-log':'settings.view',
  'atab-admins':'settings.view','atab-approvals':'reviews.edit',
  'atab-backup':'backup.export','atab-behavior':'analytics.view',
  'atab-customize':'settings.view','atab-export':'analytics.export',
  'atab-accounts':'settings.view','atab-pd-control':'settings.view',
};

function nxIsSuperAdmin(){return (w._currentAdminEmail||'').toLowerCase()===NX_SUPER.toLowerCase();}
function nxLoadPerms(){try{return JSON.parse(NxStore.getItem(NX_ROLES_KEY)||'{}');}catch(e){return{};}}
function nxSavePerms(obj){try{NxStore.setItem(NX_ROLES_KEY,JSON.stringify(obj));}catch(e){}}
w.nxSavePerms=nxSavePerms;

function nxHasPerm(perm){
  var email=(w._currentAdminEmail||'').toLowerCase();
  if(!email) return false;
  if(email===NX_SUPER.toLowerCase()) return true;
  var perms=nxLoadPerms()[email]||[];
  return perms.includes('*')||perms.includes(perm);
}

function nxGetRoleFromPerms(perms){
  if(!perms||perms.includes('*')) return 'super_admin';
  for(var rid in NX_ROLES_DEF){
    if(rid==='super_admin') continue;
    var rp=NX_ROLES_DEF[rid].perms;
    if(Array.isArray(rp)&&rp.length===perms.length&&rp.every(function(p){return perms.includes(p);})) return rid;
  }
  return 'custom';
}

function nxApplyRoleUI(){
  var email=(w._currentAdminEmail||'').toLowerCase();
  if(!email) return;
  // Badge
  var badge=document.getElementById('nx-role-badge');
  if(!badge){
    var h2=document.querySelector('.admin-hdr h2');
    if(h2){badge=document.createElement('span');badge.id='nx-role-badge';badge.style.cssText='font-size:.65rem;font-weight:700;padding:2px 9px;border-radius:20px;background:rgba(168,85,247,.1);border:1px solid rgba(168,85,247,.25);margin-right:8px;vertical-align:middle';h2.appendChild(badge);}
  }
  if(badge){
    var perms=nxLoadPerms()[email]||[];
    var rid=nxGetRoleFromPerms(perms);
    var rdef=NX_ROLES_DEF[rid]||{label:'مخصص',icon:'⚙️',color:'var(--gold)'};
    badge.textContent=rdef.icon+' '+rdef.label;badge.style.color=rdef.color;
  }
  // Hide/show tabs
  document.querySelectorAll('.atab').forEach(function(btn){
    var m=(btn.getAttribute('onclick')||'').match(/switchTab\('([^']+)'/);
    if(!m) return;
    var reqPerm=NX_TAB_PERMS[m[1]];
    if(reqPerm) btn.style.display=nxHasPerm(reqPerm)?'':'none';
  });
}
w.nxApplyRoleUI=nxApplyRoleUI;
w._applyRoleUI=nxApplyRoleUI; // backward compat

// ════════════════════════════════════════════════════════
//  ADMIN HEADER INJECTION (Search + Theme + Sound)
// ════════════════════════════════════════════════════════
var _adminSoundEnabled=true;
var _adminLightMode=false;
(function(){try{if(NxStore.getItem('nx_admin_sound')==='off')_adminSoundEnabled=false;}catch(e){}}());
(function(){try{if(NxStore.getItem('nx_admin_theme')==='light')_adminLightMode=true;}catch(e){}}());

function nxInjectAdminHeader(){
  var hdr=document.querySelector('.admin-hdr');
  if(!hdr||document.getElementById('nx-admin-extra')) return;

  // Inject search wrap into hdr's first child
  var h2=hdr.querySelector('h2');
  if(h2&&!document.getElementById('nx-admin-search-wrap')){
    var sw=document.createElement('div');
    sw.id='nx-admin-search-wrap';
    sw.style.cssText='position:relative;flex:1;min-width:180px;max-width:380px';
    sw.innerHTML='<span style="position:absolute;right:11px;top:50%;transform:translateY(-50%);pointer-events:none;font-size:.9rem">🔍</span><input id="nx-admin-search-inp" placeholder="ابحث في المنتجات والطلبات..." autocomplete="off" style="width:100%;background:var(--d4);border:1px solid rgba(255,255,255,.1);border-radius:10px;padding:8px 36px 8px 12px;color:var(--txt);font-size:.82rem;font-family:Cairo,sans-serif;box-sizing:border-box" oninput="nxAdminSearch(this.value)"><div id="nx-admin-search-res" style="display:none;position:absolute;top:calc(100% + 5px);right:0;left:0;background:#1a1a2e;border:1px solid rgba(255,255,255,.1);border-radius:12px;z-index:9999;box-shadow:0 20px 50px rgba(0,0,0,.6);max-height:300px;overflow-y:auto"></div>';
    h2.after(sw);
  }

  // Inject tool buttons
  var btnWrap=hdr.querySelector('div[style]');
  if(btnWrap&&!document.getElementById('nx-theme-btn')){
    var extras=document.createElement('div');
    extras.id='nx-admin-extra';
    extras.style.cssText='display:flex;gap:6px;align-items:center';
    extras.innerHTML='<button id="nx-theme-btn" onclick="nxToggleTheme()" title="وضع الليل/النهار" style="width:34px;height:34px;border-radius:9px;background:var(--d3);border:1px solid rgba(255,255,255,.1);cursor:pointer;font-size:.9rem">🌙</button><button id="nx-sound-btn" onclick="nxToggleSound()" title="صوت التنبيهات" style="width:34px;height:34px;border-radius:9px;background:var(--d3);border:1px solid rgba(255,255,255,.1);cursor:pointer;font-size:.9rem">🔔</button>';
    btnWrap.insertBefore(extras,btnWrap.firstChild);
    nxUpdateToolBtns();
  }

  // Firebase status bar
  if(!document.getElementById('nx-fb-bar')){
    var bar=document.createElement('div');
    bar.id='nx-fb-bar';
    bar.style.cssText='display:flex;align-items:center;justify-content:space-between;background:rgba(0,0,0,.3);border:1px solid rgba(255,255,255,.07);border-radius:10px;padding:7px 14px;margin-bottom:14px;font-size:.76rem;flex-wrap:wrap;gap:6px;animation:nxFadeIn .4s ease';
    bar.innerHTML='<div style="display:flex;align-items:center;gap:8px"><div id="nx-fb-dot" style="width:7px;height:7px;border-radius:50%;background:#6b7280;flex-shrink:0"></div><span id="nx-fb-lbl" style="color:var(--muted)">Firebase: جاري الاتصال...</span><span id="nx-role-badge"></span></div><div style="display:flex;gap:6px"><span id="nx-sync-ts" style="color:rgba(255,255,255,.28);font-size:.68rem"></span><button onclick="nxFbSyncAll()" style="background:rgba(245,200,66,.1);border:1px solid rgba(245,200,66,.3);color:var(--gold);padding:3px 10px;border-radius:6px;font-size:.72rem;font-weight:700;cursor:pointer;font-family:Cairo,sans-serif">🔄 مزامنة</button><button id="nx-listen-btn" onclick="nxFbToggleListener()" style="background:rgba(34,197,94,.08);border:1px solid rgba(34,197,94,.25);color:var(--grn);padding:3px 10px;border-radius:6px;font-size:.72rem;font-weight:700;cursor:pointer;font-family:Cairo,sans-serif">📡 مباشر</button></div>';
    hdr.after(bar);
  }

  // Inventory alert check
  nxCheckInventoryAlert();
  nxApplyRoleUI();
  nxResetSession();
  nxAuditLog('admin_opened','فتح لوحة الإدارة');
  if(_adminLightMode) document.querySelector('.admin-panel')&&document.querySelector('.admin-panel').classList.add('nx-light');
}

function nxUpdateToolBtns(){
  var sb=document.getElementById('nx-sound-btn');
  var tb=document.getElementById('nx-theme-btn');
  if(sb){sb.textContent=_adminSoundEnabled?'🔔':'🔕';sb.style.opacity=_adminSoundEnabled?1:.5;}
  if(tb) tb.textContent=_adminLightMode?'☀️':'🌙';
}

w.nxToggleSound=function(){
  _adminSoundEnabled=!_adminSoundEnabled;
  try{NxStore.setItem('nx_admin_sound',_adminSoundEnabled?'on':'off');}catch(e){}
  nxUpdateToolBtns();
  if(typeof w.showToast==='function') w.showToast(_adminSoundEnabled?'🔔 الصوت مفعّل':'🔕 الصوت موقوف');
};

w.nxToggleTheme=function(){
  _adminLightMode=!_adminLightMode;
  try{NxStore.setItem('nx_admin_theme',_adminLightMode?'light':'dark');}catch(e){}
  var panel=document.querySelector('.admin-panel');
  if(panel) _adminLightMode?panel.classList.add('nx-light'):panel.classList.remove('nx-light');
  nxUpdateToolBtns();
  if(typeof w.showToast==='function') w.showToast(_adminLightMode?'☀️ وضع النهار':'🌙 وضع الليل');
};

// ════════════════════════════════════════════════════════
//  GLOBAL ADMIN SEARCH
// ════════════════════════════════════════════════════════
w.nxAdminSearch=function(q){
  var res=document.getElementById('nx-admin-search-res');
  if(!res) return;
  q=(q||'').trim().toLowerCase();
  if(!q){res.style.display='none';return;}
  res.style.display='block';
  var results=[];
  (w.products||[]).forEach(function(p){
    if((p.name||'').toLowerCase().includes(q)||(p.id+'').includes(q))
      results.push({icon:'📦',label:p.name,sub:'منتج #'+p.id,fn:"switchTab('atab-prods',null)"});
  });
  ((w.storeStats||{}).orders||[]).slice().reverse().forEach(function(o){
    if(results.length>=8) return;
    if((o.email||'').toLowerCase().includes(q)||(o.id||'').toLowerCase().includes(q)||(o.product||'').toLowerCase().includes(q))
      results.push({icon:'📋',label:(o.product||'—')+' — '+(o.email||'—'),sub:'طلب #'+(o.id||'—'),fn:"switchTab('atab-orders',null)"});
  });
  if(!results.length){res.innerHTML='<div style="padding:14px;color:var(--muted);text-align:center;font-size:.82rem">لا نتائج لـ «'+q+'»</div>';return;}
  res.innerHTML=results.slice(0,8).map(function(r){
    return '<div onclick="'+r.fn+';document.getElementById(\'nx-admin-search-res\').style.display=\'none\'" style="display:flex;align-items:center;gap:10px;padding:10px 14px;cursor:pointer;border-bottom:1px solid rgba(255,255,255,.04)" onmouseover="this.style.background=\'rgba(245,200,66,.06)\'" onmouseout="this.style.background=\'\'"><span>'+r.icon+'</span><div><div style="font-weight:700;font-size:.82rem;color:var(--txt)">'+r.label+'</div><div style="font-size:.7rem;color:var(--muted)">'+r.sub+'</div></div></div>';
  }).join('');
};
document.addEventListener('click',function(e){var r=document.getElementById('nx-admin-search-res');if(r&&!r.contains(e.target)&&e.target.id!=='nx-admin-search-inp') r.style.display='none';});

// ════════════════════════════════════════════════════════
//  DASHBOARD
// ════════════════════════════════════════════════════════
w.renderAdminDashboard=function(){
  var el=document.getElementById('admin-dashboard-container');
  if(!el) return;
  var orders=(w.storeStats||{}).orders||[];
  var now=new Date();
  var todayStr=now.toISOString().slice(0,10);
  var ystStr=new Date(now-86400000).toISOString().slice(0,10);
  var todayOrds=orders.filter(function(o){return o.date===todayStr;});
  var ystOrds=orders.filter(function(o){return o.date===ystStr;});
  var todayRev=todayOrds.reduce(function(s,o){return s+(o.finalPrice||o.origPrice||0);},0);
  var ystRev=ystOrds.reduce(function(s,o){return s+(o.finalPrice||o.origPrice||0);},0);
  var totalRev=orders.reduce(function(s,o){return s+(o.finalPrice||o.origPrice||0);},0);
  var totalCust=new Set(orders.map(function(o){return o.email;})).size;
  var pending=orders.filter(function(o){return !o.status||o.status==='pending';}).length;
  var todayVis=((w.storeStats||{}).visits||[]).filter(function(v){return v.date===todayStr;}).length;

  function delta(a,b){if(!b) return a>0?'↑100%':'—';var p=Math.round(((a-b)/b)*100);return (p>=0?'↑':'↓')+Math.abs(p)+'%';}

  var days7=[...Array(7)].map(function(_,i){
    var d=new Date(now);d.setDate(d.getDate()-6+i);
    var ds=d.toISOString().slice(0,10);
    return{label:d.toLocaleDateString('ar-SA',{weekday:'short'}),
      rev:orders.filter(function(o){return o.date===ds;}).reduce(function(s,o){return s+(o.finalPrice||o.origPrice||0);},0),
      cnt:orders.filter(function(o){return o.date===ds;}).length};
  });
  var maxR=Math.max.apply(null,[1].concat(days7.map(function(d){return d.rev;})));

  var pc={};orders.forEach(function(o){if(o.product)pc[o.product]=(pc[o.product]||0)+1;});
  var top5=Object.entries(pc).sort(function(a,b){return b[1]-a[1];}).slice(0,5);
  var last5=[...orders].reverse().slice(0,5);

  var kpis=[
    {icon:'💰',label:'إيرادات اليوم',val:'$'+todayRev.toFixed(2),sub:delta(todayRev,ystRev)+' عن الأمس',color:'#22c55e'},
    {icon:'📋',label:'طلبات اليوم',val:todayOrds.length,sub:delta(todayOrds.length,ystOrds.length)+' عن الأمس',color:'#f5c842'},
    {icon:'👁️',label:'زيارات اليوم',val:todayVis,sub:'زيارة',color:'#a855f7'},
    {icon:'🕐',label:'طلبات معلّقة',val:pending,sub:'تحتاج مراجعة',color:'#f97316'},
    {icon:'💎',label:'إجمالي الإيرادات',val:'$'+totalRev.toFixed(2),sub:'منذ البداية',color:'#22c55e'},
    {icon:'👥',label:'إجمالي العملاء',val:totalCust,sub:'بريد فريد',color:'#38bdf8'},
  ];

  el.innerHTML=[
    '<div id="nx-fb-dash-card" style="background:linear-gradient(135deg,rgba(245,200,66,.07),rgba(168,85,247,.04));border:1px solid rgba(245,200,66,.18);border-radius:16px;padding:14px 18px;margin-bottom:16px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px">',
    '<div style="display:flex;align-items:center;gap:12px"><div style="font-size:1.5rem">🔥</div><div><div style="font-weight:900;font-size:.88rem">Firebase Realtime</div><div id="nx-fb-dash-st" style="font-size:.74rem;color:var(--muted);margin-top:2px">جاري الاتصال...</div></div></div>',
    '<div style="display:flex;gap:7px"><button onclick="nxFbSyncAll()" style="background:rgba(245,200,66,.1);border:1px solid rgba(245,200,66,.3);color:var(--gold);padding:6px 12px;border-radius:8px;font-size:.76rem;font-weight:700;cursor:pointer;font-family:Cairo,sans-serif">🔄 مزامن</button><button onclick="nxFbToggleListener()" style="background:rgba(34,197,94,.08);border:1px solid rgba(34,197,94,.25);color:var(--grn);padding:6px 12px;border-radius:8px;font-size:.76rem;font-weight:700;cursor:pointer;font-family:Cairo,sans-serif">📡 مباشر</button></div>',
    '</div>',
    '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:11px;margin-bottom:18px">',
    kpis.map(function(k){return '<div style="background:var(--d3);border:1px solid '+k.color+'22;border-radius:16px;padding:16px 14px"><div style="font-size:1.4rem;margin-bottom:5px">'+k.icon+'</div><div style="font-family:Tajawal,sans-serif;font-weight:900;font-size:1.5rem;color:'+k.color+'">'+k.val+'</div><div style="font-size:.72rem;color:var(--muted);margin-top:2px">'+k.label+'</div><div style="font-size:.66rem;color:rgba(255,255,255,.25);margin-top:1px">'+k.sub+'</div></div>';}).join(''),
    '</div>',
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:13px;margin-bottom:16px">',
    // Chart 7 days
    '<div style="background:var(--d3);border:1px solid rgba(255,255,255,.07);border-radius:16px;padding:18px"><div style="font-weight:900;font-size:.88rem;margin-bottom:14px">📈 إيرادات آخر 7 أيام</div><div style="display:flex;align-items:flex-end;gap:7px;height:70px">'+days7.map(function(d){var h=Math.max(5,Math.round((d.rev/maxR)*70));return'<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:3px"><div style="font-size:.58rem;color:var(--grn)">'+( d.rev>0?'$'+d.rev.toFixed(0):'' )+'</div><div style="width:100%;height:'+h+'px;background:linear-gradient(180deg,#22c55e,#16a34a);border-radius:4px 4px 0 0" title="$'+d.rev.toFixed(2)+'"></div></div>';}).join('')+'</div><div style="display:flex;gap:7px;margin-top:6px">'+days7.map(function(d){return'<div style="flex:1;text-align:center;font-size:.58rem;color:var(--muted)">'+d.label+'</div>';}).join('')+'</div></div>',
    // Top products
    '<div style="background:var(--d3);border:1px solid rgba(255,255,255,.07);border-radius:16px;padding:18px"><div style="font-weight:900;font-size:.88rem;margin-bottom:14px">🏆 أفضل المنتجات</div>'+( top5.length?top5.map(function(e,i){var c=['#f5c842','#a855f7','#22c55e','#38bdf8','#f97316'][i];return'<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px"><span style="width:20px;height:20px;border-radius:50%;background:'+c+'22;color:'+c+';font-size:.7rem;font-weight:900;display:flex;align-items:center;justify-content:center;flex-shrink:0">'+(i+1)+'</span><div style="flex:1;min-width:0"><div style="font-size:.8rem;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+e[0]+'</div><div style="height:3px;background:rgba(255,255,255,.06);border-radius:10px;margin-top:3px;overflow:hidden"><div style="height:100%;width:'+Math.round((e[1]/top5[0][1])*100)+'%;background:'+c+'"></div></div></div><span style="font-weight:900;color:'+c+';font-size:.78rem">'+e[1]+'</span></div>';}).join(''):'<div style="color:var(--muted);text-align:center;padding:20px;font-size:.82rem">لا مبيعات بعد</div>' )+'</div>',
    '</div>',
    // Recent orders
    '<div style="background:var(--d3);border:1px solid rgba(255,255,255,.07);border-radius:16px;padding:18px"><div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px"><div style="font-weight:900;font-size:.88rem">🕐 آخر الطلبات</div><button onclick="switchTab(\'atab-orders\',null)" style="background:rgba(245,200,66,.1);border:1px solid rgba(245,200,66,.3);color:var(--gold);padding:4px 12px;border-radius:7px;font-size:.74rem;font-weight:700;cursor:pointer;font-family:Cairo,sans-serif">الكل</button></div>',
    last5.map(function(o){return'<div style="display:flex;align-items:center;justify-content:space-between;padding:8px 12px;background:rgba(255,255,255,.03);border-radius:9px;margin-bottom:6px"><div style="display:flex;align-items:center;gap:9px"><div style="width:30px;height:30px;border-radius:8px;background:rgba(245,200,66,.1);display:flex;align-items:center;justify-content:center;font-size:.85rem">📦</div><div><div style="font-weight:700;font-size:.8rem">'+(o.product||'—')+'</div><div style="font-size:.7rem;color:var(--muted)">'+(o.email||'—')+'</div></div></div><div style="text-align:left"><div style="font-weight:900;color:var(--grn);font-size:.85rem">$'+(o.finalPrice||o.origPrice||0).toFixed(2)+'</div><div style="font-size:.68rem;color:var(--muted)">'+(o.date||'—')+'</div></div></div>';}).join('')||'<div style="color:var(--muted);text-align:center;padding:20px;font-size:.82rem">لا طلبات بعد</div>',
    '</div>',
    '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:9px;margin-top:14px">',
    [['➕','إضافة منتج',"switchTab('atab-add',null)"],['📋','الطلبات',"switchTab('atab-orders',null)"],['📊','التحليلات',"switchTab('atab-analytics',null)"],['⭐','التقييمات',"switchTab('atab-reviews',null)"],['💾','نسخة احتياطية',"switchTab('atab-export',null)"],['👮','المشرفون',"switchTab('atab-admins',null)"]].map(function(a){return'<button onclick="'+a[2]+'" style="background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.07);border-radius:12px;padding:14px 10px;cursor:pointer;text-align:center;transition:all .2s;font-family:Cairo,sans-serif;color:var(--txt);width:100%" onmouseover="this.style.background=\'rgba(245,200,66,.07)\';this.style.borderColor=\'rgba(245,200,66,.25)\'" onmouseout="this.style.background=\'rgba(255,255,255,.03)\';this.style.borderColor=\'rgba(255,255,255,.07)\'"><div style="font-size:1.4rem;margin-bottom:5px">'+a[0]+'</div><div style="font-size:.76rem;font-weight:700">'+a[1]+'</div></button>';}).join(''),
    '</div>'
  ].join('');

  // Update Firebase status
  setTimeout(function(){
    var st=document.getElementById('nx-fb-dash-st');
    if(st){st.textContent=w._fbReady?'✅ متصل — nextor-store':'⏳ جاري الاتصال...';st.style.color=w._fbReady?'#22c55e':'var(--muted)';}
  },500);
};

// ════════════════════════════════════════════════════════
//  INVENTORY ALERTS
// ════════════════════════════════════════════════════════
var _nxNotifCfg=(function(){try{return JSON.parse(NxStore.getItem(NX_NOTIF_CFG)||'{"sound":true,"lowCodeThreshold":5}');}catch(e){return{sound:true,lowCodeThreshold:5};}}());
w._nxNotifCfg=_nxNotifCfg;

function nxPlayAlert(){try{var ctx=new(w.AudioContext||w.webkitAudioContext)();[[523,0],[659,.12],[784,.25]].forEach(function(fd){var o=ctx.createOscillator(),g=ctx.createGain();o.connect(g);g.connect(ctx.destination);o.frequency.value=fd[0];o.type='sine';g.gain.setValueAtTime(0,ctx.currentTime+fd[1]);g.gain.linearRampToValueAtTime(.2,ctx.currentTime+fd[1]+.05);g.gain.linearRampToValueAtTime(0,ctx.currentTime+fd[1]+.25);o.start(ctx.currentTime+fd[1]);o.stop(ctx.currentTime+fd[1]+.3);});}catch(e){}}
w.nx_playAlert=nxPlayAlert;

function nxCheckInventoryAlert(){
  var thresh=(_nxNotifCfg.lowCodeThreshold||5);
  var alerts=[];
  (w.products||[]).forEach(function(p){
    var n=(p.codes||[]).length;
    if(n===0&&p.stock!==0) alerts.push({name:p.name,remaining:0,empty:true});
    else if(n>0&&n<=thresh) alerts.push({name:p.name,remaining:n});
  });
  if(!alerts.length) return;
  var old=document.getElementById('nx-inv-alert');
  if(old) old.remove();
  var banner=document.createElement('div');
  banner.id='nx-inv-alert';
  banner.style.cssText='background:rgba(249,115,22,.09);border:1.5px solid rgba(249,115,22,.4);border-radius:14px;padding:12px 16px;margin-bottom:14px;display:flex;align-items:flex-start;gap:12px;animation:nxFadeIn .4s ease';
  banner.innerHTML='<div style="font-size:1.6rem;flex-shrink:0">⚠️</div><div style="flex:1"><div style="font-weight:900;color:#f97316;font-size:.88rem;margin-bottom:7px">'+alerts.length+' منتج يحتاج تعبئة أكواد</div>'+alerts.slice(0,3).map(function(a){return'<div style="background:rgba(249,115,22,.07);border-radius:7px;padding:5px 9px;margin-bottom:4px;font-size:.78rem;display:flex;justify-content:space-between"><span>'+a.name+'</span><span style="font-weight:700;color:'+(a.empty?'var(--red)':'#f97316')+'">'+( a.empty?'🔴 نفذ':'🟡 '+a.remaining+' كود')+'</span></div>';}).join('')+'</div><button onclick="this.parentElement.remove()" style="background:none;border:none;color:var(--muted);cursor:pointer;flex-shrink:0">✕</button>';
  var fbBar=document.getElementById('nx-fb-bar');
  var tabsEl=document.querySelector('.admin-tabs');
  var target=fbBar||tabsEl;
  if(target) target.parentNode.insertBefore(banner,target.nextSibling);
  if(_nxNotifCfg.sound) nxPlayAlert();
}

// ════════════════════════════════════════════════════════
//  CUSTOMER BEHAVIOR
// ════════════════════════════════════════════════════════
var _behavior=(function(){try{return JSON.parse(NxStore.getItem(NX_BEHAVIOR)||'{}');}catch(e){return{};}}());

w.nx_trackView=function(pid,pname){if(!_behavior.views)_behavior.views={};if(!_behavior.views[pid])_behavior.views[pid]={name:pname,count:0,lastSeen:0};_behavior.views[pid].count++;_behavior.views[pid].lastSeen=Date.now();try{NxStore.setItem(NX_BEHAVIOR,JSON.stringify(_behavior));}catch(e){}};
w.nx_trackCart=function(pid,pname){if(!_behavior.carts)_behavior.carts={};if(!_behavior.carts[pid])_behavior.carts[pid]={name:pname,count:0};_behavior.carts[pid].count++;try{NxStore.setItem(NX_BEHAVIOR,JSON.stringify(_behavior));}catch(e){}};

w.nx_renderBehavior=function(){
  var el=document.getElementById('nx-behavior-container');
  if(!el) return;
  var views=Object.entries(_behavior.views||{}).sort(function(a,b){return b[1].count-a[1].count;});
  var carts=Object.entries(_behavior.carts||{}).sort(function(a,b){return b[1].count-a[1].count;});
  var totalV=views.reduce(function(s,e){return s+e[1].count;},0);
  var totalOrds=((w.storeStats||{}).orders||[]).length;
  var conv=totalV>0?((totalOrds/totalV)*100).toFixed(1):'0.0';
  el.innerHTML='<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:11px;margin-bottom:18px">'+[
    {icon:'👁️',v:totalV,l:'المشاهدات',c:'#a855f7'},
    {icon:'🛒',v:Object.values(_behavior.carts||{}).reduce(function(s,x){return s+x.count;},0),l:'إضافة للسلة',c:'#f5c842'},
    {icon:'📈',v:conv+'%',l:'معدل التحويل',c:'#22c55e'},
  ].map(function(k){return'<div class="acard" style="text-align:center;border-color:'+k.c+'33"><div style="font-size:1.5rem;margin-bottom:5px">'+k.icon+'</div><div style="font-family:Tajawal,sans-serif;font-weight:900;font-size:1.4rem;color:'+k.c+'">'+k.v+'</div><div style="font-size:.72rem;color:var(--muted)">'+k.l+'</div></div>';}).join('')+'</div>'
  +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:13px"><div class="acard"><h4 style="margin-bottom:12px">👁️ أكثر المنتجات مشاهدة</h4>'+(views.length?views.slice(0,6).map(function(e,i){var c=['#a855f7','#f5c842','#22c55e','#38bdf8','#f97316','#ec4899'][i]||'#a855f7';return'<div style="display:flex;align-items:center;gap:8px;margin-bottom:7px"><span style="width:20px;height:20px;border-radius:50%;background:'+c+'22;color:'+c+';font-size:.7rem;font-weight:900;display:flex;align-items:center;justify-content:center;flex-shrink:0">'+(i+1)+'</span><div style="flex:1;min-width:0"><div style="font-size:.8rem;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+e[1].name+'</div><div style="height:3px;background:rgba(255,255,255,.06);border-radius:10px;margin-top:3px;overflow:hidden"><div style="height:100%;width:'+Math.round((e[1].count/views[0][1].count)*100)+'%;background:'+c+'"></div></div></div><span style="font-weight:900;color:'+c+';font-size:.78rem">'+e[1].count+'</span></div>';}).join(''):'<div style="color:var(--muted);padding:20px;text-align:center;font-size:.82rem">لا بيانات بعد</div>')+'</div>'
  +'<div class="acard"><h4 style="margin-bottom:12px">🛒 أكثر إضافة للسلة</h4>'+(carts.length?carts.slice(0,6).map(function(e,i){return'<div style="display:flex;align-items:center;justify-content:space-between;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.04)"><div style="font-size:.8rem;font-weight:700">'+e[1].name+'</div><span style="font-weight:900;color:var(--gold);font-size:.78rem">'+e[1].count+'</span></div>';}).join(''):'<div style="color:var(--muted);padding:20px;text-align:center;font-size:.82rem">لا بيانات بعد</div>')+'</div></div>'
  +'<div style="display:flex;justify-content:flex-end;margin-top:12px"><button onclick="if(confirm(\'مسح بيانات السلوك؟\')){NxStore.removeItem(\''+NX_BEHAVIOR+'\');location.reload();}" style="background:rgba(239,68,68,.1);border:1px solid rgba(239,68,68,.25);color:var(--red);padding:7px 14px;border-radius:8px;font-size:.76rem;font-weight:700;cursor:pointer;font-family:Cairo,sans-serif">🗑️ مسح البيانات</button></div>';
};

// ════════════════════════════════════════════════════════
//  UI CUSTOMIZATION
// ════════════════════════════════════════════════════════
var _customize=(function(){try{return JSON.parse(NxStore.getItem(NX_CUSTOMIZE)||'{}');}catch(e){return{};}}());

function nxApplyCustomize(){
  var c=_customize;
  var root=document.documentElement;
  if(c.accentColor) root.style.setProperty('--gold',c.accentColor);
  if(c.bgColor)     root.style.setProperty('--d1',c.bgColor);
}
nxApplyCustomize();

w.nx_applyTheme=function(accent,bg){_customize.accentColor=accent;_customize.bgColor=bg;try{NxStore.setItem(NX_CUSTOMIZE,JSON.stringify(_customize));}catch(e){}nxApplyCustomize();if(typeof w.showToast==='function')w.showToast('✅ تم تطبيق الثيم');};

w.nx_renderCustomize=function(){
  var el=document.getElementById('nx-customize-container');
  if(!el) return;
  var themes=[
    {name:'ذهبي (افتراضي)',accent:'#f5c842',bg:'#0a0a0f'},{name:'أزرق ملكي',accent:'#3b82f6',bg:'#070d1a'},
    {name:'أخضر زمردي',accent:'#10b981',bg:'#020f09'},{name:'بنفسجي',accent:'#a855f7',bg:'#0d0714'},
    {name:'وردي',accent:'#ec4899',bg:'#150710'},{name:'برتقالي',accent:'#f97316',bg:'#120a01'},
  ];
  var notifCfg=(function(){try{return JSON.parse(NxStore.getItem(NX_NOTIF_CFG)||'{}');}catch(e){return{};}}());
  el.innerHTML='<div class="acard" style="margin-bottom:14px"><h4 style="margin-bottom:14px">🎨 ثيمات جاهزة</h4><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:9px">'+themes.map(function(t){return'<button onclick="nx_applyTheme(\''+t.accent+'\',\''+t.bg+'\')" style="background:'+t.bg+';border:2px solid '+t.accent+'44;border-radius:12px;padding:12px 8px;cursor:pointer;text-align:center;transition:all .2s;font-family:Cairo,sans-serif" onmouseover="this.style.borderColor=\''+t.accent+'\'" onmouseout="this.style.borderColor=\''+t.accent+'44\'"><div style="width:32px;height:32px;border-radius:50%;background:'+t.accent+';margin:0 auto 7px"></div><div style="font-size:.76rem;font-weight:700;color:'+t.accent+'">'+t.name+'</div></button>';}).join('')+'</div></div>'
  +'<div class="acard" style="margin-bottom:14px"><h4 style="margin-bottom:14px">🖌️ لون مخصص</h4><div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><div><label style="display:block;font-size:.76rem;color:var(--muted);margin-bottom:5px">لون التمييز</label><div style="display:flex;gap:7px;align-items:center"><input type="color" value="'+(_customize.accentColor||'#f5c842')+'" onchange="_customize.accentColor=this.value" style="width:42px;height:34px;border:none;border-radius:7px;cursor:pointer"><input type="text" value="'+(_customize.accentColor||'#f5c842')+'" placeholder="#f5c842" style="background:var(--d4);border:1px solid rgba(255,255,255,.1);border-radius:8px;padding:7px 10px;color:var(--txt);font-size:.82rem;font-family:Cairo,sans-serif;width:100px" oninput="_customize.accentColor=this.value"></div></div></div></div>'
  +'<div class="acard" style="margin-bottom:14px"><h4 style="margin-bottom:12px">🔔 إعدادات تنبيهات المخزون</h4><div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap"><div><label style="font-size:.76rem;color:var(--muted);display:block;margin-bottom:4px">تنبيه عند وصول الأكواد إلى</label><input type="number" value="'+(notifCfg.lowCodeThreshold||5)+'" min="1" max="50" style="background:var(--d4);border:1px solid rgba(255,255,255,.1);border-radius:8px;padding:8px 12px;color:var(--txt);font-size:.88rem;font-family:Cairo,sans-serif;width:80px" onchange="_nxNotifCfg.lowCodeThreshold=parseInt(this.value)||5;try{NxStore.setItem(\''+NX_NOTIF_CFG+'\',JSON.stringify(_nxNotifCfg));}catch(e){}"></div><label style="display:flex;align-items:center;gap:7px;cursor:pointer;font-size:.82rem"><input type="checkbox" '+(notifCfg.sound?'checked':'')+' onchange="_nxNotifCfg.sound=this.checked;try{NxStore.setItem(\''+NX_NOTIF_CFG+'\',JSON.stringify(_nxNotifCfg));}catch(e){}" style="accent-color:var(--gold)"> صوت التنبيه</label></div></div>'
  +'<div class="acard"><h4 style="margin-bottom:12px">🌙 مظهر لوحة الإدارة</h4><div style="display:flex;gap:10px;flex-wrap:wrap"><button onclick="nxToggleTheme()" style="background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);color:var(--txt);padding:9px 16px;border-radius:10px;cursor:pointer;font-family:Cairo,sans-serif;font-size:.82rem;font-weight:700">'+((_adminLightMode?'☀️ وضع النهار مفعّل':'🌙 وضع الليل مفعّل'))+'</button></div></div>';
};

// ════════════════════════════════════════════════════════
//  EXPORT / BACKUP
// ════════════════════════════════════════════════════════
w.nx_exportOrdersCSV=function(){
  var orders=((w.storeStats||{}).orders||[]);
  if(!orders.length){if(typeof w.showToast==='function')w.showToast('⚠️ لا طلبات');return;}
  var rows=[['رقم الطلب','المنتج','البريد','المبلغ','طريقة الدفع','التاريخ']].concat(orders.map(function(o){return[o.id||'',o.product||'',o.email||'',(o.finalPrice||o.origPrice||0).toFixed(2),o.payMethod||'',o.date||''];}));
  var csv='\uFEFF'+rows.map(function(r){return r.map(function(c){return'"'+(c+'').replace(/"/g,'""')+'"';}).join(',');}).join('\n');
  var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download='nextor-orders-'+new Date().toISOString().slice(0,10)+'.csv';a.click();
  nxAuditLog('export_csv','تصدير '+orders.length+' طلب');
  if(typeof w.showToast==='function')w.showToast('✅ تم تصدير '+orders.length+' طلب CSV');
};

w.nx_exportProductsCSV=function(){
  var rows=[['ID','المنتج','السعر','الأكواد','الحالة']].concat((w.products||[]).map(function(p){return[p.id,p.name,p.price||0,(p.codes||[]).length,p.active===false?'غير نشط':'نشط'];}));
  var csv='\uFEFF'+rows.map(function(r){return r.map(function(c){return'"'+(c+'').replace(/"/g,'""')+'"';}).join(',');}).join('\n');
  var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download='nextor-products-'+new Date().toISOString().slice(0,10)+'.csv';a.click();
  if(typeof w.showToast==='function')w.showToast('✅ تم التصدير');
};

w.nx_printReport=function(){
  var orders=((w.storeStats||{}).orders||[]);
  var totalRev=orders.reduce(function(s,o){return s+(o.finalPrice||o.origPrice||0);},0);
  var today=new Date().toLocaleDateString('ar-BH',{year:'numeric',month:'long',day:'numeric'});
  var pc={};orders.forEach(function(o){if(o.product)pc[o.product]=(pc[o.product]||0)+1;});
  var top5=Object.entries(pc).sort(function(a,b){return b[1]-a[1];}).slice(0,5);
  var wnd=w.open('','_blank');
  wnd.document.write('<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="UTF-8"><title>تقرير نكستور</title><link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap" rel="stylesheet"><style>body{font-family:Cairo,sans-serif;padding:40px;color:#111;direction:rtl}.logo{font-size:2rem;font-weight:900;color:#f5c842;margin-bottom:4px}.sub{color:#666;font-size:.9rem;margin-bottom:28px}table{width:100%;border-collapse:collapse;margin-bottom:24px;font-size:.85rem}th{background:#f8f9fc;padding:10px;text-align:right;border-bottom:2px solid #e5e7eb}td{padding:8px 10px;border-bottom:1px solid #f0f0f0}h2{font-size:1rem;font-weight:900;border-right:4px solid #f5c842;padding-right:10px;margin-bottom:10px}.kpi{display:inline-block;background:#f8f9fc;border-radius:10px;padding:14px 20px;margin:0 8px 10px 0;text-align:center}.kv{font-size:1.5rem;font-weight:900;color:#111}.kl{font-size:.76rem;color:#666;margin-top:3px}</style></head><body><div class="logo">⭐ نكستور</div><div class="sub">تقرير مُنشأ بتاريخ '+today+'</div><div><div class="kpi"><div class="kv">'+orders.length+'</div><div class="kl">إجمالي الطلبات</div></div><div class="kpi"><div class="kv">$'+totalRev.toFixed(2)+'</div><div class="kl">إجمالي الإيرادات</div></div></div><h2>أفضل المنتجات</h2><table><thead><tr><th>#</th><th>المنتج</th><th>الطلبات</th></tr></thead><tbody>'+top5.map(function(e,i){return'<tr><td>'+(i+1)+'</td><td>'+e[0]+'</td><td>'+e[1]+'</td></tr>';}).join('')+'</tbody></table><h2>آخر 20 طلب</h2><table><thead><tr><th>رقم الطلب</th><th>المنتج</th><th>العميل</th><th>المبلغ</th><th>التاريخ</th></tr></thead><tbody>'+[...orders].reverse().slice(0,20).map(function(o){return'<tr><td>'+(o.id||'—')+'</td><td>'+(o.product||'—')+'</td><td>'+(o.email||'—')+'</td><td>$'+(o.finalPrice||0).toFixed(2)+'</td><td>'+(o.date||'—')+'</td></tr>';}).join('')+'</tbody></table><script>window.onload=function(){window.print();}<\/script></body></html>');
  wnd.document.close();
  nxAuditLog('export_pdf','طباعة تقرير PDF');
};

w.nx_renderExport=function(){
  var el=document.getElementById('nx-export-container');
  if(!el) return;
  var orders=((w.storeStats||{}).orders||[]);
  var lastBackup=NxStore.getItem(NX_BACKUP_TS)||'لم تُنشأ بعد';
  var lastFbBackup=(function(){try{return JSON.parse(NxStore.getItem('nextor_settings_cache')||'{}').nx_full_backup_date;}catch(e){return null;}}())||'—';
  el.innerHTML='<div class="acard" style="margin-bottom:14px;border-color:rgba(245,200,66,.3);background:rgba(245,200,66,.03)"><h4 style="margin-bottom:12px">🔥 النسخة الاحتياطية السحابية (Firebase)</h4><div style="font-size:.8rem;color:var(--muted);margin-bottom:12px">آخر نسخة سحابية: <strong style="color:var(--gold)" id="nx-fb-bkup-date">'+lastFbBackup+'</strong></div><div style="display:flex;gap:9px;flex-wrap:wrap"><button onclick="nxFbBackup()" style="background:rgba(245,200,66,.12);border:1px solid rgba(245,200,66,.4);color:var(--gold);padding:10px 18px;border-radius:10px;font-weight:700;cursor:pointer;font-family:Cairo,sans-serif">☁️ حفظ في Firebase</button><button onclick="nxFbRestore()" style="background:rgba(56,189,248,.08);border:1px solid rgba(56,189,248,.3);color:#38bdf8;padding:10px 18px;border-radius:10px;font-weight:700;cursor:pointer;font-family:Cairo,sans-serif">🔄 استعادة من Firebase</button><button onclick="nxFbSyncAll()" style="background:rgba(34,197,94,.08);border:1px solid rgba(34,197,94,.3);color:var(--grn);padding:10px 18px;border-radius:10px;font-weight:700;cursor:pointer;font-family:Cairo,sans-serif">🔄 مزامنة شاملة</button></div></div>'
  +'<div class="acard" style="margin-bottom:14px"><h4 style="margin-bottom:14px">📤 تصدير البيانات</h4><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:11px">'+[
    {icon:'📋',l:'الطلبات CSV',s:orders.length+' طلب',fn:'nx_exportOrdersCSV()',c:'#f5c842'},
    {icon:'📦',l:'المنتجات CSV',s:(w.products||[]).length+' منتج',fn:'nx_exportProductsCSV()',c:'#a855f7'},
    {icon:'🖨️',l:'تقرير PDF',s:'للطباعة',fn:'nx_printReport()',c:'#f97316'},
    {icon:'💾',l:'نسخة JSON كاملة',s:'backup محلي',fn:'nxLocalBackup()',c:'#22c55e'},
  ].map(function(b){return'<button onclick="'+b.fn+'" style="background:'+b.c+'0f;border:1px solid '+b.c+'2a;border-radius:13px;padding:15px 10px;cursor:pointer;text-align:center;transition:all .2s;font-family:Cairo,sans-serif" onmouseover="this.style.background=\''+b.c+'1f\'" onmouseout="this.style.background=\''+b.c+'0f\'"><div style="font-size:1.7rem;margin-bottom:6px">'+b.icon+'</div><div style="font-weight:700;font-size:.84rem;color:'+b.c+'">'+b.l+'</div><div style="font-size:.7rem;color:var(--muted);margin-top:3px">'+b.s+'</div></button>';}).join('')+'</div></div>'
  +'<div class="acard"><h4 style="margin-bottom:12px">📊 ملخص البيانات</h4><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:9px">'+[
    {l:'الطلبات',v:orders.length},{l:'الإيرادات',v:'$'+orders.reduce(function(s,o){return s+(o.finalPrice||0);},0).toFixed(0)},
    {l:'المنتجات',v:(w.products||[]).length},{l:'التقييمات',v:(w.userReviews||[]).length},
    {l:'المشتركين',v:(w.nlSubscribers||[]).length},{l:'آخر نسخة',v:lastBackup.slice(0,10)||'—'},
  ].map(function(s){return'<div style="background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.06);border-radius:10px;padding:11px;text-align:center"><div style="font-weight:900;font-size:1.1rem;color:var(--gold)">'+s.v+'</div><div style="font-size:.7rem;color:var(--muted);margin-top:2px">'+s.l+'</div></div>';}).join('')+'</div></div>';
};

w.nxLocalBackup=function(){
  var snap={_v:'nextor-backup-v3',_date:new Date().toLocaleString('ar-BH'),products:w.products||[],orders:((w.storeStats||{}).orders||[]),reviews:w.userReviews||[],emailCfg:w.emailCfg||{},nlSubs:w.nlSubscribers||[]};
  var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(snap,null,2)],{type:'application/json'}));a.download='nextor-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click();
  try{NxStore.setItem(NX_BACKUP_TS,snap._date);}catch(e){}
  nxAuditLog('local_backup','نسخة احتياطية JSON محلية');
  if(typeof w.showToast==='function')w.showToast('✅ تم التصدير');
};

// ════════════════════════════════════════════════════════
//  INTERACTIVE CHARTS (Chart.js)
// ════════════════════════════════════════════════════════
var _charts={};
function nxDestroyCharts(){Object.values(_charts).forEach(function(c){try{c.destroy();}catch(e){}});_charts={};}

w.nxRenderCharts=function(){
  var orders=((w.storeStats||{}).orders||[]);
  var now=new Date();
  var days30=[...Array(30)].map(function(_,i){var d=new Date(now);d.setDate(d.getDate()-29+i);var ds=d.toISOString().slice(0,10);return{label:d.toLocaleDateString('ar-SA',{day:'numeric',month:'short'}),rev:orders.filter(function(o){return o.date===ds;}).reduce(function(s,o){return s+(o.finalPrice||o.origPrice||0);},0),cnt:orders.filter(function(o){return o.date===ds;}).length};});
  var monthly=[...Array(12)].map(function(_,i){var d=new Date(now.getFullYear(),now.getMonth()-11+i,1);var pf=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');return{label:d.toLocaleDateString('ar-SA',{month:'short',year:'2-digit'}),rev:orders.filter(function(o){return(o.date||'').startsWith(pf);}).reduce(function(s,o){return s+(o.finalPrice||o.origPrice||0);},0),cnt:orders.filter(function(o){return(o.date||'').startsWith(pf);}).length};});
  var pc={};orders.forEach(function(o){if(o.product)pc[o.product]=(pc[o.product]||0)+1;});
  var top8=Object.entries(pc).sort(function(a,b){return b[1]-a[1];}).slice(0,8);
  var pm={};orders.forEach(function(o){var m=o.payMethod||'أخرى';pm[m]=(pm[m]||0)+1;});
  var hourly=Array(24).fill(0);orders.forEach(function(o){var h=new Date(o.ts||0).getHours();if(h>=0&&h<24)hourly[h]++;});

  var el=document.getElementById('nx-charts-container');
  if(!el){
    var ac=document.getElementById('analytics-container');
    if(!ac) return;
    el=document.createElement('div');el.id='nx-charts-container';
    ac.parentNode.insertBefore(el,ac);
  }
  nxDestroyCharts();
  el.innerHTML='<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:14px"><div class="acard"><h4 style="margin-bottom:10px">💰 الإيرادات — 30 يوم</h4><div style="height:200px;position:relative"><canvas id="nc-r30"></canvas></div></div><div class="acard"><h4 style="margin-bottom:10px">📋 الطلبات — 30 يوم</h4><div style="height:200px;position:relative"><canvas id="nc-o30"></canvas></div></div></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:14px"><div class="acard"><h4 style="margin-bottom:10px">📅 مبيعات 12 شهر</h4><div style="height:200px;position:relative"><canvas id="nc-mo"></canvas></div></div><div class="acard"><h4 style="margin-bottom:10px">🏆 أفضل المنتجات</h4><div style="height:200px;position:relative"><canvas id="nc-pr"></canvas></div></div></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:14px"><div class="acard"><h4 style="margin-bottom:10px">💳 طرق الدفع</h4><div style="height:180px;position:relative"><canvas id="nc-pm"></canvas></div></div><div class="acard"><h4 style="margin-bottom:10px">🕐 الطلبات بالساعة</h4><div style="height:180px;position:relative"><canvas id="nc-hr"></canvas></div></div></div>';

  if(typeof w.Chart!=='undefined'){
    var gc='rgba(255,255,255,.05)';
    var bo={responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{rtl:true}},scales:{x:{grid:{color:gc},ticks:{font:{size:9},maxRotation:45}},y:{grid:{color:gc},ticks:{font:{size:9}}}}};
    _charts.r30=new w.Chart(document.getElementById('nc-r30'),{type:'line',data:{labels:days30.map(function(d){return d.label;}),datasets:[{data:days30.map(function(d){return d.rev;}),borderColor:'rgba(34,197,94,1)',backgroundColor:'rgba(34,197,94,.12)',fill:true,tension:.4,pointRadius:2}]},options:bo});
    _charts.o30=new w.Chart(document.getElementById('nc-o30'),{type:'bar',data:{labels:days30.map(function(d){return d.label;}),datasets:[{data:days30.map(function(d){return d.cnt;}),backgroundColor:'rgba(168,85,247,.6)',borderRadius:3}]},options:bo});
    _charts.mo=new w.Chart(document.getElementById('nc-mo'),{type:'bar',data:{labels:monthly.map(function(d){return d.label;}),datasets:[{label:'إيرادات',data:monthly.map(function(d){return d.rev;}),backgroundColor:'rgba(245,200,66,.7)',borderRadius:3}]},options:{...bo,plugins:{legend:{display:true,labels:{font:{size:10}}}}}});
    _charts.pr=new w.Chart(document.getElementById('nc-pr'),{type:'bar',data:{labels:top8.map(function(e){return e[0].length>12?e[0].slice(0,12)+'…':e[0];}),datasets:[{data:top8.map(function(e){return e[1];}),backgroundColor:['#f5c842','#a855f7','#22c55e','#38bdf8','#f97316','#ec4899','#14b8a6','#6366f1'].map(function(c){return c+'aa';}),borderRadius:4}]},options:{...bo,indexAxis:'y',scales:{x:{grid:{color:gc}},y:{grid:{display:false},ticks:{font:{size:9}}}}}});
    _charts.pm=new w.Chart(document.getElementById('nc-pm'),{type:'doughnut',data:{labels:Object.keys(pm),datasets:[{data:Object.values(pm),backgroundColor:['rgba(245,200,66,.8)','rgba(56,189,248,.8)','rgba(34,197,94,.8)','rgba(168,85,247,.8)','rgba(249,115,22,.8)'],borderWidth:2,borderColor:'rgba(10,10,20,.8)'}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:true,position:'bottom',labels:{font:{size:9},padding:8}}}}});
    _charts.hr=new w.Chart(document.getElementById('nc-hr'),{type:'line',data:{labels:[...Array(24)].map(function(_,i){return i+':00';}),datasets:[{data:hourly,borderColor:'rgba(56,189,248,1)',backgroundColor:'rgba(56,189,248,.1)',fill:true,tension:.4,pointRadius:2}]},options:bo});
  }
};

// Override renderAnalytics
var _origRA=w.renderAnalytics;
w.renderAnalytics=function(){if(_origRA)_origRA.apply(this,arguments);if(!document.getElementById('nx-charts-container'))setTimeout(w.nxRenderCharts,150);};

// ════════════════════════════════════════════════════════
//  FIREBASE INTEGRATION STUBS (overridden by bridge)
// ════════════════════════════════════════════════════════
w.nxFbSyncAll=function(){if(typeof w.nx_fb_syncAll==='function')w.nx_fb_syncAll();else{if(typeof w.showToast==='function')w.showToast('⚠️ Firebase Bridge لم يتحمّل بعد');}};
w.nxFbBackup=function(){if(typeof w.nx_fb_backupToFirestore==='function')w.nx_fb_backupToFirestore();else w.nxLocalBackup();};
w.nxFbRestore=function(){if(typeof w.nx_fb_restoreFromFirestore==='function')w.nx_fb_restoreFromFirestore();else{if(typeof w.showToast==='function')w.showToast('⚠️ Firebase Bridge لم يتحمّل بعد');}};
w.nxFbToggleListener=function(){if(typeof w.nx_fb_toggleListener==='function')w.nx_fb_toggleListener();};

// ════════════════════════════════════════════════════════
//  WIRE UP switchTab for new tabs (ONE clean override)
// ════════════════════════════════════════════════════════
var _origST=w.switchTab;
w.switchTab=function(id,btn){
  // Tab permission guard
  var reqPerm=NX_TAB_PERMS[id];
  if(reqPerm&&w._currentAdminEmail&&!nxHasPerm(reqPerm)){
    if(typeof w.showToast==='function') w.showToast('🚫 ليس لديك صلاحية الوصول لهذا القسم');
    nxAuditLog('access_denied','محاولة الوصول لـ '+id);
    return;
  }
  if(_origST) _origST.apply(this,arguments);
  // New tabs
  if(id==='atab-dashboard') setTimeout(w.renderAdminDashboard,40);
  else if(id==='atab-behavior') setTimeout(w.nx_renderBehavior,40);
  else if(id==='atab-customize') setTimeout(w.nx_renderCustomize,40);
  else if(id==='atab-export') setTimeout(w.nx_renderExport,40);
  else if(id==='atab-analytics') setTimeout(w.nxRenderCharts,200);
  else if(id==='atab-admins') setTimeout(function(){if(typeof w.nx_renderAdminsTab==='function')w.nx_renderAdminsTab();},50);
};

// ════════════════════════════════════════════════════════
//  OPEN ADMIN — ONE clean hook
// ════════════════════════════════════════════════════════
var _origOA=w.openAdmin;
w.openAdmin=function(){
  if(_origOA) _origOA.apply(this,arguments);
  setTimeout(function(){
    nxInjectAdminHeader();
    // Switch to dashboard tab
    var dashTab=document.querySelector('[onclick*="atab-dashboard"]');
    if(dashTab&&!document.querySelector('.atab.active[onclick*="atab-dashboard"]')){
      document.querySelectorAll('.atab').forEach(function(b){b.classList.remove('active');});
      document.querySelectorAll('.asec').forEach(function(s){s.classList.remove('active');});
      dashTab.classList.add('active');
      var sec=document.getElementById('atab-dashboard');
      if(sec) sec.classList.add('active');
    }
    w.renderAdminDashboard();
  },200);
};

// ════════════════════════════════════════════════════════
//  CSS INJECTION
// ════════════════════════════════════════════════════════
(function(){
  var s=document.createElement('style');
  s.textContent=[
    '@keyframes nxFadeIn{from{opacity:0}to{opacity:1}}',
    '@keyframes nxSlideUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}',
    '@keyframes nxFbPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.5)}}',
    // Admin header additions
    '#nx-admin-search-wrap input{transition:border .2s,box-shadow .2s}',
    '#nx-admin-search-wrap input:focus{outline:none;border-color:rgba(245,200,66,.5)!important;box-shadow:0 0 0 3px rgba(245,200,66,.07)}',
    '#nx-admin-search-res::-webkit-scrollbar{width:4px}',
    '#nx-admin-search-res::-webkit-scrollbar-thumb{background:rgba(255,255,255,.15);border-radius:10px}',
    // Light mode
    '.nx-light{background:#f8f9fc!important;color:#1a1a2e!important}',
    '.nx-light .acard{background:#fff!important;border-color:rgba(0,0,0,.1)!important;color:#1a1a2e!important}',
    '.nx-light .admin-tabs{background:#eef0f7!important;border-color:rgba(0,0,0,.08)!important}',
    '.nx-light .atab{background:#fff!important;border-color:rgba(0,0,0,.1)!important;color:#555!important}',
    '.nx-light .atab.active{background:rgba(245,200,66,.2)!important;color:#a07500!important}',
    '.nx-light #nx-fb-bar{background:#f0f4ff!important;border-color:rgba(0,0,0,.1)!important}',
    // Firebase bar
    '#nx-fb-bar{animation:nxFadeIn .4s ease}',
    '#nx-inv-alert{animation:nxFadeIn .4s ease}',
    // Charts
    '.nx-chart-card{overflow:hidden}',
    'canvas{max-width:100%}',
    // Mobile
    '@media(max-width:680px){',
    '#nx-admin-search-wrap{max-width:100%!important}',
    '#nx-fb-bar{flex-direction:column;align-items:flex-start!important}',
    '#nx-charts-container [style*="grid-template-columns:1fr 1fr"],'
    +'#nx-behavior-container [style*="grid-template-columns:1fr 1fr"]{'
    +'grid-template-columns:1fr!important}',
    '}',
    // Reviews auto-scroll
    '@keyframes revScroll{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}',
    '.rev-track-auto{display:flex!important;gap:20px;width:max-content!important;animation:revScroll 38s linear infinite;will-change:transform;cursor:grab}',
    '.rev-track-auto:hover{animation-play-state:running!important}',
    '#reviews .rev-wrap-inner{overflow:hidden;-webkit-mask-image:linear-gradient(to right,transparent 0%,black 8%,black 92%,transparent 100%);mask-image:linear-gradient(to right,transparent 0%,black 8%,black 92%,transparent 100%);padding-top:34px}',
  ].join('');
  document.head.appendChild(s);
}());

// ════════════════════════════════════════════════════════
//  INIT
// ════════════════════════════════════════════════════════
document.addEventListener('DOMContentLoaded',function(){
  setTimeout(nxApplyCustomize,100);
  // Auto check inventory periodically
  setInterval(function(){if(document.getElementById('admin-ov')&&document.getElementById('admin-ov').classList.contains('open'))nxCheckInventoryAlert();},5*60*1000);
});

}(window));
