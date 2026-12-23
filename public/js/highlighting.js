/* ==========================================================
   TruthLens — Bilingual Suspicious Text Highlighting
   Safe DOM construction, English/Hindi support, light theme.
   ========================================================== */

window.TruthLensHighlighter = (function () {
  'use strict';

  let tooltipEl = null;
  let activeMarkEl = null;

  function sevLabel(sev) {
    const t = window.TruthLensI18n?.t || ((k) => k);
    if (sev === 'high') return t('severityHigh');
    if (sev === 'medium') return t('severityMedium');
    return t('severityLow');
  }

  function ensureTooltip() {
    if (tooltipEl) return tooltipEl;
    tooltipEl = document.createElement('div');
    tooltipEl.className = 'hl-tooltip';
    tooltipEl.setAttribute('role', 'tooltip');
    tooltipEl.hidden = true;
    document.body.appendChild(tooltipEl);
    return tooltipEl;
  }

  function showTooltip(target, phraseObj) {
    const tip = ensureTooltip();
    tip.textContent = '';

    const cat = document.createElement('span');
    cat.className = 'hl-tooltip-cat';
    cat.textContent = `${sevLabel(phraseObj.severity)} — ${phraseObj.category || ''}`;
    tip.appendChild(cat);

    const reason = document.createElement('span');
    reason.textContent = phraseObj.reason || '';
    tip.appendChild(reason);

    tip.hidden = false;

    const rect = target.getBoundingClientRect();
    const tipRect = tip.getBoundingClientRect();
    let left = rect.left + rect.width / 2 - tipRect.width / 2;
    left = Math.max(12, Math.min(left, window.innerWidth - tipRect.width - 12));

    let top = rect.top - tipRect.height - 10;
    if (top < 12) top = rect.bottom + 10;

    tip.style.left = `${left}px`;
    tip.style.top = `${top}px`;
  }

  function hideTooltip() {
    if (tooltipEl) tooltipEl.hidden = true;
  }

  function findAllMatches(sourceText, phrases) {
    const lowerSource = sourceText.toLowerCase();
    const ranges = [];

    const sorted = [...phrases]
      .filter((p) => p && typeof p.text === 'string' && p.text.trim().length >= 2)
      .sort((a, b) => b.text.trim().length - a.text.trim().length);

    for (const phrase of sorted) {
      const target = phrase.text.trim();
      const lowerTarget = target.toLowerCase();
      let searchFrom = 0;

      while (searchFrom < lowerSource.length) {
        const idx = lowerSource.indexOf(lowerTarget, searchFrom);
        if (idx === -1) break;

        const end = idx + target.length;
        const overlaps = ranges.some((r) => idx < r.end && end > r.start);
        if (!overlaps) {
          ranges.push({
            start: idx,
            end,
            phrase: {
              text: sourceText.slice(idx, end),
              severity: ['high', 'medium', 'low'].includes(phrase.severity) ? phrase.severity : 'low',
              category: phrase.category || sevLabel(phrase.severity),
              reason: phrase.reason || '',
            },
          });
        }
        searchFrom = idx + Math.max(1, target.length);
      }
    }

    return ranges.sort((a, b) => a.start - b.start);
  }

  function showDetailPanel(phraseObj, markEl) {
    const panel = document.getElementById('highlightDetailPanel');
    const sevChip = document.getElementById('detailSeverityChip');
    const catEl = document.getElementById('detailCategory');
    const quoteEl = document.getElementById('detailQuote');
    const reasonEl = document.getElementById('detailReason');
    if (!panel || !sevChip || !catEl || !quoteEl || !reasonEl) return;

    if (activeMarkEl) activeMarkEl.classList.remove('active');
    activeMarkEl = markEl;
    if (markEl) markEl.classList.add('active');

    sevChip.className = `severity-chip ${phraseObj.severity}`;
    sevChip.textContent = sevLabel(phraseObj.severity);
    catEl.textContent = phraseObj.category;
    quoteEl.textContent = `"${phraseObj.text}"`;
    reasonEl.textContent = phraseObj.reason;
    panel.hidden = false;
  }

  function hideDetailPanel() {
    const panel = document.getElementById('highlightDetailPanel');
    if (panel) panel.hidden = true;
    if (activeMarkEl) {
      activeMarkEl.classList.remove('active');
      activeMarkEl = null;
    }
  }

  function render(originalText, suspiciousPhrases = []) {
    const box = document.getElementById('highlightedTextBox');
    if (!box) return;

    hideTooltip();
    hideDetailPanel();
    box.textContent = '';

    const text = String(originalText || '');
    const ranges = findAllMatches(text, Array.isArray(suspiciousPhrases) ? suspiciousPhrases : []);

    if (ranges.length === 0) {
      box.appendChild(document.createTextNode(text));
      const note = document.createElement('div');
      note.className = 'no-highlights-note';
      note.innerHTML = `<span class="icon-slot icon-sm">${window.TruthLensIcons.getSvg('checkCircle')}</span>`;
      const msg = document.createElement('span');
      msg.textContent =
        window.TruthLensI18n?.t('noHighlights') || 'No suspicious words were found in this text.';
      note.appendChild(msg);
      box.appendChild(note);
      return;
    }

    let cursor = 0;
    const frag = document.createDocumentFragment();

    ranges.forEach((range) => {
      if (range.start > cursor) {
        frag.appendChild(document.createTextNode(text.slice(cursor, range.start)));
      }

      const mark = document.createElement('mark');
      mark.className = `hl-mark hl-${range.phrase.severity}`;
      mark.setAttribute('tabindex', '0');
      mark.setAttribute('role', 'button');
      mark.setAttribute('aria-label', `${range.phrase.category}: ${range.phrase.text}`);
      mark.textContent = range.phrase.text;

      mark.addEventListener('mouseenter', () => showTooltip(mark, range.phrase));
      mark.addEventListener('mouseleave', hideTooltip);
      mark.addEventListener('focus', () => showTooltip(mark, range.phrase));
      mark.addEventListener('blur', hideTooltip);
      mark.addEventListener('click', () => {
        hideTooltip();
        showDetailPanel(range.phrase, mark);
      });
      mark.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          hideTooltip();
          showDetailPanel(range.phrase, mark);
        }
      });

      frag.appendChild(mark);
      cursor = range.end;
    });

    if (cursor < text.length) {
      frag.appendChild(document.createTextNode(text.slice(cursor)));
    }

    box.appendChild(frag);
  }

  function init() {
    document.getElementById('closeDetailPanelBtn')?.addEventListener('click', hideDetailPanel);
    window.addEventListener('scroll', hideTooltip, { passive: true });
  }

  return { init, render, hideDetailPanel };
})();
