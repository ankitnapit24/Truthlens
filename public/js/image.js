/* ==========================================================
   TruthLens — Bilingual Image Upload & Extraction
   Preserves drag/drop, browse, clipboard paste, preview,
   replace, remove, validation (JPG/PNG/WEBP, max 5 MB).
   ========================================================== */

window.TruthLensImage = (function () {
  'use strict';

  const MAX_BYTES = 5 * 1024 * 1024;
  const ALLOWED_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
  const ALLOWED_EXT_RX = /\.(jpe?g|png|webp)$/i;

  let currentFile = null;
  let previewObjectUrl = null;
  let isExtracting = false;

  const t = (k) => (window.TruthLensI18n ? window.TruthLensI18n.t(k) : k);

  function formatBytes(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function showError(msg) {
    const el = document.getElementById('imageError');
    if (!el) return;
    if (!msg) {
      el.hidden = true;
      el.textContent = '';
      return;
    }
    el.textContent = msg;
    el.hidden = false;
  }

  function setScanningState(active) {
    isExtracting = active;
    const overlay = document.getElementById('imageScanOverlay');
    const reBtn = document.getElementById('reExtractBtn');
    const analyzeBtn = document.getElementById('analyzeImageBtn');
    if (overlay) overlay.hidden = !active;
    if (reBtn) reBtn.disabled = active;
    if (analyzeBtn) analyzeBtn.disabled = active;
  }

  function validateFile(file) {
    if (!file) return t('errImageFormat');
    const mime = String(file.type || '').toLowerCase();
    const validMime = ALLOWED_TYPES.has(mime);
    const validExt = !file.name || ALLOWED_EXT_RX.test(file.name);
    if (!validMime || !validExt) return t('errImageFormat');
    if (file.size > MAX_BYTES) return t('errImageSize');
    return null;
  }

  function clearImage() {
    currentFile = null;
    if (previewObjectUrl) {
      URL.revokeObjectURL(previewObjectUrl);
      previewObjectUrl = null;
    }
    const input = document.getElementById('imageFileInput');
    if (input) input.value = '';
    const dropzone = document.getElementById('imageDropzone');
    const workspace = document.getElementById('imageWorkspace');
    const preview = document.getElementById('imagePreview');
    const textArea = document.getElementById('extractedTextInput');
    const claimsWrap = document.getElementById('extractedClaimsWrap');
    const claimsList = document.getElementById('extractedClaimsList');

    if (preview) preview.removeAttribute('src');
    if (textArea) textArea.value = '';
    if (claimsWrap) claimsWrap.hidden = true;
    if (claimsList) claimsList.textContent = '';
    if (dropzone) dropzone.hidden = false;
    if (workspace) workspace.hidden = true;
    showError('');
  }

  async function extractText(fileToUse = currentFile) {
    if (!fileToUse || isExtracting) return;
    showError('');
    setScanningState(true);

    try {
      const formData = new FormData();
      formData.append('image', fileToUse, fileToUse.name || 'photo.png');

      const res = await fetch('/api/extract-text', { method: 'POST', body: formData });
      const payload = await res.json().catch(() => null);

      if (!payload || !payload.ok) {
        const msg = payload?.noText ? t('errImageNoText') : t('toastImageFail');
        showError(msg);
        window.TruthLensApp?.showToast(msg, 'warning');
        return;
      }

      const textArea = document.getElementById('extractedTextInput');
      if (textArea) textArea.value = payload.extractedText || '';

      const claimsWrap = document.getElementById('extractedClaimsWrap');
      const claimsList = document.getElementById('extractedClaimsList');
      if (claimsWrap && claimsList) {
        claimsList.textContent = '';
        if (Array.isArray(payload.mainClaims) && payload.mainClaims.length > 0) {
          payload.mainClaims.forEach((claim) => {
            const li = document.createElement('li');
            li.textContent = claim;
            claimsList.appendChild(li);
          });
          claimsWrap.hidden = false;
        } else {
          claimsWrap.hidden = true;
        }
      }

      window.TruthLensApp?.showToast(t('toastTextExtracted'), 'success');
    } catch {
      showError(t('toastImageFail'));
      window.TruthLensApp?.showToast(t('toastImageFail'), 'error');
    } finally {
      setScanningState(false);
    }
  }

  function loadFile(file) {
    const err = validateFile(file);
    if (err) {
      showError(err);
      window.TruthLensApp?.showToast(err, 'error');
      return;
    }

    currentFile = file;
    if (previewObjectUrl) URL.revokeObjectURL(previewObjectUrl);
    previewObjectUrl = URL.createObjectURL(file);

    const dropzone = document.getElementById('imageDropzone');
    const workspace = document.getElementById('imageWorkspace');
    const preview = document.getElementById('imagePreview');
    const nameEl = document.getElementById('imageFileName');
    const sizeEl = document.getElementById('imageFileSize');
    const textArea = document.getElementById('extractedTextInput');
    const claimsWrap = document.getElementById('extractedClaimsWrap');

    if (preview) preview.src = previewObjectUrl;
    if (nameEl) nameEl.textContent = file.name || 'photo.png';
    if (sizeEl) sizeEl.textContent = formatBytes(file.size);
    if (textArea) textArea.value = '';
    if (claimsWrap) claimsWrap.hidden = true;
    if (dropzone) dropzone.hidden = true;
    if (workspace) workspace.hidden = false;

    showError('');
    window.TruthLensApp?.showToast(t('toastImageLoaded'), 'info');
    extractText(file);
  }

  async function pasteImageFromClipboard() {
    if (!navigator.clipboard || typeof navigator.clipboard.read !== 'function') {
      window.TruthLensApp?.showToast(t('toastPasteImageHint'), 'info');
      return;
    }
    try {
      const items = await navigator.clipboard.read();
      for (const item of items) {
        const imgType = item.types.find((type) => type.startsWith('image/'));
        if (imgType) {
          const blob = await item.getType(imgType);
          const ext = imgType.split('/')[1] || 'png';
          loadFile(new File([blob], `clipboard.${ext}`, { type: imgType }));
          return;
        }
      }
      window.TruthLensApp?.showToast(t('toastNoImageInClip'), 'warning');
    } catch {
      window.TruthLensApp?.showToast(t('toastPasteImageHint'), 'warning');
    }
  }

  function init() {
    const fileInput = document.getElementById('imageFileInput');
    const dropzone = document.getElementById('imageDropzone');

    document.getElementById('browseImageBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      fileInput?.click();
    });
    document.getElementById('pasteImageBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      pasteImageFromClipboard();
    });

    dropzone?.addEventListener('click', () => fileInput?.click());
    dropzone?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        fileInput?.click();
      }
    });

    ['dragenter', 'dragover'].forEach((evt) => {
      dropzone?.addEventListener(evt, (e) => {
        e.preventDefault();
        dropzone.classList.add('drag-active');
      });
    });
    ['dragleave', 'drop'].forEach((evt) => {
      dropzone?.addEventListener(evt, (e) => {
        e.preventDefault();
        dropzone.classList.remove('drag-active');
      });
    });
    dropzone?.addEventListener('drop', (e) => {
      const file = e.dataTransfer?.files?.[0];
      if (file) loadFile(file);
    });

    fileInput?.addEventListener('change', () => {
      const file = fileInput.files?.[0];
      if (file) loadFile(file);
    });

    document.getElementById('replaceImageBtn')?.addEventListener('click', () => fileInput?.click());
    document.getElementById('removeImageBtn')?.addEventListener('click', () => {
      clearImage();
      window.TruthLensApp?.showToast(t('toastImageRemoved'), 'info');
    });
    document.getElementById('reExtractBtn')?.addEventListener('click', () => {
      if (currentFile) extractText(currentFile);
    });

    document.getElementById('analyzeImageBtn')?.addEventListener('click', () => {
      const text = (document.getElementById('extractedTextInput')?.value || '').trim();
      if (!text) {
        showError(t('errImageNeedText'));
        window.TruthLensApp?.showToast(t('errImageNeedText'), 'error');
        return;
      }
      if (text.length > 5000) {
        showError(t('errTooLong'));
        return;
      }
      showError('');
      window.TruthLensAnalysis?.startAnalysis(text, 'image');
    });

    document.addEventListener('paste', (e) => {
      const imagePanel = document.getElementById('panel-image');
      if (!imagePanel || imagePanel.hidden) return;
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type && item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            loadFile(file);
            return;
          }
        }
      }
    });
  }

  return { init, clearImage };
})();
