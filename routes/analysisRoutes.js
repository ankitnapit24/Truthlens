'use strict';

const express = require('express');
const multer = require('multer');
const geminiService = require('../services/geminiService');
const tavilyService = require('../services/tavilyService');

const router = express.Router();

const MAX_TEXT_LENGTH = 5000;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const ALLOWED_INPUT_TYPES = new Set(['text', 'image', 'voice']);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_BYTES, files: 1 },
  fileFilter: (_req, file, cb) => {
    const mime = String(file.mimetype || '').toLowerCase();
    const ext = String(file.originalname || '').toLowerCase();
    const validExt = /\.(jpe?g|png|webp)$/i.test(ext);
    if (ALLOWED_IMAGE_MIME_TYPES.has(mime) && (validExt || !ext.includes('.'))) {
      cb(null, true);
      return;
    }
    const err = new Error('Unsupported image format. Please upload JPG, JPEG, PNG, or WEBP.');
    err.code = 'INVALID_FILE_TYPE';
    cb(err);
  },
});

function createRateLimiter({ windowMs, maxRequests }) {
  const hits = new Map();
  const timer = setInterval(() => {
    const now = Date.now();
    for (const [ip, rec] of hits.entries()) {
      if (now - rec.start > windowMs) hits.delete(ip);
    }
  }, windowMs);
  if (timer.unref) timer.unref();

  return (req, res, next) => {
    const ip = req.ip || req.socket?.remoteAddress || 'unknown';
    const now = Date.now();
    let rec = hits.get(ip);
    if (!rec || now - rec.start > windowMs) {
      rec = { count: 0, start: now };
      hits.set(ip, rec);
    }
    rec.count += 1;
    if (rec.count > maxRequests) {
      return res.status(429).json({
        ok: false,
        fallback: true,
        code: 'RATE_LIMITED',
        error: 'Too many requests. Please wait a moment and try again.',
      });
    }
    next();
  };
}

const analyzeLimiter = createRateLimiter({ windowMs: 60 * 1000, maxRequests: 25 });
const extractLimiter = createRateLimiter({ windowMs: 60 * 1000, maxRequests: 15 });

// GET /api/health
router.get('/health', (_req, res) => {
  const geminiConfigured = geminiService.isConfigured();
  const tavilyConfigured = tavilyService.isConfigured();
  res.json({
    ok: true,
    status: geminiConfigured ? 'ai_connected' : 'local_mode',
    aiConfigured: geminiConfigured,
    tavilyConfigured,
    configuredModel: geminiConfigured ? geminiService.getConfiguredModel() : null,
    activeModel: geminiConfigured ? geminiService.getActiveModelName() : null,
    searchProvider: tavilyConfigured ? 'tavily' : 'none',
    timestamp: new Date().toISOString(),
  });
});

