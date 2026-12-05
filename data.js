// data.js — نكستور product catalog
// يُحمَّل قبل shared.js

// ═══ DATA ═══
const DEFAULT_PRODUCTS=[
  // AI
  {id:1,name:'ChatGPT Plus - شهر',nameEn:'ChatGPT Plus - 1 Month',desc:'الوصول لـ GPT-4 وأدوات الذكاء الاصطناعي',descEn:'Access to GPT-4 and AI tools',longDesc:'اشتراك ChatGPT Plus يمنحك وصولاً كاملاً لنموذج GPT-4، مع أولوية الوصول في أوقات الذروة، وسرعة أعلى في الردود، والأدوات المتقدمة.',longDescEn:'ChatGPT Plus gives full access to GPT-4, priority at peak times, faster responses and advanced tools.',steps:['اشتر الاشتراك وادفع','ستصلك بيانات الحساب فوراً','ادخل chat.openai.com وسجّل','استمتع بـ GPT-4 بدون قيود'],stepsEn:['Purchase and pay','Account details sent instantly','Go to chat.openai.com and log in','Enjoy unlimited GPT-4'],priceUSD:16,oldPriceUSD:20,badge:'الأكثر طلباً',badgeEn:'Best Seller',cat:'ai',icon:'🤖',bg:'bg-ai',codes:[],devices:[],img:'',img2:'',imgSize:'16:9',imgH:160},
  {id:8,name:'Claude Pro - شهر',nameEn:'Claude Pro - 1 Month',desc:'الذكاء الاصطناعي من Anthropic',descEn:'Anthropic AI at its most powerful',longDesc:'Claude Pro يمنحك وصولاً غير محدود لنموذج Claude المتقدم، مع أولوية الاستخدام وإمكانية رفع الملفات.',longDescEn:'Claude Pro gives unlimited access, priority usage, and file uploads.',steps:['اشتر الاشتراك','احصل على البيانات على بريدك','ادخل claude.ai','استمتع بكامل المزايا'],stepsEn:['Purchase','Receive details via email','Visit claude.ai','Enjoy all features'],priceUSD:18,oldPriceUSD:0,badge:'جديد',badgeEn:'New',cat:'ai',icon:'✨',bg:'bg-ai',codes:[],devices:[],img:'',img2:'',imgSize:'16:9',imgH:160},
  {id:9,name:'Midjourney - شهر',nameEn:'Midjourney - 1 Month',desc:'توليد الصور بالذكاء الاصطناعي',descEn:'AI image generation at professional quality',longDesc:'Midjourney أداة توليد الصور الاحترافية. أنشئ صوراً فنية من مجرد نص.',longDescEn:'Midjourney - leading AI image tool. Create stunning art from text.',steps:['اشتر الاشتراك','ستصلك تعليمات الوصول','انضم لـ Discord وفعّل','ابدأ توليد الصور'],stepsEn:['Purchase','Receive access instructions','Join Discord and activate','Start generating'],priceUSD:10,oldPriceUSD:15,badge:'خصم ٣٣٪',badgeEn:'33% OFF',cat:'ai',icon:'🎨',bg:'bg-ai',codes:[],img:'',img2:'',imgSize:'16:9',imgH:160},
  // PS5
  {id:2,name:'PS5 - GTA V',nameEn:'PS5 - GTA V',desc:'GTA V بدقة 4K لجهاز PS5',descEn:'GTA V 4K for PlayStation 5',longDesc:'Grand Theft Auto V بنسختها المُحسّنة لـ PS5 بدقة 4K و60fps وتحميل فائق السرعة.',longDescEn:'GTA V enhanced for PS5 - 4K, 60fps, ultra-fast loading.',steps:['ادفع واحصل على الكود','اذهب لـ PlayStation Store','اختر استرداد الكود','حمّل واستمتع'],stepsEn:['Pay and receive code','Go to PlayStation Store','Select Redeem Code','Download and enjoy'],priceUSD:12,oldPriceUSD:0,badge:'',badgeEn:'',cat:'ps5',icon:'🎮',bg:'bg-ps',codes:[],img:'',img2:'',imgSize:'16:9',imgH:160},
  {id:10,name:'PS5 - Spider-Man 2',nameEn:'PS5 - Spider-Man 2',desc:'سبايدرمان 2 حصري لـ PS5',descEn:'Spider-Man 2 exclusive PS5',longDesc:"Marvel's Spider-Man 2 حصري PS5 مع DualSense وعالم مفتوح ضخم.",longDescEn:"Marvel's Spider-Man 2 exclusive on PS5 with DualSense and open world.",steps:['اشتر الكود','أدخله في PlayStation Store','حمّل اللعبة','العب واستمتع'],stepsEn:['Purchase code','Enter in PlayStation Store','Download','Enjoy'],priceUSD:22,oldPriceUSD:30,badge:'الأكثر مبيعاً',badgeEn:'Top Seller',cat:'ps5',icon:'🕷️',bg:'bg-ps',codes:[],img:'',img2:'',imgSize:'16:9',imgH:160},
  {id:11,name:'PS5 - EA FC 25',nameEn:'PS5 - EA FC 25',desc:'أحدث EA FC لـ PS5',descEn:'Latest EA FC for PS5',longDesc:'EA FC 25 بأحدث تقنيات الذكاء الاصطناعي وأكثر من 30 دوري رسمي.',longDescEn:'EA FC 25 with AI tech and 30+ official leagues.',steps:['اشتر الكود','أدخله في PlayStation Store','حمّل','ابدأ الموسم'],stepsEn:['Purchase','Enter in PlayStation Store','Download','Start'],priceUSD:20,oldPriceUSD:0,badge:'جديد',badgeEn:'New',cat:'ps5',icon:'⚽',bg:'bg-ps',codes:[],img:'',img2:'',imgSize:'16:9',imgH:160},
  // PS4
  {id:3,name:'PS4 - God of War',nameEn:'PS4 - God of War',desc:'God of War لـ PS4',descEn:'God of War for PlayStation 4',longDesc:'God of War قصة ملحمية مع كريتوس في عالم الأساطير الإسكندنافية.',longDescEn:'God of War - epic story with Kratos in Norse mythology.',steps:['اشتر الكود','أدخله في PlayStation Store','حمّل','استمتع'],stepsEn:['Purchase','Enter code in PlayStation Store','Download','Enjoy'],priceUSD:10,oldPriceUSD:15,badge:'خصم ٣٠٪',badgeEn:'30% OFF',cat:'ps4',icon:'🔷',bg:'bg-ps',codes:[],img:'',img2:'',imgSize:'16:9',imgH:160},
  // PC
  {id:4,name:'Steam - Elden Ring',nameEn:'Steam - Elden Ring',desc:'Elden Ring على Steam',descEn:'Elden Ring on Steam',longDesc:'Elden Ring من FromSoftware وGeorge R.R. Martin - RPG مفتوح العالم بأعلى تقييم.',longDescEn:'Elden Ring - open world RPG with highest ratings ever.',steps:['اشتر الكود','افتح Steam','اذهب لـ Games > Redeem Code','حمّل'],stepsEn:['Purchase','Open Steam','Games > Redeem Code','Download'],priceUSD:18,oldPriceUSD:0,badge:'جديد',badgeEn:'New',cat:'pc',icon:'⚔️',bg:'bg-steam',codes:[],img:'',img2:'',imgSize:'16:9',imgH:160},
  {id:12,name:'Steam - Cyberpunk 2077',nameEn:'Steam - Cyberpunk 2077',desc:'عالم مستقبلي مفتوح ومذهل',descEn:'Stunning futuristic open world',longDesc:'Cyberpunk 2077 في Night City بشخصية V مع Ray Tracing.',longDescEn:'Cyberpunk 2077 in Night City with V and Ray Tracing.',steps:['اشتر الكود','افتح Steam','أدخل الكود','حمّل'],stepsEn:['Purchase','Open Steam','Enter code','Download'],priceUSD:15,oldPriceUSD:20,badge:'خصم ٢٥٪',badgeEn:'25% OFF',cat:'pc',icon:'🌃',bg:'bg-steam',codes:[],img:'',img2:'',imgSize:'16:9',imgH:160},
  // Plus PS5
  {id:6,name:'PS Plus بريميوم PS5 - ٣ أشهر',nameEn:'PS Plus Premium PS5 - 3 Months',desc:'بلس فاخر لـ PS5 - ٣ أشهر',descEn:'Premium Plus for PS5 - 3 Months',longDesc:'PS Plus Premium لـ PS5: ألعاب شهرية، كلاسيكيات، بث الألعاب، وخصومات حصرية.',longDescEn:'PS Plus Premium PS5: monthly games, classics, streaming, exclusive discounts.',steps:['اشتر واحصل على الكود','اذهب لـ PlayStation Store على PS5','استرداد الكود','فعّل واستمتع'],stepsEn:['Purchase and get code','Go to PlayStation Store on PS5','Redeem Code','Activate'],priceUSD:25,oldPriceUSD:35,badge:'الأكثر مبيعاً',badgeEn:'Top Seller',cat:'plus5',icon:'⭐',bg:'bg-plus',codes:[],img:'',img2:'',imgSize:'16:9',imgH:160},
  // Plus PS4
  {id:14,name:'PS Plus أساسي PS4 - شهر',nameEn:'PS Plus Essential PS4 - 1 Month',desc:'بلس أساسي لـ PS4 شهري',descEn:'PS Plus Essential monthly PS4',longDesc:'PS Plus Essential PS4: لعبتان مجانيتان شهرياً وأونلاين وعروض حصرية.',longDescEn:'PS Plus Essential PS4: 2 free games/month, online play, exclusive deals.',steps:['اشتر','أدخل الكود في PlayStation Store','فعّل','استمتع'],stepsEn:['Purchase','Enter code in PlayStation Store','Activate','Enjoy'],priceUSD:9,oldPriceUSD:0,badge:'',badgeEn:'',cat:'plus4',icon:'🔷',bg:'bg-plus',codes:[],img:'',img2:'',imgSize:'16:9',imgH:160},
  // Free
  {id:7,name:'VPN Trial - مجاني',nameEn:'Free VPN Trial',desc:'VPN مجاني لمدة شهر',descEn:'Free VPN for 1 month',longDesc:'VPN مجاني لشهر. حماية خصوصيتك وتصفح حر من أي دولة.',longDescEn:'Free VPN for 1 month. Privacy protection, browse from anywhere.',steps:['اضغط احصل مجاناً','ستصلك تعليمات','حمّل التطبيق','فعّل الكود'],stepsEn:['Click get free','Activation instructions sent','Download app','Activate code'],priceUSD:0,oldPriceUSD:0,badge:'مجاني',badgeEn:'FREE',cat:'free',icon:'🎁',bg:'bg-free',codes:[]},
  // Streaming
  {id:15,name:'Netflix Premium - شهر',nameEn:'Netflix Premium - 1 Month',desc:'Netflix بريميوم بدقة 4K',descEn:'Netflix Premium in 4K',longDesc:'اشتراك Netflix Premium يمنحك مشاهدة غير محدودة بدقة 4K مع 4 شاشات متزامنة وتحميل offline.',longDescEn:'Unlimited Netflix Premium in 4K with 4 screens and offline downloads.',steps:['اشتر الاشتراك وادفع','ستصلك بيانات الحساب فوراً','ادخل netflix.com وسجّل','استمتع بجميع الأفلام والمسلسلات'],stepsEn:['Purchase and pay','Account details sent instantly','Go to netflix.com and log in','Enjoy unlimited movies and shows'],priceUSD:17,oldPriceUSD:20,badge:'الأكثر طلباً',badgeEn:'Best Seller',cat:'streaming',icon:'🎬',bg:'bg-netflix',codes:[],devices:[],img:'',imgSize:'16:9',imgH:180},
  {id:16,name:'Spotify Premium - شهر',nameEn:'Spotify Premium - 1 Month',desc:'Spotify بريميوم بدون إعلانات',descEn:'Spotify Premium ad-free',longDesc:'Spotify Premium: موسيقى غير محدودة بدون إعلانات، مع تحميل offline وصوت عالي الجودة.',longDescEn:'Unlimited ad-free music with offline downloads and high-quality audio.',steps:['اشتر الاشتراك','احصل على البيانات على بريدك','ادخل spotify.com','استمتع بالموسيقى بدون حدود'],stepsEn:['Purchase','Receive details via email','Visit spotify.com','Enjoy unlimited music'],priceUSD:10,oldPriceUSD:12,badge:'جديد',badgeEn:'New',cat:'streaming',icon:'🎵',bg:'bg-spotify',codes:[],devices:[],img:'',imgSize:'16:9',imgH:180},
  {id:17,name:'Disney+ Premium - شهر',nameEn:'Disney+ Premium - 1 Month',desc:'Disney+ مع Marvel وStar Wars',descEn:'Disney+ with Marvel and Star Wars',longDesc:'Disney+ Premium: وصول لجميع أفلام ومسلسلات Disney، Marvel، Star Wars، Pixar وNational Geographic.',longDescEn:'Access to all Disney, Marvel, Star Wars, Pixar and National Geographic content.',steps:['اشتر','ستصلك بيانات الحساب','ادخل disneyplus.com','شاهد كل المحتوى'],stepsEn:['Purchase','Receive account details','Go to disneyplus.com','Watch all content'],priceUSD:8,oldPriceUSD:10,badge:'خصم ٢٠٪',badgeEn:'20% OFF',cat:'streaming',icon:'🏰',bg:'bg-disney',codes:[],devices:[],img:'',imgSize:'16:9',imgH:180},
  {id:18,name:'YouTube Premium - شهر',nameEn:'YouTube Premium - 1 Month',desc:'YouTube بدون إعلانات',descEn:'YouTube ad-free',longDesc:'YouTube Premium: مشاهدة بدون إعلانات، تحميل الفيديوهات، ووصول لـ YouTube Music.',longDescEn:'Ad-free viewing, video downloads, and YouTube Music access.',steps:['اشتر','احصل على الكود','ادخل youtube.com/premium','فعّل واستمتع'],stepsEn:['Purchase','Get code','Visit youtube.com/premium','Activate and enjoy'],priceUSD:14,oldPriceUSD:0,badge:'جديد',badgeEn:'New',cat:'streaming',icon:'📺',bg:'bg-youtube',codes:[],devices:[],img:'',imgSize:'16:9',imgH:180},
  // IPTV
  {id:'iptv-basic',name:'IPTV رياضي — BASIC (شهر واحد)',nameEn:'Sports IPTV — BASIC (1 Month)',desc:'باقة رياضية Full HD، جهاز واحد، تفعيل فوري',descEn:'Full HD sports package, 1 device, instant activation',longDesc:'اشتراك IPTV رياضي شهري بجودة Full HD على جهاز واحد، مع دعم فني متواصل وتفعيل فوري خلال دقائق من إتمام الدفع.',longDescEn:'Monthly sports IPTV subscription in Full HD on 1 device, with ongoing support and instant activation.',steps:['اشتر الباقة وادفع','سيتم تفعيل اشتراكك تلقائياً فور الدفع','ستصلك بيانات الوصول على بريدك وواتساب','استمتع بالبث المباشر فوراً'],stepsEn:['Purchase and pay','Your subscription activates automatically','Access details sent via email and WhatsApp','Enjoy live streaming instantly'],priceUSD:45.756,oldPriceUSD:0,badge:'تفعيل فوري',badgeEn:'Instant Activation',cat:'iptv',icon:'📺',bg:'bg-iptv',codes:[],devices:[],img:'',img2:'',imgSize:'16:9',imgH:160},
  {id:'iptv-premium',name:'IPTV رياضي — PREMIUM (٣ أشهر)',nameEn:'Sports IPTV — PREMIUM (3 Months)',desc:'جودة 4K، حتى جهازين، كأس العالم 2026',descEn:'4K quality, up to 2 devices, World Cup 2026',longDesc:'باقة IPTV رياضية بجودة 4K Ultra HD لمدة 3 أشهر، تعمل على جهازين في نفس الوقت، وتغطي كأس العالم 2026 والبطولات العالمية المباشرة مع دعم VIP.',longDescEn:'4K Ultra HD sports IPTV for 3 months, 2 simultaneous devices, World Cup 2026 coverage with VIP support.',steps:['اشتر الباقة وادفع','تفعيل تلقائي فوري','بيانات الوصول عبر البريد وواتساب','شاهد كأس العالم والبطولات مباشرة'],stepsEn:['Purchase and pay','Instant automatic activation','Access via email and WhatsApp','Watch the World Cup and tournaments live'],priceUSD:122.016,oldPriceUSD:0,badge:'الأفضل لمتابعة البطولات',badgeEn:'Best for Tournaments',cat:'iptv',icon:'⚽',bg:'bg-iptv',codes:[],devices:[],img:'',img2:'',imgSize:'16:9',imgH:160},
  {id:'iptv-vip',name:'IPTV رياضي — VIP (١٢ شهر)',nameEn:'Sports IPTV — VIP (12 Months)',desc:'جودة 4K، حتى 4 أجهزة، سنة كاملة',descEn:'4K quality, up to 4 devices, a full year',longDesc:'باقة IPTV VIP لمدة سنة كاملة بجودة 4K Ultra HD على حتى 4 أجهزة، مع تحكم متعدد وحماية جلسات وخصم خاص قبل كل مباراة كبرى.',longDescEn:'A full year of VIP IPTV in 4K Ultra HD on up to 4 devices, with multi-session control and special pre-match discounts.',steps:['اشتر الباقة وادفع','تفعيل تلقائي فوري لسنة كاملة','بيانات الوصول عبر البريد وواتساب','استمتع بأفضل تجربة بث رياضي'],stepsEn:['Purchase and pay','Instant activation for a full year','Access via email and WhatsApp','Enjoy the best sports streaming experience'],priceUSD:329.443,oldPriceUSD:0,badge:'تحكم متعدد',badgeEn:'Multi-Device Control',cat:'iptv',icon:'👑',bg:'bg-iptv',codes:[],devices:[],img:'',img2:'',imgSize:'16:9',imgH:160}
];

