// ═══════════════════════════════════════════════════════════════
// refund-chat-widget.js — واجهة العميل لمحادثة الاسترداد (كانت مفقودة
// بالكامل — الباك إند يدعمها من قبل، بس ما فيه أي مكان بالواجهة تُعرض فيه)
// ───────────────────────────────────────────────────────────────
// يحقن أيقونة عائمة 💬 (تظهر فقط لو عند الزائر تذكرة استرداد واحدة على
// الأقل مخزّنة محلياً من جهازه) — نقطة بشعة حمراء تدل على رد جديد لم يُقرأ.
// الضغط عليها يفتح لوحة تعرض المحادثة كاملة + مربع رد.
// ═══════════════════════════════════════════════════════════════
(function(){
  'use strict';
  if (window.__nxRefundChatInit) return;
  window.__nxRefundChatInit = true;

  function getTickets(){
    try { return JSON.parse(NxStore.getItem('nx_refund_tickets') || '[]'); }
    catch(e){ return []; }
  }

  function fmtTime(iso){
    try {
      const d = new Date(iso);
      return d.toLocaleDateString('ar-BH', { day:'numeric', month:'short' }) + ' — ' +
             d.toLocaleTimeString('ar-BH', { hour:'2-digit', minute:'2-digit' });
    } catch(e){ return ''; }
  }

  function esc(s){
    return String(s==null?'':s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  let fabEl = null, unreadTickets = [];

  function ensureFab(){
    if (fabEl) return fabEl;
    fabEl = document.createElement('button');
    fabEl.id = 'nx-refund-chat-fab';
    fabEl.setAttribute('aria-label','محادثات الاسترداد');
    fabEl.style.cssText = 'position:fixed;bottom:88px;left:18px;z-index:9997;width:52px;height:52px;border-radius:50%;'+
      'background:var(--d2,#12121a);border:1px solid var(--gold,#f5c842);color:var(--gold,#f5c842);'+
      'font-size:1.4rem;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.35);display:none;align-items:center;justify-content:center;'+
      'transition:transform .2s ease';
    fabEl.innerHTML = '💬<span id="nx-refund-chat-dot" style="position:absolute;top:2px;left:2px;width:12px;height:12px;'+
      'border-radius:50%;background:var(--red,#ef4444);display:none;border:2px solid var(--d1,#0a0a0f)"></span>';
    fabEl.onmouseenter = function(){ fabEl.style.transform = 'scale(1.08)'; };
    fabEl.onmouseleave = function(){ fabEl.style.transform = 'scale(1)'; };
    fabEl.onclick = openPicker;
    document.body.appendChild(fabEl);
    return fabEl;
  }

  async function refreshBadge(){
    const tickets = getTickets();
    const drawerLink = document.getElementById('drawer-refund-chat-link');
    if (!tickets.length) {
      if (fabEl) fabEl.style.display = 'none';
      if (drawerLink) drawerLink.style.display = 'none';
      return;
    }
    ensureFab().style.display = 'flex';
    if (drawerLink) drawerLink.style.display = 'flex';

    unreadTickets = [];
    for (const t of tickets) {
      try {
        const r = await fetch(`/.netlify/functions/refund-conversation?requestId=${encodeURIComponent(t.requestId)}&email=${encodeURIComponent(t.email)}`);
        if (!r.ok) continue;
        const d = await r.json();
        if (d.hasUnread) unreadTickets.push(t.requestId);
      } catch(e){ /* شبكة غير متاحة — نتجاهل بهدوء، مو حرج */ }
    }
    const dot = document.getElementById('nx-refund-chat-dot');
    if (dot) dot.style.display = unreadTickets.length ? 'block' : 'none';
    const drawerBadge = document.getElementById('drawer-refund-chat-badge');
    if (drawerBadge) drawerBadge.style.display = unreadTickets.length ? 'block' : 'none';
  }
  window.nxRefreshRefundBadge = refreshBadge;

  async function openPicker(){
    const tickets = getTickets();
    if (tickets.length === 1) return openConversation(tickets[0].requestId, tickets[0].email);
    // أكثر من تذكرة — نعرض قائمة اختيار بسيطة
    const modal = buildModalShell('محادثاتك');
    const body = modal.querySelector('.nx-rc-body');
    body.innerHTML = tickets.slice().reverse().map(t => `
      <button class="nx-rc-ticket-item" data-rid="${esc(t.requestId)}" data-em="${esc(t.email)}"
        style="width:100%;text-align:right;background:var(--d3,#1a1a26);border:1px solid rgba(255,255,255,.08);border-radius:12px;padding:14px;margin-bottom:8px;color:var(--txt);cursor:pointer;font-family:inherit;font-size:.9rem;display:flex;justify-content:space-between;align-items:center">
        <span>🎫 ${esc(t.requestId)}</span>
        ${unreadTickets.includes(t.requestId) ? '<span style="width:8px;height:8px;border-radius:50%;background:var(--red,#ef4444)"></span>' : ''}
      </button>`).join('');
    body.querySelectorAll('.nx-rc-ticket-item').forEach(btn=>{
      btn.addEventListener('click', function(){
        closeModal();
        openConversation(btn.dataset.rid, btn.dataset.em);
      });
    });
  }

  function buildModalShell(title){
    closeModal();
    const overlay = document.createElement('div');
    overlay.id = 'nx-rc-overlay';
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:9998;display:flex;align-items:center;justify-content:center;padding:16px';
    overlay.onclick = function(e){ if (e.target === overlay) closeModal(); };
    overlay.innerHTML = `
      <div class="nx-rc-panel" style="background:var(--d2,#12121a);border:1px solid rgba(255,255,255,.1);border-radius:18px;max-width:440px;width:100%;max-height:80vh;display:flex;flex-direction:column;overflow:hidden;font-family:Cairo,sans-serif" dir="rtl">
        <div style="padding:16px 18px;border-bottom:1px solid rgba(255,255,255,.08);display:flex;justify-content:space-between;align-items:center">
          <div style="font-weight:800;color:var(--gold,#f5c842)">${esc(title)}</div>
          <button id="nx-rc-close" style="background:none;border:none;color:var(--muted,#8888aa);font-size:1.2rem;cursor:pointer">✕</button>
        </div>
        <div class="nx-rc-body" style="padding:16px 18px;overflow-y:auto;flex:1;min-height:120px"></div>
      </div>`;
    document.body.appendChild(overlay);
    overlay.querySelector('#nx-rc-close').onclick = closeModal;
    return overlay;
  }

  function closeModal(){
    const el = document.getElementById('nx-rc-overlay');
    if (el) el.remove();
  }

  async function openConversation(requestId, email){
    const modal = buildModalShell('🎫 ' + requestId);
    const body = modal.querySelector('.nx-rc-body');
    body.innerHTML = '<div style="text-align:center;color:var(--muted);padding:20px">⏳ جارٍ التحميل...</div>';

    let data;
    try {
      const r = await fetch(`/.netlify/functions/refund-conversation?requestId=${encodeURIComponent(requestId)}&email=${encodeURIComponent(email)}`);
      data = await r.json();
      if (!r.ok || !data.success) throw new Error(data.error || 'تعذّر التحميل');
    } catch(e){
      body.innerHTML = `<div style="text-align:center;color:#ef4444;padding:20px">${esc(e.message)}</div>`;
      return;
    }

    // علّم كمقروء فور ما يشوف العميل المحادثة
    fetch('/.netlify/functions/refund-request-message', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ requestId, actorType:'customer', action:'mark_seen', email })
    }).catch(()=>{});
    setTimeout(refreshBadge, 500);

    const msgsHtml = (data.messages||[]).map(m => `
      <div style="display:flex;${m.from==='customer'?'justify-content:flex-end':'justify-content:flex-start'};margin-bottom:10px">
        <div style="max-width:80%;background:${m.from==='customer'?'var(--gold,#f5c842)':'var(--d3,#1a1a26)'};color:${m.from==='customer'?'#0a0a0f':'var(--txt)'};padding:10px 14px;border-radius:14px;font-size:.85rem;line-height:1.6">
          ${esc(m.text)}
          <div style="font-size:.65rem;opacity:.6;margin-top:4px">${fmtTime(m.ts)}</div>
        </div>
      </div>`).join('') || '<div style="text-align:center;color:var(--muted);padding:16px;font-size:.85rem">ما فيه رسائل بعد</div>';

    body.innerHTML = `
      <div style="margin-bottom:12px;display:flex;align-items:center;gap:8px;font-size:.8rem">
        <span style="width:8px;height:8px;border-radius:50%;background:${esc(data.statusColor)}"></span>
        <span style="color:var(--muted)">${esc(data.statusLabel)}</span>
      </div>
      <div id="nx-rc-msgs">${msgsHtml}</div>
      <div style="display:flex;gap:8px;margin-top:14px;border-top:1px solid rgba(255,255,255,.08);padding-top:14px">
        <input id="nx-rc-input" type="text" placeholder="اكتب ردك..." style="flex:1;background:var(--d3,#1a1a26);border:1px solid rgba(255,255,255,.1);border-radius:10px;padding:10px 12px;color:var(--txt);font-family:inherit;font-size:.85rem">
        <button id="nx-rc-send" style="background:var(--gold,#f5c842);color:#0a0a0f;border:none;border-radius:10px;padding:10px 16px;font-weight:800;cursor:pointer;font-family:inherit">إرسال</button>
      </div>`;

    const input = body.querySelector('#nx-rc-input');
    const sendBtn = body.querySelector('#nx-rc-send');
    async function send(){
      const text = input.value.trim();
      if (!text) return;
      sendBtn.disabled = true; sendBtn.textContent = '...';
      try {
        const r = await fetch('/.netlify/functions/refund-request-message', {
          method:'POST', headers:{'Content-Type':'application/json'},
          body: JSON.stringify({ requestId, actorType:'customer', action:'message', email, text })
        });
        if (!r.ok) throw new Error();
        input.value = '';
        openConversation(requestId, email); // إعادة تحميل المحادثة لعرض الرسالة الجديدة
      } catch(e){
        sendBtn.disabled = false; sendBtn.textContent = 'إرسال';
        if (typeof showToast === 'function') showToast('تعذّر الإرسال، حاول مجدداً');
      }
    }
    sendBtn.addEventListener('click', send);
    input.addEventListener('keydown', function(e){ if (e.key === 'Enter') send(); });
  }

  window.openRefundChat = openConversation;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', refreshBadge);
  } else {
    refreshBadge();
  }
  // فحص دوري كل 3 دقائق — يكتشف رد جديد وصل بينما الزائر متصفّح الموقع
  setInterval(refreshBadge, 180000);
})();
