/* ==========================================================
   TruthLens — Text-to-Speech Accessibility (Web Speech Synthesis)
   Reads instructions or final results aloud in English or Hindi
   with play/stop controls.
   ========================================================== */

window.TruthLensTTS = (function () {
  'use strict';

  const supported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance === 'function';

  let activeMode = null; // 'help' | 'result' | null
  let onStateChange = null;

  function pickVoice(langCode) {
    if (!supported) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    const targetPrefix = langCode === 'hi' ? 'hi' : 'en';
    const preferredLocales =
      langCode === 'hi' ? ['hi-in', 'hi'] : ['en-in', 'en-us', 'en-gb', 'en'];

    for (const loc of preferredLocales) {
      const exact = voices.find((v) => String(v.lang || '').toLowerCase().startsWith(loc));
      if (exact) return exact;
    }
    return voices.find((v) => String(v.lang || '').toLowerCase().startsWith(targetPrefix)) || null;
  }

  function notify() {
    if (typeof onStateChange === 'function') {
      onStateChange(activeMode);
    }
  }

  function stop() {
    if (!supported) return;
    try {
      window.speechSynthesis.cancel();
    } catch {}
    activeMode = null;
    notify();
  }

  function speak(text, lang, mode = 'result') {
    if (!supported) {
      window.TruthLensApp?.showToast(
        window.TruthLensI18n?.t('errTtsUnsupported') || 'Audio reading is not supported in this browser.',
        'warning'
      );
      return;
    }

    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (!clean) return;

    // Toggle off if same button clicked while speaking
    if (activeMode === mode) {
      stop();
      return;
    }

    stop();

    const utterance = new SpeechSynthesisUtterance(clean);
    const chosenLang = lang === 'hi' ? 'hi' : 'en';
    utterance.lang = chosenLang === 'hi' ? 'hi-IN' : 'en-IN';
    const voice = pickVoice(chosenLang);
    if (voice) utterance.voice = voice;
    utterance.rate = chosenLang === 'hi' ? 0.94 : 0.96;
    utterance.pitch = 1;

    activeMode = mode;
    notify();

    utterance.onend = () => {
      activeMode = null;
      notify();
    };
    utterance.onerror = () => {
      activeMode = null;
      notify();
    };

    try {
      window.speechSynthesis.speak(utterance);
    } catch {
      activeMode = null;
      notify();
    }
  }

  function init(callback) {
    onStateChange = callback || null;
    if (supported && typeof window.speechSynthesis.onvoiceschanged !== 'undefined') {
      // Pre-warm voices in Chromium browsers
      window.speechSynthesis.getVoices();
    }
    window.addEventListener('beforeunload', stop);
  }

  return {
    init,
    speak,
    stop,
    isSupported: () => supported,
    getActiveMode: () => activeMode,
  };
})();
