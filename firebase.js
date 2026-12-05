/**
 * firebase.js — نكستور | v2.0
 * ES Module — <script type="module" src="/firebase.js">
 *
 * Firestore Collections:
 *   /products/{id}          المنتجات
 *   /products/{id}/codes    الأكواد (sub-col)
 *   /orders/{id}            الطلبات
 *   /coupons/data           كوبونات الخصم
 *   /customers/{key}        بيانات العملاء
 *   /settings/store         إعدادات EmailJS وغيرها
 *   /settings/ai_replies    ردود الذكاء الاصطناعي
 */

import { initializeApp, getApps, getApp }
  from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js';
import {
  getFirestore, doc, setDoc, getDoc, addDoc, updateDoc, deleteDoc,
  collection, getDocs, query, orderBy, onSnapshot, where, limit,
  serverTimestamp, writeBatch, increment
} from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js';
import {
  getAuth,
  signInAnonymously,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  GoogleAuthProvider,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  PhoneAuthProvider,
  linkWithCredential,
  unlink,
  signOut,
  onAuthStateChanged
} from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js';
// ℹ️ Firebase Storage replaced by Cloudinary (free tier — no billing required)

// ══════════════════════════════════════════
// 🔧 CONFIG
// ══════════════════════════════════════════
const FB_CONFIG = {
  apiKey:            "AIzaSyD6M7WqG1gFJ-GJNXffPk22MY2FAl9J4HI",
  authDomain:        "nextor-store.firebaseapp.com",
  projectId:         "nextor-store",
  storageBucket:     "nextor-store.firebasestorage.app",
  messagingSenderId: "99016098621",
  appId:             "1:99016098621:web:83cbe52e0a776ed88bbb54"
};

const FB_ON = FB_CONFIG.apiKey !== "YOUR_API_KEY";
// Super admin — cannot be removed
const SUPER_ADMIN = 'fiter2729@gmail.com';
// Dynamic list loaded from Firestore (includes super admin + added accounts)
window._adminEmails = [SUPER_ADMIN];
try {
  const storedAdminList = JSON.parse(NxStore.getItem('nx_admin_list') || '[]');
  if (Array.isArray(storedAdminList) && storedAdminList.length) {
    window._adminEmails = Array.from(new Set([SUPER_ADMIN]
      .concat(storedAdminList.map(e => String(e).toLowerCase()).filter(e => e))));
  }
} catch (e) {
  console.warn('Failed to load saved admin list:', e.message);
}

window.fb_isAdmin = function(user){
  if(!user||!user.email) return false;
  const email = user.email.toLowerCase();
  const list = Array.isArray(window._adminEmails)
    ? window._adminEmails.map(e => String(e).toLowerCase())
    : [];
  if(!list.includes(SUPER_ADMIN)) list.push(SUPER_ADMIN);
  window._adminEmails = Array.from(new Set(list));
  return window._adminEmails.includes(email);
};

// Load admin list from Firestore and merge with super admin
window.fb_initAdminList = async function(){
  try{
    if(!FB_ON||!db) return;
    const snap=await getDoc(doc(db,'settings','admin_accounts'));
    const saved = snap.exists() ? (snap.data().emails||[]) : [];
    const merged = [SUPER_ADMIN].concat(saved.map(e => String(e).toLowerCase()).filter(e => e && e !== SUPER_ADMIN));
    window._adminEmails = Array.from(new Set(merged));
    try{ NxStore.setItem('nx_admin_list', JSON.stringify(window._adminEmails)); }catch(e){}
  }catch(e){ console.warn('fb_initAdminList:',e.message); }
};

// ── Init once — prevent "App already exists" error ──
let app, db, auth;
window._fbReady = false;
window._fbSaveQueue = [];
window.FB_ON = FB_CONFIG.apiKey !== "YOUR_API_KEY";

// Process queued saves when Firebase is ready
window._fbFlushQueue = function(){
  while(window._fbSaveQueue.length){
    const fn = window._fbSaveQueue.shift();
    try{ fn(); }catch(e){}
  }
};

if(window.FB_ON){
  try{
    app     = getApps().length ? getApp() : initializeApp(FB_CONFIG);
    db      = getFirestore(app);
    auth    = getAuth(app);
    // Export to window for access from non-module scripts
    window.db = db;
    window.auth = auth;
    window._fbReady = true;
    
    // Export Firestore functions to window
    window.setDoc = setDoc;
    window.getDoc = getDoc;
    window.addDoc = addDoc;
    window.updateDoc = updateDoc;
    window.deleteDoc = deleteDoc;
    window.doc = doc;
    window.collection = collection;
    window.getDocs = getDocs;
    window.query = query;
    window.where = where;
    window.orderBy = orderBy;
    window.limit = limit;
    window.onSnapshot = onSnapshot;
    window.serverTimestamp = serverTimestamp;
    window.writeBatch = writeBatch;
    window.increment = increment;
    
    // Export Auth functions
    window.signInWithPopup = signInWithPopup;
    window.signInWithEmailAndPassword = signInWithEmailAndPassword;
    window.signOut = signOut;
    window.onAuthStateChanged = onAuthStateChanged;
    window.GoogleAuthProvider = GoogleAuthProvider;
    window.RecaptchaVerifier = RecaptchaVerifier;
    window.signInWithPhoneNumber = signInWithPhoneNumber;
    window.PhoneAuthProvider = PhoneAuthProvider;
    window.linkWithCredential = linkWithCredential;
    window.unlink = unlink;

    // ══════════════════════════════════════════
    // 👤 DEVICE IDENTITY (Anonymous Auth)
    // بدل الاعتماد على localStorage لتمييز الجهاز،
    // نستخدم Firebase Anonymous Auth — الجلسة تُحفظ
    // بواسطة Firebase نفسه (IndexedDB) وتُستخدم كمعرّف
    // ثابت لكل الأنظمة (السلة، المفضلة، الإشعارات، الدردشة).
    // ══════════════════════════════════════════
    window._fbAuthReady = false;
    window._fbAuthReadyCallbacks = [];
    onAuthStateChanged(auth, async function(user){
      if(!user){
        try{ await signInAnonymously(auth); }catch(e){ console.warn('Anonymous sign-in failed:', e.message); }
        return; // سيُعاد استدعاء onAuthStateChanged تلقائياً بعد نجاح تسجيل الدخول
      }
      window._fbUser  = user;
      window._fbUid   = user.uid;
      window._fbIsAnon = !!user.isAnonymous;
      if(!window._fbAuthReady){
        window._fbAuthReady = true;
        window._fbAuthReadyCallbacks.forEach(function(cb){ try{ cb(user); }catch(e){} });
        window._fbAuthReadyCallbacks = [];
        try{ document.dispatchEvent(new CustomEvent('nx:auth-ready', { detail:{ uid:user.uid, isAnonymous:!!user.isAnonymous } })); }catch(e){}
      }
    });
    // يسمح لأي سكربت آخر (مثل nx-store.js) بالانتظار حتى تجهز الهوية
    window._fbOnAuthReady = function(cb){
      if(window._fbAuthReady && window._fbUser) cb(window._fbUser);
      else window._fbAuthReadyCallbacks.push(cb);
    };
  }catch(e){
    console.warn('Firebase init:', e.message);
  }
}

// ══════════════════════════════════════════
// 🛍️ PRODUCTS
// ══════════════════════════════════════════
// ══════════════════════════════════════════
// 🖼️ CLOUDINARY — رفع صور المنتجات (بديل مجاني عن Firebase Storage)
// ══════════════════════════════════════════
// 📌 خطوات الإعداد (مرة واحدة فقط):
//   1. سجّل حساب مجاني على https://cloudinary.com
//   2. من Dashboard انسخ "Cloud name"
//   3. اذهب Settings → Upload → Add upload preset
//      • اختر Signing Mode: Unsigned
//      • انسخ اسم الـ preset
//   4. ضع القيم أدناه:
const CLOUDINARY_CLOUD_NAME = 'dbjceyldd';
const CLOUDINARY_UPLOAD_PRESET = 'nextor_uploads';

// 🔒 Cloudinary يحتفظ بالصور بشكل دائم ما دام الحساب موجود ولم تُحذف يدوياً.
//    هذا يعني أن رابط الصورة سيكون صالحاً للأبد طالما لم تحذفها من Cloudinary.
/**
 * fb_uploadProductImage
 * يرفع الصورة (base64 أو File) إلى Cloudinary ويرجع الـ URL
 */
/**
 * _base64ToBlob — تحويل base64 data URI إلى Blob بدون fetch()
 * هذا يحل مشكلة CSP التي تمنع fetch(data:image/...)
 */
function _base64ToBlob(dataURI) {
  const src = String(dataURI || '').trim();
  const parts = src.split(',');
  const mimeMatch = parts[0].match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : 'application/octet-stream';
  const bStr = atob(parts[1] || '');
  const n = bStr.length;
  const u8 = new Uint8Array(n);
  for (let i = 0; i < n; i++) u8[i] = bStr.charCodeAt(i);
  return new Blob([u8], { type: mime });
}

function _normalizeImageInput(fileOrBase64) {
  if (typeof fileOrBase64 === 'string') {
    return String(fileOrBase64 || '').trim();
  }
  return fileOrBase64;
}

/**
 * fb_uploadProductImage
 * يرفع الصورة (base64 أو File/Blob) إلى Cloudinary ويرجع الـ URL
 * الإصلاح: تحويل base64 → Blob محلياً بدون fetch() لتفادي CSP
 */
window.fb_uploadProductImage = async function(pid, fileOrBase64){
  if(CLOUDINARY_CLOUD_NAME === 'YOUR_CLOUD_NAME'){
    console.warn('[Cloudinary] ⚠️ يرجى ضبط CLOUDINARY_CLOUD_NAME و CLOUDINARY_UPLOAD_PRESET في firebase.js');
    return null;
  }
  try{
    let blob;
    const input = _normalizeImageInput(fileOrBase64);
    if(typeof input === 'string'){
      // ✅ تحويل base64 → Blob بدون fetch() (يحل مشكلة CSP)
      if(input.toLowerCase().startsWith('data:')) {
        blob = _base64ToBlob(input);
      } else {
        // URL عادي — fetch مسموح به (ليس data URI)
        const res = await fetch(input);
        blob = await res.blob();
      }
    } else {
      blob = input;
    }
    if(blob.size > 10000000){ console.warn('[Cloudinary] ⚠️ الصورة أكبر من 10MB'); return null; }

    const formData = new FormData();
    formData.append('file', blob, 'product.jpg');
    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
    formData.append('folder', `nextor-store/products/${pid}`);

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
      { method: 'POST', body: formData }
    );
    if(!res.ok) throw new Error(`Cloudinary HTTP ${res.status}`);
    const data = await res.json();
    return data.secure_url;
  } catch(e){
    console.warn('[Cloudinary] ❌ Upload failed:', e.message);
    return null;
  }
};

window.fb_uploadAdminImage = async function(section, fileOrBase64){
  if(CLOUDINARY_CLOUD_NAME === 'YOUR_CLOUD_NAME'){
    console.warn('[Cloudinary] ⚠️ يرجى ضبط CLOUDINARY_CLOUD_NAME و CLOUDINARY_UPLOAD_PRESET في firebase.js');
    return null;
  }
  try{
    let blob;
    const input = _normalizeImageInput(fileOrBase64);
    if(typeof input === 'string'){
      // ✅ تحويل base64 → Blob بدون fetch() (يحل مشكلة CSP)
      if(input.toLowerCase().startsWith('data:')) {
        blob = _base64ToBlob(input);
      } else {
        const res = await fetch(input);
        blob = await res.blob();
      }
    } else {
      blob = input;
    }
    if(blob.size > 10000000){ console.warn('[Cloudinary] ⚠️ الصورة أكبر من 10MB'); return null; }

    const formData = new FormData();
    formData.append('file', blob, 'admin.jpg');
    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
    formData.append('folder', `nextor-store/admin/${section}`);

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
      { method: 'POST', body: formData }
    );
    if(!res.ok) throw new Error(`Cloudinary HTTP ${res.status}`);
    const data = await res.json();
    return data.secure_url;
  } catch(e){
    console.warn('[Cloudinary] ❌ Admin upload failed:', e.message);
    return null;
  }
};


/**
 * fb_deleteProductImage
 * ملاحظة: الحذف من Cloudinary يحتاج server-side (API secret).
 * لذلك هنا نحتفظ بالصور القديمة في Cloudinary ولا نحذفها تلقائياً.
 * الصور الموجودة ستستمر في الظهور طالما لم تُحذف يدوياً من حسابك.
 */
