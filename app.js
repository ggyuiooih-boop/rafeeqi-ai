/* ==========================================================================
   رفيقي — Private Mobile AI Assistant & Free Auto-Montage Video Studio
   All chats, settings, and API keys stay strictly inside the user's browser.
   ========================================================================== */

(() => {
  'use strict';

  const BOT_ICON_SRC = document.querySelector('.brand-logo')?.getAttribute('src') || './assets/icon-192.png';

  const STORAGE_KEYS = {
    settings: 'rafeeqi_settings_v1',
    chats: 'rafeeqi_chats_v1',
    activeChat: 'rafeeqi_active_chat_v1',
    theme: 'rafeeqi_theme_v1',
    pinHash: 'rafeeqi_pin_hash_v1',
    studio: 'rafeeqi_studio_v1'
  };

  const PROVIDER_DEFAULTS = {
    gemini: {
      label: 'Google Gemini',
      model: 'gemini-3.5-flash-lite',
      hint: 'مقترح: gemini-3.5-flash-lite (مجاني ضمن الباقة المجانية ويدعم الصور).',
      needsKey: true
    },
    groq: {
      label: 'Groq',
      model: 'llama-3.3-70b-versatile',
      hint: 'مقترح: llama-3.3-70b-versatile أو llama-3.1-8b-instant.',
      needsKey: true
    },
    openrouter: {
      label: 'OpenRouter',
      model: 'meta-llama/llama-3.3-70b-instruct:free',
      hint: 'استخدم أي موديل مجاني ينتهي بـ :free من موقع OpenRouter.',
      needsKey: true
    },
    custom: {
      label: 'مخصص / Ollama',
      model: 'llama3.2',
      hint: 'اكتب اسم الموديل المتاح على سيرفرك (مثل Ollama).',
      needsKey: false
    }
  };

  const DEFAULT_SYSTEM_PROMPT =
    'أنت "رفيقي"، مساعد ذكي خاص وودود تتحدث بالعربية الواضحة (وبلمسة مصرية طبيعية لو المستخدم كلّمك بيها). تساعد في الكتابة والبرمجة والتخطيط والتلخيص وأفكار الفيديوهات، وإجاباتك دقيقة ومنظمة ومباشرة بدون حشو.';

  const PALETTES = [
    { id: 'teal', name: 'زمردي عميق', bg1: '#0B2327', bg2: '#134E4A', bg3: '#071416', accent: '#2DD4BF', warm: '#E5B869' },
    { id: 'amber', name: 'ليلي دافئ', bg1: '#1E1A15', bg2: '#4A341B', bg3: '#100D0A', accent: '#F0C06B', warm: '#5EEAD4' },
    { id: 'slate', name: 'فولاذي هادئ', bg1: '#131C24', bg2: '#233B4D', bg3: '#0B1015', accent: '#7DD3FC', warm: '#E5B869' },
    { id: 'forest', name: 'زيتوني طبيعي', bg1: '#14221B', bg2: '#254334', bg3: '#0B130F', accent: '#6EE7B7', warm: '#F4C97A' },
    { id: 'terracotta', name: 'طيني سينمائي', bg1: '#261816', bg2: '#5A2F26', bg3: '#130B0A', accent: '#F29C7E', warm: '#FDE68A' }
  ];

  const VIDEO_TEMPLATES = {
    productivity: {
      topic: '3 نصائح بسيطة لإنتاجية أعلى',
      scenes: [
        { title: 'ابدأ بخطوة صغيرة', text: 'لو عاوز تنجز يومك صح، ما تبدأش بعشر مهام في نفس الوقت. اختار أهم حاجة واحدة بس وخلصها الأول.', duration: 4.5, palette: 'teal' },
        { title: 'قاعدة الـ 25 دقيقة', text: 'ابعد الموبايل ربع ساعة أو 25 دقيقة، واشتغل بتركيز كامل، وبعدها خد راحة قصيرة تشحن بيها طاقتك.', duration: 4.5, palette: 'amber' },
        { title: 'اكتب خطة بكرة', text: 'قبل ما تنام بدقيقتين، اكتب 3 مهام بس لبكرة الصبح. ده هيخلي عقلك يرتاح وتصحى عارف هتعمل إيه.', duration: 4.5, palette: 'forest' },
        { title: 'الخلاصة', text: 'الاستمرار البسيط كل يوم أهم بكتير من الحماس الكبير اللي بيخلص بعد أسبوع. ابدأ النهاردة!', duration: 4, palette: 'slate' }
      ]
    },
    space: {
      topic: 'حقائق مذهلة عن الفضاء',
      scenes: [
        { title: 'صمت مطلق', text: 'في الفضاء مفيش هواء ينقل الصوت، يعني لو واقف جنب انفجار ضخم مش هتسمع أي حاجة خالص!', duration: 4.5, palette: 'slate' },
        { title: 'يوم أطول من سنة', text: 'على كوكب الزهرة، اليوم الواحد بيدوم أطول من سنته الكاملة لأنه بيلف حوالين نفسه ببطء شديد.', duration: 4.5, palette: 'terracotta' },
        { title: 'آثار أقدام للأبد', text: 'آثار رواد الفضاء على القمر لسه موجودة لحد النهاردة، وممكن تفضل لملايين السنين لأن مفيش رياح أو مطر.', duration: 4.5, palette: 'amber' },
        { title: 'تابعنا للمزيد', text: 'الكون أكبر بكتير مما نتخيل! لو عجبتك المعلومة شارك الفيديو واستنى حقائق تانية قريب.', duration: 3.5, palette: 'teal' }
      ]
    },
    motivation: {
      topic: 'قصة بداية صغيرة',
      scenes: [
        { title: 'كل حاجة بتبدأ صغيرة', text: 'أكبر المشاريع اللي بتشوفها النهاردة بدأت بفكرة بسيطة في نوتة أو خطوة خايفة في البداية.', duration: 4.5, palette: 'terracotta' },
        { title: 'ما تستناش الكمال', text: 'لو استنيت الظروف تكون مثالية مش هتبدأ أبداً. ابدأ بالإمكانيات اللي في إيدك دلوقتي وطورها مع الوقت.', duration: 4.5, palette: 'amber' },
        { title: 'الفشل جزء من الطريق', text: 'كل محاولة مش بتنجح بتعلمك درس يقربك أكتر للطريقة الصح. المهم إنك تكمل وماتقفش.', duration: 4.5, palette: 'forest' },
        { title: 'دورك دلوقتي', text: 'خد أول خطوة النهاردة مهما كانت صغيرة. بعد سنة هتفتكر اللحظة دي وتشكر نفسك عليها.', duration: 4, palette: 'teal' }
      ]
    }
  };

  /* -------------------- State -------------------- */
  let settings = loadJSON(STORAGE_KEYS.settings, {
    provider: 'gemini',
    model: PROVIDER_DEFAULTS.gemini.model,
    apiKey: '',
    customBaseUrl: 'http://localhost:11434/v1/chat/completions',
    systemPrompt: DEFAULT_SYSTEM_PROMPT
  });

  let chats = loadJSON(STORAGE_KEYS.chats, []);
  let activeChatId = localStorage.getItem(STORAGE_KEYS.activeChat) || '';
  if (!chats.length) {
    const initial = createChatObject();
    chats = [initial];
    activeChatId = initial.id;
    saveChats();
  } else if (!chats.find((c) => c.id === activeChatId)) {
    activeChatId = chats[0].id;
  }

  let pendingImage = null; // { dataUrl, mimeType, name }
  let isGenerating = false;
  let speechRec = null;
  let isListening = false;
  let currentSpeakingBtn = null;

  // Video studio state
  const savedStudio = loadJSON(STORAGE_KEYS.studio, null);
  let studioState = savedStudio || {
    topic: VIDEO_TEMPLATES.productivity.topic,
    aspect: '9:16',
    captionStyle: 'classic',
    musicMode: 'calm',
    musicVol: 0.28,
    watermark: '',
    scenes: VIDEO_TEMPLATES.productivity.scenes.map((s) => ({
      id: uid(),
      title: s.title,
      text: s.text,
      duration: s.duration,
      palette: s.palette,
      imageDataUrl: null
    }))
  };

  // Runtime image cache & audio state (not serialized)
  const sceneImageCache = new Map();
  let voiceoverBlob = null;
  let voiceoverBuffer = null;
  let voiceoverName = '';
  let micRecorder = null;
  let micChunks = [];
  let isRecordingVoice = false;

  // Playback & export engine state
  let audioCtx = null;
  let activeAudioNodes = [];
  let activeMusicTimer = null;
  let isPlaying = false;
  let isExporting = false;
  let cancelExportFlag = false;
  let playTime = 0;
  let playLastTs = 0;
  let rafId = null;
  let lastTtsSceneIdx = -1;
  let currentExportObjectUrl = null;

  /* -------------------- DOM Helpers -------------------- */
  const $ = (id) => document.getElementById(id);

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
      return true;
    } catch (err) {
      console.warn('Storage save failed:', err);
      return false;
    }
  }

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function createChatObject(title = 'محادثة جديدة') {
    return { id: uid(), title, updatedAt: Date.now(), messages: [] };
  }

  function saveChats() {
    saveJSON(STORAGE_KEYS.chats, chats);
    localStorage.setItem(STORAGE_KEYS.activeChat, activeChatId);
  }

  function saveStudio() {
    // Store studio metadata (skip huge images if quota exceeded)
    const ok = saveJSON(STORAGE_KEYS.studio, studioState);
    if (!ok) {
      const slim = {
        ...studioState,
        scenes: studioState.scenes.map((s) => ({ ...s, imageDataUrl: null }))
      };
      saveJSON(STORAGE_KEYS.studio, slim);
    }
  }

  function getActiveChat() {
    let chat = chats.find((c) => c.id === activeChatId);
    if (!chat) {
      chat = createChatObject();
      chats.unshift(chat);
      activeChatId = chat.id;
      saveChats();
    }
    return chat;
  }

  function showToast(msg, duration = 2800) {
    const container = $('toastContainer');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.2s ease';
      setTimeout(() => el.remove(), 220);
    }, duration);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeUrl(url) {
    const trimmed = String(url || '').trim();
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return '';
  }

  /* Safe Markdown Renderer */
  function renderMarkdown(text) {
    const src = String(text || '');
    const codeBlocks = [];
    // Extract fenced code blocks first
    let processed = src.replace(/```([a-zA-Z0-9_+-]*)\n([\s\S]*?)```/g, (_, lang, code) => {
      const idx = codeBlocks.length;
      codeBlocks.push({ lang: lang || 'code', code: code.replace(/\n$/, '') });
      return `@@CODEBLOCK_${idx}@@`;
    });

    // Escape remaining HTML
    processed = escapeHtml(processed);

    // Inline code
    processed = processed.replace(/`([^`\n]+)`/g, '<code>$1</code>');
    // Bold & italic
    processed = processed.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
    processed = processed.replace(/(?<!\*)\*([^*\n]+)\*(?!\*)/g, '<em>$1</em>');
    // Safe links [text](url)
    processed = processed.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (_, label, href) => {
      const safe = safeUrl(href);
      return safe ? `<a href="${escapeHtml(safe)}" target="_blank" rel="noopener noreferrer">${label}</a>` : label;
    });

    // Split into lines and build blocks
    const lines = processed.split('\n');
    const out = [];
    let listType = null; // 'ul' | 'ol'
    let pBuf = [];

    const flushP = () => {
      if (pBuf.length) {
        out.push(`<p>${pBuf.join('<br>')}</p>`);
        pBuf = [];
      }
    };
    const flushList = () => {
      if (listType) {
        out.push(`</${listType}>`);
        listType = null;
      }
    };

    for (const rawLine of lines) {
      const line = rawLine.trim();
      const codeMatch = line.match(/^@@CODEBLOCK_(\d+)@@$/);
      if (codeMatch) {
        flushP();
        flushList();
        const block = codeBlocks[Number(codeMatch[1])];
        out.push(
          `<div class="code-block-wrap"><div class="code-block-head"><span>${escapeHtml(block.lang)}</span><button type="button" class="code-copy-btn" data-copy-code="${codeMatch[1]}">نسخ</button></div><pre><code>${escapeHtml(block.code)}</code></pre></div>`
        );
        continue;
      }
      if (!line) {
        flushP();
        flushList();
        continue;
      }
      const hMatch = line.match(/^(#{1,3})\s+(.+)$/);
      if (hMatch) {
        flushP();
        flushList();
        const lvl = hMatch[1].length;
        out.push(`<h${lvl}>${hMatch[2]}</h${lvl}>`);
        continue;
      }
      const ulMatch = line.match(/^[-*•]\s+(.+)$/);
      if (ulMatch) {
        flushP();
        if (listType !== 'ul') {
          flushList();
          out.push('<ul>');
          listType = 'ul';
        }
        out.push(`<li>${ulMatch[1]}</li>`);
        continue;
      }
      const olMatch = line.match(/^\d+[.)]\s+(.+)$/);
      if (olMatch) {
        flushP();
        if (listType !== 'ol') {
          flushList();
          out.push('<ol>');
          listType = 'ol';
        }
        out.push(`<li>${olMatch[1]}</li>`);
        continue;
      }
      flushList();
      pBuf.push(line);
    }
    flushP();
    flushList();

    // Return HTML and code blocks map for safe copy button wiring
    return { html: out.join(''), codeBlocks };
  }

  /* -------------------- Theme & Navigation -------------------- */
  function applyTheme(theme) {
    const t = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', t);
    localStorage.setItem(STORAGE_KEYS.theme, t);
    const label = $('themeLabel');
    if (label) label.textContent = t === 'light' ? 'داكن' : 'فاتح';
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    applyTheme(current === 'dark' ? 'light' : 'dark');
  }

  function switchView(viewName) {
    document.querySelectorAll('.view-panel').forEach((p) => {
      p.classList.toggle('active', p.id === `view-${viewName}`);
    });
    document.querySelectorAll('[data-view]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });
    if (viewName === 'studio') {
      renderCanvasFrame(playTime);
    } else if (isPlaying && !isExporting) {
      pausePreview();
    }
  }

  /* -------------------- PIN Lock (SHA-256) -------------------- */
  async function hashPin(pin) {
    const data = new TextEncoder().encode('rafeeqi_salt::' + pin);
    if (window.crypto && window.crypto.subtle) {
      const buf = await window.crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
    }
    // Lightweight fallback hash only if subtle unavailable (e.g. insecure http://)
    let h = 5381;
    const str = 'rafeeqi_salt::' + pin;
    for (let i = 0; i < str.length; i++) h = ((h << 5) + h) + str.charCodeAt(i);
    return 'fb_' + (h >>> 0).toString(16);
  }

  function updatePinUI() {
    const hasPin = Boolean(localStorage.getItem(STORAGE_KEYS.pinHash));
    $('removePinBtn').classList.toggle('hidden', !hasPin);
    $('manualLockBtn').classList.toggle('hidden', !hasPin);
    $('pinStatusText').textContent = hasPin
      ? 'القفل مفعّل الآن. سيطلب التطبيق الرقم السري عند فتحه.'
      : 'غير مفعّل حالياً. تقدر تحط رقم سري (4-6 أرقام) عشان محدش يفتح محادثاتك من موبايلك.';
  }

  function lockApp() {
    if (!localStorage.getItem(STORAGE_KEYS.pinHash)) return;
    $('unlockPinInput').value = '';
    $('lockError').textContent = '';
    $('lockScreen').classList.remove('hidden');
    setTimeout(() => $('unlockPinInput').focus(), 80);
  }

  async function tryUnlock() {
    const pin = $('unlockPinInput').value.trim();
    const stored = localStorage.getItem(STORAGE_KEYS.pinHash);
    if (!stored) {
      $('lockScreen').classList.add('hidden');
      return;
    }
    const hashed = await hashPin(pin);
    if (hashed === stored) {
      $('lockScreen').classList.add('hidden');
      $('lockError').textContent = '';
    } else {
      $('lockError').textContent = 'الرقم السري غير صحيح، حاول مرة أخرى.';
      $('unlockPinInput').value = '';
      $('unlockPinInput').focus();
    }
  }

  /* -------------------- Settings & Provider Connection -------------------- */
  function updateConnectionStatusUI() {
    const prov = PROVIDER_DEFAULTS[settings.provider] || PROVIDER_DEFAULTS.gemini;
    const ready = !prov.needsKey || Boolean(settings.apiKey.trim());
    $('railStatusDot').classList.toggle('connected', ready);
    $('railStatusText').textContent = ready
      ? `متصل: ${prov.label}`
      : 'بانتظار مفتاح API مجاني';
  }

  function syncSettingsForm() {
    $('providerSelect').value = settings.provider;
    $('modelInput').value = settings.model;
    $('apiKeyInput').value = settings.apiKey;
    $('customBaseUrlInput').value = settings.customBaseUrl || 'http://localhost:11434/v1/chat/completions';
    $('systemPromptInput').value = settings.systemPrompt || DEFAULT_SYSTEM_PROMPT;
    const prov = PROVIDER_DEFAULTS[settings.provider] || PROVIDER_DEFAULTS.gemini;
    $('modelHint').textContent = prov.hint;
    $('customUrlField').classList.toggle('hidden', settings.provider !== 'custom');
    updateConnectionStatusUI();
  }

  function saveSettingsFromForm() {
    settings = {
      provider: $('providerSelect').value,
      model: $('modelInput').value.trim() || PROVIDER_DEFAULTS[$('providerSelect').value].model,
      apiKey: $('apiKeyInput').value.trim(),
      customBaseUrl: $('customBaseUrlInput').value.trim() || 'http://localhost:11434/v1/chat/completions',
      systemPrompt: $('systemPromptInput').value.trim() || DEFAULT_SYSTEM_PROMPT
    };
    saveJSON(STORAGE_KEYS.settings, settings);
    updateConnectionStatusUI();
    renderChat();
    showToast('تم حفظ الإعدادات على جهازك');
  }

  /* Unified AI Request */
  async function callAI(messages, { systemPrompt, temperature = 0.7 } = {}) {
    const cfg = settings;
    const prov = PROVIDER_DEFAULTS[cfg.provider] || PROVIDER_DEFAULTS.gemini;
    if (prov.needsKey && !cfg.apiKey.trim()) {
      throw new Error('لم تضف مفتاح API بعد. افتح تبويب "الإعدادات" وضع مفتاحك المجاني (مثل Google Gemini).');
    }

    const sys = systemPrompt || cfg.systemPrompt || DEFAULT_SYSTEM_PROMPT;

    if (cfg.provider === 'gemini') {
      const model = encodeURIComponent(cfg.model || 'gemini-3.5-flash-lite');
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
      const contents = messages.map((m) => {
        const parts = [];
        if (m.image && m.image.dataUrl) {
          const [meta, b64] = m.image.dataUrl.split(',');
          const mimeMatch = meta.match(/data:(.*?);base64/);
          parts.push({
            inline_data: {
              mime_type: mimeMatch ? mimeMatch[1] : (m.image.mimeType || 'image/jpeg'),
              data: b64
            }
          });
        }
        parts.push({ text: m.content || 'اوصف الصورة دي' });
        return { role: m.role === 'assistant' ? 'model' : 'user', parts };
      });

      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': cfg.apiKey.trim()
        },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: sys }] },
          contents,
          generationConfig: { temperature }
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const errMsg = data?.error?.message || `خطأ من Gemini (HTTP ${res.status})`;
        throw new Error(errMsg);
      }
      const reply = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
      if (!reply) throw new Error('لم يصل رد نصي من الموديل.');
      return reply;
    }

    // OpenAI-compatible: Groq / OpenRouter / Custom (Ollama)
    let endpoint = cfg.customBaseUrl;
    if (cfg.provider === 'groq') endpoint = 'https://api.groq.com/openai/v1/chat/completions';
    if (cfg.provider === 'openrouter') endpoint = 'https://openrouter.ai/api/v1/chat/completions';

    const headers = { 'Content-Type': 'application/json' };
    if (cfg.apiKey.trim()) headers['Authorization'] = `Bearer ${cfg.apiKey.trim()}`;
    if (cfg.provider === 'openrouter') {
      headers['X-Title'] = 'Rafeeqi Personal Assistant';
    }

    const apiMessages = [{ role: 'system', content: sys }];
    for (const m of messages) {
      if (m.image && m.image.dataUrl && cfg.provider !== 'groq') {
        apiMessages.push({
          role: m.role,
          content: [
            { type: 'text', text: m.content || 'اوصف الصورة دي' },
            { type: 'image_url', image_url: { url: m.image.dataUrl } }
          ]
        });
      } else {
        apiMessages.push({ role: m.role, content: m.content });
      }
    }

    const res = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: cfg.model || prov.model,
        messages: apiMessages,
        temperature
      })
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const errMsg = data?.error?.message || `خطأ في الاتصال بالخدمة (HTTP ${res.status})`;
      throw new Error(errMsg);
    }
    const reply = data?.choices?.[0]?.message?.content;
    if (!reply) throw new Error('لم يصل رد نصي من السيرفر.');
    return reply;
  }

  async function testConnection() {
    saveSettingsFromForm();
    const box = $('connectionTestResult');
    box.className = 'status-box';
    box.textContent = 'جاري اختبار الاتصال...';
    box.classList.remove('hidden');
    try {
      const reply = await callAI([{ role: 'user', content: 'رد بكلمة واحدة فقط: متصل' }], { temperature: 0.1 });
      box.className = 'status-box ok';
      box.textContent = `الاتصال شغال بنجاح! رد الموديل: "${reply.trim().slice(0, 60)}"`;
    } catch (err) {
      box.className = 'status-box err';
      box.textContent = err.message;
    }
  }

  /* -------------------- Chat UI & Logic -------------------- */
  function renderChat() {
    const chat = getActiveChat();
    $('chatHeaderTitle').textContent = chat.title;
    const container = $('chatMessages');
    container.innerHTML = '';

    if (!chat.messages.length) {
      const prov = PROVIDER_DEFAULTS[settings.provider] || PROVIDER_DEFAULTS.gemini;
      const needsKey = prov.needsKey && !settings.apiKey.trim();

      const empty = document.createElement('div');
      empty.className = 'chat-empty';
      empty.innerHTML = `
        <img class="empty-icon" src="${BOT_ICON_SRC}" alt="رفيقي" />
        <h2>أهلاً بيك في رفيقي</h2>
        <p>مساعدك الذكي الخاص بيك على جهازك. اكتبلي أي سؤال، اطلب كود، ارفع صورة، أو حوّل أي إجابة لفيديو مونتاج مجاني.</p>
        ${needsKey ? `
          <div class="setup-banner">
            <div>
              <strong>خطوة واحدة لتشغيل الذكاء الاصطناعي</strong>
              <span>أضف مفتاح API مجاني (Google Gemini أو Groq) في الإعدادات.</span>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="jumpToSettingsBtn">إضافة المفتاح</button>
          </div>
        ` : ''}
        <div class="quick-prompts">
          <button type="button" class="quick-card" data-prompt="اكتبلي سكريبت فيديو ريلز 30 ثانية عن 3 نصائح للتفوق وتنظيم الوقت، مقسم على 4 مشاهد قصيرة.">
            <span class="quick-card-title">سكريبت ريلز جاهز</span>
            <span class="quick-card-desc">وحوّله بعدها لفيديو من زرار واحد</span>
          </button>
          <button type="button" class="quick-card" data-prompt="اعملي خطة عملية لمدة أسبوع أتعلم فيها أساسيات البرمجة وأنا بذاكر ساعة واحدة يومياً.">
            <span class="quick-card-title">خطة تعلم منظمة</span>
            <span class="quick-card-desc">جدول بسيط قابل للتنفيذ يومياً</span>
          </button>
          <button type="button" class="quick-card" data-prompt="اكتبلي رسالة اعتذار احترافية ولطيفة باللغة العربية لعميل بسبب تأخير بسيط في تسليم الطلب.">
            <span class="quick-card-title">كتابة رسالة احترافية</span>
            <span class="quick-card-desc">صياغة ذكية وسريعة لأي موقف</span>
          </button>
          <button type="button" class="quick-card" data-prompt="اشرحلي فكرة الـ HTML و CSS و JavaScript ببساطة كأني عمري 12 سنة مع مثال صغير.">
            <span class="quick-card-title">شرح مبسّط للبرمجة</span>
            <span class="quick-card-desc">أمثلة واضحة وبدون تعقيد</span>
          </button>
        </div>
      `;
      container.appendChild(empty);

      empty.querySelector('#jumpToSettingsBtn')?.addEventListener('click', () => switchView('settings'));
      empty.querySelectorAll('.quick-card').forEach((card) => {
        card.addEventListener('click', () => {
          $('chatInput').value = card.dataset.prompt;
          autoResizeTextarea($('chatInput'));
          sendMessage();
        });
      });
      return;
    }

    for (const msg of chat.messages) {
      container.appendChild(buildMessageEl(msg));
    }
    if (isGenerating) {
      const typingRow = document.createElement('div');
      typingRow.className = 'msg-row assistant';
      typingRow.id = 'typingRow';
      typingRow.innerHTML = `
        <div class="msg-avatar bot"><img src="${BOT_ICON_SRC}" alt="رفيقي" /></div>
        <div class="msg-body"><div class="msg-bubble"><div class="typing-dots"><span></span><span></span><span></span></div></div></div>
      `;
      container.appendChild(typingRow);
    }
    scrollChatToBottom();
  }

  function buildMessageEl(msg) {
    const row = document.createElement('div');
    row.className = `msg-row ${msg.role === 'user' ? 'user' : (msg.error ? 'assistant error' : 'assistant')}`;

    const avatar = document.createElement('div');
    avatar.className = `msg-avatar ${msg.role === 'user' ? 'user' : 'bot'}`;
    if (msg.role === 'user') {
      avatar.textContent = 'أنا';
    } else {
      const img = document.createElement('img');
      img.src = BOT_ICON_SRC;
      img.alt = 'رفيقي';
      avatar.appendChild(img);
    }

    const body = document.createElement('div');
    body.className = 'msg-body';

    const bubble = document.createElement('div');
    bubble.className = 'msg-bubble';

    if (msg.image && msg.image.dataUrl) {
      const attachImg = document.createElement('img');
      attachImg.className = 'msg-attach-img';
      attachImg.src = msg.image.dataUrl;
      attachImg.alt = 'صورة مرفقة';
      bubble.appendChild(attachImg);
    }

    if (msg.role === 'user') {
      const p = document.createElement('div');
      p.style.whiteSpace = 'pre-wrap';
      p.textContent = msg.content;
      bubble.appendChild(p);
    } else {
      const mdWrap = document.createElement('div');
      mdWrap.className = 'md-content';
      const { html, codeBlocks } = renderMarkdown(msg.content);
      mdWrap.innerHTML = html;
      mdWrap.querySelectorAll('[data-copy-code]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const blk = codeBlocks[Number(btn.dataset.copyCode)];
          if (!blk) return;
          copyText(blk.code, 'تم نسخ الكود');
        });
      });
      bubble.appendChild(mdWrap);
    }

    body.appendChild(bubble);

    if (msg.role === 'assistant' && !msg.error) {
      const actions = document.createElement('div');
      actions.className = 'msg-actions';

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'msg-action-btn';
      copyBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg><span>نسخ</span>';
      copyBtn.addEventListener('click', () => copyText(msg.content, 'تم نسخ الرد'));

      const speakBtn = document.createElement('button');
      speakBtn.type = 'button';
      speakBtn.className = 'msg-action-btn';
      speakBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg><span>استمع</span>';
      speakBtn.addEventListener('click', () => toggleSpeakText(msg.content, speakBtn));

      const toVideoBtn = document.createElement('button');
      toVideoBtn.type = 'button';
      toVideoBtn.className = 'msg-action-btn';
      toVideoBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="15" height="16" rx="2"/><path d="m17 10 5-3v10l-5-3z"/></svg><span>حوّل لفيديو</span>';
      toVideoBtn.addEventListener('click', () => sendTextToStudio(msg.content));

      actions.append(copyBtn, speakBtn, toVideoBtn);
      body.appendChild(actions);
    }

    row.append(avatar, body);
    return row;
  }

  function scrollChatToBottom() {
    const sc = $('chatScroll');
    requestAnimationFrame(() => {
      sc.scrollTop = sc.scrollHeight;
    });
  }

  function autoResizeTextarea(el) {
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 150) + 'px';
  }

  async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg || 'تم النسخ');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast(successMsg || 'تم النسخ');
    }
  }

  function stopSpeaking() {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    if (currentSpeakingBtn) {
      const span = currentSpeakingBtn.querySelector('span');
      if (span) span.textContent = 'استمع';
      currentSpeakingBtn = null;
    }
  }

  function toggleSpeakText(text, btn) {
    if (!('speechSynthesis' in window)) {
      showToast('متصفحك لا يدعم قراءة النص بالصوت');
      return;
    }
    if (currentSpeakingBtn === btn) {
      stopSpeaking();
      return;
    }
    stopSpeaking();
    const clean = text.replace(/```[\s\S]*?```/g, ' كود برمجي ').replace(/[*#`]/g, '');
    const utter = new SpeechSynthesisUtterance(clean);
    const voices = window.speechSynthesis.getVoices();
    const arVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('ar'));
    if (arVoice) utter.voice = arVoice;
    utter.lang = 'ar-EG';
    utter.rate = 1;
    currentSpeakingBtn = btn;
    const span = btn.querySelector('span');
    if (span) span.textContent = 'إيقاف';
    utter.onend = () => stopSpeaking();
    utter.onerror = () => stopSpeaking();
    window.speechSynthesis.speak(utter);
  }

  async function sendMessage() {
    if (isGenerating) return;
    const input = $('chatInput');
    const text = input.value.trim();
    if (!text && !pendingImage) return;

    const chat = getActiveChat();
    const userMsg = {
      id: uid(),
      role: 'user',
      content: text || 'اوصفلي الصورة دي وساعدني فيها.',
      image: pendingImage ? { ...pendingImage } : null,
      createdAt: Date.now()
    };

    if (!chat.messages.length) {
      chat.title = userMsg.content.slice(0, 34) + (userMsg.content.length > 34 ? '…' : '');
    }
    chat.messages.push(userMsg);
    chat.updatedAt = Date.now();
    saveChats();

    input.value = '';
    autoResizeTextarea(input);
    clearPendingImage();

    isGenerating = true;
    $('sendChatBtn').disabled = true;
    renderChat();

    try {
      // Send last 14 messages for context efficiency
      const history = chat.messages.slice(-14).filter((m) => !m.error);
      const replyText = await callAI(history);
      chat.messages.push({
        id: uid(),
        role: 'assistant',
        content: replyText,
        createdAt: Date.now()
      });
    } catch (err) {
      chat.messages.push({
        id: uid(),
        role: 'assistant',
        content: `تعذّر الحصول على رد: ${err.message}`,
        error: true,
        createdAt: Date.now()
      });
    } finally {
      isGenerating = false;
      $('sendChatBtn').disabled = false;
      chat.updatedAt = Date.now();
      saveChats();
      renderChat();
    }
  }

  /* Image compression for attachments & video scenes */
  function readAndCompressImage(file, maxSide = 1200, quality = 0.84) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('فشل قراءة الصورة'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('صيغة الصورة غير مدعومة'));
        img.onload = () => {
          let w = img.width;
          let h = img.height;
          if (Math.max(w, h) > maxSide) {
            const scale = maxSide / Math.max(w, h);
            w = Math.round(w * scale);
            h = Math.round(h * scale);
          }
          const c = document.createElement('canvas');
          c.width = w;
          c.height = h;
          c.getContext('2d').drawImage(img, 0, 0, w, h);
          const dataUrl = c.toDataURL('image/jpeg', quality);
          resolve({ dataUrl, mimeType: 'image/jpeg', name: file.name });
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function clearPendingImage() {
    pendingImage = null;
    $('attachPreview').classList.add('hidden');
    $('chatImageInput').value = '';
  }

  /* Voice Input */
  function toggleVoiceInput() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      showToast('متصفحك لا يدعم الإملاء الصوتي، جرّب Chrome');
      return;
    }
    if (isListening && speechRec) {
      speechRec.stop();
      return;
    }
    speechRec = new SpeechRec();
    speechRec.lang = 'ar-EG';
    speechRec.interimResults = false;
    speechRec.maxAlternatives = 1;

    isListening = true;
    $('voiceInputBtn').classList.add('recording');
    showToast('بتسمعك دلوقتي... اتكلم');

    speechRec.onresult = (e) => {
      const transcript = e.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        const input = $('chatInput');
        input.value = (input.value ? input.value + ' ' : '') + transcript;
        autoResizeTextarea(input);
      }
    };
    speechRec.onerror = () => {
      showToast('ماقدرتش أسمع الصوت، تأكد من إذن الميكروفون');
    };
    speechRec.onend = () => {
      isListening = false;
      $('voiceInputBtn').classList.remove('recording');
    };
    speechRec.start();
  }

  /* Threads Drawer */
  function openThreadsDrawer() {
    renderThreadsList();
    $('drawerBackdrop').classList.add('open');
    $('threadsDrawer').classList.add('open');
  }

  function closeThreadsDrawer() {
    $('drawerBackdrop').classList.remove('open');
    $('threadsDrawer').classList.remove('open');
  }

  function renderThreadsList() {
    const list = $('threadsList');
    list.innerHTML = '';
    const sorted = [...chats].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    for (const c of sorted) {
      const item = document.createElement('div');
      item.className = `thread-item ${c.id === activeChatId ? 'active' : ''}`;

      const sel = document.createElement('button');
      sel.type = 'button';
      sel.className = 'thread-select';
      sel.innerHTML = `
        <span class="thread-title">${escapeHtml(c.title)}</span>
        <span class="thread-meta">${c.messages.length} رسالة</span>
      `;
      sel.addEventListener('click', () => {
        activeChatId = c.id;
        saveChats();
        renderChat();
        closeThreadsDrawer();
      });

      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'icon-btn danger';
      del.style.height = '32px';
      del.style.minWidth = '32px';
      del.setAttribute('aria-label', 'حذف المحادثة');
      del.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>';
      del.addEventListener('click', (e) => {
        e.stopPropagation();
        chats = chats.filter((x) => x.id !== c.id);
        if (!chats.length) chats = [createChatObject()];
        if (activeChatId === c.id) activeChatId = chats[0].id;
        saveChats();
        renderThreadsList();
        renderChat();
      });

      item.append(sel, del);
      list.appendChild(item);
    }
  }

  function startNewChat() {
    const fresh = createChatObject();
    chats.unshift(fresh);
    activeChatId = fresh.id;
    saveChats();
    renderChat();
    closeThreadsDrawer();
    $('chatInput').focus();
  }

  /* ==========================================================================
     FREE AUTO-MONTAGE VIDEO STUDIO
     ========================================================================== */

  function getPalette(id) {
    return PALETTES.find((p) => p.id === id) || PALETTES[0];
  }

  function getTotalDuration() {
    return studioState.scenes.reduce((sum, s) => sum + Math.max(2, Number(s.duration) || 4), 0) || 4;
  }

  function formatSec(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  const VIDEO_LENGTH_PRESETS = {
    short: {
      label: 'قصير (30–45 ثانية)',
      aspect: '9:16',
      batches: 1,
      perBatch: 5,
      minDur: 4,
      maxDur: 8,
      defaultDur: 6,
      words: '12–22 كلمة'
    },
    medium: {
      label: 'متوسط (2–3 دقائق)',
      aspect: '16:9',
      batches: 1,
      perBatch: 12,
      minDur: 10,
      maxDur: 16,
      defaultDur: 13,
      words: '24–36 كلمة'
    },
    long: {
      label: 'طويل (5–6 دقائق)',
      aspect: '16:9',
      batches: 2,
      perBatch: 11,
      minDur: 13,
      maxDur: 18,
      defaultDur: 15,
      words: '28–42 كلمة'
    },
    monetize: {
      label: 'طويل للربح (8–10 دقائق)',
      aspect: '16:9',
      batches: 3,
      perBatch: 12,
      minDur: 13,
      maxDur: 18,
      defaultDur: 15,
      words: '30–44 كلمة'
    }
  };

  function formatDurationLabel(sec) {
    if (sec >= 60) {
      const m = Math.floor(sec / 60);
      const r = Math.round(sec % 60);
      return `المدة: ${m}:${String(r).padStart(2, '0')} دقيقة (${studioState.scenes.length} مشهد)`;
    }
    return `المدة: ${sec.toFixed(1)} ثانية (${studioState.scenes.length} مشهد)`;
  }

  function buildChaptersText() {
    let cursor = 0;
    const lines = [];
    const step = Math.max(1, Math.ceil(studioState.scenes.length / 10));
    studioState.scenes.forEach((sc, idx) => {
      if (idx === 0 || idx % step === 0) {
        const title = (sc.title || `الفصل ${idx + 1}`).trim();
        lines.push(`${formatSec(cursor)} ${title}`);
      }
      cursor += Math.max(2, Number(sc.duration) || 4);
    });
    return lines.join('\n');
  }

  function sendTextToStudio(rawText) {
    const cleaned = rawText
      .replace(/```[\s\S]*?```/g, '')
      .replace(/[*#`]/g, '')
      .trim();
    const lines = cleaned
      .split(/\n+/)
      .map((l) => l.replace(/^[-•\d.)]+\s*/, '').trim())
      .filter((l) => l.length > 10)
      .slice(0, 40);

    if (!lines.length) {
      showToast('النص قصير جداً لتحويله لمشاهد');
      return;
    }

    studioState.scenes = lines.map((line, idx) => ({
      id: uid(),
      title: `مشهد ${idx + 1}`,
      text: line.slice(0, 280),
      duration: Math.min(20, Math.max(4, Math.round(line.length / 18))),
      palette: PALETTES[idx % PALETTES.length].id,
      imageDataUrl: null
    }));
    playTime = 0;
    saveStudio();
    renderStudioUI();
    switchView('studio');
    showToast(`تم تحويل الرد إلى ${studioState.scenes.length} مشهد!`);
  }

  async function generateVideoScriptWithAI() {
    const topic = $('videoTopicInput').value.trim();
    if (!topic) {
      showToast('اكتب موضوع الفيديو الأول');
      $('videoTopicInput').focus();
      return;
    }

    const presetKey = $('videoLengthSelect')?.value || 'short';
    const preset = VIDEO_LENGTH_PRESETS[presetKey] || VIDEO_LENGTH_PRESETS.short;

    // Automatically match YouTube 16:9 for medium/long/monetize videos
    studioState.aspect = preset.aspect;

    const prov = PROVIDER_DEFAULTS[settings.provider] || PROVIDER_DEFAULTS.gemini;
    if (prov.needsKey && !settings.apiKey.trim()) {
      studioState.topic = topic;
      const totalOffline = Math.min(12, preset.perBatch);
      studioState.scenes = Array.from({ length: totalOffline }, (_, idx) => ({
        id: uid(),
        title: idx === 0 ? topic.slice(0, 28) : idx === totalOffline - 1 ? 'الخلاصة والخطوة الجاية' : `النقطة ${idx}`,
        text: idx === 0
          ? `أهلاً بيكم! النهاردة هنتكلم بالتفصيل عن ${topic} بطريقة عملية ومبسطة تساعدك تفهم الصورة الكاملة.`
          : `هنا اكتب شرح النقطة رقم ${idx} عن ${topic}، وضيف مثال حقيقي أو صورة مختلفة عشان الفيديو يكون مشوّق ومناسب للربح على يوتيوب.`,
        duration: preset.defaultDur,
        palette: PALETTES[idx % PALETTES.length].id,
        imageDataUrl: null
      }));
      playTime = 0;
      saveStudio();
      renderStudioUI();
      showToast('تم تجهيز هيكل مبدئي (أضف مفتاح API لتوليد سكريبت كامل)');
      return;
    }

    const btn = $('generateScriptBtn');
    const orig = btn.innerHTML;
    btn.disabled = true;

    try {
      const allScenes = [];
      for (let b = 0; b < preset.batches; b++) {
        btn.textContent = preset.batches > 1
          ? `جاري الكتابة (${b + 1}/${preset.batches})...`
          : 'جاري الكتابة...';

        const isFirst = b === 0;
        const isLast = b === preset.batches - 1;
        const prevTitles = allScenes.map((s, i) => `${i + 1}. ${s.title}`).join(' | ');
        const partRole = preset.batches === 1
          ? 'الفيديو الكامل (بداية مشوقة ← محتوى مرتب وقوي ← خلاصة وخاتمة تشجع على الاشتراك).'
          : isFirst
            ? 'الجزء الأول (مقدمة مشوّقة Hook ثم بداية المحاور الأساسية بدون إنهاء الفيديو).'
            : isLast
              ? `الجزء الأخير (استكمال طبيعي بعد المحاور السابقة: ${prevTitles}. أضف أمثلة عميقة ثم خلاصة وخاتمة قوية ودعوة للتفاعل والاشتراك).`
              : `الجزء الأوسط رقم ${b + 1} (استكمال طبيعي بدون تكرار بعد المحاور السابقة: ${prevTitles}. قدّم معلومات جديدة ومثيرة تحافظ على تركيز المشاهد).`;

        const prompt = `اكتب سكريبت فيديو يوتيوب أصلي وعالي الجودة بالعربية (مناسب لتحقيق الربح بدون محتوى متكرر أو حشو) عن الموضوع التالي: "${topic}".
هذا هو: ${partRole}
اكتب EXACTLY ${preset.perBatch} مشاهد مختلفة تماماً ومشوقة.
أرجع النتيجة بصيغة JSON ARRAY فقط بدون أي نص خارج المصفوفة أو علامات ماركداون. كل عنصر يحتوي على:
- "title": عنوان قصير وجذاب (2-5 كلمات)
- "text": تعليق صوتي غني وواضح وممتع (${preset.words})
- "duration": رقم بالثواني من ${preset.minDur} إلى ${preset.maxDur}
- "palette": واحدة من ("teal","amber","slate","forest","terracotta")`;

        const raw = await callAI([{ role: 'user', content: prompt }], {
          systemPrompt: 'أنت كاتب سكريبتات يوتيوب محترف متخصص في زيادة مدة المشاهدة (Retention) والمحتوى الأصلي المناسب للربح. تُرجع دائماً JSON Array صالح فقط.',
          temperature: 0.7
        });

        const jsonMatch = raw.match(/\[[\s\S]*\]/);
        if (!jsonMatch) throw new Error(`لم يرجع الموديل قائمة مشاهد صالحة في الجزء ${b + 1}.`);
        const parsed = JSON.parse(jsonMatch[0]);
        if (!Array.isArray(parsed) || !parsed.length) throw new Error('قائمة المشاهد فارغة.');

        parsed.slice(0, preset.perBatch).forEach((item) => {
          const idx = allScenes.length;
          allScenes.push({
            id: uid(),
            title: String(item.title || `مشهد ${idx + 1}`).slice(0, 48),
            text: String(item.text || '').slice(0, 320),
            duration: Math.min(30, Math.max(3, Number(item.duration) || preset.defaultDur)),
            palette: PALETTES.some((p) => p.id === item.palette) ? item.palette : PALETTES[idx % PALETTES.length].id,
            imageDataUrl: null
          });
        });
      }

      studioState.topic = topic;
      studioState.scenes = allScenes;
      playTime = 0;
      saveStudio();
      renderStudioUI();
      showToast(`تم توليد ${allScenes.length} مشهد (${formatSec(getTotalDuration())} دقيقة)!`);
    } catch (err) {
      showToast('تعذر توليد السكريبت: ' + err.message, 4500);
    } finally {
      btn.disabled = false;
      btn.innerHTML = orig;
    }
  }

  async function generateYouTubeSeoPack() {
    const topic = $('videoTopicInput').value.trim() || studioState.topic || 'موضوع الفيديو';
    const chapters = buildChaptersText();
    const box = $('youtubePackBox');
    const ta = $('youtubePackText');
    const btn = $('generateYtSeoBtn');
    const orig = btn.textContent;

    const prov = PROVIDER_DEFAULTS[settings.provider] || PROVIDER_DEFAULTS.gemini;
    if (prov.needsKey && !settings.apiKey.trim()) {
      ta.value = `العنوان المقترح:\n${topic} — الدليل الكامل خطوة بخطوة\n\nالوصف:\nفي الفيديو ده هنشرح بالتفصيل ${topic} بأسلوب بسيط وعملي.\n\nالفصول:\n${chapters}\n\nالوسوم:\n${topic}, شرح, يوتيوب, تعليم`;
      box.classList.remove('hidden');
      showToast('تم تجهيز باقة نشر مبدئية مع فصول الفيديو');
      return;
    }

    btn.disabled = true;
    btn.textContent = 'جاري تجهيز العنوان والوصف...';
    try {
      const outline = studioState.scenes.slice(0, 12).map((s) => s.title).join(' - ');
      const prompt = `جهّز باقة نشر يوتيوب احترافية ومتوافقة مع SEO بالعربية لفيديو مدته ${formatSec(getTotalDuration())} عن: "${topic}".
عناوين بعض المشاهد: ${outline}.
اكتب فقط:
1) 3 عناوين جذابة قابلة للنقر (بدون تضليل).
2) وصف يوتيوب منسق (سطرين تشويق + ملخص الفائدة).
3) 10 كلمات مفتاحية (Tags) مفصولة بفاصلة.
4) فكرة بسيطة وجذابة للصورة المصغرة (Thumbnail).`;

      const reply = await callAI([{ role: 'user', content: prompt }], {
        systemPrompt: 'أنت خبير SEO ونمو قنوات يوتيوب عربية. إجاباتك مباشرة ومختصرة ومنظمة.',
        temperature: 0.6
      });
      ta.value = `${reply.trim()}\n\n--- فصول الفيديو (Chapters) ---\n${chapters}`;
      box.classList.remove('hidden');
      showToast('باقة النشر جاهزة للنسخ!');
    } catch (err) {
      showToast('تعذّر التوليد: ' + err.message, 4000);
    } finally {
      btn.disabled = false;
      btn.textContent = orig;
    }
  }

  function applyTemplate(key) {
    const tpl = VIDEO_TEMPLATES[key];
    if (!tpl) return;
    studioState.topic = tpl.topic;
    studioState.scenes = tpl.scenes.map((s) => ({
      id: uid(),
      title: s.title,
      text: s.text,
      duration: s.duration,
      palette: s.palette,
      imageDataUrl: null
    }));
    $('videoTopicInput').value = tpl.topic;
    playTime = 0;
    saveStudio();
    renderStudioUI();
    showToast('تم تحميل القالب الجاهز');
  }

  function renderStudioUI() {
    $('videoTopicInput').value = studioState.topic || '';
    $('captionStyleSelect').value = studioState.captionStyle;
    $('musicModeSelect').value = studioState.musicMode;
    $('musicVolSlider').value = Math.round((studioState.musicVol ?? 0.28) * 100);
    $('musicVolVal').textContent = Math.round((studioState.musicVol ?? 0.28) * 100) + '%';
    $('watermarkInput').value = studioState.watermark || '';

    document.querySelectorAll('#aspectToggle button').forEach((b) => {
      b.classList.toggle('active', b.dataset.aspect === studioState.aspect);
    });

    const canvas = $('videoCanvas');
    if (studioState.aspect === '16:9') {
      canvas.width = 1280;
      canvas.height = 720;
    } else {
      canvas.width = 720;
      canvas.height = 1280;
    }

    const total = getTotalDuration();
    $('totalDurationLabel').textContent = formatDurationLabel(total);
    $('timeReadout').textContent = `${formatSec(playTime)} / ${formatSec(total)}`;

    const list = $('scenesList');
    list.innerHTML = '';

    studioState.scenes.forEach((scene, idx) => {
      const pal = getPalette(scene.palette);
      const card = document.createElement('div');
      card.className = 'scene-item';

      const thumbBg = scene.imageDataUrl
        ? ''
        : `background: linear-gradient(150deg, ${pal.bg2}, ${pal.bg1} 55%, ${pal.bg3});`;

      card.innerHTML = `
        <div class="scene-head">
          <span class="scene-index">مشهد ${idx + 1}</span>
          <div class="scene-controls">
            <button type="button" class="icon-btn" style="height:30px;min-width:30px" data-action="up" ${idx === 0 ? 'disabled' : ''} title="لأعلى">↑</button>
            <button type="button" class="icon-btn" style="height:30px;min-width:30px" data-action="down" ${idx === studioState.scenes.length - 1 ? 'disabled' : ''} title="لأسفل">↓</button>
            <button type="button" class="icon-btn danger" style="height:30px;min-width:30px" data-action="del" ${studioState.scenes.length <= 1 ? 'disabled' : ''} title="حذف">✕</button>
          </div>
        </div>
        <div class="scene-body">
          <div class="scene-thumb-box">
            <div class="scene-thumb" style="${thumbBg}">
              ${scene.imageDataUrl
                ? `<img src="${scene.imageDataUrl}" alt="صورة المشهد" />`
                : `<span class="scene-thumb-label">خلفية فنية</span>`}
            </div>
            <input type="file" accept="image/*" class="hidden" data-role="file" />
            <button type="button" class="btn btn-secondary btn-sm" style="padding:5px 6px;font-size:0.72rem" data-action="pick-img">${scene.imageDataUrl ? 'تغيير' : 'صورة'}</button>
            ${scene.imageDataUrl ? `<button type="button" class="btn btn-ghost btn-sm" style="padding:3px 6px;font-size:0.7rem" data-action="clear-img">إزالة</button>` : ''}
          </div>
          <div class="scene-fields">
            <input class="input" type="text" data-role="title" placeholder="عنوان المشهد (اختياري)" value="${escapeHtml(scene.title)}" style="padding:7px 10px;font-size:0.86rem;font-weight:700" />
            <textarea class="textarea" data-role="text" placeholder="نص المشهد اللي هيظهر على الشاشة..." style="min-height:68px;padding:7px 10px;font-size:0.85rem">${escapeHtml(scene.text)}</textarea>
            <div class="scene-meta-row">
              <div class="palette-dots" aria-label="ألوان الخلفية">
                ${PALETTES.map((p) => `<button type="button" class="palette-dot ${p.id === scene.palette ? 'active' : ''}" data-pal="${p.id}" title="${p.name}" style="background:linear-gradient(135deg, ${p.bg2}, ${p.accent})"></button>`).join('')}
              </div>
              <label class="dur-inline">
                <span>المدة</span>
                <input class="input" type="number" min="2" max="30" step="0.5" data-role="dur" value="${scene.duration}" style="padding:4px 8px;font-size:0.8rem" />
                <span>ث</span>
              </label>
            </div>
          </div>
        </div>
      `;

      // Wire events
      card.querySelector('[data-action="up"]').addEventListener('click', () => {
        if (idx === 0) return;
        const arr = studioState.scenes;
        [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
        saveStudio();
        renderStudioUI();
      });
      card.querySelector('[data-action="down"]').addEventListener('click', () => {
        if (idx >= studioState.scenes.length - 1) return;
        const arr = studioState.scenes;
        [arr[idx + 1], arr[idx]] = [arr[idx], arr[idx + 1]];
        saveStudio();
        renderStudioUI();
      });
      card.querySelector('[data-action="del"]').addEventListener('click', () => {
        if (studioState.scenes.length <= 1) return;
        studioState.scenes.splice(idx, 1);
        playTime = Math.min(playTime, getTotalDuration());
        saveStudio();
        renderStudioUI();
      });

      const fileInp = card.querySelector('[data-role="file"]');
      card.querySelector('[data-action="pick-img"]').addEventListener('click', () => fileInp.click());
      fileInp.addEventListener('change', async (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        try {
          const compressed = await readAndCompressImage(f, 1280, 0.85);
          scene.imageDataUrl = compressed.dataUrl;
          sceneImageCache.delete(scene.id);
          getSceneImage(scene); // preload
          saveStudio();
          renderStudioUI();
        } catch (err) {
          showToast(err.message);
        }
      });
      card.querySelector('[data-action="clear-img"]')?.addEventListener('click', () => {
        scene.imageDataUrl = null;
        sceneImageCache.delete(scene.id);
        saveStudio();
        renderStudioUI();
      });

      card.querySelector('[data-role="title"]').addEventListener('input', (e) => {
        scene.title = e.target.value;
        saveStudio();
        renderCanvasFrame(playTime);
      });
      card.querySelector('[data-role="text"]').addEventListener('input', (e) => {
        scene.text = e.target.value;
        saveStudio();
        renderCanvasFrame(playTime);
      });
      card.querySelector('[data-role="dur"]').addEventListener('change', (e) => {
        const v = Math.min(30, Math.max(2, Number(e.target.value) || 4));
        scene.duration = v;
        e.target.value = v;
        $('totalDurationLabel').textContent = formatDurationLabel(getTotalDuration());
        $('timeReadout').textContent = `${formatSec(playTime)} / ${formatSec(getTotalDuration())}`;
        saveStudio();
        renderCanvasFrame(playTime);
      });
      card.querySelectorAll('[data-pal]').forEach((dot) => {
        dot.addEventListener('click', () => {
          scene.palette = dot.dataset.pal;
          card.querySelectorAll('[data-pal]').forEach((d) => d.classList.toggle('active', d === dot));
          saveStudio();
          renderStudioUI();
        });
      });

      list.appendChild(card);
    });

    renderCanvasFrame(playTime);
  }

  function getSceneImage(scene) {
    if (!scene.imageDataUrl) return null;
    if (sceneImageCache.has(scene.id)) {
      const cached = sceneImageCache.get(scene.id);
      if (cached.src === scene.imageDataUrl) return cached.complete ? cached : null;
    }
    const img = new Image();
    img.src = scene.imageDataUrl;
    img.onload = () => {
      if (!isPlaying && !isExporting) renderCanvasFrame(playTime);
    };
    sceneImageCache.set(scene.id, img);
    return img.complete ? img : null;
  }

  /* RTL Word Wrap for Canvas */
  function wrapArabicText(ctx, text, maxWidth) {
    const paragraphs = String(text || '').split('\n');
    const lines = [];
    for (const para of paragraphs) {
      const words = para.trim().split(/\s+/).filter(Boolean);
      if (!words.length) continue;
      let line = words[0];
      for (let i = 1; i < words.length; i++) {
        const test = line + ' ' + words[i];
        if (ctx.measureText(test).width <= maxWidth) {
          line = test;
        } else {
          lines.push(line);
          line = words[i];
        }
      }
      lines.push(line);
    }
    return lines;
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function findSceneAtTime(t) {
    const scenes = studioState.scenes;
    let cursor = 0;
    for (let i = 0; i < scenes.length; i++) {
      const dur = Math.max(2, Number(scenes[i].duration) || 4);
      if (t < cursor + dur || i === scenes.length - 1) {
        const localT = Math.max(0, Math.min(dur, t - cursor));
        return { index: i, scene: scenes[i], localT, dur, progress: dur > 0 ? localT / dur : 0 };
      }
      cursor += dur;
    }
    return { index: 0, scene: scenes[0], localT: 0, dur: 4, progress: 0 };
  }

  function drawSceneVisual(ctx, w, h, scene, idx, progress, globalT, alpha = 1) {
    ctx.save();
    ctx.globalAlpha = alpha;
    const pal = getPalette(scene.palette);
    const img = getSceneImage(scene);

    if (img) {
      // Object-fit cover with smooth Ken Burns zoom & alternating pan
      const imgRatio = img.width / img.height;
      const canvasRatio = w / h;
      let baseW, baseH;
      if (imgRatio > canvasRatio) {
        baseH = h;
        baseW = h * imgRatio;
      } else {
        baseW = w;
        baseH = w / imgRatio;
      }
      const zoom = idx % 2 === 0 ? 1.03 + progress * 0.1 : 1.13 - progress * 0.1;
      const drawW = baseW * zoom;
      const drawH = baseH * zoom;
      const panDir = idx % 2 === 0 ? 1 : -1;
      const panX = (progress - 0.5) * panDir * Math.min(28, (drawW - w) * 0.5);
      const panY = (progress - 0.5) * 14;
      ctx.drawImage(img, (w - drawW) / 2 + panX, (h - drawH) / 2 + panY, drawW, drawH);

      // Subtle atmospheric scrim for crisp caption readability
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, 'rgba(6,10,12,0.28)');
      grad.addColorStop(0.45, 'rgba(6,10,12,0.18)');
      grad.addColorStop(1, 'rgba(6,10,12,0.72)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    } else {
      // Layered editorial procedural backdrop
      const grad = ctx.createLinearGradient(0, 0, w * 0.9, h);
      grad.addColorStop(0, pal.bg1);
      grad.addColorStop(0.52, pal.bg2);
      grad.addColorStop(1, pal.bg3);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Soft drifting radial ambient light orbs
      const orb1X = w * (0.25 + 0.16 * Math.sin(globalT * 0.4 + idx));
      const orb1Y = h * (0.26 + 0.08 * Math.cos(globalT * 0.32 + idx));
      const orb1 = ctx.createRadialGradient(orb1X, orb1Y, 0, orb1X, orb1Y, Math.max(w, h) * 0.46);
      orb1.addColorStop(0, hexToRgba(pal.accent, 0.24));
      orb1.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = orb1;
      ctx.fillRect(0, 0, w, h);

      const orb2X = w * (0.78 - 0.14 * Math.cos(globalT * 0.35 + idx * 1.3));
      const orb2Y = h * (0.72 + 0.06 * Math.sin(globalT * 0.28));
      const orb2 = ctx.createRadialGradient(orb2X, orb2Y, 0, orb2X, orb2Y, Math.max(w, h) * 0.4);
      orb2.addColorStop(0, hexToRgba(pal.warm, 0.16));
      orb2.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = orb2;
      ctx.fillRect(0, 0, w, h);

      // Refined architectural arcs & floating particles
      ctx.save();
      ctx.strokeStyle = hexToRgba('#ffffff', 0.055);
      ctx.lineWidth = 2;
      const cx = w * 0.5;
      const cy = h * 0.38;
      const baseR = Math.min(w, h) * (0.28 + progress * 0.04);
      ctx.beginPath();
      ctx.arc(cx, cy, baseR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, baseR * 1.36, 0, Math.PI * 2);
      ctx.stroke();

      for (let i = 0; i < 12; i++) {
        const px = ((i * 197 + idx * 83) % 100) / 100 * w;
        const py = (((i * 131 + idx * 41) % 100) / 100 * h - progress * 48 + h) % h;
        const pr = 2 + (i % 4) * 1.4;
        ctx.fillStyle = hexToRgba(i % 2 === 0 ? pal.accent : '#ffffff', 0.13 + (i % 3) * 0.05);
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Subtle vignette
      const vig = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.25, w / 2, h / 2, Math.max(w, h) * 0.78);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(0,0,0,0.48)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }

    // Scene Caption Overlay
    const style = studioState.captionStyle || 'classic';
    const isPortrait = h > w;
    const padX = isPortrait ? 56 : 96;
    const maxTextW = w - padX * 2;
    const enterEase = (idx === 0 && globalT < 0.05) || (!isPlaying && !isExporting && progress < 0.02)
      ? 1
      : Math.min(1, progress / 0.14);
    const slideY = (1 - easeOutCubic(enterEase)) * 22;

    ctx.save();
    ctx.globalAlpha = alpha * Math.min(1, enterEase * 1.2);
    ctx.translate(0, slideY);
    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const titleSize = isPortrait ? 46 : 42;
    const bodySize = isPortrait ? 34 : 30;
    const titleFont = `800 ${titleSize}px Cairo, 'IBM Plex Sans Arabic', sans-serif`;
    const bodyFont = `600 ${bodySize}px Cairo, 'IBM Plex Sans Arabic', sans-serif`;

    ctx.font = bodyFont;
    const bodyLines = wrapArabicText(ctx, scene.text, maxTextW - 36).slice(0, 6);
    const bodyLH = bodySize * 1.52;

    const hasTitle = Boolean(scene.title && scene.title.trim());
    let titleLines = [];
    if (hasTitle) {
      ctx.font = titleFont;
      titleLines = wrapArabicText(ctx, scene.title, maxTextW - 36).slice(0, 2);
    }
    const titleLH = titleSize * 1.32;

    const totalTextH =
      (titleLines.length ? titleLines.length * titleLH + 16 : 0) +
      bodyLines.length * bodyLH;

    const centerY = style === 'cinematic'
      ? h - (isPortrait ? 210 : 120) - totalTextH / 2
      : h * (isPortrait ? 0.52 : 0.55);

    const startY = centerY - totalTextH / 2;

    if (style === 'classic') {
      const boxW = Math.min(w - 64, maxTextW + 34);
      const boxH = totalTextH + 56;
      const boxX = (w - boxW) / 2;
      const boxY = startY - 28;
      ctx.fillStyle = 'rgba(8, 12, 14, 0.58)';
      roundRectPath(ctx, boxX, boxY, boxW, boxH, 24);
      ctx.fill();
      ctx.strokeStyle = hexToRgba(pal.accent, 0.35);
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (style === 'cinematic') {
      const scrim = ctx.createLinearGradient(0, startY - 120, 0, h);
      scrim.addColorStop(0, 'rgba(0,0,0,0)');
      scrim.addColorStop(0.35, 'rgba(0,0,0,0.58)');
      scrim.addColorStop(1, 'rgba(0,0,0,0.86)');
      ctx.fillStyle = scrim;
      ctx.fillRect(0, startY - 120, w, h - (startY - 120));
    }

    let y = startY;
    if (titleLines.length) {
      ctx.font = titleFont;
      if (style === 'modern') {
        const widest = Math.max(...titleLines.map((l) => ctx.measureText(l).width));
        const pillW = Math.min(maxTextW + 30, widest + 48);
        const pillH = titleLines.length * titleLH + 16;
        ctx.fillStyle = pal.accent;
        roundRectPath(ctx, (w - pillW) / 2, y - 6, pillW, pillH, 14);
        ctx.fill();
        ctx.fillStyle = '#071A18';
      } else {
        ctx.fillStyle = pal.accent;
      }
      for (const l of titleLines) {
        ctx.fillText(l, w / 2, y + titleLH / 2);
        y += titleLH;
      }
      y += 16;
    }

    ctx.font = bodyFont;
    if (style === 'modern') {
      ctx.shadowColor = 'rgba(0,0,0,0.65)';
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 3;
    }
    ctx.fillStyle = '#F7F6F2';
    for (const l of bodyLines) {
      ctx.fillText(l, w / 2, y + bodyLH / 2);
      y += bodyLH;
    }

    ctx.restore();
    ctx.restore();
  }

  function hexToRgba(hex, a) {
    const h = hex.replace('#', '');
    const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
  }

  function easeOutCubic(x) {
    return 1 - Math.pow(1 - x, 3);
  }

  function renderCanvasFrame(t) {
    const canvas = $('videoCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const total = getTotalDuration();
    const clampedT = Math.max(0, Math.min(total, t));
    const cur = findSceneAtTime(clampedT);
    const fadeDur = 0.5;

    ctx.clearRect(0, 0, w, h);

    // Draw crossfade from previous scene if right at transition start
    if (cur.index > 0 && cur.localT < fadeDur) {
      const prevScene = studioState.scenes[cur.index - 1];
      drawSceneVisual(ctx, w, h, prevScene, cur.index - 1, 1, clampedT, 1);
      drawSceneVisual(ctx, w, h, cur.scene, cur.index, cur.progress, clampedT, cur.localT / fadeDur);
    } else {
      drawSceneVisual(ctx, w, h, cur.scene, cur.index, cur.progress, clampedT, 1);
    }

    // Clean progress bar at top: segmented for short reels, continuous for long YouTube videos
    const count = studioState.scenes.length;
    const topPad = h > w ? 44 : 26;
    const sidePad = 36;
    if (count > 10) {
      const barW = w - sidePad * 2;
      const ratio = total > 0 ? clampedT / total : 0;
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      roundRectPath(ctx, sidePad, topPad, barW, 5, 3);
      ctx.fill();
      if (ratio > 0) {
        ctx.fillStyle = '#ffffff';
        roundRectPath(ctx, sidePad + barW * (1 - ratio), topPad, barW * ratio, 5, 3);
        ctx.fill();
      }
    } else {
      const gap = 8;
      const segW = (w - sidePad * 2 - gap * (count - 1)) / count;
      for (let i = 0; i < count; i++) {
        const sx = w - sidePad - (i + 1) * segW - i * gap; // RTL right-to-left
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        roundRectPath(ctx, sx, topPad, segW, 5, 3);
        ctx.fill();
        let fillRatio = 0;
        if (i < cur.index) fillRatio = 1;
        else if (i === cur.index) fillRatio = cur.progress;
        if (fillRatio > 0) {
          ctx.fillStyle = '#ffffff';
          roundRectPath(ctx, sx + segW * (1 - fillRatio), topPad, segW * fillRatio, 5, 3);
          ctx.fill();
        }
      }
    }

    // Optional Watermark
    if (studioState.watermark && studioState.watermark.trim()) {
      ctx.save();
      ctx.direction = 'rtl';
      ctx.textAlign = 'center';
      ctx.font = `700 ${h > w ? 24 : 20}px Cairo, sans-serif`;
      ctx.fillStyle = 'rgba(255,255,255,0.68)';
      ctx.fillText(studioState.watermark.trim(), w / 2, h - (h > w ? 46 : 30));
      ctx.restore();
    }

    // Update scrubber & readout
    $('videoScrubber').value = Math.round((clampedT / total) * 1000);
    $('timeReadout').textContent = `${formatSec(clampedT)} / ${formatSec(total)}`;
  }

  /* Web Audio Synthesizer for Copyright-Free Ambient Music + Voiceover Mixing */
  function startAudioEngine(startOffset, totalDur, forExport) {
    stopAudioEngine();
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    audioCtx = new AudioCtx();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});

    const masterGain = audioCtx.createGain();
    masterGain.gain.value = 1;
    let streamDest = null;
    if (forExport) {
      streamDest = audioCtx.createMediaStreamDestination();
      masterGain.connect(streamDest);
    } else {
      masterGain.connect(audioCtx.destination);
    }

    // Voiceover buffer (if uploaded or recorded)
    if (voiceoverBuffer) {
      const voSrc = audioCtx.createBufferSource();
      voSrc.buffer = voiceoverBuffer;
      const voGain = audioCtx.createGain();
      voGain.gain.value = 1.0;
      voSrc.connect(voGain);
      voGain.connect(masterGain);
      const offset = Math.min(startOffset, Math.max(0, voiceoverBuffer.duration - 0.05));
      if (offset < voiceoverBuffer.duration) {
        voSrc.start(0, offset);
        activeAudioNodes.push(voSrc);
      }
    }

    // Synthesized ambient background music
    const mode = studioState.musicMode;
    const vol = Math.max(0, Math.min(0.8, Number(studioState.musicVol) || 0));
    if (mode !== 'none' && vol > 0.005) {
      const musicGain = audioCtx.createGain();
      musicGain.gain.value = vol * 0.28;
      musicGain.connect(masterGain);

      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = mode === 'upbeat' ? 1450 : 880;
      filter.connect(musicGain);

      const chordsCalm = [
        [220, 261.63, 329.63, 392.0], // Am7
        [174.61, 220, 261.63, 329.63], // Fmaj7
        [196.0, 246.94, 293.66, 392.0], // G
        [164.81, 196.0, 246.94, 329.63] // Em7
      ];
      const chordsUpbeat = [
        [261.63, 329.63, 392.0, 493.88], // Cmaj7
        [220.0, 261.63, 329.63, 392.0],  // Am7
        [174.61, 220.0, 261.63, 349.23], // Fmaj7
        [196.0, 246.94, 293.66, 392.0]   // G
      ];
      const chords = mode === 'upbeat' ? chordsUpbeat : chordsCalm;
      const stepSec = mode === 'upbeat' ? 2.4 : 4.0;
      let chordIdx = Math.floor(startOffset / stepSec) % chords.length;

      const playChord = () => {
        if (!audioCtx || audioCtx.state === 'closed') return;
        const now = audioCtx.currentTime;
        const freqs = chords[chordIdx % chords.length];
        chordIdx++;
        freqs.forEach((f, i) => {
          const osc = audioCtx.createOscillator();
          const g = audioCtx.createGain();
          osc.type = mode === 'upbeat' ? (i === 0 ? 'triangle' : 'sine') : 'sine';
          osc.frequency.setValueAtTime(i === 0 ? f / 2 : f, now);
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.24 / freqs.length, now + 0.55);
          g.gain.exponentialRampToValueAtTime(0.001, now + stepSec + 0.4);
          osc.connect(g);
          g.connect(filter);
          osc.start(now);
          osc.stop(now + stepSec + 0.5);
          activeAudioNodes.push(osc);
        });
      };

      playChord();
      activeMusicTimer = setInterval(playChord, stepSec * 1000);
    }

    // Fade out cleanly near end of video
    if (totalDur > 1.2) {
      const rem = Math.max(0.2, totalDur - startOffset);
      masterGain.gain.setValueAtTime(1, audioCtx.currentTime + Math.max(0, rem - 0.8));
      masterGain.gain.linearRampToValueAtTime(0.001, audioCtx.currentTime + rem);
    }

    return streamDest ? streamDest.stream : null;
  }

  function stopAudioEngine() {
    if (activeMusicTimer) {
      clearInterval(activeMusicTimer);
      activeMusicTimer = null;
    }
    for (const n of activeAudioNodes) {
      try { n.stop?.(); } catch {}
      try { n.disconnect?.(); } catch {}
    }
    activeAudioNodes = [];
    if (audioCtx) {
      try { audioCtx.close(); } catch {}
      audioCtx = null;
    }
  }

  function speakSceneIfNeeded(sceneIdx) {
    if (!$('ttsPreviewCheck').checked || isExporting || !('speechSynthesis' in window)) return;
    if (sceneIdx === lastTtsSceneIdx) return;
    lastTtsSceneIdx = sceneIdx;
    const sc = studioState.scenes[sceneIdx];
    if (!sc) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance((sc.title ? sc.title + '. ' : '') + sc.text);
    u.lang = 'ar-EG';
    const v = window.speechSynthesis.getVoices().find((x) => x.lang?.toLowerCase().startsWith('ar'));
    if (v) u.voice = v;
    window.speechSynthesis.speak(u);
  }

  function togglePlayPreview() {
    if (isExporting) return;
    if (isPlaying) {
      pausePreview();
      return;
    }
    const total = getTotalDuration();
    if (playTime >= total - 0.05) playTime = 0;
    isPlaying = true;
    lastTtsSceneIdx = -1;
    $('playPreviewLabel').textContent = 'إيقاف مؤقت';
    playLastTs = performance.now();
    startAudioEngine(playTime, total, false);

    const tick = (now) => {
      if (!isPlaying) return;
      const dt = (now - playLastTs) / 1000;
      playLastTs = now;
      playTime += dt;
      if (playTime >= total) {
        playTime = total;
        renderCanvasFrame(playTime);
        pausePreview();
        return;
      }
      const cur = findSceneAtTime(playTime);
      speakSceneIfNeeded(cur.index);
      renderCanvasFrame(playTime);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  function pausePreview() {
    isPlaying = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    stopAudioEngine();
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    $('playPreviewLabel').textContent = 'تشغيل';
  }

  /* Export Video with MediaRecorder */
  async function exportVideo() {
    if (isExporting) return;
    pausePreview();
    switchView('studio');

    const canvas = $('videoCanvas');
    if (typeof canvas.captureStream !== 'function' || typeof window.MediaRecorder === 'undefined') {
      showToast('متصفحك لا يدعم تصدير الفيديو، جرّب Chrome أو Edge أو Safari الحديث');
      return;
    }

    const total = getTotalDuration();
    cancelExportFlag = false;
    isExporting = true;
    $('exportResult').classList.add('hidden');
    $('exportProgressWrap').classList.remove('hidden');
    $('exportVideoBtn').disabled = true;
    $('headerExportBtn').disabled = true;
    $('exportProgressFill').style.width = '0%';
    $('exportProgressPct').textContent = '0%';
    $('exportProgressLabel').textContent = total >= 120
      ? 'جاري تسجيل فيديو طويل... خلي الشاشة مفتوحة'
      : 'جاري تسجيل الفيديو...';

    // Keep mobile screen awake during long video rendering when supported
    let wakeLock = null;
    if ('wakeLock' in navigator && navigator.wakeLock?.request) {
      try { wakeLock = await navigator.wakeLock.request('screen'); } catch {}
    }

    const videoStream = canvas.captureStream(30);
    const audioStream = startAudioEngine(0, total, true);
    const combinedTracks = [...videoStream.getVideoTracks()];
    if (audioStream) combinedTracks.push(...audioStream.getAudioTracks());
    const combinedStream = new MediaStream(combinedTracks);

    const mimeCandidates = [
      'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
      'video/mp4',
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm'
    ];
    let chosenMime = '';
    for (const m of mimeCandidates) {
      if (MediaRecorder.isTypeSupported(m)) {
        chosenMime = m;
        break;
      }
    }

    // Use lighter bitrate for long YouTube exports so mobile RAM stays comfortable
    const targetBitrate = total > 180 ? 2200000 : 3500000;
    let recorder;
    try {
      recorder = new MediaRecorder(
        combinedStream,
        chosenMime ? { mimeType: chosenMime, videoBitsPerSecond: targetBitrate } : { videoBitsPerSecond: targetBitrate }
      );
    } catch {
      recorder = new MediaRecorder(combinedStream);
    }

    const chunks = [];
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    const stopPromise = new Promise((resolve) => {
      recorder.onstop = () => resolve();
    });

    recorder.start(500);
    const startTs = performance.now();

    const step = (now) => {
      if (!isExporting || cancelExportFlag) {
        if (recorder.state !== 'inactive') recorder.stop();
        return;
      }
      const elapsed = (now - startTs) / 1000;
      playTime = Math.min(total, elapsed);
      renderCanvasFrame(playTime);

      const pct = Math.min(100, Math.round((playTime / total) * 100));
      $('exportProgressFill').style.width = pct + '%';
      $('exportProgressPct').textContent = pct + '%';
      $('exportProgressLabel').textContent = `جاري التصوير: ${formatSec(playTime)} / ${formatSec(total)}${total >= 120 ? ' (خلي الشاشة مفتوحة)' : ''}`;

      if (elapsed >= total + 0.15) {
        if (recorder.state !== 'inactive') recorder.stop();
        return;
      }
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);

    await stopPromise;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    stopAudioEngine();
    videoStream.getTracks().forEach((t) => t.stop());
    if (wakeLock) {
      try { await wakeLock.release(); } catch {}
    }

    isExporting = false;
    $('exportVideoBtn').disabled = false;
    $('headerExportBtn').disabled = false;
    $('exportProgressWrap').classList.add('hidden');

    if (cancelExportFlag) {
      showToast('تم إلغاء تصدير الفيديو');
      return;
    }

    const finalMime = recorder.mimeType || chosenMime || 'video/webm';
    const ext = finalMime.includes('mp4') ? 'mp4' : 'webm';
    const blob = new Blob(chunks, { type: finalMime });
    if (currentExportObjectUrl) URL.revokeObjectURL(currentExportObjectUrl);
    currentExportObjectUrl = URL.createObjectURL(blob);

    $('exportedVideoPreview').src = currentExportObjectUrl;
    const dl = $('downloadVideoLink');
    dl.href = currentExportObjectUrl;
    dl.download = `rafeeqi-video-${Date.now()}.${ext}`;
    $('exportResult').classList.remove('hidden');
    showToast('تم تصدير الفيديو بنجاح!');
  }

  /* Voiceover File Upload & Mic Recording */
  async function loadVoiceoverBlob(blob, label) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const tmpCtx = new AudioCtx();
      const arrBuf = await blob.arrayBuffer();
      voiceoverBuffer = await tmpCtx.decodeAudioData(arrBuf);
      await tmpCtx.close();
      voiceoverBlob = blob;
      voiceoverName = label;
      $('voiceoverStatus').textContent = `${label} (${voiceoverBuffer.duration.toFixed(1)} ث)`;
      $('clearVoiceoverBtn').classList.remove('hidden');
      showToast('تم إضافة التعليق الصوتي للفيديو');
    } catch {
      showToast('تعذّر قراءة ملف الصوت، جرّب MP3 أو WAV أو M4A');
    }
  }

  async function toggleRecordVoiceover() {
    if (isRecordingVoice && micRecorder) {
      micRecorder.stop();
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      showToast('متصفحك لا يدعم تسجيل الصوت من الميكروفون');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micChunks = [];
      micRecorder = new MediaRecorder(stream);
      micRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) micChunks.push(e.data);
      };
      micRecorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        isRecordingVoice = false;
        $('recordVoiceLabel').textContent = 'سجّل بصوتك';
        $('recordVoiceoverBtn').classList.remove('btn-danger');
        const blob = new Blob(micChunks, { type: micRecorder.mimeType || 'audio/webm' });
        await loadVoiceoverBlob(blob, 'تسجيلك الصوتي');
      };
      micRecorder.start();
      isRecordingVoice = true;
      $('recordVoiceLabel').textContent = 'إيقاف التسجيل';
      $('recordVoiceoverBtn').classList.add('btn-danger');
      showToast('جاري التسجيل... اضغط إيقاف عند الانتهاء');
    } catch {
      showToast('يرجى السماح بصلاحية الميكروفون للتسجيل');
    }
  }

  /* -------------------- Backup & Data -------------------- */
  function exportBackup() {
    const payload = {
      app: 'Rafeeqi',
      exportedAt: new Date().toISOString(),
      chats,
      settings: {
        provider: settings.provider,
        model: settings.model,
        customBaseUrl: settings.customBaseUrl,
        systemPrompt: settings.systemPrompt
        // Intentionally exclude API key from backup file for safety
      }
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rafeeqi-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('تم تحميل النسخة الاحتياطية (بدون مفتاح API لأمانك)');
  }

  async function importBackup(file) {
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      if (Array.isArray(data.chats) && data.chats.length) {
        chats = data.chats;
        activeChatId = chats[0].id;
        saveChats();
        renderChat();
        showToast('تم استيراد المحادثات بنجاح');
      } else {
        showToast('ملف النسخة الاحتياطية لا يحتوي محادثات');
      }
    } catch {
      showToast('ملف غير صالح');
    }
  }

  function clearAllData() {
    if (!confirm('هل أنت متأكد من مسح كل المحادثات والإعدادات والمفتاح المحفوظ من هذا الجهاز؟')) return;
    Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
    location.reload();
  }

  /* -------------------- Wire All Events -------------------- */
  function initEvents() {
    // Navigation
    document.querySelectorAll('[data-view]').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });

    $('themeToggleBtn').addEventListener('click', toggleTheme);
    $('mobileThemeBtn').addEventListener('click', toggleTheme);

    // PIN Lock
    $('manualLockBtn').addEventListener('click', lockApp);
    $('unlockBtn').addEventListener('click', tryUnlock);
    $('unlockPinInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') tryUnlock();
    });

    $('setPinBtn').addEventListener('click', async () => {
      const pin = $('newPinInput').value.trim();
      if (!/^\d{4,6}$/.test(pin)) {
        showToast('اكتب رقم سري مكوّن من 4 إلى 6 أرقام');
        return;
      }
      localStorage.setItem(STORAGE_KEYS.pinHash, await hashPin(pin));
      $('newPinInput').value = '';
      updatePinUI();
      showToast('تم تفعيل قفل الرقم السري');
    });

    $('removePinBtn').addEventListener('click', () => {
      localStorage.removeItem(STORAGE_KEYS.pinHash);
      updatePinUI();
      showToast('تم إلغاء القفل');
    });

    // Chat
    $('chatInput').addEventListener('input', (e) => autoResizeTextarea(e.target));
    $('chatInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
      }
    });
    $('sendChatBtn').addEventListener('click', sendMessage);
    $('voiceInputBtn').addEventListener('click', toggleVoiceInput);
    $('attachImageBtn').addEventListener('click', () => $('chatImageInput').click());
    $('chatImageInput').addEventListener('change', async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      try {
        pendingImage = await readAndCompressImage(f, 1024, 0.82);
        $('attachPreviewImg').src = pendingImage.dataUrl;
        $('attachPreviewName').textContent = pendingImage.name || 'صورة مرفقة';
        $('attachPreview').classList.remove('hidden');
      } catch (err) {
        showToast(err.message);
      }
    });
    $('removeAttachBtn').addEventListener('click', clearPendingImage);

    $('openThreadsBtn').addEventListener('click', openThreadsDrawer);
    $('closeThreadsBtn').addEventListener('click', closeThreadsDrawer);
    $('drawerBackdrop').addEventListener('click', closeThreadsDrawer);
    $('newChatBtn').addEventListener('click', startNewChat);
    $('drawerNewChatBtn').addEventListener('click', startNewChat);

    // Video Studio
    $('videoLengthSelect')?.addEventListener('change', (e) => {
      const preset = VIDEO_LENGTH_PRESETS[e.target.value];
      if (preset && studioState.aspect !== preset.aspect) {
        studioState.aspect = preset.aspect;
        saveStudio();
        renderStudioUI();
      }
    });
    $('generateScriptBtn').addEventListener('click', generateVideoScriptWithAI);
    $('generateYtSeoBtn')?.addEventListener('click', generateYouTubeSeoPack);
    $('copyYtPackBtn')?.addEventListener('click', () => {
      const text = $('youtubePackText')?.value || '';
      if (text) copyText(text, 'تم نسخ باقة نشر يوتيوب!');
    });
    document.querySelectorAll('[data-template]').forEach((b) => {
      b.addEventListener('click', () => applyTemplate(b.dataset.template));
    });
    $('addSceneBtn').addEventListener('click', () => {
      studioState.scenes.push({
        id: uid(),
        title: `مشهد ${studioState.scenes.length + 1}`,
        text: 'اكتب هنا الجملة اللي عاوزها تظهر في المشهد ده.',
        duration: 4,
        palette: PALETTES[studioState.scenes.length % PALETTES.length].id,
        imageDataUrl: null
      });
      saveStudio();
      renderStudioUI();
    });

    document.querySelectorAll('#aspectToggle button').forEach((btn) => {
      btn.addEventListener('click', () => {
        studioState.aspect = btn.dataset.aspect;
        saveStudio();
        renderStudioUI();
      });
    });
    $('captionStyleSelect').addEventListener('change', (e) => {
      studioState.captionStyle = e.target.value;
      saveStudio();
      renderCanvasFrame(playTime);
    });
    $('musicModeSelect').addEventListener('change', (e) => {
      studioState.musicMode = e.target.value;
      saveStudio();
    });
    $('musicVolSlider').addEventListener('input', (e) => {
      const pct = Number(e.target.value);
      studioState.musicVol = pct / 100;
      $('musicVolVal').textContent = pct + '%';
      saveStudio();
    });
    $('watermarkInput').addEventListener('input', (e) => {
      studioState.watermark = e.target.value;
      saveStudio();
      renderCanvasFrame(playTime);
    });

    $('uploadVoiceoverBtn').addEventListener('click', () => $('voiceoverFileInput').click());
    $('voiceoverFileInput').addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (f) loadVoiceoverBlob(f, f.name.slice(0, 22));
    });
    $('recordVoiceoverBtn').addEventListener('click', toggleRecordVoiceover);
    $('clearVoiceoverBtn').addEventListener('click', () => {
      voiceoverBlob = null;
      voiceoverBuffer = null;
      voiceoverName = '';
      $('voiceoverFileInput').value = '';
      $('voiceoverStatus').textContent = 'بدون صوت مسجّل';
      $('clearVoiceoverBtn').classList.add('hidden');
    });

    $('playPreviewBtn').addEventListener('click', togglePlayPreview);
    $('restartPreviewBtn').addEventListener('click', () => {
      playTime = 0;
      lastTtsSceneIdx = -1;
      renderCanvasFrame(0);
    });
    $('videoScrubber').addEventListener('input', (e) => {
      const total = getTotalDuration();
      playTime = (Number(e.target.value) / 1000) * total;
      renderCanvasFrame(playTime);
    });

    $('exportVideoBtn').addEventListener('click', exportVideo);
    $('headerExportBtn').addEventListener('click', exportVideo);
    $('cancelExportBtn').addEventListener('click', () => {
      cancelExportFlag = true;
    });

    // Settings
    $('providerSelect').addEventListener('change', () => {
      const p = $('providerSelect').value;
      const def = PROVIDER_DEFAULTS[p] || PROVIDER_DEFAULTS.gemini;
      $('modelInput').value = def.model;
      $('modelHint').textContent = def.hint;
      $('customUrlField').classList.toggle('hidden', p !== 'custom');
    });
    $('toggleKeyVisBtn').addEventListener('click', () => {
      const inp = $('apiKeyInput');
      const hidden = inp.type === 'password';
      inp.type = hidden ? 'text' : 'password';
      $('toggleKeyVisBtn').textContent = hidden ? 'إخفاء' : 'إظهار';
    });
    $('saveSettingsBtn').addEventListener('click', saveSettingsFromForm);
    $('testConnectionBtn').addEventListener('click', testConnection);
    $('exportDataBtn').addEventListener('click', exportBackup);
    $('importDataBtn').addEventListener('click', () => $('importDataInput').click());
    $('importDataInput').addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (f) importBackup(f);
      e.target.value = '';
    });
    $('clearAllDataBtn').addEventListener('click', clearAllData);
  }

  /* -------------------- Init -------------------- */
  function init() {
    applyTheme(localStorage.getItem(STORAGE_KEYS.theme) || 'dark');
    syncSettingsForm();
    updatePinUI();
    initEvents();
    renderChat();
    renderStudioUI();

    if (localStorage.getItem(STORAGE_KEYS.pinHash)) {
      lockApp();
    }

    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  init();
})();
