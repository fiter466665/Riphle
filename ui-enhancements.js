// ═══════════════════════════════════════════════════════════════
// 🎨 تحسينات واجهة المستخدم والتفاعلات
// ═══════════════════════════════════════════════════════════════

// 📱 تحسين الاستجابة على الموبايل في لوحة الإدارة
function initResponsiveAdminUI(){
  const adminTabs = document.querySelector('.admin-tabs');
  if(!adminTabs) return;
  
  // تحقق من حجم الشاشة
  const isSmallScreen = window.innerWidth < 768;
  
  if(isSmallScreen){
    // أضف Scroll أفقي للتبويبات
    adminTabs.style.overflowX = 'auto';
    adminTabs.style.overflowY = 'hidden';
    adminTabs.style.flexWrap = 'nowrap';
    
    // أضف أيقونة "إظهار المزيد"
    const showMore = document.createElement('button');
    showMore.className = 'atab';
    showMore.innerHTML = '⋮ المزيد';
    showMore.onclick = showAdditionalTabs;
    adminTabs.appendChild(showMore);
  }
}

function showAdditionalTabs(){
  const modal = document.createElement('div');
  modal.style.cssText = `
    position: fixed;
    top: 0; left: 0; right: 0; bottom: 0;
    background: rgba(0,0,0,.7);
    display: flex;
    align-items: flex-end;
    justify-content: center;
    z-index: 99998;
  `;
  
  const tabs = Array.from(document.querySelectorAll('.atab')).map(t => ({
    text: t.textContent,
    onclick: t.onclick ? t.onclick.toString() : ''
  }));
  
  modal.innerHTML = `
    <div style="background: var(--d1); border-radius: 20px 20px 0 0; width: 100%; max-height: 70vh; overflow-y: auto; padding: 16px;">
      <div style="font-weight: 900; color: var(--gold); margin-bottom: 16px;">📑 جميع التبويبات</div>
      <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px;">
        ${tabs.slice(0, -1).map((t, i) => `
          <button onclick="this.closest('div').parentElement.parentElement.remove();" class="atab" style="width: 100%; padding: 12px; font-size: .82rem;">
            ${t.text}
          </button>
        `).join('')}
      </div>
      <button onclick="this.closest('div').parentElement.remove()" style="width: 100%; margin-top: 12px; background: rgba(255,255,255,.1); border: 1px solid rgba(255,255,255,.2); color: var(--txt); padding: 10px; border-radius: 8px; cursor: pointer; font-weight: 700;">إغلاق</button>
    </div>
  `;
  
  document.body.appendChild(modal);
}

// 🚀 تحسين الأداء - رسم إجزائي
let pendingRenders = {};

function deferredRender(key, fn, delay = 100){
  if(pendingRenders[key]) clearTimeout(pendingRenders[key]);
  
  pendingRenders[key] = setTimeout(() => {
    try{
      fn();
    }catch(e){
      console.error('Render error:', e);
    }
    delete pendingRenders[key];
  }, delay);
}

// مثال: استخدم deferredRender('admin-stats', renderStats) بدلاً من renderStats()

// 🎨 تحسين التنسيق المرئي للتبويبات النشطة
function enhanceTabStyling(){
  document.addEventListener('click', function(e){
    if(e.target.classList.contains('atab')){
      setTimeout(() => {
        const activeTab = e.target;
        const tabId = activeTab.textContent.trim();
        
        // أضف تأثير بصري
        activeTab.style.transition = 'all 0.3s ease';
        activeTab.style.transform = 'scale(1.02)';
        
        setTimeout(() => {
          activeTab.style.transform = 'scale(1)';
        }, 150);
      }, 50);
    }
  });
}

// ⌨️ اختصارات لوحة مفاتيح متقدمة
const KEYBOARD_SHORTCUTS = {
  'Ctrl+1': () => switchTab('atab-dashboard', null),
  'Ctrl+2': () => switchTab('atab-prods', null),
  'Ctrl+3': () => switchTab('atab-orders', null),
  'Ctrl+4': () => switchTab('atab-backup', null),
  'Ctrl+Shift+S': () => exportPermanentSave(new Event('click')),
  'Ctrl+Shift+F': () => document.getElementById('nx-admin-search-inp')?.focus(),
};