// ═══ LOCALSTORAGE ═══
if (typeof window !== 'undefined') {
  window.DEFAULT_PRODUCTS = DEFAULT_PRODUCTS;
}
const LS_KEY='nextor_v2';
const LS_DELETED='nextor_deleted_v1';
const LS_COUPONS='nextor_coupons_v1';
const LS_STATS='nextor_stats_v1';
const LS_CART='nextor_cart_v1';
const LS_ORDER_SEQ='nextor_order_seq';
// 🔒 لاحقة عشوائية آمنة (CSPRNG) لأرقام الطلبات — الرقم التسلسلي وحده كان يتكرر بين العملاء
// (عدّاد لكل متصفح) ويسهل تخمينه، فيُعرَض/يُكتب فوق طلبات غيرك.
function _nxRandSuffix(len){
  try{
    var a=new Uint8Array(len); (window.crypto||self.crypto).getRandomValues(a);
    var s=''; for(var i=0;i<a.length;i++) s+=(a[i]%36).toString(36);
    return s.toUpperCase();
  }catch(e){ return Math.random().toString(36).slice(2,2+len).toUpperCase(); }
}
function getNextOrderId(){
  try{
    let seq=parseInt(NxStore.getItem(LS_ORDER_SEQ)||'0')+1;
    NxStore.setItem(LS_ORDER_SEQ,seq);
    const d=new Date();
    const date=d.getFullYear().toString()+
      String(d.getMonth()+1).padStart(2,'0')+
      String(d.getDate()).padStart(2,'0');
    return 'NXT-'+date+'-'+String(seq).padStart(4,'0')+'-'+_nxRandSuffix(6);
  }catch(e){return 'NXT-'+Date.now().toString(36).toUpperCase()+'-'+_nxRandSuffix(6);}
}
const LS_REVIEWS='nextor_reviews_v1';

