/* ==========================================================
   TruthLens — Honest Offline Fallback Screening
   When online verification is unavailable:
   - Never pretends to verify facts or assigns a fake score.
   - Never marks calm/professional text as "Likely Reliable".
   - Default factual verdict: "Unable to Verify".
   - Detects obvious scam/dangerous patterns separately.  
   ========================================================== */

window.TruthLensFallback = (function () {
  'use strict';

  const SCAM_PATTERNS = [
    {
      severity: 'high',
      category: { en: 'OTP / Bank Request', hi: 'OTP या बैंक जानकारी की माँग' },
      reason: {
        en: 'Never share OTP, PIN, or bank details with anyone from a message.',
        hi: 'किसी भी मैसेज के कहने पर OTP, पिन या बैंक जानकारी कभी साझा न करें।',
      },
      patterns: [
        /\b(?:share|send|enter|give)\s+(?:your\s+)?(?:otp|pin|cvv|bank\s+(?:details|account|password)|upi\s+pin|atm\s+pin)\b/gi,
        /(?:ओटीपी|पिन|सीवीवी|बैंक\s+खाता|बैंक\s+डिटेल)\s*(?:भेजें|बताएं|डालें|शेयर)/gi,
      ],
    },
    {
      severity: 'high',
      category: { en: 'Free Money Promise', hi: 'मुफ़्त पैसे का वादा' },
      reason: {
        en: 'Promising free money or rewards for forwarding messages is a common scam pattern.',
        hi: 'मैसेज आगे भेजने पर मुफ़्त पैसे या इनाम का वादा अक्सर धोखा होता है।',
      },
      patterns: [
        /\b(?:you\s+have\s+won|won|win|claim)\s+(?:free\s+)?(?:₹|rs\.?|inr|\$|usd)?\s*\d[\d,]*/gi,
        /(?:₹|rs\.?|inr)\s*\d[\d,]*\s*(?:to\s+every\s+citizen|for\s+free|immediately|reward|prize)/gi,
        /(?:₹?\s*\d[\d,]*\s*(?:रुपये|रुपए|लाख|करोड़)\s*(?:मिलेंगे|मुफ्त|फ्री|जीत|इनाम))/gi,
        /\b(?:\d[\d,]*\s*(?:rupaye|rupees|rs)\s*(?:milenge|free|muft|turant))/gi,
      ],
    },
    {
      severity: 'high',
      category: { en: 'Suspicious Link', hi: 'संदिग्ध लिंक' },
      reason: {
        en: 'Shortened or unknown links in forwarded messages can be unsafe.',
        hi: 'फॉरवर्ड मैसेज में आने वाले छोटे या अनजान लिंक खतरनाक हो सकते हैं।',
      },
      patterns: [
        /\b(?:https?:\/\/)?(?:bit\.ly|tinyurl\.com|rb\.gy|shorturl\.at|is\.gd)\/[^\s]+/gi,
        /\bhttp:\/\/[^\s]+\.(?:xyz|top|click|buzz|win|gq|tk|ml|cf)(?:\/[^\s]*)?/gi,
      ],
    },
    {
      severity: 'low',
      category: { en: 'Asking to Forward', hi: 'मैसेज आगे भेजने को कहा' },
      reason: {
        en: 'Chain-forwarding requests are commonly used to spread hoaxes and scams.',
        hi: 'कई लोगों को मैसेज आगे भेजने की बात अक्सर अफवाह फैलाने के लिए होती है।',
      },
      patterns: [
        /\b(?:forwards?|shares?|sends?)\s+(?:this|the)\s+(?:message|msg|post|link)?\s*(?:to|with)\s*(?:\d+|all|everyone|your\s+friends|family)(?:\s+(?:people|friends?|contacts?|groups?))?/gi,
        /(?:इस\s+मैसेज|यह\s+संदेश|इस\s+संदेश)\s+को\s+(?:\d+|सभी|अपने)\s*(?:लोगों|ग्रुप|दोस्तों)\s*(?:को|में)\s*(?:भेजें|भेजने|फॉरवर्ड|शेयर)/gi,
        /\b(?:is\s+msg\s+ko|ye\s+message|sabko)\s+(?:\d+\s+)?(?:logo|logon|groups?)\s+(?:ko|me|mein)\s+(?:bhejo|forward|share)(?:\s+karo)?/gi,
      ],
    },
  ];

  function extractPhrases(text, lang) {
    const phrases = [];
    const seen = new Set();
    let hasHighRiskScam = false;
    let hasForwarding = false;

    for (const rule of SCAM_PATTERNS) {
      for (const baseRx of rule.patterns) {
        const rx = new RegExp(baseRx.source, baseRx.flags.includes('g') ? baseRx.flags : baseRx.flags + 'g');
        let match;
        while ((match = rx.exec(text)) !== null) {
          const hit = match[0].trim();
          const key = hit.toLowerCase();
          if (hit.length >= 2 && !seen.has(key)) {
            seen.add(key);
            if (rule.severity === 'high') hasHighRiskScam = true;
            if (rule.category.en === 'Asking to Forward') hasForwarding = true;
            phrases.push({
              text: hit,
              severity: rule.severity,
              category: rule.category[lang],
              reason: rule.reason[lang],
            });
          }
          if (match[0].length === 0) rx.lastIndex += 1;
        }
      }
    }

    return { phrases: phrases.slice(0, 12), hasHighRiskScam, hasForwarding };
  }

  function analyze(rawText, inputType = 'text', language = 'en') {
    const lang = language === 'hi' ? 'hi' : 'en';
    const text = String(rawText || '').trim();
    const { phrases, hasHighRiskScam, hasForwarding } = extractPhrases(text, lang);

    const hasScamWarning = hasHighRiskScam || (hasForwarding && phrases.length >= 2);
    const scamWarning = hasScamWarning
      ? lang === 'hi'
        ? 'चेतावनी: इस संदेश में धोखाधड़ी जैसे संकेत (जैसे मुफ़्त पैसे, OTP या आगे भेजने की बात) मिले हैं। इसे साझा न करें और किसी लिंक पर क्लिक न करें।'
        : 'Warning: This message contains common scam patterns (such as reward promises, OTP requests, or forced forwarding). Do not share or click unknown links.'
      : '';

    const shortExplanation =
      lang === 'hi'
        ? 'ऑनलाइन जाँच अभी उपलब्ध नहीं है। केवल शुरुआती चेतावनी वाले संकेत जाँचे गए हैं।'
        : 'Online verification is currently unavailable. Only basic warning signs were checked.';

    const recommendation = hasScamWarning
      ? lang === 'hi'
        ? 'आधिकारिक वेबसाइट से पुष्टि होने तक इसे आगे न भेजें और कोई जानकारी साझा न करें।'
        : 'Avoid forwarding this message or clicking links until you verify with an official source.'
      : lang === 'hi'
      ? 'कृपया थोड़ी देर बाद दोबारा कोशिश करें या आधिकारिक वेबसाइट पर जाँचें।'
      : 'Please try again shortly or confirm directly through official sources.';

    return {
      ok: true,
      fallback: true,
      verificationMode: 'offline',
      groundingStatus: 'unavailable',
      analysisMode: 'Offline Screening',
      model: 'Basic Warning Check',
      inputType,
      language: lang,
      timestamp: new Date().toISOString(),
      data: {
        verdict: 'Unable to Verify',
        category: hasScamWarning ? 'Online Scam' : 'Other',
        verificationStatus: 'insufficient',
        confidenceScore: null,
        credibilityScore: null,
        shortExplanation,
        summary: shortExplanation,
        explanation: shortExplanation,
        mainClaims: [text.slice(0, 260)],
        keyClaims: [text.slice(0, 260)],
        supportingEvidence: [],
        contradictingEvidence: [],
        unverifiedClaims: [text.slice(0, 260)],
        sources: [],
        keyFindings: hasScamWarning
          ? phrases.map((p) => p.reason).slice(0, 3)
          : [shortExplanation],
        scamWarning,
        metrics: {
          languageNeutrality: 50,
          claimPlausibility: 50,
          evidenceQuality: 0,
          sensationalismRisk: hasScamWarning ? 75 : 20,
        },
        suspiciousPhrases: phrases,
        recommendation,
        requiresClarification: false,
        clarificationQuestion: '',
      },
      sourceVerification: {
        status: 'unavailable',
        groundingStatus: 'unavailable',
        summary: '',
        sources: [],
        searchQueries: [],
      },
    };
  }

  return { analyze };
})();