document.addEventListener('keydown', function(e){
  const key = [];
  if(e.ctrlKey || e.metaKey) key.push('Ctrl');
  if(e.shiftKey) key.push('Shift');
  if(e.altKey) key.push('Alt');
  
  key.push(e.key.charAt(0).toUpperCase() + e.key.slice(1));
  const combination = key.join('+');
  
  if(KEYBOARD_SHORTCUTS[combination]){
    e.preventDefault();
    KEYBOARD_SHORTCUTS[combination]();
  }
});

// 💡 نصائح وتلميحات للمستخدمين الجدد
const ADMIN_TIPS = [
  '💡 استخدم Ctrl+F للبحث السريع في الإدارة',
  '💡 اضغط Ctrl+Shift+S لحفظ تصدير فوري',
  '💾 لوحة المعلومات توفر نظرة عامة على أداء المتجر',
  '🔍 استخدم البحث للعثور على المنتجات والطلبات بسرعة',
  '📊 التحليلات توفر إحصائيات تفصيلية',
  '🔒 تأكد من الاحتفاظ بنسخ احتياطية منتظمة',
  '⚡ استخدم الاختصارات السريعة للعمليات المتكررة',
];

let tipIndex = 0;

function showRandomTip(){
  const tip = ADMIN_TIPS[tipIndex % ADMIN_TIPS.length];
  tipIndex++;
  showToast(tip);
}

// 📊 عرض إحصائيات الأداء
function showPerformanceStats(){
  const stats = {
    products: typeof products !== 'undefined' ? products.length : 0,
    orders: (typeof storeStats !== 'undefined' && storeStats.orders) ? storeStats.orders.length : 0,
    reviews: typeof userReviews !== 'undefined' ? userReviews.length : 0,
    memoryUsage: navigator.deviceMemory ? navigator.deviceMemory + 'GB' : 'Unknown',
    connectionType: navigator.connection?.effectiveType || 'Unknown',
  };
  
  console.table(stats);
  showToast(`📊 إحصائيات: ${stats.products} منتج، ${stats.orders} طلب، ${stats.reviews} تقييم`);
}

// 🎯 نظام الإشعارات الذكية
let notificationQueue = [];
let isShowingNotification = false;

function addAdminNotification(title, message, type = 'info', duration = 3000){
  notificationQueue.push({title, message, type, duration, id: Date.now()});
  processNotificationQueue();
}

function processNotificationQueue(){
  if(isShowingNotification || notificationQueue.length === 0) return;
  
  isShowingNotification = true;
  const notification = notificationQueue.shift();
  
  const notif = document.createElement('div');
  notif.style.cssText = `
    position: fixed;
    top: 20px; right: 20px;
    background: var(--d1);
    border-left: 4px solid ${
      notification.type === 'error' ? 'var(--red)' :
      notification.type === 'success' ? 'var(--grn)' :
      'var(--gold)'
    };
    color: var(--txt);
    padding: 16px;
    border-radius: 8px;
    box-shadow: 0 4px 20px rgba(0,0,0,.3);
    z-index: 99999;
    animation: slideIn 0.3s ease;
  `;
  
  notif.innerHTML = `
    <div style="font-weight: 900; margin-bottom: 4px;">${notification.title}</div>
    <div style="font-size: .85rem; opacity: 0.9;">${notification.message}</div>
  `;
  
  document.body.appendChild(notif);
  
  setTimeout(() => {
    notif.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => {
      notif.remove();
      isShowingNotification = false;
      processNotificationQueue();
    }, 300);
  }, notification.duration);
}

// 📱 ابدأ تحسينات الواجهة
document.addEventListener('DOMContentLoaded', function(){
  initResponsiveAdminUI();
  enhanceTabStyling();
  
  // أضف أنماط الحركة
  const style = document.createElement('style');
  style.innerHTML = `
    @keyframes slideIn {
      from { transform: translateX(400px); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
      from { transform: translateX(0); opacity: 1; }
      to { transform: translateX(400px); opacity: 0; }
    }
  `;
  document.head.appendChild(style);
});