// User reviews: [{name, initials, stars, txt, date, ts}]
let userReviews=[];
function saveReviews(){
  try{NxStore.setItem(LS_REVIEWS,JSON.stringify(userReviews));}catch(e){}
  if(typeof window.fb_saveReviews==='function'){
    window.fb_saveReviews(userReviews).catch(e=>console.warn('saveReviews fb:',e.message));
  }
}
function loadReviews(){
  // تحميل من localStorage أولاً (فوري)
  try{
    const r=NxStore.getItem(LS_REVIEWS);
    if(r){userReviews=JSON.parse(r).filter(rv=>!rv.fake);}    
  }catch(e){}

  // مزامنة مع Firebase (async) — دمج لتفادي فقدان التقييمات المحلية
  if(typeof window.fb_loadReviews==='function'){
    window.fb_loadReviews().then(remote=>{
      if(remote&&Array.isArray(remote)&&remote.length){
        // دمج: احتفظ بالتقييمات المحلية الحقيقية غير الموجودة في Firebase
        const merged=[...remote.filter(rv=>!rv.fake)];
        userReviews.filter(lv=>!lv.fake).forEach(lv=>{
          if(!merged.some(r=>r.ts===lv.ts))merged.push(lv);
        });
        userReviews=merged.sort((a,b)=>(a.ts||0)-(b.ts||0));
        try{NxStore.setItem(LS_REVIEWS,JSON.stringify(userReviews));}catch(e){}
        // إعادة رسم التقييمات بعد تحديث Firebase
        if(typeof renderUserReviews==='function')setTimeout(()=>renderUserReviews(),0);
      }
    }).catch(e=>console.warn('loadReviews fb:',e.message));
  }

  if(userReviews.length)return;
  // Default reviews shown on first visit
  userReviews=[];
}
loadReviews();

