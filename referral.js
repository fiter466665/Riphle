// ═══════════════════════════════════════════════════════════════
// referral.js — نظام برنامج الإحالة (استُخرج من shared.js)
// ───────────────────────────────────────────────────────────────
// جزء من مشروع تقسيم shared.js لملفات أصغر. يشارك نفس النطاق العام مع
// باقي الموقع — لازم يُحمَّل بعد data.js/shared.js (يعتمد على
// discountCodes/saveCoupons من data.js، و showToast من shared.js).
// ═══════════════════════════════════════════════════════════════

// ═══ REFERRAL PROGRAM ═══
const LS_REFERRAL='nextor_referral_v1';
function generateReferralCode(email){
  const source = String(email||'').trim();
  const base = source.split('@')[0].toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6) || source.slice(0,6).toUpperCase();
  const suffix = Math.abs(source.split('').reduce((a,c)=>a+c.charCodeAt(0),0) % 1000).toString().padStart(3,'0');
  return 'REF-'+base+suffix;
}
function _getStoredReferralCode(user){
  if(!user) return null;
  const id = String(user.uid || user.email || '').trim();
  if(!id) return null;
  try{ return NxStore.getItem('nextor_ref_code_' + id.replace(/[@.]/g,'_')); }catch(e){return null;}
}
function _saveStoredReferralCode(user,code){
  if(!user || !code) return;
  const id = String(user.uid || user.email || '').trim();
  if(!id) return;
  try{ NxStore.setItem('nextor_ref_code_' + id.replace(/[@.]/g,'_'), code); }catch(e){}
}
function _incrementReferralStat(code){
  if(!code) return;
  try{
    const key = 'nextor_ref_stats_' + code;
    const data = JSON.parse(NxStore.getItem(key) || '{}');
    data.count = Number(data.count || 0) + 1;
    data.xp = Number(data.xp || 0) + 10;
    NxStore.setItem(key, JSON.stringify(data));
  }catch(e){}
}
function getUserRefCode(){
  const user = window.getUser && window.getUser();
  if(!user) return null;
  let code = _getStoredReferralCode(user);
  if(code) return code;
  const source = String(user.email || user.uid || '').trim();
  if(!source) return null;
  code = generateReferralCode(source);
  _saveStoredReferralCode(user, code);
  return code;
}
function getRefLink(){
  const code = getUserRefCode();
  if(!code) return null;
  return window.location.origin + '/?ref=' + encodeURIComponent(code);
}
function getRefStats(){
  const code = getUserRefCode();
  if(!code) return {count:0,xp:0};
  try{
    const data = JSON.parse(NxStore.getItem('nextor_ref_stats_' + code) || '{}');
    return {count: Number(data.count || 0), xp: Number(data.xp || 0)};
  }catch(e){ return {count:0,xp:0}; }
}
function copyRefLink(){
  const link = getRefLink() || getMyReferralLink();
  if(!link){ showToast('أتمم طلباً أولاً للحصول على رابط الإحالة'); return; }
  if(navigator.clipboard){
    navigator.clipboard.writeText(link).then(()=>showToast('✅ تم نسخ رابط الإحالة! شاركه مع أصدقائك وكل من يشتري عبره يحصل على خصم 10%')).catch(()=>showToast('✅ تم نسخ رابط الإحالة!'));
  }
}
function getReferralCode(){
  const params=new URLSearchParams(window.location.search);
  const ref=params.get('ref');
  if(ref){
    try{
      const used=NxStore.getItem('nextor_used_ref');
      if(used !== ref){
        _incrementReferralStat(ref);
        NxStore.setItem('nextor_used_ref',ref);
      }
    }catch(e){}
    showReferralWelcome(ref);
  }
  return ref||null;
}
function showReferralWelcome(code){
  setTimeout(()=>{
    showToast('🎁 وصلت عبر رابط إحالة! سيُطبَّق خصم 5% على أول طلب لك');
    const refCoupon={code:'FRIEND5',type:'percent',value:5,active:true,uses:0,maxUses:1};
    const existing=discountCodes.find(d=>d.code==='FRIEND5');
    if(!existing){discountCodes.push(refCoupon);saveCoupons();}
    window._autoApplyCoupon='FRIEND5';
    try{NxStore.setItem('nextor_referrer_code',code);}catch(e){}
  },2000);
}
function getMyReferralLink(){
  const user = window.getUser && window.getUser();
  if(user){
    const code = getUserRefCode();
    if(code) return window.location.origin + '/?ref=' + encodeURIComponent(code);
  }
  const email=document.getElementById('co-email')?.value||window._lastOrderEmail||'';
  if(!email||!email.includes('@'))return null;
  const code=generateReferralCode(email);
  const base=window.location.origin+window.location.pathname;
  return base+'?ref='+code;
}
function copyReferralLink(){
  const link=getMyReferralLink();
  if(!link){showToast('أتمم طلباً أولاً للحصول على رابط الإحالة');return;}
  if(navigator.clipboard){
    navigator.clipboard.writeText(link).then(()=>showToast('✅ تم نسخ رابط الإحالة! شاركه مع أصدقائك وكل من يشتري عبره يحصل على خصم 10%')).catch(()=>showToast('✅ تم نسخ رابط الإحالة!'));
  }
}
// Check referral on page load
getReferralCode();

// ══════════════════════════════════════════════════════════