// POST /api/analyze — Gemini Planning -> Tavily Research -> Gemini Evidence Assessment
router.post('/analyze', analyzeLimiter, async (req, res) => {
  const rawText = req.body?.text;
  const rawInputType = String(req.body?.inputType || 'text').toLowerCase();
  const inputType = ALLOWED_INPUT_TYPES.has(rawInputType) ? rawInputType : 'text';
  const language = String(req.body?.language || 'en').toLowerCase() === 'hi' ? 'hi' : 'en';
  const clarificationContext =
    typeof req.body?.clarificationContext === 'string'
      ? req.body.clarificationContext.trim().slice(0, 400)
      : '';

  if (typeof rawText !== 'string') {
    return res.status(400).json({ ok: false, fallback: false, code: 'INVALID_INPUT', error: 'Please enter news text to check.' });
  }
  const text = rawText.trim();
  if (!text) {
    return res.status(400).json({ ok: false, fallback: false, code: 'EMPTY_INPUT', error: 'Input cannot be empty.' });
  }
  if (text.length > MAX_TEXT_LENGTH) {
    return res.status(400).json({
      ok: false,
      fallback: false,
      code: 'INPUT_TOO_LONG',
      error: `Input exceeds the maximum limit of ${MAX_TEXT_LENGTH} characters.`,
    });
  }

  let geminiRequestsUsed = 0;
  let tavilyResult = null;
  const combinedQuery = clarificationContext ? `${text} ${clarificationContext}` : text;

  // Case A: Gemini not configured — try Tavily alone so user still gets real sources without a fake AI verdict
  if (!geminiService.isConfigured()) {
    if (tavilyService.isConfigured()) {
      tavilyResult = await tavilyService.searchEvidence({
        primaryQuery: combinedQuery.slice(0, 260),
        topic: 'general',
      });
      if (tavilyResult.sources.length > 0) {
        return res.json({
          ok: true,
          fallback: false,
          verificationMode: 'search_only',
          analysisMode: 'Web Sources Only',
          groundingStatus: 'ok',
          geminiError: 'MISSING_API_KEY',
          usage: { geminiRequests: 0, tavilyRequests: tavilyResult.requestsUsed, tavilyCredits: tavilyResult.creditsUsed },
          inputType,
          language,
          timestamp: new Date().toISOString(),
          data: {
            verdict: 'Unable to Verify',
            category: 'Other',
            verificationStatus: 'insufficient',
            confidenceScore: null,
            credibilityScore: null,
            shortExplanation:
              language === 'hi'
                ? 'AI विश्लेषण अभी उपलब्ध नहीं है, लेकिन जाँच के लिए नीचे संबंधित वेबसाइट दी गई हैं।'
                : 'AI assessment is currently unavailable, but related websites are listed below.',
            explanation:
              language === 'hi'
                ? 'नीचे दिए गए स्रोत खुद खोलकर जानकारी की पुष्टि करें।'
                : 'Please open the sources below to verify this claim directly.',
            mainClaims: [text.slice(0, 240)],
            keyClaims: [text.slice(0, 240)],
            supportingEvidence: [],
            contradictingEvidence: [],
            unverifiedClaims: [],
            sources: tavilyResult.sources.slice(0, 5),
            keyFindings: [],
            suspiciousPhrases: [],
            recommendation: '',
            requiresClarification: false,
            clarificationQuestion: '',
          },
          sourceVerification: {
            status: 'verified',
            provider: 'tavily',
            tavilyStatus: tavilyResult.status,
            sources: tavilyResult.sources.slice(0, 5),
            queriesRun: tavilyResult.queriesRun,
          },
        });
      }
    }

    return res.status(200).json({
      ok: false,
      fallback: true,
      verificationMode: 'offline',
      code: 'MISSING_API_KEY',
      error: 'Online verification is currently unavailable.',
    });
  }

  try {
    // Stage 1: Gemini Request #1 — Understand claim, classify category & generate focused Tavily query
    geminiRequestsUsed += 1;
    const plan = await geminiService.planVerification(text, inputType, language, clarificationContext);

    // If essential context (like city) is genuinely missing, ask immediately (saves Tavily credit + Gemini #2!)
    if (plan.requiresClarification) {
      return res.json({
        ok: true,
        fallback: false,
        verificationMode: 'online',
        analysisMode: 'Gemini AI + Tavily',
        model: plan.model,
        groundingStatus: 'skipped_clarification',
        usage: { geminiRequests: geminiRequestsUsed, tavilyRequests: 0, tavilyCredits: 0 },
        inputType,
        language,
        timestamp: new Date().toISOString(),
        data: {
          verdict: 'Insufficient Evidence',
          category: plan.category,
          verificationStatus: 'needs_clarification',
          confidenceScore: null,
          credibilityScore: null,
          shortExplanation:
            language === 'hi'
              ? 'सही जाँच के लिए थोड़ी और जानकारी चाहिए।'
              : 'A bit more detail is needed to check this claim.',
          explanation: plan.clarificationQuestion,
          mainClaims: plan.mainClaims,
          keyClaims: plan.mainClaims,
          supportingEvidence: [],
          contradictingEvidence: [],
          unverifiedClaims: plan.mainClaims,
          sources: [],
          keyFindings: [plan.clarificationQuestion],
          suspiciousPhrases: [],
          recommendation: '',
          requiresClarification: true,
          clarificationQuestion: plan.clarificationQuestion,
        },
        sourceVerification: {
          status: 'insufficient',
          provider: 'tavily',
          tavilyStatus: 'skipped',
          sources: [],
          queriesRun: [],
        },
      });
    }

    // Stage 2: Tavily Real-Time Internet Research (1 basic search, 2nd only if < 2 results)
    tavilyResult = await tavilyService.searchEvidence({
      primaryQuery: plan.primaryQuery,
      secondaryQuery: plan.secondaryQuery,
      topic: plan.searchTopic,
    });

    // Stage 3: Gemini Request #2 — Compare claim against retrieved Tavily sources by ID (S1, S2...)
    geminiRequestsUsed += 1;
    const { analysis, model } = await geminiService.assessWithEvidence({
      text,
      inputType,
      language,
      plan,
      tavilyResult,
      clarificationContext,
    });

    const isLiveSearch = tavilyResult.status === 'ok' || tavilyResult.status === 'no_results';
    const sourceStatus =
      tavilyResult.status === 'ok' && analysis.sources.length > 0
        ? 'verified'
        : tavilyResult.status === 'no_results'
        ? 'insufficient'
        : 'unavailable';

    return res.json({
      ok: true,
      fallback: false,
      analysisMode: isLiveSearch ? 'Gemini AI + Tavily Search' : 'Gemini AI (No Live Search)',
      verificationMode: isLiveSearch ? 'online' : 'ai_no_search',
      groundingStatus: tavilyResult.status,
      tavilyError: tavilyResult.errorCode || null,
      model,
      usage: {
        geminiRequests: geminiRequestsUsed,
        tavilyRequests: tavilyResult.requestsUsed,
        tavilyCredits: tavilyResult.creditsUsed,
      },
      inputType,
      language,
      timestamp: new Date().toISOString(),
      data: analysis,
      sourceVerification: {
        status: sourceStatus,
        provider: 'tavily',
        tavilyStatus: tavilyResult.status,
        tavilyError: tavilyResult.errorCode || null,
        sources: analysis.sources,
        queriesRun: tavilyResult.queriesRun || [],
      },
    });
  } catch (error) {
    const classified = geminiService.classifyGeminiError(error);
    console.warn('[TruthLens] Verification pipeline error:', classified.code, error?.message || error);

    // If Gemini failed AFTER Tavily already retrieved real sources, return them honestly without fabricating an AI verdict!
    if (tavilyResult && tavilyResult.sources.length > 0) {
      return res.json({
        ok: true,
        fallback: false,
        verificationMode: 'search_only',
        analysisMode: 'Web Sources Only',
        groundingStatus: 'ok',
        geminiError: classified.code,
        usage: {
          geminiRequests: geminiRequestsUsed,
          tavilyRequests: tavilyResult.requestsUsed,
          tavilyCredits: tavilyResult.creditsUsed,
        },
        inputType,
        language,
        timestamp: new Date().toISOString(),
        data: {
          verdict: 'Unable to Verify',
          category: 'Other',
          verificationStatus: 'insufficient',
          confidenceScore: null,
          credibilityScore: null,
          shortExplanation:
            language === 'hi'
              ? 'AI विश्लेषण अभी उपलब्ध नहीं है, लेकिन जाँच के लिए नीचे संबंधित वेबसाइट दी गई हैं।'
              : 'AI assessment is currently unavailable, but related websites are listed below.',
          explanation:
            language === 'hi'
              ? 'नीचे दिए गए स्रोत खुद खोलकर जानकारी की पुष्टि करें।'
              : 'Open the sources below to verify this claim directly.',
          mainClaims: [text.slice(0, 240)],
          keyClaims: [text.slice(0, 240)],
          supportingEvidence: [],
          contradictingEvidence: [],
          unverifiedClaims: [],
          sources: tavilyResult.sources.slice(0, 5),
          keyFindings: [],
          suspiciousPhrases: [],
          recommendation: '',
          requiresClarification: false,
          clarificationQuestion: '',
        },
        sourceVerification: {
          status: 'verified',
          provider: 'tavily',
          tavilyStatus: tavilyResult.status,
          sources: tavilyResult.sources.slice(0, 5),
          queriesRun: tavilyResult.queriesRun,
        },
      });
    }

    return res.status(200).json({
      ok: false,
      fallback: true,
      verificationMode: 'offline',
      code: classified.code,
      error: classified.message,
      usage: {
        geminiRequests: geminiRequestsUsed,
        tavilyRequests: tavilyResult?.requestsUsed || 0,
        tavilyCredits: tavilyResult?.creditsUsed || 0,
      },
    });
  }
});