// ═══ ANALYTICS ENGINE ═══
// stats = { orders:[{id,date,product,price,finalPrice,payMethod,coupon,email}], visits:[{date}] }
let storeStats={orders:[],visits:[]};
window.storeStats=storeStats; // expose for firebase.js

function saveStats(){
  try{NxStore.setItem(LS_STATS,JSON.stringify(storeStats));}catch(e){}
  if(typeof window.fb_saveStats==='function'){
    window.fb_saveStats(storeStats).catch(e=>console.warn('saveStats fb:',e.message));
  }
}
function loadStats(){
  try{const r=NxStore.getItem(LS_STATS); if(r){storeStats=JSON.parse(r); window.storeStats=storeStats;}}catch(e){}
  if(typeof window.fb_loadStats==='function'){
    window.fb_loadStats().then(remote=>{
      if(remote && remote.orders){ storeStats=remote; window.storeStats=storeStats; }
    }).catch(e=>console.warn('loadStats fb:',e.message));
  }
}
loadStats();

// Track page visit
(function(){
  try{
    const today=new Date().toISOString().slice(0,10);
    storeStats.visits.push({date:today,ts:Date.now()});
    // Keep max 1000 visits
    if(storeStats.visits.length>1000)storeStats.visits=storeStats.visits.slice(-1000);
    saveStats();
  }catch(e){}
})();

