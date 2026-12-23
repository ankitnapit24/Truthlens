/* ==========================================================
   TruthLens — Evidence-Based Bilingual Analysis & Result View
   Always displays real Sources Checked chips directly under the
   result, handles missing-info clarifications, honest offline
   fallback with Try Again, and collapsible More Details.
   ========================================================== */

window.TruthLensAnalysis = (function () {
  'use strict';

  const MAX_PRIMARY_SOURCES = 5;

  let isRunning = false;
  let activeAbortController = null;
  let stageTimer = null;
  let currentRecord = null;
  let detailsOpen = false;
  let showAllSources = false;

  const t = (k, vars) => (window.TruthLensI18n ? window.TruthLensI18n.t(k, vars) : k);
  const lang = () => (window.TruthLensI18n ? window.TruthLensI18n.getLang() : 'en');

  function generateReportId() {
    const now = new Date();
    const ymd =
      String(now.getFullYear()).slice(2) +
      String(now.getMonth() + 1).padStart(2, '0') +
      String(now.getDate()).padStart(2, '0');
    return `TL-${ymd}-${Math.floor(1000 + Math.random() * 9000)}`;
  }

  function formatDate(iso) {
    try {
      return new Intl.DateTimeFormat(lang() === 'hi' ? 'hi-IN' : 'en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  }

  function setInputButtonsDisabled(disabled) {
    ['analyzeTextBtn', 'analyzeImageBtn', 'analyzeVoiceBtn', 'clarificationSubmitBtn', 'retryOnlineBtn'].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) btn.disabled = disabled;
    });
  }

  function startLoadingMessages() {
    const titleEl = document.getElementById('loadingStageTitle');
    if (!titleEl) return;
    const keys = ['loadingStep1', 'loadingStep2', 'loadingStep3', 'loadingStep4', 'loadingStep5'];
    let idx = 0;
    titleEl.textContent = t(keys[0]);
    stopLoadingMessages();
    stageTimer = setInterval(() => {
      idx = Math.min(keys.length - 1, idx + 1);
      titleEl.textContent = t(keys[idx]);
    }, 1700);
  }

  function stopLoadingMessages() {
    if (stageTimer) {
      clearInterval(stageTimer);
      stageTimer = null;
    }
  }

  function cancelAnalysis() {
    if (!isRunning) return;
    if (activeAbortController) {
      activeAbortController.abort();
      activeAbortController = null;
    }
    stopLoadingMessages();
    isRunning = false;
    setInputButtonsDisabled(false);
    const loader = document.getElementById('scanningSection');
    if (loader) loader.hidden = true;
    window.TruthLensApp?.showToast(t('toastCancelled'), 'info');
  }

  async function callAnalyzeApi(text, inputType, selectedLang, clarificationContext, signal) {
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, inputType, language: selectedLang, clarificationContext }),
        signal,
      });

      if (!res.ok && res.status >= 500) {
        return { fallback: true, result: window.TruthLensFallback.analyze(text, inputType, selectedLang) };
      }

      const payload = await res.json().catch(() => null);
      if (!payload || payload.fallback || !payload.ok || !payload.data) {
        const fb = window.TruthLensFallback.analyze(text, inputType, selectedLang);
        if (payload?.code) fb.errorCode = payload.code;
        if (payload?.error) fb.errorMessage = payload.error;
        return { fallback: true, result: fb };
      }

      return { fallback: false, result: payload };
    } catch (err) {
      if (err && err.name === 'AbortError') throw err;
      return { fallback: true, result: window.TruthLensFallback.analyze(text, inputType, selectedLang) };
    }
  }

  async function startAnalysis(text, inputType = 'text', clarificationContext = '') {
    if (isRunning) return;
    const cleanText = String(text || '').trim();
    if (!cleanText) return;

    window.TruthLensTTS?.stop();
    isRunning = true;
    setInputButtonsDisabled(true);

    const selectedLang = lang();
    const loader = document.getElementById('scanningSection');
    const resultsSection = document.getElementById('resultsSection');

    if (resultsSection) resultsSection.hidden = true;
    if (loader) {
      startLoadingMessages();
      loader.hidden = false;
      loader.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    activeAbortController = new AbortController();
    let apiOutcome = null;
    let aborted = false;

    try {
      apiOutcome = await callAnalyzeApi(
        cleanText,
        inputType,
        selectedLang,
        clarificationContext,
        activeAbortController.signal
      );
    } catch (err) {
      if (err && err.name === 'AbortError') {
        aborted = true;
      } else {
        apiOutcome = {
          fallback: true,
          result: window.TruthLensFallback.analyze(cleanText, inputType, selectedLang),
        };
      }
    }

    stopLoadingMessages();
    activeAbortController = null;
    isRunning = false;
    setInputButtonsDisabled(false);
    if (loader) loader.hidden = true;
    if (aborted || !apiOutcome) return;

    const payload = apiOutcome.result;
    const record = {
      id: generateReportId(),
      text: cleanText,
      inputType,
      language: selectedLang,
      timestamp: payload.timestamp || new Date().toISOString(),
      verificationMode: payload.verificationMode || (payload.fallback ? 'offline' : 'online'),
      groundingStatus: payload.groundingStatus || 'unavailable',
      analysisMode: payload.analysisMode || (payload.fallback ? 'Offline Screening' : 'Gemini AI'),
      model: payload.model || '',
      data: payload.data,
      sourceVerification: payload.sourceVerification || {
        status: 'unavailable',
        groundingStatus: 'unavailable',
        summary: '',
        sources: [],
      },
    };

    window.TruthLensHistory?.addRecord(record);
    renderResult(record, { scroll: true, collapseDetails: true });

    if (apiOutcome.fallback) {
      window.TruthLensApp?.showToast(t('verdictUnableSub'), 'warning', 3800);
    } else {
      window.TruthLensApp?.showToast(t('toastDone'), 'success');
    }
  }

  function setDetailsOpen(open) {
    detailsOpen = Boolean(open);
    const panel = document.getElementById('moreDetailsPanel');
    const btn = document.getElementById('toggleDetailsBtn');
    const lbl = document.getElementById('toggleDetailsLabel');
    const icon = document.getElementById('toggleDetailsIcon');

    if (panel) panel.hidden = !detailsOpen;
    if (btn) btn.setAttribute('aria-expanded', String(detailsOpen));
    if (lbl) lbl.textContent = detailsOpen ? t('lessDetailsBtn') : t('moreDetailsBtn');
    if (icon) icon.innerHTML = window.TruthLensIcons.getSvg(detailsOpen ? 'chevronUp' : 'chevronDown');
  }

  function renderSimpleList(wrapId, listId, items) {
    const wrap = document.getElementById(wrapId);
    const list = document.getElementById(listId);
    if (!wrap || !list) return;
    list.textContent = '';
    const arr = Array.isArray(items) ? items.filter(Boolean) : [];
    if (arr.length === 0) {
      wrap.hidden = true;
      return;
    }
    arr.forEach((entry) => {
      const li = document.createElement('li');
      li.textContent = entry;
      list.appendChild(li);
    });
    wrap.hidden = false;
  }

  function renderPrimarySourceChips(record) {
    const row = document.getElementById('primarySourcesRow');
    const noteEl = document.getElementById('liveSearchNote');
    const viewAllBtn = document.getElementById('viewAllSourcesBtn');
    if (!row) return;

    row.textContent = '';
    const sv = record.sourceVerification || {};
    const sources = Array.isArray(record.data?.sources) && record.data.sources.length > 0
      ? record.data.sources
      : Array.isArray(sv.sources)
      ? sv.sources
      : [];

    if (noteEl) {
      if (record.verificationMode === 'ai_no_search') {
        noteEl.textContent = t('noLiveSearchNote');
        noteEl.hidden = false;
      } else {
        noteEl.hidden = true;
      }
    }

    if (sources.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'no-sources-inline';
      empty.textContent = t('noReliableSources');
      row.appendChild(empty);
      if (viewAllBtn) viewAllBtn.hidden = true;
      return;
    }

    const visible = showAllSources ? sources : sources.slice(0, MAX_PRIMARY_SOURCES);
    visible.forEach((src) => {
      const chip = document.createElement('a');
      chip.className = 'source-chip';
      chip.href = src.url;
      chip.target = '_blank';
      chip.rel = 'noopener noreferrer';
      chip.title = src.title || src.name || src.domain;

      if (src.domain) {
        const iconImg = document.createElement('img');
        iconImg.className = 'source-favicon';
        iconImg.src = `https://www.google.com/s2/favicons?sz=32&domain=${encodeURIComponent(src.domain)}`;
        iconImg.alt = '';
        iconImg.width = 16;
        iconImg.height = 16;
        iconImg.loading = 'lazy';
        iconImg.addEventListener('error', () => {
          iconImg.style.display = 'none';
        });
        chip.appendChild(iconImg);
      }

      const label = document.createElement('span');
      label.textContent = src.name || src.sourceName || src.domain || 'Source';
      chip.appendChild(label);

      const ext = document.createElement('span');
      ext.className = 'source-chip-ext';
      ext.innerHTML = window.TruthLensIcons.getSvg('externalLink');
      chip.appendChild(ext);

      row.appendChild(chip);
    });

    if (viewAllBtn) {
      if (sources.length > MAX_PRIMARY_SOURCES) {
        viewAllBtn.hidden = false;
        viewAllBtn.textContent = showAllSources ? t('hideExtraSourcesBtn') : t('viewAllSourcesBtn');
      } else {
        viewAllBtn.hidden = true;
      }
    }
  }

  function renderMetrics(metrics = {}, isOffline = false) {
    const group = document.getElementById('detailedMetricsGroup');
    const grid = document.getElementById('metricsGrid');
    if (!grid || !group) return;
    if (isOffline) {
      group.hidden = true;
      return;
    }
    group.hidden = false;
    grid.textContent = '';

    const rows = [
      { key: 'languageNeutrality', label: t('metricNeutrality'), isRisk: false },
      { key: 'claimPlausibility', label: t('metricPlausibility'), isRisk: false },
      { key: 'evidenceQuality', label: t('metricEvidence'), isRisk: false },
      { key: 'sensationalismRisk', label: t('metricSensationalism'), isRisk: true },
    ];

    rows.forEach((r) => {
      const val = Math.max(0, Math.min(100, Math.round(Number(metrics[r.key]) || 0)));
      const tone = r.isRisk
        ? val >= 65 ? 'red' : val >= 35 ? 'orange' : 'green'
        : val >= 70 ? 'green' : val >= 45 ? 'orange' : 'red';
      const word = r.isRisk
        ? val >= 65 ? t('metricRiskHigh') : val >= 35 ? t('metricRiskMid') : t('metricRiskLow')
        : val >= 70 ? t('metricHigh') : val >= 45 ? t('metricMid') : t('metricLow');

      const row = document.createElement('div');
      row.className = 'metric-row';

      const top = document.createElement('div');
      top.className = 'metric-row-top';
      const name = document.createElement('span');
      name.textContent = r.label;
      const right = document.createElement('span');
      right.className = `metric-val-${tone}`;
      right.textContent = `${word} (${val}%)`;
      top.appendChild(name);
      top.appendChild(right);

      const track = document.createElement('div');
      track.className = 'simple-bar-track';
      const fill = document.createElement('div');
      fill.className = `simple-bar-fill fill-${tone}`;
      fill.style.width = `${val}%`;
      track.appendChild(fill);

      row.appendChild(top);
      row.appendChild(track);
      grid.appendChild(row);
    });
  }

  function renderDetailedSources(sv = {}, dataSources = []) {
    const badge = document.getElementById('sourceStatusBadge');
    const noteEl = document.getElementById('sourceSummaryNote');
    const container = document.getElementById('sourcesContainer');
    if (!container) return;
    container.textContent = '';

    const sources = Array.isArray(dataSources) && dataSources.length > 0
      ? dataSources
      : Array.isArray(sv.sources)
      ? sv.sources
      : [];
    const status = sv.status || (sources.length > 0 ? 'verified' : 'unavailable');

    if (badge) {
      badge.className = `source-badge ${status}`;
      if (status === 'verified') {
        badge.textContent =
          sources.length === 1
            ? t('sourceVerifiedBadgeOne')
            : t('sourceVerifiedBadge', { count: sources.length });
      } else if (status === 'insufficient') {
        badge.textContent = t('sourceInsufficientBadge');
      } else {
        badge.textContent = t('sourceUnavailableBadge');
      }
    }

    if (noteEl) {
      if (sv.summary) {
        noteEl.textContent = sv.summary;
        noteEl.hidden = false;
      } else {
        noteEl.hidden = true;
      }
    }

    if (sources.length === 0) {
      const p = document.createElement('p');
      p.className = 'source-empty-msg';
      p.textContent = t('noReliableSources');
      container.appendChild(p);
      return;
    }

    const list = document.createElement('div');
    list.className = 'sources-list';

    sources.forEach((src) => {
      const row = document.createElement('div');
      row.className = 'source-row';

      const info = document.createElement('div');
      info.className = 'source-row-info';

      const title = document.createElement('div');
      title.className = 'source-row-title';
      title.textContent = src.title || src.name || src.domain;

      const rel = String(src.relationship || '').toLowerCase();
      const relLabel = rel.includes('support')
        ? t('relSupports')
        : rel.includes('contradict')
        ? t('relContradicts')
        : t('relContext');

      const meta = document.createElement('div');
      meta.className = 'source-row-meta';
      meta.textContent = [src.domain, src.publishedDate, relLabel].filter(Boolean).join(' • ');

      info.appendChild(title);
      info.appendChild(meta);

      const link = document.createElement('a');
      link.className = 'btn btn-outline btn-sm';
      link.href = src.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = t('openSourceBtn');

      row.appendChild(info);
      row.appendChild(link);
      list.appendChild(row);
    });

    container.appendChild(list);
  }

  function renderResult(record, options = { scroll: true, collapseDetails: true }) {
    currentRecord = record;
    const data = record.data || {};
    const section = document.getElementById('resultsSection');
    const banner = document.getElementById('verdictBanner');
    const iconBox = document.getElementById('verdictIconBox');
    const heading = document.getElementById('verdictHeading');
    const summary = document.getElementById('verdictSummary');
    if (!section || !banner) return;

    showAllSources = false;
    const isOffline = record.verificationMode === 'offline';

    const vLower = String(data.verdict || '').toLowerCase();
    let vClass = 'verdict-insufficient';
    let vIcon = 'shieldQuestion';
    if (vLower.includes('unable')) {
      vClass = 'verdict-unable';
      vIcon = 'shieldQuestion';
    } else if (vLower.includes('reliable')) {
      vClass = 'verdict-reliable';
      vIcon = 'shieldCheck';
    } else if (vLower.includes('misleading')) {
      vClass = 'verdict-misleading';
      vIcon = 'shieldAlert';
    }

    banner.className = `verdict-banner ${vClass}`;
    if (iconBox) iconBox.innerHTML = window.TruthLensIcons.getSvg(vIcon);
    if (heading) heading.textContent = window.TruthLensI18n.getVerdictLabel(data.verdict);
    if (summary) {
      summary.textContent =
        data.shortExplanation ||
        data.summary ||
        window.TruthLensI18n.getVerdictSubtitle(data.verdict);
    }

    // Separate scam warning strip (offline fallback)
    const scamBox = document.getElementById('scamWarningBox');
    const scamText = document.getElementById('scamWarningText');
    if (scamBox && scamText) {
      if (data.scamWarning) {
        scamText.textContent = data.scamWarning;
        scamBox.hidden = false;
      } else {
        scamBox.hidden = true;
      }
    }

    // Clarification prompt when essential detail is missing
    const clarifyBox = document.getElementById('clarificationBox');
    const clarifyQ = document.getElementById('clarificationQuestion');
    const clarifyInput = document.getElementById('clarificationInput');
    if (clarifyBox && clarifyQ) {
      if (data.requiresClarification && data.clarificationQuestion) {
        clarifyQ.textContent = data.clarificationQuestion;
        if (clarifyInput) clarifyInput.value = '';
        clarifyBox.hidden = false;
      } else {
        clarifyBox.hidden = true;
      }
    }

    // ALWAYS-VISIBLE Sources Checked chips
    renderPrimarySourceChips(record);

    // Optional short safety recommendation
    const adviceSection = document.getElementById('adviceSection');
    const recEl = document.getElementById('recommendationText');
    if (adviceSection && recEl) {
      if (data.recommendation && String(data.recommendation).trim()) {
        recEl.textContent = data.recommendation.trim();
        adviceSection.hidden = false;
      } else {
        adviceSection.hidden = true;
      }
    }

    // Try Again button visible when offline or search_only
    const retryBtn = document.getElementById('retryOnlineBtn');
    if (retryBtn) retryBtn.hidden = !(isOffline || record.verificationMode === 'search_only' || record.verificationMode === 'ai_no_search');

    // More Details Metadata
    const typeKey =
      record.inputType === 'image'
        ? 'inputTypeImage'
        : record.inputType === 'voice'
        ? 'inputTypeVoice'
        : 'inputTypeText';

    const catEl = document.getElementById('resultCategory');
    const tsEl = document.getElementById('resultTimestamp');
    const inEl = document.getElementById('resultInputType');
    const amEl = document.getElementById('resultAnalysisMode');
    const idEl = document.getElementById('resultReportId');
    if (catEl) catEl.textContent = data.category || 'Other';
    if (tsEl) tsEl.textContent = formatDate(record.timestamp);
    if (inEl) inEl.textContent = t(typeKey);
    if (amEl) amEl.textContent = record.analysisMode || (isOffline ? 'Offline Screening' : 'Gemini AI');
    if (idEl) idEl.textContent = record.id || '—';

    // Why? bullets & evidence breakdown inside More Details
    const whyList = document.getElementById('whyBulletsList');
    if (whyList) {
      whyList.textContent = '';
      const bullets = Array.isArray(data.keyFindings) && data.keyFindings.length > 0
        ? data.keyFindings.slice(0, 3)
        : [data.explanation || data.shortExplanation || ''];
      bullets.filter(Boolean).forEach((b) => {
        const li = document.createElement('li');
        li.textContent = b;
        whyList.appendChild(li);
      });
    }

    renderSimpleList('supportingWrap', 'supportingList', data.supportingEvidence);
    renderSimpleList('contradictingWrap', 'contradictingList', data.contradictingEvidence);
    renderSimpleList('unverifiedWrap', 'unverifiedList', data.unverifiedClaims);
    renderSimpleList('keyClaimsWrap', 'keyClaimsList', data.mainClaims || data.keyClaims);

    // Confidence score (null-aware!)
    const score = data.confidenceScore !== undefined ? data.confidenceScore : data.credibilityScore;
    const scoreNum = document.getElementById('detailScoreNumber');
    const scoreTrack = document.getElementById('detailScoreTrack');
    const scoreBar = document.getElementById('detailScoreBar');
    if (score === null || score === undefined || !Number.isFinite(Number(score))) {
      if (scoreNum) scoreNum.textContent = t('scoreUnavailable');
      if (scoreTrack) scoreTrack.hidden = true;
    } else {
      const clamped = Math.max(0, Math.min(100, Math.round(Number(score))));
      if (scoreNum) scoreNum.textContent = `${clamped} / 100`;
      if (scoreTrack) scoreTrack.hidden = false;
      if (scoreBar) {
        scoreBar.className = 'simple-bar-fill fill-blue';
        scoreBar.style.width = `${clamped}%`;
      }
    }

    renderMetrics(data.metrics, isOffline);
    window.TruthLensHighlighter?.render(record.text, data.suspiciousPhrases);
    renderDetailedSources(record.sourceVerification, data.sources);

    setDetailsOpen(options.collapseDetails ? false : detailsOpen);
    section.hidden = false;
    if (options.scroll) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function speakCurrentResult() {
    if (!currentRecord || !currentRecord.data) return;
    const d = currentRecord.data;
    const activeLang = lang();
    const verdict = window.TruthLensI18n.getVerdictLabel(d.verdict);
    const shortExp = d.shortExplanation || d.summary || '';
    const speechText = [
      `${t('ttsVerdictPrefix')} ${verdict}.`,
      shortExp,
      d.requiresClarification && d.clarificationQuestion ? d.clarificationQuestion : '',
      d.scamWarning || '',
      d.recommendation ? `${t('ttsActionPrefix')} ${d.recommendation}` : '',
    ]
      .filter(Boolean)
      .join(' ');

    window.TruthLensTTS?.speak(speechText, activeLang, 'result');
  }

  async function copyCurrentAnalysis() {
    if (!currentRecord || !currentRecord.data) return;
    const d = currentRecord.data;
    const sources = Array.isArray(d.sources) ? d.sources : [];
    const lines = [
      `TruthLens — ${window.TruthLensI18n.getVerdictLabel(d.verdict)}`,
      d.shortExplanation || d.summary || '',
      ...(sources.length > 0 ? ['', `${t('sourcesCheckedHeading')}:`, ...sources.map((s) => `- ${s.name}: ${s.url}`)] : []),
      ...(d.recommendation ? ['', `${t('whatToDoHeading')}: ${d.recommendation}`] : []),
      '',
      t('disclaimerText'),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      window.TruthLensApp?.showToast(t('toastCopied'), 'success');
    } catch {
      window.TruthLensApp?.showToast(t('toastCopyFail'), 'warning');
    }
  }

  function refreshLanguage() {
    if (!currentRecord) return;
    const activeLang = lang();
    if (currentRecord.verificationMode === 'offline' && window.TruthLensFallback) {
      const updated = window.TruthLensFallback.analyze(
        currentRecord.text,
        currentRecord.inputType,
        activeLang
      );
      currentRecord = {
        ...currentRecord,
        language: activeLang,
        data: updated.data,
        sourceVerification: updated.sourceVerification,
      };
    }
    renderResult(currentRecord, { scroll: false, collapseDetails: false });
  }

  function init() {
    document.getElementById('cancelAnalysisBtn')?.addEventListener('click', cancelAnalysis);
    document.getElementById('toggleDetailsBtn')?.addEventListener('click', () => setDetailsOpen(!detailsOpen));
    document.getElementById('listenResultBtn')?.addEventListener('click', speakCurrentResult);
    document.getElementById('copyResultBtn')?.addEventListener('click', copyCurrentAnalysis);
    document.getElementById('downloadPdfBtn')?.addEventListener('click', () => {
      window.TruthLensPDF?.generate(currentRecord);
    });

    document.getElementById('viewAllSourcesBtn')?.addEventListener('click', () => {
      showAllSources = !showAllSources;
      if (currentRecord) renderPrimarySourceChips(currentRecord);
    });

    document.getElementById('retryOnlineBtn')?.addEventListener('click', () => {
      if (currentRecord) {
        startAnalysis(currentRecord.text, currentRecord.inputType);
      }
    });

    document.getElementById('clarificationSubmitBtn')?.addEventListener('click', () => {
      const extra = (document.getElementById('clarificationInput')?.value || '').trim();
      if (!extra || !currentRecord) return;
      startAnalysis(currentRecord.text, currentRecord.inputType, extra);
    });

    document.getElementById('clarificationInput')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        document.getElementById('clarificationSubmitBtn')?.click();
      }
    });

    document.getElementById('analyzeAnotherBtn')?.addEventListener('click', () => {
      window.TruthLensTTS?.stop();
      const resultsSection = document.getElementById('resultsSection');
      if (resultsSection) resultsSection.hidden = true;
      document.getElementById('analyzerPanel')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const textInput = document.getElementById('newsTextInput');
      if (textInput && !document.getElementById('panel-text').hidden) textInput.focus();
    });
  }

  return {
    init,
    startAnalysis,
    renderResult,
    cancelAnalysis,
    refreshLanguage,
    getCurrentRecord: () => currentRecord,
  };
})();
