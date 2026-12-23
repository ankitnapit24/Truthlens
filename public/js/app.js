/* ==========================================================
   TruthLens — Main Application Controller (Simple Bilingual UI)
   ========================================================== */

window.TruthLensApp = (function () {
  'use strict';

  const MAX_TEXT_LENGTH = 5000;

  const SAMPLES = [
    {
      labelKey: 'sample1Label',
      text: "India's Chandrayaan-3 successfully landed near the lunar south pole on August 23, 2023.",
    },
    {
      labelKey: 'sample2Label',
      text: 'The Government of India is giving ₹50,000 to every citizen who forwards this message to 10 people immediately.',
    },
    {
      labelKey: 'sample3Label',
      text: 'Scientists have confirmed that the Sun will permanently disappear tomorrow.',
    },
    {
      labelKey: 'sample4Label',
      text: 'इस मैसेज को 10 लोगों को भेजने पर आपको तुरंत 50,000 रुपये मिलेंगे।',
    },
    {
      labelKey: 'sample5Label',
      text: 'A new university examination schedule may be announced next week, according to an unnamed official.',
    },
  ];

  let activeConfirmCallback = null;
  const t = (k, vars) => (window.TruthLensI18n ? window.TruthLensI18n.t(k, vars) : k);

  function showToast(message, type = 'info', duration = 2800) {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    // Keep only the latest toast so messages never pile up over the UI
    container.textContent = '';

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.setAttribute('role', 'status');
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
      if (toast.parentNode === container) toast.remove();
    }, duration);
  }

  function confirmAction({ title, message, confirmText, onConfirm }) {
    const modal = document.getElementById('confirmModal');
    const titleEl = document.getElementById('confirmModalTitle');
    const descEl = document.getElementById('confirmModalDesc');
    const acceptBtn = document.getElementById('confirmAcceptBtn');
    if (!modal || !titleEl || !descEl || !acceptBtn) return;

    titleEl.textContent = title;
    descEl.textContent = message;
    acceptBtn.textContent = confirmText || t('confirmOk');
    activeConfirmCallback = typeof onConfirm === 'function' ? onConfirm : null;
    modal.hidden = false;
    acceptBtn.focus();
  }

  function closeModal() {
    const modal = document.getElementById('confirmModal');
    if (modal) modal.hidden = true;
    activeConfirmCallback = null;
  }

  function navigateTo(sectionName, updateHash = true) {
    const valid = ['home', 'history', 'how-it-works', 'about'];
    const target = valid.includes(sectionName) ? sectionName : 'home';

    document.querySelectorAll('.page-section').forEach((sec) => {
      const isMatch = sec.dataset.section === target;
      sec.hidden = !isMatch;
      sec.classList.toggle('active', isMatch);
    });

    document.querySelectorAll('.nav-link[data-nav]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.nav === target);
    });

    document.getElementById('navLinks')?.classList.remove('open');
    document.getElementById('mobileMenuBtn')?.setAttribute('aria-expanded', 'false');

    if (target === 'history') window.TruthLensHistory?.render();
    if (updateHash) history.replaceState(null, '', `#${target}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function switchTab(tabName) {
    const valid = ['text', 'image', 'voice'];
    const target = valid.includes(tabName) ? tabName : 'text';

    if (target !== 'voice') window.TruthLensVoice?.stopRecording();

    document.querySelectorAll('.mode-btn').forEach((btn) => {
      const isMatch = btn.dataset.tab === target;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-selected', String(isMatch));
    });

    document.querySelectorAll('.tab-panel').forEach((panel) => {
      const isMatch = panel.id === `panel-${target}`;
      panel.hidden = !isMatch;
      panel.classList.toggle('active', isMatch);
    });
  }

  function updateTextCounters() {
    const ta = document.getElementById('newsTextInput');
    const charEl = document.getElementById('charCount');
    const wordEl = document.getElementById('wordCount');
    if (!ta || !charEl || !wordEl) return;

    const len = ta.value.length;
    const trimmed = ta.value.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;

    charEl.textContent = t('charCount', { count: len });
    charEl.classList.toggle('char-limit-near', len >= 4500 && len < MAX_TEXT_LENGTH);
    charEl.classList.toggle('char-limit-max', len >= MAX_TEXT_LENGTH);
    wordEl.textContent =
      words === 1 ? t('wordCountOne', { count: words }) : t('wordCountMany', { count: words });
  }

  function showTextError(msg) {
    const el = document.getElementById('textInputError');
    const ta = document.getElementById('newsTextInput');
    if (!el || !ta) return;
    if (!msg) {
      el.hidden = true;
      el.textContent = '';
      ta.classList.remove('is-invalid');
      return;
    }
    el.textContent = msg;
    el.hidden = false;
    ta.classList.add('is-invalid');
  }

  function submitTextAnalysis() {
    const ta = document.getElementById('newsTextInput');
    if (!ta) return;
    const raw = ta.value;
    const trimmed = raw.trim();

    if (!raw.length) {
      showTextError(t('errEmptyText'));
      ta.focus();
      return;
    }
    if (!trimmed) {
      showTextError(t('errSpacesOnly'));
      ta.focus();
      return;
    }
    if (trimmed.length > MAX_TEXT_LENGTH) {
      showTextError(t('errTooLong'));
      ta.focus();
      return;
    }

    showTextError('');
    window.TruthLensAnalysis?.startAnalysis(trimmed, 'text');
  }

  function renderSamples() {
    const grid = document.getElementById('samplesGrid');
    if (!grid) return;
    grid.textContent = '';

    SAMPLES.forEach((sample) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sample-pill';
      btn.textContent = t(sample.labelKey);

      btn.addEventListener('click', () => {
        switchTab('text');
        const ta = document.getElementById('newsTextInput');
        if (ta) {
          ta.value = sample.text;
          showTextError('');
          updateTextCounters();
          ta.focus();
        }
        showToast(t('toastSampleLoaded'), 'info');
      });

      grid.appendChild(btn);
    });
  }

  function updateTtsButtons(activeMode) {
    const helpBtn = document.getElementById('audioHelpBtn');
    const helpLbl = document.getElementById('audioHelpLabel');
    const helpIcon = document.getElementById('audioHelpIcon');
    const isHelp = activeMode === 'help';
    if (helpBtn) helpBtn.classList.toggle('speaking', isHelp);
    if (helpLbl) helpLbl.textContent = isHelp ? t('audioHelpStop') : t('audioHelpBtn');
    if (helpIcon) helpIcon.innerHTML = window.TruthLensIcons.getSvg(isHelp ? 'volumeX' : 'volume2');

    const resLbl = document.getElementById('listenResultLabel');
    const resIcon = document.getElementById('listenResultIcon');
    const isRes = activeMode === 'result';
    if (resLbl) resLbl.textContent = isRes ? t('stopListeningBtn') : t('listenResultBtn');
    if (resIcon) resIcon.innerHTML = window.TruthLensIcons.getSvg(isRes ? 'volumeX' : 'volume2');
  }

  function init() {
    window.TruthLensIcons?.hydrate(document);
    window.TruthLensI18n?.init();
    window.TruthLensTTS?.init(updateTtsButtons);

    // Language switcher
    document.getElementById('langToggleBtn')?.addEventListener('click', () => {
      window.TruthLensTTS?.stop();
      window.TruthLensI18n?.toggleLang();
    });

    window.TruthLensI18n?.onChange((newLang) => {
      updateTextCounters();
      renderSamples();
      updateTtsButtons(window.TruthLensTTS?.getActiveMode() || null);
      window.TruthLensVoice?.syncLanguage(newLang);
      window.TruthLensHistory?.render();
      window.TruthLensAnalysis?.refreshLanguage();
    });

    // Audio help button
    document.getElementById('audioHelpBtn')?.addEventListener('click', () => {
      window.TruthLensTTS?.speak(t('audioHelpSpeech'), window.TruthLensI18n?.getLang(), 'help');
    });

    // Navigation
    document.querySelectorAll('[data-nav]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        navigateTo(el.dataset.nav);
      });
    });

    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const navLinks = document.getElementById('navLinks');
    mobileMenuBtn?.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
    });

    // Modal
    document.getElementById('confirmCancelBtn')?.addEventListener('click', closeModal);
    document.getElementById('confirmAcceptBtn')?.addEventListener('click', () => {
      const cb = activeConfirmCallback;
      closeModal();
      if (cb) cb();
    });
    document.getElementById('confirmModal')?.addEventListener('click', (e) => {
      if (e.target.id === 'confirmModal') closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
    });

    // Input mode tabs
    document.querySelectorAll('.mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Text input
    const textInput = document.getElementById('newsTextInput');
    textInput?.addEventListener('input', () => {
      showTextError('');
      updateTextCounters();
    });
    textInput?.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        submitTextAnalysis();
      }
    });

    document.getElementById('pasteTextBtn')?.addEventListener('click', async () => {
      try {
        const clip = await navigator.clipboard.readText();
        if (!clip) {
          showToast(t('toastClipboardEmpty'), 'warning');
          return;
        }
        if (textInput) {
          textInput.value = clip.slice(0, MAX_TEXT_LENGTH);
          showTextError('');
          updateTextCounters();
          textInput.focus();
        }
        showToast(t('toastPasted'), 'success');
      } catch {
        showToast(t('toastClipboardBlocked'), 'warning');
      }
    });

    document.getElementById('clearTextBtn')?.addEventListener('click', () => {
      if (textInput) {
        textInput.value = '';
        showTextError('');
        updateTextCounters();
        textInput.focus();
      }
    });

    document.getElementById('analyzeTextBtn')?.addEventListener('click', submitTextAnalysis);

    // Feature modules
    renderSamples();
    window.TruthLensHighlighter?.init();
    window.TruthLensImage?.init();
    window.TruthLensVoice?.init();
    window.TruthLensAnalysis?.init();
    window.TruthLensHistory?.init({
      onViewRecord: (rec) => {
        navigateTo('home');
        window.TruthLensAnalysis?.renderResult(rec, { scroll: true, collapseDetails: true });
      },
    });

    const initialHash = window.location.hash.replace('#', '');
    if (['home', 'history', 'how-it-works', 'about'].includes(initialHash)) {
      navigateTo(initialHash, false);
    }

    updateTextCounters();
    updateTtsButtons(null);
  }

  document.addEventListener('DOMContentLoaded', init);

  return { showToast, confirmAction, navigateTo, switchTab };
})();