window.fb_deleteProductImage = async function(imageUrl){
  // Cloudinary deletion requires server-side API secret — skipped safely
};

window.fb_saveAllProducts = async function(prods){
  if(!FB_ON||!db) return;
  try{
    const batch = writeBatch(db);
    prods.forEach(p=>{
      const data={...p};
      // Remove undefined values
      Object.keys(data).forEach(k=>{if(data[k]===undefined) delete data[k];});
      // Keep images up to 900KB (Firestore 1MB limit per document)
      if(data.img && typeof data.img==='string' && data.img.length>900000) delete data.img;
      // Remove codes (stored separately)
      delete data.codes;
      batch.set(doc(db,'products',String(p.id)), {...data,_at:serverTimestamp()});
    });
    await batch.commit();
  }catch(e){
    if(e.message.includes('CORS')) console.warn('[Firebase] ⚠️ CORS error - check Firebase Storage CORS config:', e.message);
    else console.warn('[Firebase] ❌ Save failed:', e.message);
  }
};

window.fb_saveOneProduct = async function(prod){
  if(!FB_ON||!db) return;
  try{
    const data={...prod};
    // Remove undefined values
    Object.keys(data).forEach(k=>{if(data[k]===undefined) delete data[k];});
    // Keep images up to 900KB (Firestore 1MB limit per document)
    if(data.img && typeof data.img==='string' && data.img.length>900000) delete data.img;
    // Remove codes (stored separately)
    delete data.codes;
    await setDoc(doc(db,'products',String(prod.id)),{...data,_at:serverTimestamp()},{merge:true});
  }catch(e){
    if(e.message.includes('CORS')) console.warn('[Firebase] ⚠️ CORS error - check Firebase Storage CORS config');
    else console.warn('[Firebase] ❌ Product save failed:',e.message);
  }
};

window.fb_loadProducts = async function(){
  if(!FB_ON||!db) return null;
  try{
    const snap=await getDocs(collection(db,'products'));
    return snap.empty ? null : snap.docs.map(d=>({ id: d.id, ...d.data() }));
  }catch(e){ console.warn('fb_loadProducts:',e.message); return null; }
};

window.fb_deleteProduct = async function(id){
  if(!FB_ON||!db) return;
  try{ await deleteDoc(doc(db,'products',String(id))); }
  catch(e){ console.warn('fb_deleteProduct:',e.message); }
};

// ══════════════════════════════════════════
// 🗑️ DELETED PRODUCTS TOMBSTONE — يمنع رجوع المنتجات المحذوفة
// ══════════════════════════════════════════
window.fb_saveDeletedIds = async function(ids){
  if(!FB_ON||!db) return;
  try{
    await setDoc(doc(db,'meta','deletedProducts'), { ids: (ids||[]).map(String), _at: serverTimestamp() }, { merge:true });
  }catch(e){ console.warn('fb_saveDeletedIds:',e.message); }
};
window.fb_loadDeletedIds = async function(){
  if(!FB_ON||!db) return [];
  try{
    const snap = await getDoc(doc(db,'meta','deletedProducts'));
    if(!snap.exists()) return [];
    const ids = snap.data()?.ids || [];
    return Array.isArray(ids) ? ids.map(String) : [];
  }catch(e){ console.warn('fb_loadDeletedIds:',e.message); return []; }
};

// ══════════════════════════════════════════
// 🔑 CODES
// ══════════════════════════════════════════
window.fb_saveCodes = async function(productId, codes){
  if(!FB_ON||!db) return;
  try{
    await setDoc(
      doc(db,'products',String(productId),'codes','list'),
      {codes, _at:serverTimestamp()}
    );
  }catch(e){ console.warn('fb_saveCodes:',e.message); }
};

window.fb_loadCodes = async function(productId){
  if(!FB_ON||!db) return null;
  try{
    const snap=await getDoc(doc(db,'products',String(productId),'codes','list'));
    return snap.exists() ? (snap.data().codes||[]) : null;
  }catch(e){ console.warn('fb_loadCodes:',e.message); return null; }
};

window.fb_consumeCode = async function(productId, orderId){
  if(!FB_ON||!db) return null;
  try{
    const ref=doc(db,'products',String(productId),'codes','list');
    const snap=await getDoc(ref);
    if(!snap.exists()) return null;
    const codes=snap.data().codes||[];
    if(!codes.length) return null;
    const used=codes[0];
    await updateDoc(ref,{codes:codes.slice(1),_usedBy:orderId,_at:serverTimestamp()});
    return used;
  }catch(e){ console.warn('fb_consumeCode:',e.message); return null; }
};

// ══════════════════════════════════════════
// 📦 ORDERS
// ══════════════════════════════════════════
window.fb_saveOrder = async function(order){
  if(!FB_ON||!db) return null;
  try{
    const ref=await addDoc(collection(db,'orders'),{...order,_at:serverTimestamp()});
    return ref.id;
  }catch(e){ console.warn('fb_saveOrder:',e.message); return null; }
};

window.fb_loadOrders = async function(){
  if(!FB_ON||!db) return null;
  try{
    const q=query(collection(db,'orders'),orderBy('ts','desc'));
    const snap=await getDocs(q);
    return snap.docs.map(d=>({...d.data(),_fbId:d.id}));
  }catch(e){ console.warn('fb_loadOrders:',e.message); return null; }
};

window.fb_updateOrderStatus = async function(fbId, status){
  if(!FB_ON||!db||!fbId) return;
  try{ await updateDoc(doc(db,'orders',fbId),{status,_at:serverTimestamp()}); }
  catch(e){ console.warn('fb_updateOrderStatus:',e.message); }
};

window.fb_deleteOrder = async function(fbId){
  if(!FB_ON||!db||!fbId) return;
  try{ await deleteDoc(doc(db,'orders',fbId)); }
  catch(e){ console.warn('fb_deleteOrder:',e.message); }
};

window.fb_listenOrders = function(cb){
  if(!FB_ON||!db){ cb([]); return ()=>{}; }
  const q=query(collection(db,'orders'),orderBy('ts','desc'));
  return onSnapshot(q,
    snap=>cb(snap.docs.map(d=>({...d.data(),_fbId:d.id}))),
    err=>console.warn('fb_listenOrders:',err.message)
  );
};

// ══════════════════════════════════════════
// 💳 PAYMENT METHODS
// ══════════════════════════════════════════
window.fb_savePaymentMethods = async function(methods){
  if(!FB_ON||!db) return null;
  try{
    await setDoc(doc(db,'settings','payment_methods'),{...methods,_at:serverTimestamp()},{merge:true});
    return true;
  }catch(e){ console.warn('fb_savePaymentMethods:',e.message); return false; }
};

window.fb_loadPaymentMethods = async function(){
  if(!FB_ON||!db) return null;
  try{
    const snap=await getDoc(doc(db,'settings','payment_methods'));
    if(snap.exists()) return snap.data();
    return null;
  }catch(e){ console.warn('fb_loadPaymentMethods:',e.message); return null; }
};

// ══════════════════════════════════════════
// 🎟️ COUPONS
// ══════════════════════════════════════════
window.fb_saveCoupons = async function(coupons){
  if(!FB_ON||!db) return;
  try{
    // Clean undefined values — و🔒 نحذف userUses (خريطة بريد→عدد): المستند عام، والعدّادات الشخصية
    // صارت تُحفظ بالسيرفر فقط (coupon_usage). شغّل scripts/cleanup-public-pii.js مرة واحدة قبل
    // أول حفظ حتى لا تضيع العدّادات القديمة.
    const clean = coupons.map(c=>Object.fromEntries(Object.entries(c).filter(([k,v])=>v!==undefined && k!=='userUses')));
    await setDoc(doc(db,'coupons','data'),{list:clean,_at:serverTimestamp()});
  }catch(e){ console.warn('fb_saveCoupons:',e.message); }
};

window.fb_loadCoupons = async function(){
  if(!FB_ON||!db) return null;
  try{
    const snap=await getDoc(doc(db,'coupons','data'));
    const list = snap.exists() ? (snap.data().list||[]) : [];
    // Remove any undefined values
    return list.map(c=>Object.fromEntries(Object.entries(c).filter(([k,v])=>v!==undefined && k!=='userUses')));
  }catch(e){ console.warn('fb_loadCoupons:',e.message); return null; }
};

// ══════════════════════════════════════════
// 🔔 تجديد الاشتراكات (Subscription Renewals)
// ══════════════════════════════════════════
window.fb_saveRenewals = async function(list){
  if(!FB_ON||!db) return;
  try{
    const clean = list.map(c=>Object.fromEntries(Object.entries(c).filter(([k,v])=>v!==undefined)));
    await setDoc(doc(db,'renewals','data'),{list:clean,_at:serverTimestamp()});
  }catch(e){ console.warn('fb_saveRenewals:',e.message); }
};
window.fb_loadRenewals = async function(){
  if(!FB_ON||!db) return null;
  try{
    const snap=await getDoc(doc(db,'renewals','data'));
    return snap.exists() ? (snap.data().list||[]) : [];
  }catch(e){ console.warn('fb_loadRenewals:',e.message); return null; }
};

// ══════════════════════════════════════════
// 🏭 الموردون وتكلفة الأكواد (Suppliers)
// ══════════════════════════════════════════
window.fb_saveSuppliers = async function(list){
  if(!FB_ON||!db) return;
  try{
    const clean = list.map(c=>Object.fromEntries(Object.entries(c).filter(([k,v])=>v!==undefined)));
    await setDoc(doc(db,'suppliers','data'),{list:clean,_at:serverTimestamp()});
  }catch(e){ console.warn('fb_saveSuppliers:',e.message); }
};
window.fb_loadSuppliers = async function(){
  if(!FB_ON||!db) return null;
  try{
    const snap=await getDoc(doc(db,'suppliers','data'));
    return snap.exists() ? (snap.data().list||[]) : [];
  }catch(e){ console.warn('fb_loadSuppliers:',e.message); return null; }
};

// ══════════════════════════════════════════
// 🎫 تذاكر الدعم (Support Tickets)
// ══════════════════════════════════════════
window.fb_saveTickets = async function(list){
  if(!FB_ON||!db) return;
  try{
    const clean = list.map(c=>Object.fromEntries(Object.entries(c).filter(([k,v])=>v!==undefined)));
    await setDoc(doc(db,'support_tickets','data'),{list:clean,_at:serverTimestamp()});
  }catch(e){ console.warn('fb_saveTickets:',e.message); }
};
window.fb_loadTickets = async function(){
  if(!FB_ON||!db) return null;
  try{
    const snap=await getDoc(doc(db,'support_tickets','data'));
    return snap.exists() ? (snap.data().list||[]) : [];
  }catch(e){ console.warn('fb_loadTickets:',e.message); return null; }
};

// ══════════════════════════════════════════
// 🧾 الفواتير الضريبية (Invoices)
// ══════════════════════════════════════════
window.fb_saveInvoices = async function(list){
  if(!FB_ON||!db) return;
  try{
    const clean = list.map(c=>Object.fromEntries(Object.entries(c).filter(([k,v])=>v!==undefined)));
    await setDoc(doc(db,'invoices','data'),{list:clean,_at:serverTimestamp()});
  }catch(e){ console.warn('fb_saveInvoices:',e.message); }
};
window.fb_loadInvoices = async function(){
  if(!FB_ON||!db) return null;
  try{
    const snap=await getDoc(doc(db,'invoices','data'));
    return snap.exists() ? (snap.data().list||[]) : [];
  }catch(e){ console.warn('fb_loadInvoices:',e.message); return null; }
};

// ══════════════════════════════════════════
// 🚩 تجارب الميزات (Feature Flags / A-B)
// ══════════════════════════════════════════
window.fb_saveFlags = async function(list){
  if(!FB_ON||!db) return;
  try{
    const clean = list.map(c=>Object.fromEntries(Object.entries(c).filter(([k,v])=>v!==undefined)));
    await setDoc(doc(db,'feature_flags','data'),{list:clean,_at:serverTimestamp()});
  }catch(e){ console.warn('fb_saveFlags:',e.message); }
};
window.fb_loadFlags = async function(){
  if(!FB_ON||!db) return null;
  try{
    const snap=await getDoc(doc(db,'feature_flags','data'));
    return snap.exists() ? (snap.data().list||[]) : [];
  }catch(e){ console.warn('fb_loadFlags:',e.message); return null; }
};

