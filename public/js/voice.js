/* ==========================================================
   TruthLens — Bilingual Voice Input (Web Speech API)
   Syncs default recognition language with site language.
   ========================================================== */

window.TruthLensVoice = (function () {
  'use strict';

  const SpeechRecognitionCtor =
    window.SpeechRecognition || window.webkitSpeechRecognition || null;

  let recognition = null;
  let isRecording = false;
  let timerInterval = null;
  let elapsedSeconds = 0;
  let finalTranscript = '';

  const t = (k) => (window.TruthLensI18n ? window.TruthLensI18n.t(k) : k);

  function showError(msg) {
    const el = document.getElementById('voiceError');
    if (!el) return;
    if (!msg) {
      el.hidden = true;
      el.textContent = '';
      return;
    }
    el.textContent = msg;
    el.hidden = false;
  }

  function formatTimer(secs) {
    return `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
  }

  function setRecordingUI(active) {
    isRecording = active;
    const btn = document.getElementById('micToggleBtn');
    const icon = document.getElementById('micBtnIcon');
    const stateText = document.getElementById('voiceStateText');
    const waveform = document.getElementById('voiceWaveform');

    if (btn) {
      btn.classList.toggle('recording', active);
      btn.setAttribute('aria-pressed', String(active));
      btn.setAttribute('aria-label', active ? t('voiceStopAria') : t('voiceStartAria'));
    }
    if (icon) {
      icon.innerHTML = window.TruthLensIcons.getSvg(active ? 'square' : 'mic');
    }
    if (stateText) {
      stateText.textContent = active ? t('voiceListening') : t('voiceStartHint');
    }
    if (waveform) {
      waveform.classList.toggle('active', active);
    }

    if (active) {
      elapsedSeconds = 0;
      const timerEl = document.getElementById('voiceTimer');
      if (timerEl) timerEl.textContent = '00:00';
      timerInterval = setInterval(() => {
        elapsedSeconds += 1;
        if (timerEl) timerEl.textContent = formatTimer(elapsedSeconds);
      }, 1000);
    } else if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function stopRecording() {
    if (recognition && isRecording) {
      try {
        recognition.stop();
      } catch {}
    }
    setRecordingUI(false);
  }

  function startRecording() {
    showError('');
    window.TruthLensTTS?.stop();

    if (!SpeechRecognitionCtor) {
      showError(t('errVoiceUnsupported'));
      window.TruthLensApp?.showToast(t('errVoiceUnsupported'), 'warning');
      return;
    }

    const langSelect = document.getElementById('voiceLanguage');
    const transcriptEl = document.getElementById('voiceTranscriptInput');
    const selectedLang =
      langSelect?.value || (window.TruthLensI18n?.getLang() === 'hi' ? 'hi-IN' : 'en-IN');

    finalTranscript = transcriptEl?.value?.trim() ? transcriptEl.value.trim() + ' ' : '';

    try {
      recognition = new SpeechRecognitionCtor();
      recognition.lang = selectedLang;
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => setRecordingUI(true);

      recognition.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const chunk = event.results[i][0]?.transcript || '';
          if (event.results[i].isFinal) {
            finalTranscript += chunk + ' ';
          } else {
            interim += chunk;
          }
        }
        if (transcriptEl) {
          transcriptEl.value = (finalTranscript + interim).trim().slice(0, 5000);
        }
      };

      recognition.onerror = (event) => {
        const err = event.error || '';
        if (err === 'not-allowed' || err === 'service-not-allowed') {
          showError(t('errVoiceDenied'));
        } else if (err === 'no-speech') {
          showError(t('errVoiceNoSpeech'));
        } else if (err === 'audio-capture') {
          showError(t('errVoiceNoMic'));
        } else if (err !== 'aborted') {
          showError(t('errVoiceGeneral'));
        }
        setRecordingUI(false);
      };

      recognition.onend = () => setRecordingUI(false);
      recognition.start();
    } catch {
      showError(t('errVoiceGeneral'));
      setRecordingUI(false);
    }
  }

  function syncLanguage(siteLang) {
    const langSelect = document.getElementById('voiceLanguage');
    if (langSelect && !isRecording) {
      langSelect.value = siteLang === 'hi' ? 'hi-IN' : 'en-IN';
    }
    if (!isRecording) {
      const stateText = document.getElementById('voiceStateText');
      if (stateText) {
        stateText.textContent = SpeechRecognitionCtor ? t('voiceStartHint') : t('errVoiceUnsupported');
      }
    }
  }

  function init() {
    const micBtn = document.getElementById('micToggleBtn');
    const transcriptEl = document.getElementById('voiceTranscriptInput');

    if (!SpeechRecognitionCtor) {
      const stateText = document.getElementById('voiceStateText');
      if (stateText) stateText.textContent = t('errVoiceUnsupported');
    }

    syncLanguage(window.TruthLensI18n?.getLang() || 'en');

    micBtn?.addEventListener('click', () => {
      if (isRecording) stopRecording();
      else startRecording();
    });

    transcriptEl?.addEventListener('input', () => showError(''));

    document.getElementById('clearVoiceBtn')?.addEventListener('click', () => {
      stopRecording();
      finalTranscript = '';
      if (transcriptEl) transcriptEl.value = '';
      const timerEl = document.getElementById('voiceTimer');
      if (timerEl) timerEl.textContent = '00:00';
      showError('');
    });

    document.getElementById('retryVoiceBtn')?.addEventListener('click', () => {
      stopRecording();
      finalTranscript = '';
      if (transcriptEl) transcriptEl.value = '';
      showError('');
      startRecording();
    });

    document.getElementById('analyzeVoiceBtn')?.addEventListener('click', () => {
      stopRecording();
      const text = (transcriptEl?.value || '').trim();
      if (!text) {
        showError(t('errVoiceNeedText'));
        window.TruthLensApp?.showToast(t('errVoiceNeedText'), 'error');
        return;
      }
      if (text.length > 5000) {
        showError(t('errTooLong'));
        return;
      }
      showError('');
      window.TruthLensAnalysis?.startAnalysis(text, 'voice');
    });
  }

  return { init, stopRecording, syncLanguage };
})();