// POST /api/extract-text
router.post('/extract-text', extractLimiter, (req, res) => {
  upload.single('image')(req, res, async (uploadErr) => {
    if (uploadErr) {
      if (uploadErr.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ ok: false, code: 'FILE_TOO_LARGE', error: 'Image exceeds the maximum file size of 5 MB.' });
      }
      return res.status(400).json({
        ok: false,
        code: uploadErr.code || 'UPLOAD_ERROR',
        error: uploadErr.message || 'Unable to process the uploaded image.',
      });
    }

    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ ok: false, code: 'NO_FILE', error: 'Please select an image first.' });
    }

    if (!geminiService.isConfigured()) {
      return res.status(200).json({
        ok: false,
        unavailable: true,
        code: 'MISSING_API_KEY',
        error: 'Photo text reading requires a configured Gemini API key. You can type the text manually.',
      });
    }

    try {
      const result = await geminiService.extractTextFromImage(
        req.file.buffer,
        req.file.mimetype === 'image/jpg' ? 'image/jpeg' : req.file.mimetype
      );
      if (!result.hasReadableText) {
        return res.status(200).json({
          ok: false,
          noText: true,
          code: 'NO_READABLE_TEXT',
          error: result.note || 'No readable text was found in this photo.',
        });
      }
      return res.json({
        ok: true,
        extractedText: result.extractedText,
        mainClaims: result.mainClaims,
        detectedLanguage: result.detectedLanguage,
        note: result.note,
        model: result.model,
      });
    } catch (error) {
      const classified = geminiService.classifyGeminiError(error);
      console.warn('[TruthLens] Image extraction error:', classified.code, error?.message);
      return res.status(200).json({ ok: false, unavailable: true, code: classified.code, error: classified.message });
    }
  });
});

module.exports = router;