// ══════════════════════════════════════════
// 🛒 السلات المتروكة — قراءة تجميعية من cart_drafts
// (كل مسودة تُحفظ أصلاً عبر fb_saveCartDraft لكل جهاز؛ هذه الدالة
// تجلب أحدث المسودات لعرضها في لوحة الإدارة)
// ══════════════════════════════════════════
window.fb_loadRecentCartDrafts = async function(maxN){
  if(!FB_ON||!db) return [];
  try{
    const q = query(collection(db,'cart_drafts'), orderBy('updatedAt','desc'), limit(maxN||50));
    const snap = await getDocs(q);
    const out=[];
    snap.forEach(function(d){
      const data=d.data()||{};
      out.push({ id:d.id, items:data.items||[], meta:data.meta||{}, updatedAt:data.updatedAt&&data.updatedAt.toMillis?data.updatedAt.toMillis():(data.updatedAt||null) });
    });
    return out;
  }catch(e){ console.warn('fb_loadRecentCartDrafts:',e.message); return []; }
};

// ══════════════════════════════════════════
// 👤 CUSTOMERS
// ══════════════════════════════════════════
window.fb_saveCustomer = async function(email, orderData){
  if(!FB_ON||!db||!email) return;
  try{
    const key=email.toLowerCase().replace(/[.#$\[\]]/g,'_');
    const ref=doc(db,'customers',key);
    const snap=await getDoc(ref);
    if(snap.exists()){
      await updateDoc(ref,{
        lastOrder:orderData,
        orderCount:increment(1),
        totalSpent:increment(orderData.price||0),
        _at:serverTimestamp()
      });
    }else{
      await setDoc(ref,{
        email,
        firstOrder:orderData,
        lastOrder:orderData,
        orderCount:1,
        totalSpent:orderData.price||0,
        _createdAt:serverTimestamp(),
        _at:serverTimestamp()
      });
    }
  }catch(e){ console.warn('fb_saveCustomer:',e.message); }
};

window.fb_loadCustomers = async function(){
  if(!FB_ON||!db) return null;
  try{
    const snap=await getDocs(collection(db,'customers'));
    return snap.docs.map(d=>d.data());
  }catch(e){ console.warn('fb_loadCustomers:',e.message); return null; }
};

// ══════════════════════════════════════════
// ⚙️ SETTINGS + AI REPLIES
// ══════════════════════════════════════════
// ══════════════════════════════════════════
// 👮 ADMIN ACCOUNTS — إدارة حسابات المشرفين
// ══════════════════════════════════════════

window.fb_loadAdminAccounts = async function(){
  if(!FB_ON||!db) return null;
  try{
    const snap=await getDoc(doc(db,'settings','admin_accounts'));
    return snap.exists() ? (snap.data().emails||[]) : null;
  }catch(e){ console.warn('fb_loadAdminAccounts:',e.message); return null; }
};

window.fb_saveAdminAccounts = async function(emails){
  if(!FB_ON||!db) return;
  try{
    await setDoc(doc(db,'settings','admin_accounts'),{emails,_at:serverTimestamp()});
  }catch(e){ console.warn('fb_saveAdminAccounts:',e.message); }
};

// ══════════════════════════════════════════
// 🔔 PENDING CHANGES — تعديلات المشرفين بانتظار الموافقة
// ══════════════════════════════════════════

window.fb_submitPendingChange = async function(change) {
  if (!FB_ON || !db) return null;
  try {
    // Filter out undefined values and large image fields to avoid Firestore limits
    const sanitized = {};
    Object.entries(change).forEach(([k, v]) => {
      // Skip undefined, skip large img/codes fields
      if (v === undefined || v === null) return;
      if ((k === 'img' || k.endsWith('_img') || k === 'codes') && typeof v === 'string' && v.length > 1000) return;
      // For before/after objects, also filter the nested img
      if (k === 'before' || k === 'after') {
        sanitized[k] = { ...v };
        delete sanitized[k].img;
        delete sanitized[k].codes;
      } else {
        sanitized[k] = v;
      }
    });
    const ref = await addDoc(collection(db, 'pending_changes'), {
      ...sanitized,
      status: 'pending',      // pending | approved | rejected
      submittedAt: serverTimestamp(),
      submittedBy: change.submittedBy || window._currentAdminEmail || 'unknown'
    });
    return ref.id;
  } catch(e) { console.warn('fb_submitPendingChange:', e.message); return null; }
};

window.fb_loadPendingChanges = async function(statusFilter) {
  if (!FB_ON || !db) return [];
  if (auth && !auth.currentUser) {
    return [];
  }
  try {
    const q = query(collection(db,'pending_changes'), orderBy('submittedAt','desc'));
    const snap = await getDocs(q);
    const all = snap.docs.map(d => ({ _id: d.id, ...d.data() }));
    if (statusFilter) return all.filter(c => c.status === statusFilter);
    return all;
  } catch(e) {
    if (e && (e.code === 'permission-denied' || e.message && e.message.toLowerCase().includes('permission'))) {
      return [];
    }
    console.warn('fb_loadPendingChanges:', e.message);
    return [];
  }
};

window.fb_updatePendingChange = async function(id, status, reviewerNote) {
  if (!FB_ON || !db) return;
  try {
    await updateDoc(doc(db,'pending_changes',id), {
      status,
      reviewedAt: serverTimestamp(),
      reviewedBy: window._currentAdminEmail || 'super_admin',
      reviewerNote: reviewerNote || ''
    });
  } catch(e) { console.warn('fb_updatePendingChange:', e.message); }
};

window.fb_listenPendingChanges = function(cb) {
  if (!FB_ON || !db) { cb([]); return ()=>{}; }
  if (auth && !auth.currentUser) { cb([]); return ()=>{}; }
  const q = query(collection(db,'pending_changes'), orderBy('submittedAt','desc'));
  return onSnapshot(q, snap => {
    cb(snap.docs.map(d => ({ _id: d.id, ...d.data() })));
  }, (error) => {
    if (error && (error.code === 'permission-denied' || error.message && error.message.toLowerCase().includes('permission'))) {
      cb([]);
      return;
    }
    console.warn('fb_listenPendingChanges:', error.message || error);
    cb([]);
  });
};

// ══════════════════════════════════════════
// 🔔 ADMIN NOTIFICATIONS — تنبيهات المسؤول
// ══════════════════════════════════════════
window.fb_sendAdminNotification = async function(notification) {
  if (!FB_ON || !db) return null;
  try {
    const ref = await addDoc(collection(db, 'admin_notifications'), {
      ...notification,
      createdAt: serverTimestamp(),
      read: false
    });
    return ref.id;
  } catch(e) { console.warn('fb_sendAdminNotification:', e.message); return null; }
};

window.fb_loadAdminNotifications = async function(unreadOnly = false) {
  if (!FB_ON || !db) return [];
  try {
    const q = unreadOnly
      ? query(collection(db,'admin_notifications'), where('read','==',false), orderBy('createdAt','desc'))
      : query(collection(db,'admin_notifications'), orderBy('createdAt','desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ _id: d.id, ...d.data() }));
  } catch(e) { console.warn('fb_loadAdminNotifications:', e.message); return []; }
};

window.fb_markNotificationRead = async function(notifId) {
  if (!FB_ON || !db) return;
  try {
    await updateDoc(doc(db,'admin_notifications',notifId), {
      read: true,
      readAt: serverTimestamp()
    });
  } catch(e) { console.warn('fb_markNotificationRead:', e.message); }
};

window.fb_listenAdminNotifications = function(unreadOnly, cb) {
  if (!FB_ON || !db) { cb([]); return ()=>{}; }
  const q = unreadOnly
    ? query(collection(db,'admin_notifications'), where('read','==',false), orderBy('createdAt','desc'))
    : query(collection(db,'admin_notifications'), orderBy('createdAt','desc'), limit(50));
  return onSnapshot(q, snap => {
    cb(snap.docs.map(d => ({ _id: d.id, ...d.data() })));
  }, () => cb([]));
};

// ══════════════════════════════════════════
// ❓ Q&A — أسئلة وأجوبة المنتجات
// ══════════════════════════════════════════
window.fb_saveProductQA = async function(productId, qaList) {
  if (!FB_ON || !db) return;
  try {
    // Clean undefined values
    const clean = (qaList||[]).map(q=>Object.fromEntries(Object.entries(q).filter(([k,v])=>v!==undefined)));
    await setDoc(doc(db,'products',String(productId),'qa','list'), {
      questions: clean,
      _at: serverTimestamp()
    });
  } catch(e) { console.warn('fb_saveProductQA:', e.message); }
};

window.fb_loadProductQA = async function(productId) {
  if (!FB_ON || !db) return [];
  try {
    const snap = await getDoc(doc(db,'products',String(productId),'qa','list'));
    return snap.exists() ? (snap.data().questions || []) : [];
  } catch(e) { console.warn('fb_loadProductQA:', e.message); return []; }
};

// ══════════════════════════════════════════
// ⭐ REVIEWS — حفظ دائم في Firestore
// ══════════════════════════════════════════

window.fb_saveReviews = async function(reviews) {
  if (!FB_ON || !db) return;
  try {
    // Clean undefined values — و🔒 نحذف email/phone: هذا المستند مقروء للعامة وكان يكشف
    // بريد كل مُقيِّم (الواجهة لا تعرضه ولا تعتمد عليه).
    const clean = reviews.map(r=>Object.fromEntries(Object.entries(r).filter(([k,v])=>v!==undefined && k!=='email' && k!=='phone')));
    await setDoc(doc(db,'settings','reviews'), {
      list: JSON.stringify(clean),
      _at: serverTimestamp()
    });
  } catch(e) { console.warn('fb_saveReviews:', e.message); }
};

window.fb_loadReviews = async function() {
  if (!FB_ON || !db) return null;
  try {
    const snap = await getDoc(doc(db,'settings','reviews'));
    if (!snap.exists()) return null;
    const raw = snap.data().list;
    const parsed = raw ? JSON.parse(raw) : null;
    // Remove any undefined values
    if(parsed && Array.isArray(parsed)){
      return parsed.map(r=>Object.fromEntries(Object.entries(r).filter(([k,v])=>v!==undefined)));
    }
    return parsed;
  } catch(e) { console.warn('fb_loadReviews:', e.message); return null; }
};

// ══════════════════════════════════════════
// ❓ Q&A — حفظ دائم في Firestore
// ══════════════════════════════════════════

window.fb_saveQA = async function(qaData) {
  if (!FB_ON || !db) return;
  try {
    // 🔒 المستند عام: نحذف email/phone من كل سؤال/إجابة قبل الحفظ
    const _stripPII = (v)=>JSON.parse(JSON.stringify(v,(k,val)=>(k==='email'||k==='phone')?undefined:val));
    await setDoc(doc(db,'settings','qa'), {
      list: JSON.stringify(_stripPII(qaData)),
      _at: serverTimestamp()
    });
  } catch(e) { console.warn('fb_saveQA:', e.message); }
};

window.fb_loadQA = async function() {
  if (!FB_ON || !db) return null;
  try {
    const snap = await getDoc(doc(db,'settings','qa'));
    if (!snap.exists()) return null;
    const raw = snap.data().list;
    return raw ? JSON.parse(raw) : null;
  } catch(e) { console.warn('fb_loadQA:', e.message); return null; }
};

// ══════════════════════════════════════════
// 🖼️ IMAGES — حفظ دائم في Firestore
// ══════════════════════════════════════════

window.fb_saveImageRecord = async function(imageData) {
  // imageData: { url, context, addedBy, addedAt }
  if (!FB_ON || !db) return null;
  try {
    const ref = await addDoc(collection(db,'saved_images'), {
      ...imageData,
      addedBy: imageData.addedBy || window._currentAdminEmail || 'admin',
      savedAt: serverTimestamp()
    });
    return ref.id;
  } catch(e) { console.warn('fb_saveImageRecord:', e.message); return null; }
};

window.fb_loadImages = async function() {
  if (!FB_ON || !db) return [];
  try {
    const q = query(collection(db,'saved_images'), orderBy('savedAt','desc'));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ _id: d.id, ...d.data() }));
  } catch(e) { console.warn('fb_loadImages:', e.message); return []; }
};

window.fb_saveSettings = async function(data){
  if(!FB_ON||!db) return;
  try{
    // Remove undefined values
    const clean = {};
    Object.entries(data).forEach(([k,v])=>{if(v!==undefined && v!==null) clean[k]=v;});
    await setDoc(doc(db,'settings','store'),{...clean,_at:serverTimestamp()},{merge:true});
  }
  catch(e){ console.warn('fb_saveSettings:',e.message); }
};

// ✅ حفظ الطلبات في Firebase
window.fb_saveOrder = async function(orderData){
  if(!FB_ON||!db) return;
  try{
    const orderId = 'order_' + Date.now() + '_' + Math.random().toString(36).substr(2,6);
    const clean = {...orderData};
    Object.keys(clean).forEach(k=>{if(clean[k]===undefined||clean[k]===null) delete clean[k];});
    await setDoc(doc(db,'orders',orderId), {...clean, _at:serverTimestamp(), orderId});
    return orderId;
  }catch(e){console.warn('[Firebase] fb_saveOrder failed:',e.message);}
};

// ✅ جلب الطلبات من Firebase
window.fb_loadOrders = async function(){
  if(!FB_ON||!db) return null;
  try{
    const snap=await getDocs(collection(db,'orders'));
    if(snap.empty) return [];
    return snap.docs.map(d=>d.data()).sort((a,b)=>(b._at?.toMillis?.()??0)-(a._at?.toMillis?.()??0));
  }catch(e){console.warn('[Firebase] fb_loadOrders failed:',e.message); return null;}
};

window.fb_saveAdminSetting = async function(key, value){
  if(!FB_ON||!db) return;
  try{
    const data = {};
    data[key] = value;
    data['_at'] = serverTimestamp();
    await setDoc(doc(db,'settings','store'), data, {merge:true});
  }catch(e){ console.warn('[Firebase] fb_saveAdminSetting failed:', e.message); }
};

window.fb_loadSettings = async function(){
  if(!FB_ON||!db) return null;
  try{
    const snap=await getDoc(doc(db,'settings','store'));
    return snap.exists() ? snap.data() : null;
  }catch(e){ console.warn('fb_loadSettings:',e.message); return null; }
};

window.fb_saveStats = async function(stats){
  if(!FB_ON||!db) return;
  try{
    const clean = {...stats};
    // Remove undefined values recursively
    if(clean.orders) clean.orders = clean.orders.map(o=>Object.fromEntries(Object.entries(o).filter(([k,v])=>v!==undefined)));
    if(clean.visits) clean.visits = clean.visits.map(v=>Object.fromEntries(Object.entries(v).filter(([k,v])=>v!==undefined)));
    await setDoc(doc(db,'settings','stats'),{data:JSON.stringify(clean),_at:serverTimestamp()},{merge:true});
  }
  catch(e){ console.warn('fb_saveStats:',e.message); }
};

window.fb_loadStats = async function(){
  if(!FB_ON||!db) return null;
  try{
    const snap=await getDoc(doc(db,'settings','stats'));
    if(!snap.exists()) return null;
    const raw=snap.data().data;
    const parsed = raw ? JSON.parse(raw) : null;
    // Clean undefined values
    if(parsed){
      if(parsed.orders) parsed.orders = parsed.orders.map(o=>Object.fromEntries(Object.entries(o).filter(([k,v])=>v!==undefined)));
      if(parsed.visits) parsed.visits = parsed.visits.map(v=>Object.fromEntries(Object.entries(v).filter(([k,v])=>v!==undefined)));
    }
    return parsed;
  }catch(e){ console.warn('fb_loadStats:',e.message); return null; }
};

window.fb_saveXPData = async function(xpData){
  if(!FB_ON||!db) return;
  try{
    // Clean undefined values
    const clean = {};
    Object.entries(xpData).forEach(([k,v])=>{
      if(v!==undefined && v!==null) clean[k] = v;
    });
    await setDoc(doc(db,'settings','xp'),{data:JSON.stringify(clean),_at:serverTimestamp()},{merge:true});
  }
  catch(e){ console.warn('fb_saveXPData:',e.message); }
};

window.fb_loadXPData = async function(){
  if(!FB_ON||!db) return null;
  try{
    const snap=await getDoc(doc(db,'settings','xp'));
    if(!snap.exists()) return null;
    const raw=snap.data().data;
    const parsed = raw ? JSON.parse(raw) : null;
    // Clean undefined values
    if(parsed){
      Object.keys(parsed).forEach(k=>{if(parsed[k]===undefined||parsed[k]===null) delete parsed[k];});
    }
    return parsed;
  }catch(e){ console.warn('fb_loadXPData:',e.message); return null; }
};

// ══════════════════════════════════════════
// ⭐ USER XP DATA — بيانات XP لكل مستخدم
// ══════════════════════════════════════════

// 🔑 مفتاح مستند user_xp:
//  • uid (حساب Firebase) يُستخدم كما هو حرفياً — قواعد Firestore تطابقه مع request.auth.uid.
//    (كان الكود يحوّله لحروف صغيرة فيختلف عن الـ uid المختلط الأحرف، فتُرفض كل كتابات XP بصمت.)
//  • البريد يُعقَّم كالسابق: هذا مستند السيرفر (مكافآت الشراء) والقواعد ترفض كتابته من العميل.
function _nxXpKey(userId){
  const s = String(userId);
  return s.includes('@') ? s.toLowerCase().replace(/[.#$\[\]]/g,'_') : s.replace(/[\/.#$\[\]]/g,'_');
}

window.fb_saveUserXPData = async function(userId, xpData){
  if(!FB_ON||!db||!userId) return;
  try{
    // Clean undefined values
    const clean = {};
    Object.entries(xpData).forEach(([k,v])=>{
      if(v!==undefined && v!==null) clean[k] = v;
    });

    // استخدم userId كمعرف المستند
    const userKey = _nxXpKey(userId);
    await setDoc(doc(db,'user_xp',userKey),{
      ...clean,
      userId: userId,
      _at: serverTimestamp(),
      _updatedAt: serverTimestamp()
    },{merge:true});

  }
  catch(e){ console.warn('fb_saveUserXPData:',e.message); }
};

window.fb_loadUserXPData = async function(userId){
  if(!FB_ON||!db||!userId) return null;
  try{
    const userKey = _nxXpKey(userId);
    const snap = await getDoc(doc(db,'user_xp',userKey));

    if(!snap.exists()) return null;

    const data = snap.data();
    // Clean undefined values
    if(data){
      Object.keys(data).forEach(k=>{
        if(data[k]===undefined||data[k]===null) delete data[k];
      });
    }

    return data;
  }catch(e){
    console.warn('fb_loadUserXPData:',e.message);
    return null;
  }
};

// حفظ بيانات XP للمستخدم الحالي
window.fb_saveCurrentUserXP = async function(xpData){
  const user = window.getUser && window.getUser();
  if(!user) return;

  const userId = user.uid || user.email;
  if(!userId) return;

  await window.fb_saveUserXPData(userId, xpData);
};

// تحميل بيانات XP للمستخدم الحالي
window.fb_loadCurrentUserXP = async function(){
  const user = window.getUser && window.getUser();
  if(!user) return null;

  const userId = user.uid || user.email;
  if(!userId) return null;

  return await window.fb_loadUserXPData(userId);
};

// ══════════════════════════════════════════
// 🏆 LEADERBOARD — لوحة الصدارة
// ══════════════════════════════════════════

window.fb_saveLeaderboard = async function(leaderboardData){
  if(!FB_ON||!db) return;
  try{
    // Clean undefined values
    const clean = leaderboardData.map(entry =>
      Object.fromEntries(Object.entries(entry).filter(([k,v])=>v!==undefined && v!==null))
    );

    await setDoc(doc(db,'leaderboard','global'),{
      data: JSON.stringify(clean),
      _at: serverTimestamp(),
      _updatedAt: serverTimestamp()
    },{merge:true});

  }
  catch(e){ console.warn('fb_saveLeaderboard:',e.message); }
};

window.fb_loadLeaderboard = async function(limit = 100){
  if(!FB_ON||!db) return [];
  try{
    const snap = await getDoc(doc(db,'leaderboard','global'));
    if(!snap.exists()) return [];

    const raw = snap.data().data;
    const parsed = raw ? JSON.parse(raw) : [];

    // Clean undefined values and sort by XP
    const clean = parsed
      .filter(entry => entry && entry.xp !== undefined)
      .sort((a, b) => (b.xp || 0) - (a.xp || 0))
      .slice(0, limit);

    return clean;
  }catch(e){
    console.warn('fb_loadLeaderboard:',e.message);
    return [];
  }
};

// ══════════════════════════════════════════
// 📊 XP ANALYTICS — تحليلات النظام
// ══════════════════════════════════════════

window.fb_saveXPAnalytics = async function(analyticsData){
  if(!FB_ON||!db) return;
  try{
    // Clean undefined values
    const clean = {};
    Object.entries(analyticsData).forEach(([k,v])=>{
      if(v!==undefined && v!==null) clean[k] = v;
    });

    await setDoc(doc(db,'xp_analytics','global'),{
      ...clean,
      _at: serverTimestamp(),
      _updatedAt: serverTimestamp()
    },{merge:true});

  }
  catch(e){ console.warn('fb_saveXPAnalytics:',e.message); }
};

window.fb_loadXPAnalytics = async function(){
  if(!FB_ON||!db) return null;
  try{
    const snap = await getDoc(doc(db,'xp_analytics','global'));
    if(!snap.exists()) return null;

    const data = snap.data();
    // Clean undefined values
    if(data){
      Object.keys(data).forEach(k=>{
        if(data[k]===undefined||data[k]===null) delete data[k];
      });
    }

    return data;
  }catch(e){
    console.warn('fb_loadXPAnalytics:',e.message);
    return null;
  }
};

// ════════════════════════════════════════
// Google Sign-in
// ════════════════════════════════════════
window.fb_signInWithGoogle = async function(){
  if(!window.auth || !window.GoogleAuthProvider || !window.signInWithPopup){
    console.warn('Firebase Auth not ready for Google Sign-in');
    return null;
  }
  try{
    const provider = new window.GoogleAuthProvider();
    provider.addScope('profile');
    provider.addScope('email');
    const result = await window.signInWithPopup(window.auth, provider);
    return result.user;
  }catch(e){
    console.error('Google Sign-in failed:', e.message);
    return null;
  }
};

window.fb_signOut = async function(){
  if(!window.auth || !window.signOut){
    console.warn('Firebase Auth not ready for Sign-out');
    return;
  }
  try{
    await window.signOut(window.auth);
  }catch(e){
    console.error('Sign-out failed:', e.message);
  }
};

// ════════════════════════════════════════
// 📱 Phone Number Sign-in (SMS OTP)
// ════════════════════════════════════════
window._fbConfirmationResult = null;

window.fb_initRecaptcha = function(containerId){
  if(!window.auth || !window.RecaptchaVerifier) return null;
  try{
    // إعادة استخدام نفس verifier إن كان موجوداً لتفادي أخطاء إعادة الإنشاء
    if(window._fbRecaptchaVerifier){
      try{ window._fbRecaptchaVerifier.clear(); }catch(e){}
      window._fbRecaptchaVerifier = null;
    }
    window._fbRecaptchaVerifier = new window.RecaptchaVerifier(window.auth, containerId, {
      size: 'invisible'
    });
    return window._fbRecaptchaVerifier;
  }catch(e){
    console.error('fb_initRecaptcha:', e.message);
    return null;
  }
};

// phoneNumber يجب أن يكون بصيغة دولية كاملة مثل: +97333507769
window.fb_sendPhoneOTP = async function(phoneNumber, recaptchaContainerId){
  if(!window.auth || !window.signInWithPhoneNumber){
    return { ok:false, error:'الخدمة غير متاحة حالياً' };
  }
  try{
    const verifier = window.fb_initRecaptcha(recaptchaContainerId);
    if(!verifier) return { ok:false, error:'تعذّر تجهيز التحقق الأمني' };
    const confirmationResult = await window.signInWithPhoneNumber(window.auth, phoneNumber, verifier);
    window._fbConfirmationResult = confirmationResult;
    return { ok:true };
  }catch(e){
    console.error('fb_sendPhoneOTP:', e.message);
    let msg = 'تعذّر إرسال رمز التحقق. تأكد من الرقم وحاول مجدداً';
    if(e.code === 'auth/invalid-phone-number') msg = 'رقم الهاتف غير صحيح';
    else if(e.code === 'auth/too-many-requests') msg = 'محاولات كثيرة جداً، حاول لاحقاً';
    else if(e.code === 'auth/quota-exceeded') msg = 'تم تجاوز حد الرسائل، حاول لاحقاً';
    // ⚠️ تسجيل الدخول برقم الهاتف (SMS) يتطلب تفعيل خطة Blaze على مشروع Firebase
    // — هذا إعداد بلوحة تحكم Firebase نفسها، مو خطأ بالكود. الرسالة هنا للعميل
    // فقط ("الخدمة غير متاحة")، والتفاصيل الحقيقية بالكونسول لأحمد ليتابعها.
    else if(e.code === 'auth/billing-not-enabled') msg = 'تسجيل الدخول برقم الهاتف غير متاح حالياً، جرّب البريد الإلكتروني أو تواصل معنا';
    else if(e.code === 'auth/captcha-check-failed') msg = 'تعذّر التحقق الأمني، حدّث الصفحة وحاول مجدداً';
    return { ok:false, error:msg };
  }
};

window.fb_verifyPhoneOTP = async function(code){
  if(!window._fbConfirmationResult){
    return { ok:false, error:'يجب إرسال رمز التحقق أولاً' };
  }
  try{
    const result = await window._fbConfirmationResult.confirm(code);
    window._fbConfirmationResult = null;
    return { ok:true, user: result.user };
  }catch(e){
    console.error('fb_verifyPhoneOTP:', e.message);
    let msg = 'رمز التحقق غير صحيح';
    if(e.code === 'auth/code-expired') msg = 'انتهت صلاحية الرمز، أرسل رمزاً جديداً';
    return { ok:false, error:msg };
  }
};

// ════════════════════════════════════════
// 🔗 ربط رقم هاتف مُوثَّق (OTP حقيقي) بالحساب الحالي المسجَّل دخوله
// ────────────────────────────────────────
// ⚠️ مختلفة عن fb_sendPhoneOTP/fb_verifyPhoneOTP أعلاه: تلك مخصّصة لتسجيل
// دخول جديد بالكامل برقم الهاتف (signInWithPhoneNumber) — لو استخدمناها
// لعميل مسجّل دخول أصلاً بجوجل/بريده، كانت تُخرِجه من حسابه الحالي وتسجّله
// بحساب منفصل (جديد أو حساب هاتف قديم موجود)! هذي الدوال تستخدم بدلها
// PhoneAuthProvider + linkWithCredential اللي "تربط" رقم الهاتف كطريقة
// تحقق إضافية بنفس حسابه الحالي بدون التأثير على جلسته إطلاقاً.
//
// ⚠️ نفس متطلبات fb_sendPhoneOTP بالضبط: يحتاج خطة Firebase Blaze مفعّلة
// (رسائل SMS مدفوعة من Google) — بدونها يرجع نفس خطأ auth/billing-not-enabled.
// ════════════════════════════════════════
window._fbLinkVerificationId = null;

window.fb_linkPhoneStart = async function(phoneNumber, recaptchaContainerId){
  if(!window.auth?.currentUser){
    return { ok:false, error:'لازم تسجّل دخول أولاً' };
  }
  if(!window.PhoneAuthProvider){
    return { ok:false, error:'الخدمة غير متاحة حالياً' };
  }
  try{
    const verifier = window.fb_initRecaptcha(recaptchaContainerId);
    if(!verifier) return { ok:false, error:'تعذّر تجهيز التحقق الأمني' };
    const provider = new window.PhoneAuthProvider(window.auth);
    const verificationId = await provider.verifyPhoneNumber(phoneNumber, verifier);
    window._fbLinkVerificationId = verificationId;
    return { ok:true };
  }catch(e){
    console.error('fb_linkPhoneStart:', e.message);
    let msg = 'تعذّر إرسال رمز التحقق. تأكد من الرقم وحاول مجدداً';
    if(e.code === 'auth/invalid-phone-number') msg = 'رقم الهاتف غير صحيح';
    else if(e.code === 'auth/too-many-requests') msg = 'محاولات كثيرة جداً، حاول لاحقاً';
    else if(e.code === 'auth/quota-exceeded') msg = 'تم تجاوز حد الرسائل، حاول لاحقاً';
    else if(e.code === 'auth/billing-not-enabled') msg = 'توثيق رقم الهاتف غير متاح حالياً، تواصل معنا';
    else if(e.code === 'auth/captcha-check-failed') msg = 'تعذّر التحقق الأمني، حدّث الصفحة وحاول مجدداً';
    else if(e.code === 'auth/credential-already-in-use' || e.code === 'auth/account-exists-with-different-credential')
      msg = 'هذا الرقم مربوط بحساب آخر فعلاً';
    return { ok:false, error:msg };
  }
};

window.fb_linkPhoneConfirm = async function(code){
  if(!window._fbLinkVerificationId){
    return { ok:false, error:'يجب إرسال رمز التحقق أولاً' };
  }
  if(!window.auth?.currentUser){
    return { ok:false, error:'انتهت الجلسة، سجّل دخول من جديد' };
  }
  try{
    const credential = window.PhoneAuthProvider.credential(window._fbLinkVerificationId, code);
    const result = await window.linkWithCredential(window.auth.currentUser, credential);
    window._fbLinkVerificationId = null;
    return { ok:true, phoneNumber: result.user.phoneNumber };
  }catch(e){
    console.error('fb_linkPhoneConfirm:', e.message);
    let msg = 'رمز التحقق غير صحيح';
    if(e.code === 'auth/code-expired') msg = 'انتهت صلاحية الرمز، أرسل رمزاً جديداً';
    else if(e.code === 'auth/credential-already-in-use') msg = 'هذا الرقم مربوط بحساب آخر فعلاً';
    else if(e.code === 'auth/provider-already-linked') msg = 'عندك رقم هاتف موثّق مسبقاً — احذفه أولاً لو تبي تغيّره';
    return { ok:false, error:msg };
  }
};

// إزالة ربط الهاتف الموثّق من الحساب الحالي (قبل ربط رقم جديد مثلاً)
window.fb_unlinkPhone = async function(){
  if(!window.auth?.currentUser) return { ok:false, error:'لازم تسجّل دخول أولاً' };
  try{
    await window.unlink(window.auth.currentUser, 'phone');
    return { ok:true };
  }catch(e){
    console.error('fb_unlinkPhone:', e.message);
    return { ok:false, error:e.message };
  }
};

// ════════════════════════════════════════
// 💬 توثيق رقم الهاتف عبر واتساب — بديل مجاني بالكامل بدل SMS المدفوعة
// ────────────────────────────────────────
// العميل يطلب توثيق رقمه → نولّد كود عشوائي ونحفظه بـ "phone_verifications/{uid}"
// بحالة pending → العميل يرسل الكود فعلياً لواتساب المتجر (يثبت وصوله للرقم) →
// الأدمن يشوف الطلب بلوحة الإدارة، يتحقق من واتسابه، يضغط "تأكيد" → يتفعّل
// phoneVerified على حساب العميل تلقائياً (real-time، بدون ما يحتاج يحدّث الصفحة).
// ════════════════════════════════════════
function _genVerifyCode(){ return String(Math.floor(100000 + Math.random()*900000)); }

window.fb_requestWhatsAppPhoneVerification = async function(phone){
  if(!window.auth?.currentUser) return { ok:false, error:'لازم تسجّل دخول أولاً' };
  if(!db) return { ok:false, error:'الخدمة غير متاحة حالياً' };
  const uid = window.auth.currentUser.uid;
  const code = _genVerifyCode();
  try{
    await setDoc(doc(db,'phone_verifications',uid), {
      uid, email: window.auth.currentUser.email || '', phone, code,
      status: 'pending', requestedAt: serverTimestamp(),
    });
    return { ok:true, code };
  }catch(e){
    console.error('fb_requestWhatsAppPhoneVerification:', e.message);
    return { ok:false, error:'تعذّر إرسال طلب التوثيق، حاول مجدداً' };
  }
};

// استماع فوري لحالة طلب توثيق العميل الحالي (pending/confirmed/rejected) —
// يخلي شارة "موثّق" تظهر تلقائياً فور ما الأدمن يأكّد، بدون ما يحدّث الصفحة
window.fb_listenPhoneVerification = function(cb){
  if(!window.auth?.currentUser || !db) return null;
  const uid = window.auth.currentUser.uid;
  return onSnapshot(doc(db,'phone_verifications',uid), snap=>{
    cb(snap.exists() ? snap.data() : null);
  }, err=>console.warn('fb_listenPhoneVerification:', err.message));
};

// ── جانب الإدارة ──
window.fb_adminListPendingPhoneVerifications = async function(){
  if(!db) return [];
  try{
    const q = query(collection(db,'phone_verifications'), where('status','==','pending'), orderBy('requestedAt','desc'));
    const snap = await getDocs(q);
    return snap.docs.map(d=>({ id:d.id, ...d.data() }));
  }catch(e){ console.warn('fb_adminListPendingPhoneVerifications:', e.message); return []; }
};

window.fb_adminConfirmPhoneVerification = async function(uid, phone){
  if(!db) return { ok:false, error:'الخدمة غير متاحة' };
  try{
    await updateDoc(doc(db,'phone_verifications',uid), { status:'confirmed', confirmedAt: serverTimestamp() });
    await setDoc(doc(db,'users',uid), { phone, phoneVerified:true, phoneVerifiedVia:'whatsapp', updatedAt: Date.now() }, {merge:true});
    return { ok:true };
  }catch(e){ console.warn('fb_adminConfirmPhoneVerification:', e.message); return { ok:false, error:e.message }; }
};

window.fb_adminRejectPhoneVerification = async function(uid){
  if(!db) return { ok:false, error:'الخدمة غير متاحة' };
  try{
    await updateDoc(doc(db,'phone_verifications',uid), { status:'rejected' });
    return { ok:true };
  }catch(e){ console.warn('fb_adminRejectPhoneVerification:', e.message); return { ok:false, error:e.message }; }
};

window.fb_loadAllSettings = async function(){
  if(!FB_ON||!db) return; 
  try{
    const docRef = doc(db,'settings','store');
    const snap = await getDoc(docRef);
    if(!snap.exists()) return;
    const data = snap.data();
    const settings = {
      nextor_email_cfg: 'nextor_email_cfg',
      nextor_flash: 'nextor_flash',
      nextor_daily_deals_v1: 'nextor_daily_deals_v1',
      nextor_upsell_cfg: 'nextor_upsell_cfg',
      nextor_stripe_pk: 'nextor_stripe_pk',
      nx_progress_bar: 'nx_progress_bar',
      nx_catbar: 'nx_catbar',
      nx_fx_settings: 'nx_fx_settings',
      nx_card_min_w: 'nx_card_min_w',
      nextor_ramadan_banner: 'nextor_ramadan_banner',
      nextor_reviews_v1: 'nextor_reviews_v1',
      nextor_timers_v1: 'nextor_timers_v1',
      nextor_waitlist: 'nextor_waitlist',
      nextor_review_queue: 'nextor_review_queue',
      nx_recaptcha: 'nx_recaptcha',
    };
    Object.entries(settings).forEach(([fbKey, lsKey])=>{
      if(data[fbKey] !== undefined){
        try{ NxStore.setItem(lsKey, data[fbKey]);}catch(e){}
      }
    });
    // Additional syncs
    // ✅ إصلاح: لا تُلغِ التقييمات المحلية إذا Firebase رجع فارغاً
    // ✅ تحميل صلاحيات المشرفين
    const adminPerms = await window.fb_loadAdminPermissions();
    if(adminPerms){
      try{ NxStore.setItem('nx_admin_permissions', JSON.stringify(adminPerms)); }catch(e){}
    }
    const adminMeta = await window.fb_loadAdminMeta();
    if(adminMeta){
      try{ NxStore.setItem('nx_admin_meta', JSON.stringify(adminMeta)); }catch(e){}
    }

    // ✅ تحميل سجل العمليات وإشعارات المالك
    const auditLog = await window.fb_loadAdminAuditLog();
    if(auditLog && Array.isArray(auditLog)){
      try{ NxStore.setItem('nx_admin_audit_log', JSON.stringify(auditLog)); }catch(e){}
    }
    const ownerNotifs = await window.fb_loadOwnerNotifs();
    if(ownerNotifs && Array.isArray(ownerNotifs)){
      try{ NxStore.setItem('nx_owner_notifs', JSON.stringify(ownerNotifs)); }catch(e){}
      if(typeof window._updateOwnerNotifBadge==='function') setTimeout(window._updateOwnerNotifBadge, 200);
    }

    const reviews = await window.fb_loadReviews();
    if(reviews && Array.isArray(reviews) && reviews.length > 0){
      window.userReviews = reviews;
      window.saveReviews && window.saveReviews();
      // أعد رسم التقييمات بعد التحميل من Firebase
      if(typeof window.renderUserReviews === 'function') window.renderUserReviews();
      if(typeof window.initRevSlider === 'function') setTimeout(window.initRevSlider, 100);
    }
    const stats = await window.fb_loadStats(); if(stats){ window.storeStats = stats; window.saveStats && window.saveStats(); }
    const coupons = await window.fb_loadCoupons(); if(coupons){ window.discountCodes = coupons; window.saveCoupons && window.saveCoupons(); }
    const xp = await window.fb_loadXPData(); if(xp){ window._xpData = xp; window._saveXPData && window._saveXPData(xp); }

    // ✅ تحميل العروض المجمعة
    const bundles = await window.fb_loadBundles();
    if(bundles && Array.isArray(bundles) && window.BUNDLES){
      window.BUNDLES.splice(0, window.BUNDLES.length, ...bundles);
      if(typeof window.renderBundles === 'function') window.renderBundles();
    }

    // ✅ تحميل بيانات المشرفين
    const modData = await window.fb_loadAllModData();
    if(modData){
      if(modData.permissions) try{ NxStore.setItem('nx_admin_permissions', JSON.stringify(modData.permissions)); }catch(e){}
      if(modData.meta)        try{ NxStore.setItem('nx_admin_meta',        JSON.stringify(modData.meta));        }catch(e){}
      if(modData.list) {
        const savedList = Array.isArray(modData.list)
          ? modData.list.map(e => String(e).toLowerCase())
          : [];
        const mergedList = Array.from(new Set([SUPER_ADMIN].concat(savedList.filter(e => e && e !== SUPER_ADMIN))));
        try{ NxStore.setItem('nx_admin_list', JSON.stringify(mergedList)); }catch(e){}
        window._adminEmails = mergedList;
      }
    }

    // ✅ تحميل كوبونات الخصم الإضافية
    const promoCodes = await window.fb_loadPromoCodes();
    if(promoCodes && typeof promoCodes === 'object' && window.discountCodes){
      Object.assign(window.discountCodes, promoCodes);
    }

    // ✅ تحميل إعدادات المتجر
    const storeSettings = await window.fb_loadStoreSettings();
    if(storeSettings){
      Object.entries(storeSettings).forEach(([k,v]) => {
        if(k !== '_at' && v !== undefined) try{ NxStore.setItem(k, String(v)); }catch(e){}
      });
    }

  }catch(e){ console.warn('fb_loadAllSettings:', e.message); }
};


window.fb_saveAiReplies = async function(replies){
  if(!FB_ON||!db) return;
  try{ await setDoc(doc(db,'settings','ai_replies'),{list:replies,_at:serverTimestamp()}); }
  catch(e){ console.warn('fb_saveAiReplies:',e.message); }
};

window.fb_loadAiReplies = async function(){
  if(!FB_ON||!db) return null;
  try{
    const snap=await getDoc(doc(db,'settings','ai_replies'));
    return snap.exists() ? (snap.data().list||[]) : null;
  }catch(e){ console.warn('fb_loadAiReplies:',e.message); return null; }
};


// ══════════════════════════════════════════
// ✅ ADMIN PERMISSIONS & USERS — Firebase Sync
// ══════════════════════════════════════════

// حفظ صلاحيات المشرفين
window.fb_saveAdminPermissions = async function(permissions) {
  if(!FB_ON) return;
  try {
    await setDoc(doc(db, 'settings', 'admin_permissions'), { data: permissions, updatedAt: Date.now() });
  } catch(e) { console.warn('fb_saveAdminPermissions:', e.message); }
};

// تحميل صلاحيات المشرفين
window.fb_loadAdminPermissions = async function() {
  if(!FB_ON) return null;
  try {
    const snap = await getDoc(doc(db, 'settings', 'admin_permissions'));
    return snap.exists() ? snap.data().data : null;
  } catch(e) { console.warn('fb_loadAdminPermissions:', e.message); return null; }
};

// حفظ قائمة المشرفين
window.fb_saveAdminMeta = async function(meta) {
  if(!FB_ON) return;
  try {
    await setDoc(doc(db, 'settings', 'admin_meta'), { data: meta, updatedAt: Date.now() });
  } catch(e) { console.warn('fb_saveAdminMeta:', e.message); }
};

// تحميل meta المشرفين
window.fb_loadAdminMeta = async function() {
  if(!FB_ON) return null;
  try {
    const snap = await getDoc(doc(db, 'settings', 'admin_meta'));
    return snap.exists() ? snap.data().data : null;
  } catch(e) { console.warn('fb_loadAdminMeta:', e.message); return null; }
};

// ══════════════════════════════════════════
// 📜 سجل العمليات (Audit Log) — حفظ/تحميل
// ══════════════════════════════════════════
window.fb_saveAdminAuditLog = async function(log) {
  if(!FB_ON) return;
  try {
    await setDoc(doc(db, 'settings', 'admin_audit_log'), { data: log, updatedAt: Date.now() });
  } catch(e) { console.warn('fb_saveAdminAuditLog:', e.message); }
};
window.fb_loadAdminAuditLog = async function() {
  if(!FB_ON) return null;
  try {
    const snap = await getDoc(doc(db, 'settings', 'admin_audit_log'));
    return snap.exists() ? snap.data().data : null;
  } catch(e) { console.warn('fb_loadAdminAuditLog:', e.message); return null; }
};

// ══════════════════════════════════════════
// 🔔 إشعارات المالك — حفظ/تحميل
// ══════════════════════════════════════════
window.fb_saveOwnerNotifs = async function(notifs) {
  if(!FB_ON) return;
  try {
    await setDoc(doc(db, 'settings', 'owner_notifs'), { data: notifs, updatedAt: Date.now() });
  } catch(e) { console.warn('fb_saveOwnerNotifs:', e.message); }
};
window.fb_loadOwnerNotifs = async function() {
  if(!FB_ON) return null;
  try {
    const snap = await getDoc(doc(db, 'settings', 'owner_notifs'));
    return snap.exists() ? snap.data().data : null;
  } catch(e) { console.warn('fb_loadOwnerNotifs:', e.message); return null; }
};

// حفظ حسابات المستخدمين
window.fb_saveUsers = async function(users) {
  if(!FB_ON) return;
  try {
    // Save each user separately to avoid large document limits
    for (const [email, userData] of Object.entries(users)) {
      const safeKey = email.replace(/[.@]/g, '_');
      await setDoc(doc(db, 'users', safeKey), { ...userData, email, updatedAt: Date.now() });
    }
  } catch(e) { console.warn('fb_saveUsers:', e.message); }
};

// تحميل حسابات المستخدمين
window.fb_loadUsers = async function() {
  if(!FB_ON) return null;
  try {
    const { getDocs, collection: col } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js');
    const snap = await getDocs(col(db, 'users'));
    if (snap.empty) return null;
    const users = {};
    snap.forEach(d => {
      const data = d.data();
      if (data.email) users[data.email] = data;
    });
    return Object.keys(users).length ? users : null;
  } catch(e) { console.warn('fb_loadUsers:', e.message); return null; }
};

// حفظ XP يومي
window.fb_saveDailyLogin = async function(email, date, xpGained) {
  if(!FB_ON || !email) return;
  try {
    const safeKey = email.replace(/[.@]/g, '_');
    await setDoc(doc(db, 'daily_logins', safeKey + '_' + date), {
      email, date, xpGained, ts: Date.now()
    });
  } catch(e) { console.warn('fb_saveDailyLogin:', e.message); }
};

// حفظ Benefit sessions
window.fb_saveBenefitSession = async function(session) {
  if(!FB_ON || !session.ref) return;
  try {
    await setDoc(doc(db, 'benefit_sessions', session.ref), { ...session, updatedAt: Date.now() });
  } catch(e) { console.warn('fb_saveBenefitSession:', e.message); }
};

// تحميل Benefit sessions للبحث
window.fb_loadBenefitSession = async function(ref) {
  if(!FB_ON || !ref) return null;
  try {
    const snap = await getDoc(doc(db, 'benefit_sessions', ref));
    return snap.exists() ? snap.data() : null;
  } catch(e) { console.warn('fb_loadBenefitSession:', e.message); return null; }
};

// ══════════════════════════════════════════
// ✓ PRODUCT VERIFICATION — التحقق من المنتج
// ══════════════════════════════════════════

window.fb_updateProductVerification = async function(productId, isVerified) {
  if (!FB_ON || !db) return;
  try {
    await updateDoc(doc(db,'products',String(productId)), {
      verified: isVerified,
      verifiedAt: isVerified ? serverTimestamp() : null
    });
  } catch(e) { console.warn('fb_updateProductVerification:', e.message); }
};

window.fb_getProductVerification = async function(productId) {
  if (!FB_ON || !db) return false;
  try {
    const snap = await getDoc(doc(db,'products',String(productId)));
    return snap.exists() ? (snap.data().verified || false) : false;
  } catch(e) { console.warn('fb_getProductVerification:', e.message); return false; }
};

window.fb_listenProductVerification = function(productId, callback) {
  if (!FB_ON || !db) return ()=>{};
  try {
    return onSnapshot(doc(db,'products',String(productId)), function(snap) {
      if (snap.exists()) {
        callback(snap.data().verified || false);
      }
    }, function(e) { console.warn('fb_listenProductVerification:', e.message); });
  } catch(e) { console.warn('fb_listenProductVerification:', e.message); return ()=>{}; }
};


// ══════════════════════════════════════════
// 🔐 AUTH — Email + Google
// ══════════════════════════════════════════
window.fb_adminLogin = async function(email, password){
  if(!auth) return {error:'Firebase not configured'};
  try{
    const cred=await signInWithEmailAndPassword(auth,email,password);
    if(!window.fb_isAdmin(cred.user)){await signOut(auth);return {error:'غير مصرح لك'};}
    return {user:cred.user};
  }catch(e){ return {error:e.message}; }
};

// Google Login — popup على desktop، redirect على موبايل
window.fb_googleLogin = async function(){
  if(!auth) return {error:'Firebase not configured'};
  try{
    const provider=new GoogleAuthProvider();
    provider.addScope('email');
    provider.addScope('profile');
    const isMobile=/iPhone|Android|iPad/i.test(navigator.userAgent);
    if(isMobile){
      await signInWithRedirect(auth, provider);
      return {pending:true}; // الصفحة ستُعاد تحميلها
    }else{
      const result=await signInWithPopup(auth, provider);
      window._fbUser=result.user;
      return {user:result.user};
    }
  }catch(e){
    // إذا فشل popup جرّب redirect
    if(e.code==='auth/popup-blocked'||e.code==='auth/popup-closed-by-user'){
      const provider=new GoogleAuthProvider();
      await signInWithRedirect(auth, provider);
      return {pending:true};
    }
    return {error:e.message};
  }
};

window.fb_adminLogout = async function(){
  if(!auth) return;
  try{ await signOut(auth); }catch(e){}
};

window.fb_checkAdminSession = function(onAuth, onNotAuth){
  if(!auth){ onNotAuth(); return; }
  return onAuthStateChanged(auth, function(user){
    if(user && window.fb_isAdmin(user)){ window._fbUser=user; onAuth(user); }
    else { onNotAuth(); }
  });
};
window.fb_onAuthChange = function(cb){
  if(!auth){ cb(null); return ()=>{}; }
  return onAuthStateChanged(auth,cb);
};

// ══════════════════════════════════════════
// 🔗 HOOKS — ربط Firebase بالدوال الموجودة
// ══════════════════════════════════════════

// ① saveToStorage → sync products (hook installed after DOM ready)
function _installSaveHooks(){
  // saveToStorage hook
  const _orig_sto = window.saveToStorage;
  window.saveToStorage = function(){
    if(typeof _orig_sto==='function') _orig_sto();
    // _fbSyncProducts handles queuing automatically
    if(typeof window._fbSyncProducts==='function') window._fbSyncProducts();
  };

  // saveCoupons hook  
  const _orig_cpn = window.saveCoupons;
  window.saveCoupons = function(){
    if(typeof _orig_cpn==='function') _orig_cpn();
    if(FB_ON && window.discountCodes){
      window.fb_saveCoupons(window.discountCodes).catch(()=>{});
    }
  };
}

// Install hooks immediately (firebase.js module runs after data.js + shared.js)
_installSaveHooks();

// Direct Firebase sync - called even when localStorage fails
window._fbSyncProducts = function(){
  try{
    if(!FB_ON) return;
    const doSave = function(){
      if(window.products && window.products.length){
        window.fb_saveAllProducts(window.products).catch(e=>{
          console.warn('[Firebase] save products failed:', e.message);
        });
      }
    };
    if(window._fbReady){
      doSave();
    } else {
      // Queue for when Firebase is ready
      if(!window._fbSaveQueue) window._fbSaveQueue = [];
      window._fbSaveQueue.push(doSave);
    }
  }catch(e){}
};

// ③ completeOrder hook (called from shared.js)
window._fb_onOrderComplete = async function(order){
  if(!FB_ON) return;
  try{
    // حفظ الطلب
    const fbId=await window.fb_saveOrder(order);
    if(fbId) order._fbId=fbId;
    // استهلاك كود
    if(order.productId){
      const code=await window.fb_consumeCode(String(order.productId),order.id);
      if(code){
        window._lastRedeemCode=code;
        ['co-suc-code','co-suc-code-big'].forEach(function(id){var el=document.getElementById(id);if(el)el.textContent=code;});
        ['co-suc-code-card','co-suc-code-row'].forEach(function(id){var el=document.getElementById(id);if(el)el.style.display=id.includes('card')?'block':'flex';});
      }
    }
    // حفظ العميل
    if(order.email){
      await window.fb_saveCustomer(order.email,{
        orderId:order.id, product:order.product,
        price:order.finalPrice, date:order.date
      });
    }
    // إشعار الإدارة
    if(typeof notifyAdminNewOrder === 'function'){
      notifyAdminNewOrder(order);
    }
    // إشعار واتساب (placeholder)
    sendWhatsAppNotification(order);
  }catch(e){ console.warn('_fb_onOrderComplete:',e.message); }
};

// إشعار واتساب (placeholder)
function sendWhatsAppNotification(order){
  // For now, just log. In production, integrate with WhatsApp Business API
  // Example: Open WhatsApp with message
  // const message = `طلب جديد: ${order.product} - $${order.finalPrice}`;
  // window.open(`https://wa.me/97333507769?text=${encodeURIComponent(message)}`, '_blank');
}

// ④ updateOrderStatus → sync
const _orig_uos = window.updateOrderStatus;
if(typeof _orig_uos==='function'){
  window.updateOrderStatus = function(orderId, newStatus){
    const order=(window.storeStats?.orders||[]).find(o=>String(o.id)===String(orderId));
    _orig_uos(orderId, newStatus);
    if(order?._fbId){
      window.fb_updateOrderStatus(order._fbId, newStatus).catch(()=>{});
    }
  };
}

// ══════════════════════════════════════════
// 🚀 INIT — load data from Firebase on startup
// ══════════════════════════════════════════

// ══════════════════════════════════════════
// 🔄 SYNC ALL ADMIN SETTINGS TO FIREBASE
// ══════════════════════════════════════════
window.fb_syncAllSettings = async function(){
  if(!FB_ON || !db) return;
  // If Firebase not ready yet, queue it
  if(!window._fbReady){
    if(!window._fbSaveQueue) window._fbSaveQueue = [];
    window._fbSaveQueue.push(()=>window.fb_syncAllSettings());
    return;
  }
  try{
    const data = {};
    // Collect all admin settings from localStorage
    const keys = [
      'nextor_email_cfg',
      'nextor_flash',
      'nextor_daily_deals_v1',
      'nextor_upsell_cfg',
      'nextor_stripe_pk',
      'nx_progress_bar',
      'nx_catbar',
      'nx_fx_settings',
      'nx_card_min_w',
      'nextor_ramadan_banner',
      'nextor_reviews_v1',
      'nextor_timers_v1',
      'nextor_waitlist',
      'nextor_review_queue',
      'nx_recaptcha',
    ];
    keys.forEach(k => {
      try{
        const v = NxStore.getItem(k);
        if(v !== null) data[k.replace(/[^a-zA-Z0-9_]/g,'_')] = v;
      }catch(e){}
    });
    await window.fb_saveSettings(data);
  }catch(e){ console.warn('[Firebase] syncAllSettings:', e.message); }
};

// Load all synced settings from Firebase and apply to localStorage
window.fb_loadAllSettings = async function(){
  if(!FB_ON || !db) return;
  try{
    const snap = await getDoc(doc(db,'settings','store'));
    if(!snap.exists()) return;
    const data = snap.data();
    const keyMap = {
      'nextor_email_cfg': 'nextor_email_cfg',
      'nextor_flash': 'nextor_flash',
      'nextor_daily_deals_v1': 'nextor_daily_deals_v1',
      'nextor_upsell_cfg': 'nextor_upsell_cfg',
      'nextor_stripe_pk': 'nextor_stripe_pk',
      'nx_progress_bar': 'nx_progress_bar',
      'nx_catbar': 'nx_catbar',
      'nx_fx_settings': 'nx_fx_settings',
      'nx_card_min_w': 'nx_card_min_w',
      'nextor_ramadan_banner': 'nextor_ramadan_banner',
      'nextor_reviews_v1': 'nextor_reviews_v1',
      'nextor_timers_v1': 'nextor_timers_v1',
      'nextor_waitlist': 'nextor_waitlist',
      'nextor_review_queue': 'nextor_review_queue',
      'nx_recaptcha': 'nx_recaptcha',
    };
    Object.entries(keyMap).forEach(([k, lsKey]) => {
      const sanitizedKey = lsKey.replace(/[^a-zA-Z0-9_]/g,'_');
      if(data[sanitizedKey] !== undefined){
        try{ NxStore.setItem(lsKey, data[sanitizedKey]); }catch(e){}
      }
    });
  }catch(e){ console.warn('[Firebase] loadAllSettings:', e.message); }
};

(async function fbInit(){
  if(!FB_ON){ return; }

  // Handle Google redirect result (after mobile sign-in)
  try{
    const result=await getRedirectResult(auth);
    if(result?.user){
      window._fbUser=result.user;
      if(typeof window.onGoogleLoginSuccess==='function') window.onGoogleLoginSuccess(result.user);
    }
  }catch(e){ console.warn('getRedirectResult:',e.message); }

  // ① Load products
  try{
    // 🗑️ جلب قائمة المنتجات المحذوفة من Firebase ودمجها مع القائمة المحلية
    // يضمن أن أي حذف من جهاز آخر/المتصفح ينطبق هنا أيضاً ولا تعود المنتجات
    let deletedIds = (typeof window.getDeletedIds==='function') ? window.getDeletedIds() : [];
    try{
      const fbDeleted = await window.fb_loadDeletedIds();
      if(fbDeleted?.length){
        const merged = Array.from(new Set([...deletedIds, ...fbDeleted].map(String)));
        if(merged.length !== deletedIds.length){
          deletedIds = merged;
          try{ NxStore.setItem('nextor_deleted_v1', JSON.stringify(deletedIds)); }catch(e){}
        }
      }
    }catch(e){}

    // أزل أي منتجات محذوفة موجودة حالياً في القائمة المحلية (DEFAULT_PRODUCTS)
    // ملاحظة: نُعدّل المصفوفة في مكانها (splice) للحفاظ على نفس المرجع المستخدم في shared.js
    if(deletedIds.length && window.products){
      for(let i=window.products.length-1; i>=0; i--){
        if(deletedIds.includes(String(window.products[i].id))){
          window.products.splice(i,1);
        }
      }
    }

    const fbProds=await window.fb_loadProducts();
    if(fbProds?.length && window.products){
      fbProds.forEach(fp=>{
        if(deletedIds.includes(String(fp.id))) return; // تجاهل أي منتج محذوف وصل من Firebase
        const idx=window.products.findIndex(p=>String(p.id)===String(fp.id));
        if(idx!==-1){
          if(!fp.img && window.products[idx].img) fp.img=window.products[idx].img;
          window.products[idx]={...window.products[idx],...fp};
        }else{ window.products.push(fp); }
      });
      if(typeof window.render==='function') window.render();
      // ✅ إعادة رسم العروض المجمّعة بعد تحميل المنتجات من Firebase
      if(typeof window.renderBundles==='function') window.renderBundles();
      // ✅ تحديث صفحة تفاصيل المنتج إذا كانت مفتوحة
      if(typeof window._pdReload==='function') window._pdReload();
    } else {
      if(typeof window.render==='function') window.render();
      if(typeof window.renderBundles==='function') window.renderBundles();
      if(typeof window._pdReload==='function') window._pdReload();
    }
  }catch(e){
    if(typeof window.render==='function') window.render();
    if(typeof window.renderBundles==='function') window.renderBundles();
  }

  // ② Load coupons
  try{
    const fbCpn=await window.fb_loadCoupons();
    if(fbCpn && typeof window.discountCodes!=='undefined'){
      // Splice into existing array to keep reference intact for local discountCodes variable
      window.discountCodes.splice(0, window.discountCodes.length, ...fbCpn);
    }
  }catch(e){}

  // ③ Load settings
  try{
    const fbSet=await window.fb_loadSettings();
    if(fbSet?.emailCfg && window.emailCfg){
      window.emailCfg={...window.emailCfg,...fbSet.emailCfg};
    }
    // ✅ تحميل الصور المحفوظة في Firebase (بانر رمضان + Marquee)
    if(fbSet?.nextor_ramadan_img){
      try{NxStore.setItem('nextor_ramadan_img', fbSet.nextor_ramadan_img);}catch(e){}
      const wrap=document.getElementById('ramadan-banner-wrap');
      const thumb=document.getElementById('ramadan-img-thumb');
      const prv=document.getElementById('ramadan-img-preview');
      if(wrap && fbSet.nextor_ramadan_img){
        wrap.innerHTML=`<a href="#products" style="display:block;width:100%;line-height:0;overflow:hidden;"><img src="${fbSet.nextor_ramadan_img}" alt="بانر" style="width:100%;height:auto;display:block;object-fit:cover;"></a>`;
        wrap.style.display='block';
      }
      if(thumb) thumb.src=fbSet.nextor_ramadan_img;
      if(prv) prv.style.display='block';
    }
    if(fbSet?.nextor_mq_img){
      try{NxStore.setItem('nextor_mq_img', fbSet.nextor_mq_img);}catch(e){}
      const wrap=document.getElementById('marquee-bottom-img-wrap');
      const img=document.getElementById('marquee-bottom-img');
      if(wrap&&img){img.src=fbSet.nextor_mq_img;wrap.style.display='block';}
    }
  }catch(e){}

  // ④ Load AI replies
  try{
    const fbAi=await window.fb_loadAiReplies();
    if(fbAi && typeof window._aiReplies!=='undefined') window._aiReplies=fbAi;
  }catch(e){}

  console.log('%c🔥 Firebase متصل — nextor-store','color:#f5c842;font-weight:bold;font-size:13px');
  // No auth required - Firestore rules are open

  // ⑤ Load all admin settings from Firebase
  try{
    await window.fb_loadAllSettings();
    // Re-apply FX and other settings after loading (with delay for shared.js)
    setTimeout(()=>{
      if(typeof window._nxApplyAll === 'function') window._nxApplyAll();
      if(typeof window.render === 'function') window.render();
    }, 100);
  }catch(e){ console.warn('[Firebase] load settings:', e.message); }

  // Mark Firebase as ready and flush any queued saves
  window._fbReady = true;
  window._fbFlushQueue();
  // Load dynamic admin list
  if(typeof window.fb_initAdminList==='function') window.fb_initAdminList();
})();

// ══════════════════════════════════════════
// 👤 طلبات العميل المسجّل (طلباته هو فقط)
// ══════════════════════════════════════════
// كانت صفحة حساب العميل تقرأ طلباته من مستند settings/stats العام — الذي يحوي طلبات كل
// العملاء بإيميلاتهم ومقروء لأي زائر. الآن المستند للأدمن فقط، والعميل يقرأ طلباته من
// Firestore مباشرة (قواعد orders: صاحب الطلب = بريد حسابه الموثَّق يطابق بريد الطلب).
function _nxMapFbOrder(d, id){
  let items = [];
  try{ items = typeof d.items === 'string' ? JSON.parse(d.items) : (Array.isArray(d.items) ? d.items : []); }catch(e){ items = []; }
  let date = d.date || '';
  if(!date && d.createdAt){
    try{
      const t = d.createdAt.toDate ? d.createdAt.toDate() : new Date(d.createdAt);
      if(!isNaN(t)) date = t.toISOString().slice(0,10);
    }catch(e){}
  }
  const usd = Number(d.finalPrice != null ? d.finalPrice : (d.totalUSD != null ? d.totalUSD : d.amountUSD)) || 0;
  // نبني كائناً بحقول معروفة فقط (لا نمرّر حقول داخلية مثل fraudScore/clientIP لواجهة العميل)
  return {
    id: d.id || id,
    _fbId: id,
    email: d.email || '',
    date: date,
    product: d.product || d.productName || (items[0] && items[0].name) || '',
    price: Number(d.price) || usd,
    finalPrice: usd,
    totalBHD: d.totalBHD != null ? Number(d.totalBHD) : undefined,
    payMethod: d.payMethod || '',
    coupon: d.coupon || d.couponCode || '',
    status: d.status || '',
    currency: d.currency || ''
  };
}

window.fb_loadMyOrders = async function(email){
  if(!FB_ON || !db || !auth) return null;
  const user = auth.currentUser;
  const want = String(email || '').trim().toLowerCase();
  if(!user || user.isAnonymous || !user.email || user.email.toLowerCase() !== want) return null;
  try{
    // الشرط يطابق قاعدة Firestore حرفياً (email == token.email) وإلا يُرفض الاستعلام كله
    const q = query(collection(db,'orders'), where('email','==', user.email), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map(function(dd){ return _nxMapFbOrder(dd.data(), dd.id); })
      .sort(function(a,b){ return String(a.date).localeCompare(String(b.date)); });
  }catch(err){
    // بريد غير موثَّق (قواعد Firestore ترفض) أو شبكة: لا شيء يتغيّر
    console.warn('fb_loadMyOrders:', err.message);
    return null;
  }
};

// ══════════════════════════════════════════
// 🔐 AUTH STATE — real-time for admin
// ══════════════════════════════════════════
if(FB_ON && auth){
  window.fb_onAuthChange(function(user){
    window._fbUser=user;
    // 🔒 هذا المستمع مخصّص للوحة الإدارة فقط (يقرأ كل الطلبات بدون فلترة —
    // قواعد Firestore ترفضه لأي مستخدم غير أدمن). سابقاً كان يشتغل لأي شخص
    // مسجّل دخول بالموقع (حتى عميل عادي بهاتفه)، فيرمي "Missing or insufficient
    // permissions" بالكونسول لكل عميل عادي بمجرد تسجيل الدخول. الآن نتحقق أولاً
    // إن المستخدم أدمن فعلاً قبل حتى محاولة الاشتراك بهذا الاستماع.
    if(user && typeof window.fb_isAdmin==='function' && window.fb_isAdmin(user)){
      // Real-time orders listener for admin
      if(window._fb_unsubOrders){ window._fb_unsubOrders(); }
      window._fb_unsubOrders=window.fb_listenOrders(function(fbOrders){
        if(!fbOrders.length) return;
        if(window.storeStats){
          const localIds=new Set((window.storeStats.orders||[]).map(o=>o.id));
          fbOrders.forEach(fo=>{ if(!localIds.has(fo.id)) window.storeStats.orders.unshift(fo); });
        }
        const tab=document.getElementById('atab-orders');
        if(tab?.classList.contains('active') && typeof window.renderAdminOrders==='function'){
          window.renderAdminOrders();
        }
        // New order notification
        const newest=fbOrders[0];
        if(newest && window._lastFbOrderId && newest.id!==window._lastFbOrderId){
          if(typeof window.showToast==='function')
            window.showToast('🛒 طلب جديد: '+(newest.product||newest.id));
        }
        if(fbOrders[0]) window._lastFbOrderId=fbOrders[0].id;
      });
    }else{
      if(typeof window._fb_unsubOrders==='function'){
        window._fb_unsubOrders();
        window._fb_unsubOrders=null;
      }
      // عميل بحساب حقيقي: نضيف طلباته هو فقط (من Firestore) لسجل الواجهة بالذاكرة
      if(user && user.email && !user.isAnonymous && typeof window.fb_loadMyOrders==='function'){
        window.fb_loadMyOrders(user.email).then(function(mine){
          if(!mine || !mine.length || !window.storeStats) return;
          if(!Array.isArray(window.storeStats.orders)) window.storeStats.orders = [];
          const have = new Set(window.storeStats.orders.map(function(o){ return String(o.id); }));
          let added = 0;
          mine.forEach(function(o){ if(!have.has(String(o.id))){ window.storeStats.orders.push(o); added++; } });
          if(added && typeof window.saveStats==='function'){ try{ window.saveStats(); }catch(e){} }
        }).catch(function(){});
      }
    }
  });
}

// ── Benefit Sessions ──
window.fb_saveBnfSessions = async function(sessions){
  if(!window.FB_ON||!window.db) return;
  try{
    const { setDoc, doc, serverTimestamp } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js');
    await setDoc(doc(window.db,'settings','bnf_sessions'),{list:sessions,_at:serverTimestamp()});
  }catch(e){ console.warn('fb_saveBnfSessions:',e.message); }
};
window.fb_loadBnfSessions = async function(){
  if(!window.FB_ON||!window.db) return null;
  try{
    const { getDoc, doc } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js');
    const snap = await getDoc(doc(window.db,'settings','bnf_sessions'));
    return snap.exists() ? (snap.data().list||[]) : [];
  }catch(e){ console.warn('fb_loadBnfSessions:',e.message); return null; }
};

// ── Admin List ──
window.fb_saveAdminList = async function(list){
  if(!window.FB_ON||!window.db) return;
  try{
    const { setDoc, doc, serverTimestamp } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js');
    await setDoc(doc(window.db,'settings','admin_list'),{list,_at:serverTimestamp()});
  }catch(e){ console.warn('fb_saveAdminList:',e.message); }
};
window.fb_loadAdminList = async function(){
  if(!window.FB_ON||!window.db) return null;
  try{
    const { getDoc, doc } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js');
    const snap = await getDoc(doc(window.db,'settings','admin_list'));
    return snap.exists() ? (snap.data().list||[]) : null;
  }catch(e){ console.warn('fb_loadAdminList:',e.message); return null; }
};

// ── حفظ جلسة المستخدم ──
window.fb_saveUserSession = async function(email, sessionData){
  if(!window.FB_ON||!window.db) return;
  try{
    const { setDoc, doc, serverTimestamp } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js');
    const key = email.replace(/[^a-zA-Z0-9]/g,'_');
    await setDoc(doc(window.db,'users',key), {...sessionData, email, _at:serverTimestamp()}, {merge:true});
  }catch(e){ console.warn('fb_saveUserSession:',e.message); }
};

window.fb_saveCartDraft = async function(cartItems, meta){
  if(!window.FB_ON||!window.db||!Array.isArray(cartItems)) return null;
  try{
    const { setDoc, doc, serverTimestamp } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js');
    var draftId = null;
    try {
      draftId = NxStore.getItem('nx_cart_draft_id');
      if(!draftId){
        draftId = 'cart_draft_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2,8);
        NxStore.setItem('nx_cart_draft_id', draftId);
      }
    }catch(e){ draftId = 'cart_draft_' + Date.now().toString(36); }
    await setDoc(doc(window.db,'cart_drafts',draftId), { items: cartItems, meta: meta||{}, updatedAt: serverTimestamp() }, { merge: true });
    return draftId;
  }catch(e){ console.warn('fb_saveCartDraft:',e.message); return null; }
};

window.fb_loadCartDraft = async function(){
  if(!window.FB_ON||!window.db) return null;
  try{
    const { getDoc, doc } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js');
    var draftId = NxStore.getItem('nx_cart_draft_id');
    if(!draftId) return null;
    const snap = await getDoc(doc(window.db,'cart_drafts',draftId));
    return snap.exists() ? snap.data() : null;
  }catch(e){ console.warn('fb_loadCartDraft:',e.message); return null; }
};

// ── حفظ طلب بعد PayPal مباشرة ──
window.fb_saveCartOrder = async function(orderId, orderData){
  if(!window.FB_ON||!window.db) return;
  try{
    const { setDoc, doc, serverTimestamp } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js');
    await setDoc(doc(window.db,'orders',orderId), {...orderData, _at:serverTimestamp()});
  }catch(e){ console.warn('fb_saveCartOrder:',e.message); }
};

// ── تحديث حالة الطلب ──
window.fb_updateOrderStatus = async function(orderId, status){
  if(!window.FB_ON||!window.db) return;
  try{
    const { updateDoc, doc, serverTimestamp } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js');
    await updateDoc(doc(window.db,'orders',orderId), {status, updatedAt:serverTimestamp()});
  }catch(e){ console.warn('fb_updateOrderStatus:',e.message); }
};


// ════════════════════════════════════════════
// 📦 BUNDLES — العروض المجمعة
// ════════════════════════════════════════════
window.fb_saveBundles = async function(bundles) {
  if(!window.FB_ON||!window.db) return;
  try{
    const { setDoc, doc, serverTimestamp } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js');
    await setDoc(doc(window.db,'settings','bundles'), { list: JSON.stringify(bundles), _at: serverTimestamp() });
  }catch(e){ console.warn('fb_saveBundles:', e.message); }
};

window.fb_loadBundles = async function() {
  if(!window.FB_ON||!window.db) return null;
  try{
    const { getDoc, doc } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js');
    const snap = await getDoc(doc(window.db,'settings','bundles'));
    if(!snap.exists()) return null;
    const raw = snap.data().list;
    return raw ? JSON.parse(raw) : null;
  }catch(e){ console.warn('fb_loadBundles:', e.message); return null; }
};

// ════════════════════════════════════════════
// ⚡ FLASH SALES
// ════════════════════════════════════════════
window.fb_saveFlashSales = async function(sales) {
  if(!window.FB_ON||!window.db) return;
  try{
    const { setDoc, doc, serverTimestamp } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js');
    await setDoc(doc(window.db,'settings','flash_sales'), { list: JSON.stringify(sales), _at: serverTimestamp() });
  }catch(e){ console.warn('fb_saveFlashSales:', e.message); }
};

window.fb_loadFlashSales = async function() {
  if(!window.FB_ON||!window.db) return null;
  try{
    const { getDoc, doc } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js');
    const snap = await getDoc(doc(window.db,'settings','flash_sales'));
    if(!snap.exists()) return null;
    const raw = snap.data().list;
    return raw ? JSON.parse(raw) : null;
  }catch(e){ console.warn('fb_loadFlashSales:', e.message); return null; }
};

// ════════════════════════════════════════════
// 🎟️ PROMO CODES الاضافية
// ════════════════════════════════════════════
window.fb_savePromoCodes = async function(codes) {
  if(!window.FB_ON||!window.db) return;
  try{
    const { setDoc, doc, serverTimestamp } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js');
    await setDoc(doc(window.db,'settings','promo_codes'), { data: JSON.stringify(codes), _at: serverTimestamp() });
  }catch(e){ console.warn('fb_savePromoCodes:', e.message); }
};

window.fb_loadPromoCodes = async function() {
  if(!window.FB_ON||!window.db) return null;
  try{
    const { getDoc, doc } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js');
    const snap = await getDoc(doc(window.db,'settings','promo_codes'));
    if(!snap.exists()) return null;
    return JSON.parse(snap.data().data || 'null');
  }catch(e){ return null; }
};

// ════════════════════════════════════════════
// 🏪 STORE SETTINGS الإعدادات العامة
// ════════════════════════════════════════════
window.fb_saveStoreSettings = async function(settings) {
  if(!window.FB_ON||!window.db) return;
  try{
    const { setDoc, doc, serverTimestamp } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js');
    await setDoc(doc(window.db,'settings','store_config'), { ...settings, _at: serverTimestamp() });
  }catch(e){ console.warn('fb_saveStoreSettings:', e.message); }
};

window.fb_loadStoreSettings = async function() {
  if(!window.FB_ON||!window.db) return null;
  try{
    const { getDoc, doc } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js');
    const snap = await getDoc(doc(window.db,'settings','store_config'));
    return snap.exists() ? snap.data() : null;
  }catch(e){ return null; }
};

// ════════════════════════════════════════════
// 👥 MODERATORS إدارة المشرفين
// ════════════════════════════════════════════
window.fb_saveAllModData = async function() {
  if(!window.FB_ON||!window.db) return;
  try{
    const { setDoc, doc, serverTimestamp } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js');
    const perms = JSON.parse(NxStore.getItem('nx_admin_permissions')||'{}');
    const meta  = JSON.parse(NxStore.getItem('nx_admin_meta')||'{}');
    const list  = JSON.parse(NxStore.getItem('nx_admin_list')||'[]');
    await setDoc(doc(window.db,'settings','moderators'), {
      permissions: JSON.stringify(perms),
      meta:        JSON.stringify(meta),
      list:        list, // ← مصفوفة حقيقية (Firestore array) بدل JSON string — يلزم لـ hasAny() بقواعد الأمان
      _at:         serverTimestamp()
    });
  }catch(e){ console.warn('fb_saveAllModData:', e.message); }
};

window.fb_loadAllModData = async function() {
  if(!window.FB_ON||!window.db) return null;
  try{
    const { getDoc, doc } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js');
    const snap = await getDoc(doc(window.db,'settings','moderators'));
    if(!snap.exists()) return null;
    const d = snap.data();
    return {
      permissions: d.permissions ? JSON.parse(d.permissions) : {},
      meta:        d.meta        ? JSON.parse(d.meta)        : {},
      list:        Array.isArray(d.list) ? d.list : (d.list ? JSON.parse(d.list) : [])
    };
  }catch(e){ return null; }
};