// Discount codes: [{code, type:'percent'|'fixed', value, active, uses}]
let discountCodes=[];
window.discountCodes=discountCodes; // expose for firebase.js
function saveCoupons(){
  try{NxStore.setItem(LS_COUPONS,JSON.stringify(discountCodes));}catch(e){}
  if(typeof window.fb_saveCoupons==='function'){
    window.fb_saveCoupons(discountCodes).catch(e=>console.warn('saveCoupons fb:',e.message));
  }
}
window.saveCoupons = saveCoupons; // expose for Firebase hook
function loadCoupons(){
  if(typeof window.fb_loadCoupons==='function'){
    window.fb_loadCoupons().then(remote=>{
      if(remote && Array.isArray(remote) && remote.length){discountCodes=remote;window.discountCodes=discountCodes; return;}
    }).catch(e=>console.warn('loadCoupons fb:',e.message));
  }
  try{
    const r=NxStore.getItem(LS_COUPONS);
    if(r){discountCodes=JSON.parse(r);return;}
    // Load from embedded saved data (exported via admin panel)
    if(typeof SAVED_DISCOUNT_CODES!=='undefined'&&Array.isArray(SAVED_DISCOUNT_CODES)&&SAVED_DISCOUNT_CODES.length){
      discountCodes=SAVED_DISCOUNT_CODES;return;
    }
    // Legacy: Try to load from DEFAULT_COUPONS comment
    const src=document.documentElement.innerHTML;
    const cm='// DEFAULT_COUPONS=';
    const ci=src.indexOf(cm);
    if(ci!==-1){const ce=src.indexOf('\n',ci+cm.length);const raw=src.slice(ci+cm.length,ce>-1?ce:ci+cm.length+5000).trim();if(raw&&raw!=='[]')discountCodes=JSON.parse(raw);}
  }catch(e){}
}
loadCoupons();
// Permanent coupon save marker
// DEFAULT_COUPONS=[]
// DEFAULT_STATS={}
// DEFAULT_REVIEWS=[]
// Load embedded reviews fallback
(function(){
  try{
    if(!NxStore.getItem(LS_REVIEWS)){
      const src=document.documentElement.innerHTML;
      const rm='// DEFAULT_REVIEWS=';
      const ri=src.indexOf(rm);
      if(ri!==-1){const re2=src.indexOf('\n',ri+rm.length);const rraw=src.slice(ri+rm.length,re2>-1?re2:ri+rm.length+50000).trim();if(rraw&&rraw!=='[]'){userReviews=JSON.parse(rraw);saveReviews();}}
    }
  }catch(e){}
})();

// Load embedded stats fallback
(function(){
  try{
    if(!NxStore.getItem(LS_STATS)){
      const src=document.documentElement.innerHTML;
      const sm='// DEFAULT_STATS=';
      const si2=src.indexOf(sm);
      if(si2!==-1){const se=src.indexOf('\n',si2+sm.length);const raw2=src.slice(si2+sm.length,se>-1?se:si2+sm.length+5000).trim();if(raw2&&raw2!=='{}'){storeStats=JSON.parse(raw2);saveStats();}}
    }
  }catch(e){}
})();

function saveToStorage(){
  // Save only metadata (لا صور، كل شيء الآن عبر NxStore/Firebase)
  try{
    const meta=products.map(p=>{const c={...p};delete c.img;return c;});
    NxStore.setItem(LS_KEY, JSON.stringify(meta));
  }catch(e){
    console.warn('[NX] NxStore save failed:', e.message);
  }

  // Always sync to Firebase (this is the real persistence)
  if(typeof window._fbSyncProducts==='function') window._fbSyncProducts();
}
window.saveToStorage = saveToStorage; // expose for Firebase hook

// ═══ تتبّع المنتجات المحذوفة (تمنع رجوعها بعد إعادة التحميل) ═══
function getDeletedIds(){
  try{
    const r=NxStore.getItem(LS_DELETED);
    const arr=r?JSON.parse(r):[];
    return Array.isArray(arr)?arr.map(String):[];
  }catch(e){return [];}
}
function addDeletedId(id){
  try{
    const ids=getDeletedIds();
    const sid=String(id);
    if(!ids.includes(sid)){
      ids.push(sid);
      NxStore.setItem(LS_DELETED, JSON.stringify(ids));
    }
    // مزامنة دائمة مع Firebase — تمنع رجوع المنتج على أي جهاز
    if(typeof window.fb_saveDeletedIds==='function') window.fb_saveDeletedIds(ids);
  }catch(e){}
}
function removeDeletedId(id){
  try{
    const ids=getDeletedIds().filter(x=>x!==String(id));
    NxStore.setItem(LS_DELETED, JSON.stringify(ids));
    if(typeof window.fb_saveDeletedIds==='function') window.fb_saveDeletedIds(ids);
  }catch(e){}
}
window.getDeletedIds=getDeletedIds;
window.addDeletedId=addDeletedId;
window.removeDeletedId=removeDeletedId;

