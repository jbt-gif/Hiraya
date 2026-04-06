/* ═══════════════════════════════════════════════════
   RAYA — AI Robot Mascot
   Chapters 0–3 : guide tip bubble (no chat)
   Chapter  4   : chat panel powered by Claude AI
═══════════════════════════════════════════════════ */

(function () {
  'use strict';

  const raya        = document.getElementById('raya');
  const bubble      = document.getElementById('rayaBubble');
  const guideEl     = document.getElementById('rayaGuide');
  const chatUI      = document.getElementById('rayaChatUI');
  const bubbleText  = document.getElementById('rayaText');
  const toggleBtn   = document.getElementById('rayaToggle');
  const closeBtn    = document.getElementById('rayaClose');
  const closeChatBtn= document.getElementById('rayaCloseChat');
  const messages    = document.getElementById('rayaMessages');
  const typing      = document.getElementById('rayaTyping');
  const form        = document.getElementById('rayaForm');
  const input       = document.getElementById('rayaInput');

  if (!raya || !toggleBtn) return;

  /* ── State ── */
  let isOpen        = false;
  let isChatMode    = false;
  let currentChapter = 0;
  let history       = [];
  let isWaiting     = false;
  let chatGreeted   = false;

  /* ── Chapter guide messages (chapters 0–3) ── */
  const GUIDE_MSGS = {
    0: "Hi — I'm Raya, Hiraya's AI guide. Most visitors explore the services section first. Scroll down to see what we build.",
    1: "Not sure which service fits your business? Most growing companies start with a chatbot or workflow automation. The combination drives the fastest ROI.",
    2: "Our average Discovery + Architecture takes one week. No long onboarding, no retainer commitment until you've seen the full plan.",
    3: "When you work with Hiraya, you work directly with the builders — not an account manager. We keep teams small intentionally.",
  };

  /* ── Open / close ── */
  function openBubble() {
    isOpen = true;
    raya.classList.remove('raya-collapsed');
    raya.classList.add('raya-open');
  }

  function closeBubble() {
    isOpen = false;
    raya.classList.remove('raya-open');
    raya.classList.add('raya-collapsed');
  }

  toggleBtn.addEventListener('click', () => isOpen ? closeBubble() : openBubble());
  closeBtn?.addEventListener('click', e => { e.stopPropagation(); closeBubble(); });
  closeChatBtn?.addEventListener('click', e => { e.stopPropagation(); closeBubble(); });

  /* ── Auto-greet after 2 s ── */
  setTimeout(() => { if (!isOpen) openBubble(); }, 2000);

  /* ── Switch to chat mode (chapter 4) ── */
  function activateChatMode() {
    if (isChatMode) return;
    isChatMode = true;

    guideEl.style.display  = 'none';
    chatUI.style.display   = 'flex';
    chatUI.style.flexDirection = 'column';
    bubble.classList.add('raya-chat-mode');

    if (!chatGreeted) {
      chatGreeted = true;
      appendMsg("Ready to talk? I can help you figure out the right first step — or answer any questions about what we build.", 'bot');
    }

    if (isOpen) setTimeout(() => input && input.focus(), 100);
  }

  /* ── Return to guide mode ── */
  function activateGuideMode() {
    if (!isChatMode) return;
    isChatMode = false;

    chatUI.style.display  = 'none';
    guideEl.style.display = 'block';
    bubble.classList.remove('raya-chat-mode');
  }

  /* ── Update guide text when chapter changes (chapters 0–3) ── */
  function setChapter(ch) {
    if (ch === currentChapter) return;
    currentChapter = ch;

    if (ch === 4) {
      activateChatMode();
      if (!isOpen) openBubble();
      return;
    }

    activateGuideMode();

    if (!isOpen) return;
    bubbleText.style.opacity = '0';
    setTimeout(() => {
      bubbleText.textContent   = GUIDE_MSGS[ch] || GUIDE_MSGS[0];
      bubbleText.style.opacity = '1';
    }, 200);
  }

  /* ── Observe chapters ── */
  const chapters = document.querySelectorAll('section[data-chapter]');
  const observer = new IntersectionObserver(
    entries => entries.forEach(e => {
      if (e.isIntersecting) setChapter(parseInt(e.target.dataset.chapter, 10));
    }),
    { threshold: 0.45 }
  );
  chapters.forEach(ch => observer.observe(ch));

  /* ── Chat helpers ── */
  function appendMsg(text, role) {
    const div = document.createElement('div');
    div.className = `raya-msg ${role}`;
    div.textContent = text;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
  }
  function showTyping() { typing.style.display = 'flex'; messages.scrollTop = messages.scrollHeight; }
  function hideTyping() { typing.style.display = 'none'; }

  /* ── Send message ── */
  form?.addEventListener('submit', async e => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text || isWaiting) return;

    input.value = '';
    appendMsg(text, 'user');
    history.push({ role: 'user', content: text });
    isWaiting = true;
    showTyping();

    try {
      const res = await fetch('/.netlify/functions/chat', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ message: text, history: history.slice(-10) }),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const { reply } = await res.json();

      hideTyping();
      appendMsg(reply, 'bot');
      history.push({ role: 'assistant', content: reply });

    } catch (err) {
      hideTyping();
      appendMsg("Having trouble connecting right now. Reach us at hello@hirayasystems.com", 'bot');
      console.error('Raya error:', err);
    } finally {
      isWaiting = false;
    }
  });

  /* ── Close on outside click ── */
  document.addEventListener('click', e => {
    if (isOpen && !raya.contains(e.target)) closeBubble();
  });

  /* ── Keyboard ── */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && isOpen) closeBubble();
  });

}());
