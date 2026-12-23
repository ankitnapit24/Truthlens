/* ==========================================================
   TruthLens — Bilingual PDF Report Generator (English & Hindi)
   Uses jsPDF + html2canvas for proper Devanagari rendering.
   ========================================================== */

window.TruthLensPDF = (function () {
  'use strict';

  function buildFilename(dateObj = new Date()) {
    const pad = (n) => String(n).padStart(2, '0');
    return `TruthLens_Analysis_${dateObj.getFullYear()}-${pad(dateObj.getMonth() + 1)}-${pad(
      dateObj.getDate()
    )}_${pad(dateObj.getHours())}-${pad(dateObj.getMinutes())}-${pad(dateObj.getSeconds())}.pdf`;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function verdictColors(verdict) {
    const v = String(verdict || '').toLowerCase();
    if (v.includes('reliable')) {
      return { fg: '#166534', bg: '#ECFDF5', border: '#86EFAC' };
    }
    if (v.includes('misleading')) {
      return { fg: '#991B1B', bg: '#FEF2F2', border: '#FCA5A5' };
    }
    return { fg: '#9A3412', bg: '#FFF7ED', border: '#FDBA74' };
  }

  function formatDate(iso, lang) {
    try {
      return new Intl.DateTimeFormat(lang === 'hi' ? 'hi-IN' : 'en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(iso));
    } catch {
      return String(iso || '');
    }
  }

  function buildReportHtml(record) {
    const i18n = window.TruthLensI18n;
    const t = i18n ? i18n.t : (k) => k;
    const lang = i18n ? i18n.getLang() : 'en';

    const data = record.data || {};
    const metrics = data.metrics || {};
    const colors = verdictColors(data.verdict);
    const verdictLabel = i18n ? i18n.getVerdictLabel(data.verdict) : data.verdict;
    const scoreRaw = data.confidenceScore !== undefined ? data.confidenceScore : data.credibilityScore;
    const hasScore = scoreRaw !== null && scoreRaw !== undefined && Number.isFinite(Number(scoreRaw));
    const score = hasScore ? Math.round(Number(scoreRaw)) : null;
    const phrases = Array.isArray(data.suspiciousPhrases) ? data.suspiciousPhrases : [];
    const findings = Array.isArray(data.keyFindings) ? data.keyFindings : [];
    const claims = Array.isArray(data.mainClaims || data.keyClaims) ? (data.mainClaims || data.keyClaims) : [];
    const sv = record.sourceVerification || {};
    const sources = Array.isArray(data.sources) && data.sources.length > 0
      ? data.sources
      : Array.isArray(sv.sources)
      ? sv.sources
      : [];

    const barRow = (label, value, isRisk = false) => {
      const v = Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
      const barColor = isRisk
        ? v >= 65 ? '#DC2626' : v >= 35 ? '#EA580C' : '#16A34A'
        : v >= 70 ? '#16A34A' : v >= 45 ? '#EA580C' : '#DC2626';
      return `
        <div style="margin-bottom:10px;">
          <div style="display:flex;justify-content:space-between;font-size:12.5px;font-weight:600;color:#111827;margin-bottom:4px;">
            <span>${escapeHtml(label)}</span>
            <span style="color:${barColor};">${v}%</span>
          </div>
          <div style="height:8px;background:#E2E8F0;border-radius:99px;overflow:hidden;">
            <div style="width:${v}%;height:100%;background:${barColor};border-radius:99px;"></div>
          </div>
        </div>`;
    };

    const findingsHtml = findings
      .slice(0, 6)
      .map((f) => `<li style="margin-bottom:5px;color:#1F2937;font-size:12.5px;">${escapeHtml(f)}</li>`)
      .join('');

    const claimsHtml = claims.length
      ? `<div style="margin-top:12px;">
          <div style="font-size:12px;font-weight:700;color:#374151;margin-bottom:5px;">${escapeHtml(t('keyClaimsHeading'))}</div>
          <ul style="margin:0;padding-left:18px;">
            ${claims.map((c) => `<li style="font-size:12px;color:#374151;margin-bottom:4px;">${escapeHtml(c)}</li>`).join('')}
          </ul>
         </div>`
      : '';

    const phrasesHtml = phrases.length
      ? `<ul style="margin:0;padding-left:18px;">
          ${phrases
            .map(
              (p) => `<li style="font-size:12px;color:#1F2937;margin-bottom:5px;">
                <strong>"${escapeHtml(p.text)}"</strong> — ${escapeHtml(p.category || '')}: ${escapeHtml(p.reason || '')}
              </li>`
            )
            .join('')}
         </ul>`
      : `<p style="font-size:12px;color:#6B7280;margin:0;">${escapeHtml(t('noHighlights'))}</p>`;

    const sourcesHtml = sources.length
      ? sources
          .map(
            (s) => `<div style="border:1px solid #CBD5E1;border-radius:8px;padding:10px 12px;margin-bottom:8px;background:#F8FAFC;">
              <strong style="font-size:12px;color:#111827;">${escapeHtml(s.title || s.sourceName || s.domain)}</strong>
              <div style="font-size:11px;color:#4B5563;">${escapeHtml(s.domain || '')}${s.publishedDate ? ' • ' + escapeHtml(s.publishedDate) : ''}</div>
              <div style="font-size:10.5px;color:#1A73E8;word-break:break-all;">${escapeHtml(s.url || '')}</div>
            </div>`
          )
          .join('')
      : `<p style="font-size:12px;color:#6B7280;margin:0;">${escapeHtml(t(sv.status === 'insufficient' ? 'sourcesNoneFound' : 'sourcesUnavailable'))}</p>`;

    const originalLabel = lang === 'hi' ? 'जाँची गई खबर' : 'Original News Checked';

    return `
      <div style="width:756px;padding:34px 36px;background:#FFFFFF;color:#111827;font-family:'Inter','Noto Sans Devanagari',Arial,sans-serif;line-height:1.55;box-sizing:border-box;">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #1A73E8;padding-bottom:14px;margin-bottom:18px;">
          <div>
            <div style="font-size:22px;font-weight:700;color:#111827;">TruthLens</div>
            <div style="font-size:12px;color:#4B5563;">${escapeHtml(t('heroTitle'))}</div>
          </div>
          <div style="text-align:right;font-size:11px;color:#4B5563;">
            <div><strong>${escapeHtml(t('reportIdLabel'))}:</strong> ${escapeHtml(record.id)}</div>
            <div><strong>${escapeHtml(t('checkedOnLabel'))}:</strong> ${escapeHtml(formatDate(record.timestamp, lang))}</div>
            <div><strong>${escapeHtml(t('categoryLabel'))}:</strong> ${escapeHtml(data.category || 'Other')}</div>
          </div>
        </div>

        <div style="background:${colors.bg};border:1.5px solid ${colors.border};border-radius:10px;padding:16px 20px;margin-bottom:18px;display:flex;justify-content:space-between;align-items:center;gap:16px;">
          <div>
            <div style="font-size:20px;font-weight:700;color:${colors.fg};margin-bottom:4px;">${escapeHtml(verdictLabel)}</div>
            <div style="font-size:13px;color:#1F2937;">${escapeHtml(data.summary || '')}</div>
          </div>
          <div style="text-align:center;min-width:110px;padding-left:14px;border-left:1px solid ${colors.border};">
            <div style="font-size:10px;font-weight:700;color:#4B5563;">${escapeHtml(t('credibilityLabel'))}</div>
            <div style="font-size:24px;font-weight:700;color:${colors.fg};">${hasScore ? score + '/100' : '—'}</div>
          </div>
        </div>

        <div style="margin-bottom:16px;">
          <h2 style="font-size:13.5px;font-weight:700;color:#111827;border-bottom:1px solid #E2E8F0;padding-bottom:4px;margin:0 0 8px;">${escapeHtml(originalLabel)}</h2>
          <div style="background:#F8FAFC;border:1px solid #CBD5E1;border-radius:8px;padding:12px 14px;font-size:12.5px;white-space:pre-wrap;">${escapeHtml(record.text || '')}</div>
        </div>

        <div style="margin-bottom:16px;">
          <h2 style="font-size:13.5px;font-weight:700;color:#111827;border-bottom:1px solid #E2E8F0;padding-bottom:4px;margin:0 0 8px;">${escapeHtml(t('whyHeading'))}</h2>
          <ul style="margin:0;padding-left:18px;">${findingsHtml}</ul>
          ${claimsHtml}
        </div>

        <div style="background:#E8F0FE;border:1px solid #BFDBFE;border-radius:8px;padding:12px 14px;margin-bottom:16px;">
          <strong style="font-size:12.5px;color:#1E3A8A;">${escapeHtml(t('whatToDoHeading'))}</strong>
          <div style="font-size:12.5px;color:#1E3A8A;margin-top:3px;">${escapeHtml(data.recommendation || '')}</div>
        </div>

        <div style="margin-bottom:16px;">
          <h2 style="font-size:13.5px;font-weight:700;color:#111827;border-bottom:1px solid #E2E8F0;padding-bottom:4px;margin:0 0 10px;">${escapeHtml(t('detailedMetricsHeading'))}</h2>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px 24px;">
            ${barRow(t('metricNeutrality'), metrics.languageNeutrality, false)}
            ${barRow(t('metricPlausibility'), metrics.claimPlausibility, false)}
            ${barRow(t('metricEvidence'), metrics.evidenceQuality, false)}
            ${barRow(t('metricSensationalism'), metrics.sensationalismRisk, true)}
          </div>
        </div>

        <div style="margin-bottom:16px;">
          <h2 style="font-size:13.5px;font-weight:700;color:#111827;border-bottom:1px solid #E2E8F0;padding-bottom:4px;margin:0 0 8px;">${escapeHtml(t('highlightsHeading'))}</h2>
          ${phrasesHtml}
        </div>

        <div style="margin-bottom:16px;">
          <h2 style="font-size:13.5px;font-weight:700;color:#111827;border-bottom:1px solid #E2E8F0;padding-bottom:4px;margin:0 0 8px;">${escapeHtml(t('sourcesHeading'))}</h2>
          ${sourcesHtml}
        </div>

        <div style="border-top:1px solid #CBD5E1;padding-top:10px;font-size:10.5px;color:#6B7280;text-align:center;">
          ${escapeHtml(t('disclaimerText'))}
        </div>
      </div>`;
  }

  async function generate(record) {
    const t = window.TruthLensI18n?.t || ((k) => k);
    if (!record || !record.data) return;
    const jsPDFCtor = window.jspdf?.jsPDF;
    if (!jsPDFCtor) {
      window.TruthLensApp?.showToast(t('errPdfMissing'), 'error');
      return;
    }

    const filename = buildFilename(new Date());
    window.TruthLensApp?.showToast(t('toastPdfCreating'), 'info');

    if (typeof window.html2canvas === 'function') {
      const mount = document.createElement('div');
      mount.style.position = 'fixed';
      mount.style.left = '-10000px';
      mount.style.top = '0';
      mount.style.background = '#FFFFFF';
      mount.innerHTML = buildReportHtml(record);
      document.body.appendChild(mount);

      try {
        if (document.fonts && document.fonts.ready) await document.fonts.ready;
        const canvas = await window.html2canvas(mount.firstElementChild, {
          scale: 2,
          useCORS: true,
          backgroundColor: '#FFFFFF',
          logging: false,
        });

        const pdf = new jsPDFCtor({ orientation: 'portrait', unit: 'mm', format: 'a4' });
        const pageW = pdf.internal.pageSize.getWidth();
        const pageH = pdf.internal.pageSize.getHeight();
        const marginMm = 8;
        const usableW = pageW - marginMm * 2;
        const usableH = pageH - marginMm * 2;
        const pxPerMm = canvas.width / usableW;
        const sliceHeightPx = Math.floor(usableH * pxPerMm);
        let offsetY = 0;
        let pageIndex = 0;

        while (offsetY < canvas.height) {
          const currentSliceH = Math.min(sliceHeightPx, canvas.height - offsetY);
          const pageCanvas = document.createElement('canvas');
          pageCanvas.width = canvas.width;
          pageCanvas.height = currentSliceH;
          const ctx = pageCanvas.getContext('2d');
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
          ctx.drawImage(canvas, 0, offsetY, canvas.width, currentSliceH, 0, 0, canvas.width, currentSliceH);

          if (pageIndex > 0) pdf.addPage();
          pdf.addImage(pageCanvas.toDataURL('image/jpeg', 0.94), 'JPEG', marginMm, marginMm, usableW, currentSliceH / pxPerMm);
          offsetY += currentSliceH;
          pageIndex += 1;
        }

        pdf.save(filename);
        window.TruthLensApp?.showToast(t('toastPdfDone'), 'success');
        return;
      } catch (err) {
        console.warn('[TruthLens] PDF canvas fallback:', err);
      } finally {
        mount.remove();
      }
    }

    // Basic text fallback
    try {
      const doc = new jsPDFCtor({ orientation: 'portrait', unit: 'pt', format: 'a4' });
      doc.setFontSize(15);
      doc.text('TruthLens — News Check Report', 40, 50);
      doc.setFontSize(11);
      doc.text(`Verdict: ${record.data.verdict} (${record.data.credibilityScore}/100)`, 40, 80);
      const lines = doc.splitTextToSize(String(record.text || ''), 515);
      doc.text(lines, 40, 110);
      doc.save(filename);
      window.TruthLensApp?.showToast(t('toastPdfDone'), 'success');
    } catch {
      window.TruthLensApp?.showToast(t('errPdfMissing'), 'error');
    }
  }

  return { generate, buildFilename };
})();