function loadFromStorage(){
  try{
    const deletedIds=getDeletedIds();
    const r=NxStore.getItem(LS_KEY);
    if(!r){
      // لا يوجد تخزين محلي بعد — استبعد المنتجات المحذوفة من DEFAULT_PRODUCTS
      if(deletedIds.length){
        const filtered=DEFAULT_PRODUCTS.filter(p=>!deletedIds.includes(String(p.id)));
        products.splice(0, products.length, ...filtered.map(p=>({...p})));
        return true;
      }
      return false;
    }
    const s=JSON.parse(r);
    if(!Array.isArray(s)||!s.length)return false;
    const dm=Object.fromEntries(DEFAULT_PRODUCTS.map(p=>[p.id,p]));
    const restored = s.map(p=>({...(dm[p.id]||{}),...p}))
                      .filter(p=>!deletedIds.includes(String(p.id)));
    products.splice(0, products.length, ...restored);
    // Recover from stale state where most products are hidden in storage
    const visibleCount = products.filter(p=>!p.hidden).length;
    if(products.length>3 && visibleCount <= 1){
      products.forEach(p=>p.hidden=false);
      if(typeof saveToStorage==='function') saveToStorage();
    }
    // Images are loaded from Firebase (not localStorage)
    // products.forEach(p=>{ const img=NxStore.getItem(LS_KEY+'_img_'+p.id); if(img)p.img=img; });
    // أعد منتجات DEFAULT_PRODUCTS المفقودة فقط إذا لم تكن محذوفة عمداً
    DEFAULT_PRODUCTS.forEach(dp=>{
      if(!products.find(p=>p.id===dp.id) && !deletedIds.includes(String(dp.id))){
        products.push({...dp});
      }
    });
    return true;
  }catch(e){return false;}
}

// ═══ أقسام جديدة ═══

// تحسين البحث
function handleSearch(query) {
  const resultsDiv = document.getElementById('search-results');
  const clearBtn = document.getElementById('search-clear');
  const q = (query || '').trim();
  if (!q) {
    resultsDiv.style.display = 'none';
    clearBtn.style.display = 'none';
    return;
  }

  clearBtn.style.display = 'block';
  const normalized = q.toLowerCase();
  if(typeof nxTrackSearch === 'function') nxTrackSearch(normalized);

  // 🤖 استخدام البحث الذكي إن كان متوفراً
  let filtered = [];
  if (typeof smartSearch === 'function') {
    filtered = smartSearch(q);
  } else {
    // بحث عادي كـ fallback
    filtered = products.filter(p =>
      !p.hidden &&
      (p.name.toLowerCase().includes(normalized) ||
       p.desc.toLowerCase().includes(normalized) ||
       p.nameEn.toLowerCase().includes(normalized) ||
       p.descEn.toLowerCase().includes(normalized) ||
       (p.cat || '').toLowerCase().includes(normalized) ||
       (p.category || '').toLowerCase().includes(normalized))
    ).slice(0, 6);
  }

  // 🧠 توصيات ذكية من السلوك
  const suggestions = [];
  
  // تحليل الكلمات المفتاحية
  if (/(?:نتفليكس|disney|شاهد|osn|بث|stream)/i.test(normalized)) 
    suggestions.push('🎬 اشتراكات بث مباشر مثل Netflix وDisney+');
  if (/(?:سبوتيفاي|spotify|موسيقى|اغاني|song)/i.test(normalized)) 
    suggestions.push('🎵 اشتراك Spotify Premium');
  if (/(?:vpn|في بي ان|خصوصية|حجب)/i.test(normalized)) 
    suggestions.push('🔒 VPN مجاني ومضمون');
  if (/(?:chatgpt|gpt|openai|ذكاء|ai|claude|midjourney)/i.test(normalized)) 
    suggestions.push('🤖 اشتراكات الذكاء الاصطناعي (ChatGPT, Claude, Midjourney)');
  if (/(?:ps5|playstation|بلايستيشن|gta|سبايدرمان|fifa|football)/i.test(normalized)) 
    suggestions.push('🎮 ألعاب PS5 الحديثة والشهيرة');
  if (/(?:ps4|playstation|بلايستيشن|god of war|نار)/i.test(normalized)) 
    suggestions.push('🕹️ ألعاب PS4 الكلاسيكية');
  if (/(?:steam|pc|كمبيوتر|لعبة pc|cyberpunk|elden)/i.test(normalized)) 
    suggestions.push('💻 ألعاب الكمبيوتر على Steam');
  
  // إضافة توصيات بناءً على التاريخ
  const recentCategory = NxStore.getItem('nx_recent_cat');
  if (recentCategory && suggestions.length < 3) {
    if (recentCategory === 'ai') 
      suggestions.push('⚡ اكتشف أدوات الذكاء الاصطناعي الأخرى');
    else if (recentCategory === 'streaming') 
      suggestions.push('⚡ المزيد من خدمات البث المميزة');
  }

  if (suggestions.length === 0) {
    suggestions.push('💡 جرب: نتفليكس • سبوتيفاي • VPN • ChatGPT • ألعاب');
  }

  const suggestionHtml = `<div class="search-result-item ai-suggestion" style="opacity:.85;font-size:.85rem;cursor:default;padding:10px;background:rgba(124,58,237,.08);border-left:3px solid rgba(124,58,237,.4);margin-top:8px;border-radius:8px;">✨ ${suggestions.slice(0,2).join(' • ')}</div>`;

  if (filtered.length === 0) {
    resultsDiv.innerHTML = '<div class="search-result-item">🔍 لا توجد نتائج مطابقة</div>' + suggestionHtml;
  } else {
    const resultItems = filtered.map(p => {
      var price = p.price != null ? p.price + (p.currency || '') : (p.priceUSD != null ? '$' + p.priceUSD : 'اطلب السعر');
      const badge = p.badge ? `<span style="font-size:.7rem;background:rgba(245,200,66,.2);padding:2px 6px;border-radius:4px;color:var(--gold)">${p.badge}</span>` : '';
      return `
      <div class="search-result-item" onclick="openPM(${typeof _qid==='function'?_qid(p.id):JSON.stringify(p.id)}); clearSearch()" style="display:flex;justify-content:space-between;align-items:center">
        <div>
          <div class="search-result-name">${p.icon || '📦'} ${p.name}</div>
          <div class="search-result-price" style="font-size:.8rem;color:var(--muted)">${p.desc || ''}</div>
        </div>
        <div style="text-align:right">
          ${badge}
          <div class="search-result-price" style="font-weight:800">${price}</div>
        </div>
      </div>
    `;
    }).join('') + suggestionHtml;
    resultsDiv.innerHTML = resultItems;
  }

  resultsDiv.style.display = 'block';
}

