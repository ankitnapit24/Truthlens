/* ==========================================================
   TruthLens — Simplified Bilingual History List (LocalStorage)
   Stores up to 50 recent checks (no photos or audio).
   ========================================================== */

window.TruthLensHistory = (function () {
  'use strict';

  const STORAGE_KEY = 'truthlens_analysis_history_v1';
  const MAX_RECORDS = 50;

  let onViewRecord = null;

  function safeLoad() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function safeSave(records) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records.slice(0, MAX_RECORDS)));
    } catch {
      window.TruthLensApp?.showToast(
        window.TruthLensI18n?.t('toastStorageFull') || 'Could not save to history.',
        'warning'
      );
    }
    updateBadge(records.length);
  }

  function updateBadge(count) {
    const badge = document.getElementById('navHistoryCount');
    if (badge) {
      badge.textContent = String(count);
      badge.hidden = count === 0;
    }
    const clearBtn = document.getElementById('clearAllHistoryBtn');
    if (clearBtn) {
      clearBtn.disabled = count === 0;
    }
  }

  function addRecord(record) {
    const records = safeLoad();
    const cleanRecord = {
      id: record.id,
      text: String(record.text || '').slice(0, 5000),
      inputType: record.inputType || 'text',
      language: record.language || 'en',
      timestamp: record.timestamp || new Date().toISOString(),
      verificationMode: record.verificationMode || 'offline',
      groundingStatus: record.groundingStatus || 'unavailable',
      analysisMode: record.analysisMode || 'Offline Screening',
      model: record.model || '',
      data: record.data,
      sourceVerification: record.sourceVerification || {
        status: 'unavailable',
        summary: '',
        sources: [],
      },
    };
    records.unshift(cleanRecord);
    safeSave(records.slice(0, MAX_RECORDS));
    render();
    return cleanRecord;
  }

  function deleteRecord(id) {
    const records = safeLoad().filter((item) => item.id !== id);
    safeSave(records);
    render();
    window.TruthLensApp?.showToast(window.TruthLensI18n?.t('toastHistoryDeleted') || 'Deleted.', 'info');
  }

  function clearAll() {
    safeSave([]);
    render();
    window.TruthLensApp?.showToast(window.TruthLensI18n?.t('toastHistoryCleared') || 'Cleared.', 'info');
  }

  function getVerdictMeta(verdict) {
    const v = String(verdict || '').toLowerCase();
    if (v.includes('unable')) return { cls: 'unable', icon: 'shieldQuestion' };
    if (v.includes('reliable')) return { cls: 'reliable', icon: 'shieldCheck' };
    if (v.includes('misleading')) return { cls: 'misleading', icon: 'shieldAlert' };
    return { cls: 'insufficient', icon: 'shieldQuestion' };
  }

  function formatDate(iso) {
    const lang = window.TruthLensI18n?.getLang() || 'en';
    try {
      return new Intl.DateTimeFormat(lang === 'hi' ? 'hi-IN' : 'en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  }

  function render() {
    const listEl = document.getElementById('historyList');
    const emptyEl = document.getElementById('historyEmptyState');
    const emptyTitle = document.getElementById('historyEmptyTitle');
    const emptySub = document.getElementById('historyEmptySubtitle');
    if (!listEl || !emptyEl) return;

    const i18n = window.TruthLensI18n;
    const t = i18n ? i18n.t : (k) => k;

    const allRecords = safeLoad();
    updateBadge(allRecords.length);

    const query = (document.getElementById('historySearchInput')?.value || '').trim().toLowerCase();
    const verdictFilter = document.getElementById('historyVerdictFilter')?.value || 'all';

    const filtered = allRecords.filter((rec) => {
      if (verdictFilter !== 'all' && rec.data?.verdict !== verdictFilter) return false;
      if (query) {
        const hay = [rec.text, rec.data?.verdict, rec.data?.summary].join(' ').toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    listEl.textContent = '';

    if (filtered.length === 0) {
      emptyEl.hidden = false;
      if (allRecords.length === 0) {
        if (emptyTitle) emptyTitle.textContent = t('historyEmptyTitle');
        if (emptySub) emptySub.textContent = t('historyEmptySub');
      } else {
        if (emptyTitle) emptyTitle.textContent = t('historyNoMatchTitle');
        if (emptySub) emptySub.textContent = t('historyNoMatchSub');
      }
      return;
    }

    emptyEl.hidden = true;
    const frag = document.createDocumentFragment();

    filtered.forEach((rec) => {
      const verdict = rec.data?.verdict || 'Insufficient Evidence';
      const meta = getVerdictMeta(verdict);

      const item = document.createElement('article');
      item.className = 'history-item';

      const main = document.createElement('div');
      main.className = 'history-main';

      const snippet = document.createElement('p');
      snippet.className = 'history-snippet';
      snippet.textContent = rec.text;

      const metaRow = document.createElement('div');
      metaRow.className = 'history-meta';

      const pill = document.createElement('span');
      pill.className = `verdict-pill ${meta.cls}`;
      pill.innerHTML = `<span class="icon-slot icon-sm">${window.TruthLensIcons.getSvg(meta.icon)}</span>`;
      const pillText = document.createElement('span');
      pillText.textContent = i18n ? i18n.getVerdictLabel(verdict) : verdict;
      pill.appendChild(pillText);

      const dateSpan = document.createElement('span');
      dateSpan.textContent = formatDate(rec.timestamp);

      metaRow.appendChild(pill);
      metaRow.appendChild(dateSpan);

      main.appendChild(snippet);
      main.appendChild(metaRow);

      const actions = document.createElement('div');
      actions.className = 'history-actions';

      const viewBtn = document.createElement('button');
      viewBtn.type = 'button';
      viewBtn.className = 'btn btn-outline btn-sm';
      viewBtn.textContent = t('viewBtn');
      viewBtn.addEventListener('click', () => {
        if (typeof onViewRecord === 'function') onViewRecord(rec);
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-light btn-sm btn-danger-text';
      delBtn.textContent = t('deleteBtn');
      delBtn.addEventListener('click', () => deleteRecord(rec.id));

      actions.appendChild(viewBtn);
      actions.appendChild(delBtn);

      item.appendChild(main);
      item.appendChild(actions);
      frag.appendChild(item);
    });

    listEl.appendChild(frag);
  }

  function init(callbacks = {}) {
    onViewRecord = callbacks.onViewRecord || null;

    document.getElementById('historySearchInput')?.addEventListener('input', render);
    document.getElementById('historyVerdictFilter')?.addEventListener('change', render);

    document.getElementById('clearAllHistoryBtn')?.addEventListener('click', () => {
      if (safeLoad().length === 0) return;
      const t = window.TruthLensI18n?.t || ((k) => k);
      window.TruthLensApp?.confirmAction({
        title: t('confirmClearTitle'),
        message: t('confirmClearMsg'),
        confirmText: t('confirmOk'),
        onConfirm: clearAll,
      });
    });

    document.getElementById('historyStartBtn')?.addEventListener('click', () => {
      window.TruthLensApp?.navigateTo('home');
      document.getElementById('newsTextInput')?.focus();
    });

    render();
  }

  return { init, addRecord, render, getAll: safeLoad, clearAll };
})();