function buildAiSearchCard(query, filtered) {
  const q = (query || '').trim();
  if (!q) return '';
  const normalized = q.toLowerCase();
  const tips = [];
  if (/(netflix|disney|بث|stream|iptv|مشاهدة|فيلم|serie)/i.test(normalized)) tips.push('🎬 أقترح عليك استعراض اشتراكات البث والـ IPTV');
  if (/(spotify|موسيقى|اغاني|صوت|podcast)/i.test(normalized)) tips.push('🎵 أفضل اختيار لك هو Spotify Premium أو خدمات الموسيقى');
  if (/(chatgpt|gpt|claude|midjourney|ai|ذكاء|صورة|صوت)/i.test(normalized)) tips.push('🤖 ستجد أفضل اشتراكات الذكاء الاصطناعي هنا');
  if (/(ps5|playstation|gta|fifa|لعبة|ألعاب|gaming)/i.test(normalized)) tips.push('🎮 أقترحك الألعاب الحديثة على PS5 أو PC');
  if (/(vpn|privacy|خصوصية|حجب|proxy)/i.test(normalized)) tips.push('🔒 ابحث عن خدمات VPN آمنة ومضمونة');
  if (!tips.length) tips.push('💡 جرب: Netflix • Spotify • ChatGPT • VPN • الألعاب');

  const title = filtered.length ? '🤖 بحث ذكي: أفضل ما يناسبك' : '🤖 بحث ذكي: جرب هذه البدائل';
  const items = tips.slice(0, 3).map(t => `<div class="ai-tip">${t}</div>`).join('');
  return `<div class="ai-search-card"><div class="ai-title">${title}</div>${items}</div>`;
}

function handleAISearch() {
  const inp = document.getElementById('search-inp');
  if (!inp) return;
  const q = (inp.value || '').trim();
  if (q) {
    handleSearch(q);
  } else {
    inp.focus();
    handleSearch('');
  }
}

function clearSearch() {
  const inp = document.getElementById('search-inp');
  const results = document.getElementById('search-results');
  const clear = document.getElementById('search-clear');

  inp.value = '';
  results.style.display = 'none';
  clear.style.display = 'none';
  inp.focus();
}

function searchKeyNav(event) {
  if (event.key === 'Escape') {
    clearSearch();
  }
}

// دوال للأزرار الجديدة
function openXPPage() {
  window.location.href = 'xp.html';
}

function scrollToProducts() {
  document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
}

function openAboutPage() {
  // افترض وجود صفحة about
  window.location.href = '#about';
}

// تحميل الأقسام عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
  // إعداد البحث
  const searchInp = document.getElementById('search-inp');
  const searchClear = document.getElementById('search-clear');

  if (searchInp) {
    searchInp.addEventListener('input', function(e) {
      handleSearch(e.target.value);
    });

    searchInp.addEventListener('keydown', searchKeyNav);
  }

  if (searchClear) {
    searchClear.addEventListener('click', clearSearch);
  }

  // إغلاق نتائج البحث عند النقر خارجها
  document.addEventListener('click', function(e) {
    const searchWrap = document.querySelector('.search-wrap');
    const results = document.getElementById('search-results');

    if (searchWrap && results && !searchWrap.contains(e.target)) {
      results.style.display = 'none';
    }
  });
});

/* ══════════════════════════════════════════════════════════════════
   وحدات إدارية جديدة — تجديد الاشتراكات / الموردون / تذاكر الدعم /
   الفواتير الضريبية / تجارب الميزات (Feature Flags)
   كلها تتبع نفس نمط discountCodes: مصفوفة في الذاكرة + NxStore
   (كاش محلي فوري) + مزامنة Firestore عبر دوال fb_save و fb_load (تُضاف
   في firebase.js) — الكود هنا يعمل حتى بدون Firebase.
   ══════════════════════════════════════════════════════════════════ */

// ── 1) تجديد الاشتراكات ──
const LS_RENEWALS='nextor_renewals';
let subRenewals=[];
window.subRenewals=subRenewals;
function saveRenewals(){
  try{NxStore.setItem(LS_RENEWALS,JSON.stringify(subRenewals));}catch(e){}
  if(typeof window.fb_saveRenewals==='function'){
    window.fb_saveRenewals(subRenewals).catch(e=>console.warn('saveRenewals fb:',e.message));
  }
}
window.saveRenewals=saveRenewals;
function loadRenewals(){
  if(typeof window.fb_loadRenewals==='function'){
    window.fb_loadRenewals().then(remote=>{
      if(remote && Array.isArray(remote) && remote.length){subRenewals=remote;window.subRenewals=subRenewals; if(typeof renderRenewalsTab==='function')renderRenewalsTab();}
    }).catch(e=>console.warn('loadRenewals fb:',e.message));
  }
  try{const r=NxStore.getItem(LS_RENEWALS); if(r){subRenewals=JSON.parse(r);window.subRenewals=subRenewals;}}catch(e){}
}
loadRenewals();

// ── 2) الموردون وتكلفة الأكواد ──
const LS_SUPPLIERS='nextor_suppliers';
let suppliersList=[];
window.suppliersList=suppliersList;
function saveSuppliers(){
  try{NxStore.setItem(LS_SUPPLIERS,JSON.stringify(suppliersList));}catch(e){}
  if(typeof window.fb_saveSuppliers==='function'){
    window.fb_saveSuppliers(suppliersList).catch(e=>console.warn('saveSuppliers fb:',e.message));
  }
}
window.saveSuppliers=saveSuppliers;
function loadSuppliers(){
  if(typeof window.fb_loadSuppliers==='function'){
    window.fb_loadSuppliers().then(remote=>{
      if(remote && Array.isArray(remote) && remote.length){suppliersList=remote;window.suppliersList=suppliersList; if(typeof renderSuppliersTab==='function')renderSuppliersTab();}
    }).catch(e=>console.warn('loadSuppliers fb:',e.message));
  }
  try{const r=NxStore.getItem(LS_SUPPLIERS); if(r){suppliersList=JSON.parse(r);window.suppliersList=suppliersList;}}catch(e){}
}
loadSuppliers();

// ── 3) تذاكر الدعم ──
const LS_TICKETS='nextor_tickets';
let supportTickets=[];
window.supportTickets=supportTickets;
function saveTickets(){
  try{NxStore.setItem(LS_TICKETS,JSON.stringify(supportTickets));}catch(e){}
  if(typeof window.fb_saveTickets==='function'){
    window.fb_saveTickets(supportTickets).catch(e=>console.warn('saveTickets fb:',e.message));
  }
}
window.saveTickets=saveTickets;
function loadTickets(){
  if(typeof window.fb_loadTickets==='function'){
    window.fb_loadTickets().then(remote=>{
      if(remote && Array.isArray(remote) && remote.length){supportTickets=remote;window.supportTickets=supportTickets; if(typeof renderTicketsTab==='function')renderTicketsTab();}
    }).catch(e=>console.warn('loadTickets fb:',e.message));
  }
  try{const r=NxStore.getItem(LS_TICKETS); if(r){supportTickets=JSON.parse(r);window.supportTickets=supportTickets;}}catch(e){}
}
loadTickets();

// ── 4) الفواتير الضريبية ──
const LS_INVOICES='nextor_invoices';
let invoicesList=[];
window.invoicesList=invoicesList;
function saveInvoices(){
  try{NxStore.setItem(LS_INVOICES,JSON.stringify(invoicesList));}catch(e){}
  if(typeof window.fb_saveInvoices==='function'){
    window.fb_saveInvoices(invoicesList).catch(e=>console.warn('saveInvoices fb:',e.message));
  }
}
window.saveInvoices=saveInvoices;
function loadInvoices(){
  if(typeof window.fb_loadInvoices==='function'){
    window.fb_loadInvoices().then(remote=>{
      if(remote && Array.isArray(remote) && remote.length){invoicesList=remote;window.invoicesList=invoicesList; if(typeof renderInvoicesTab==='function')renderInvoicesTab();}
    }).catch(e=>console.warn('loadInvoices fb:',e.message));
  }
  try{const r=NxStore.getItem(LS_INVOICES); if(r){invoicesList=JSON.parse(r);window.invoicesList=invoicesList;}}catch(e){}
}
loadInvoices();

// ── 5) تجارب الميزات (Feature Flags / A-B) ──
const LS_FLAGS='nextor_flags';
let featureFlags=[];
window.featureFlags=featureFlags;
function saveFlags(){
  try{NxStore.setItem(LS_FLAGS,JSON.stringify(featureFlags));}catch(e){}
  if(typeof window.fb_saveFlags==='function'){
    window.fb_saveFlags(featureFlags).catch(e=>console.warn('saveFlags fb:',e.message));
  }
}
window.saveFlags=saveFlags;
function loadFlags(){
  if(typeof window.fb_loadFlags==='function'){
    window.fb_loadFlags().then(remote=>{
      if(remote && Array.isArray(remote) && remote.length){featureFlags=remote;window.featureFlags=featureFlags; if(typeof renderFlagsTab==='function')renderFlagsTab();}
    }).catch(e=>console.warn('loadFlags fb:',e.message));
  }
  try{const r=NxStore.getItem(LS_FLAGS); if(r){featureFlags=JSON.parse(r);window.featureFlags=featureFlags;}}catch(e){}
}
loadFlags();

// مساعد عام: فحص تفعيل ميزة معينة (يُستخدم بأي مكان بالموقع)
// مثال: if(NxFlag('new_checkout_flow')) { ... }
window.NxFlag=function(key){
  try{
    const f=featureFlags.find(x=>x.key===key);
    if(!f||!f.enabled)return false;
    const pct=(f.rolloutPercent==null)?100:Number(f.rolloutPercent);
    if(pct>=100)return true;
    if(pct<=0)return false;
    // توزيع ثابت لكل جهاز عبر hash بسيط على معرّف الجهاز
    var devId=(typeof NxStore!=='undefined'&&NxStore.getDeviceId&&NxStore.getDeviceId())||'anon';
    var str=devId+'|'+key, h=0;
    for(var i=0;i<str.length;i++){h=((h<<5)-h+str.charCodeAt(i))|0;}
    var bucket=Math.abs(h)%100;
    return bucket<pct;
  }catch(e){return false;}
};

