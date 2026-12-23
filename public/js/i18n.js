/* ==========================================================
   TruthLens — Complete Bilingual Translation Dictionary
   Strictly two languages: English ('en') & हिन्दी ('hi')
   Simple, warm, everyday phrasing for all users.
   ========================================================== */

window.TruthLensI18n = (function () {
  'use strict';

  const STORAGE_KEY = 'truthlens_lang';

  const STRINGS = {
    en: {
      pageTitle: 'TruthLens — Check if News is True',
      navHome: 'Home',
      navHistory: 'History',
      navHowItWorks: 'How It Works',
      navAbout: 'About Project',
      langSwitchLabel: 'हिन्दी',
      langSwitchAria: 'Switch language to Hindi',
      menuAria: 'Open menu',

      heroTitle: 'Is this news true?',
      heroSubtitle: 'Type, speak or upload a photo to check the news.',
      audioHelpBtn: 'Listen to instructions',
      audioHelpStop: 'Stop audio',
      audioHelpSpeech:
        'Welcome to TruthLens. To check if a news message is true, choose Type News, Upload Photo, or Speak. Then tap Check News. You will see the result and you can listen to it too.',

      tabText: 'Type News',
      tabImage: 'Upload Photo',
      tabVoice: 'Speak',

      textPlaceholder: 'Paste or type a news message, headline or WhatsApp forward here...',
      pasteBtn: 'Paste',
      clearBtn: 'Clear',
      checkBtn: 'Check News',
      charCount: '{count} / 5000',
      wordCountOne: '{count} word',
      wordCountMany: '{count} words',

      samplesHeading: 'Try an example',
      sample1Label: 'Chandrayaan-3',
      sample2Label: '₹50,000 Message',
      sample3Label: 'Sun Claim',
      sample4Label: 'Hindi Forward',
      sample5Label: 'Exam Schedule',

      imageDropTitle: 'Tap here to choose a photo',
      imageDropSub: 'WhatsApp screenshot, news photo or poster (JPG, PNG, WEBP • max 5 MB)',
      browseBtn: 'Choose Photo',
      pasteImageBtn: 'Paste Photo',
      extractingLabel: 'Reading text from photo...',
      replaceBtn: 'Change Photo',
      removeBtn: 'Remove',
      extractedLabel: 'Text found in photo (you can edit it)',
      extractedPlaceholder: 'Text from your photo will show here. You can also type it yourself.',
      extractAgainBtn: 'Read Photo Again',
      analyzePhotoBtn: 'Check This Text',
      photoNote: 'Photos are not saved. Only the text inside the photo is read.',
      claimsFoundLabel: 'Main points found',

      voiceLangLabel: 'Language',
      voiceLangEnIn: 'English (India)',
      voiceLangEnUs: 'English (US)',
      voiceLangHiIn: 'हिन्दी (भारत)',
      voiceStartHint: 'Tap the mic and speak clearly',
      voiceListening: 'Listening... tap to stop',
      voiceStartAria: 'Start speaking',
      voiceStopAria: 'Stop speaking',
      voiceTranscriptLabel: 'What you spoke (you can edit it)',
      voicePlaceholder: 'Your spoken words will appear here. You can also type them.',
      retryBtn: 'Speak Again',
      analyzeVoiceBtn: 'Check Spoken News',

      loadingTitle: 'Checking your news...',
      loadingSub: 'Please wait a moment.',
      loadingStep1: 'Understanding your news...',
      loadingStep2: 'Searching relevant websites...',
      loadingStep3: 'Checking official sources...',
      loadingStep4: 'Comparing available information...',
      loadingStep5: 'Preparing your result...',
      cancelBtn: 'Cancel',

      verdictReliable: 'Likely Reliable',
      verdictMisleading: 'Potentially Misleading',
      verdictInsufficient: 'Insufficient Evidence',
      verdictUnable: 'Unable to Verify',

      verdictReliableSub: 'Available evidence supports this information.',
      verdictMisleadingSub: 'Reliable evidence contradicts or questions this claim.',
      verdictInsufficientSub: 'Not enough reliable evidence was found to confirm this claim.',
      verdictUnableSub: 'Online verification is currently unavailable. Only basic warning signs were checked.',

      tryAgainBtn: 'Try Again',
      clarifySubmitBtn: 'Check with this info',
      clarifyPlaceholder: 'Enter the missing detail (e.g. city name)...',
      scamWarningTitle: 'Suspicious Request Warning',

      sourcesCheckedHeading: 'Sources Checked',
      viewAllSourcesBtn: 'View All Sources',
      hideExtraSourcesBtn: 'Show Fewer Sources',
      noReliableSources: 'No reliable sources were found for this claim.',
      noLiveSearchNote: 'Live internet search is temporarily unavailable. Please verify important claims directly.',
      supportingHeading: 'Supporting Evidence',
      contradictingHeading: 'Contradicting Evidence',
      unverifiedHeading: 'Could Not Confirm',
      categoryLabel: 'Category',
      scoreUnavailable: 'Not enough evidence for a score',

      whyHeading: 'Why?',
      whatToDoHeading: 'What should you do?',
      listenResultBtn: 'Listen to Result',
      stopListeningBtn: 'Stop Listening',
      moreDetailsBtn: 'More Details',
      lessDetailsBtn: 'Hide Details',
      checkAnotherBtn: 'Check Another News',

      credibilityLabel: 'Confidence in Result',
      detailedMetricsHeading: 'Detailed Check',
      metricNeutrality: 'Calm Language',
      metricPlausibility: 'How Likely It Sounds',
      metricEvidence: 'Proof / Sources Mentioned',
      metricSensationalism: 'Hype / Pressure Words',
      metricHigh: 'Good',
      metricMid: 'Mixed',
      metricLow: 'Weak',
      metricRiskHigh: 'High',
      metricRiskMid: 'Medium',
      metricRiskLow: 'Low',

      keyClaimsHeading: 'Main Claims in This News',
      highlightsHeading: 'Words to Watch Out For',
      legendHigh: 'High Risk',
      legendMedium: 'Urgent / Hype',
      legendLow: 'Needs Checking',
      noHighlights: 'No suspicious words were found in this text.',
      severityHigh: 'High Risk',
      severityMedium: 'Urgent / Hype',
      severityLow: 'Needs Checking',

      sourcesHeading: 'Sources Checked',
      sourcesUnavailable: 'Source checking is not available right now.',
      sourcesNoneFound: 'No clear supporting sources were found.',
      sourceVerifiedBadge: '{count} sources found',
      sourceVerifiedBadgeOne: '1 source found',
      sourceUnavailableBadge: 'Unavailable',
      sourceInsufficientBadge: 'None found',
      openSourceBtn: 'Open',
      relSupports: 'Supports',
      relContradicts: 'Contradicts',
      relContext: 'Related info',

      downloadPdfBtn: 'Download PDF',
      copyResultBtn: 'Copy Result',
      disclaimerText: 'This is an automatic check. Please confirm important news from official sources before sharing.',
      modeLabelLocal: 'Basic Check (Offline)',
      modeLabelAi: 'Full AI Check',
      inputTypeText: 'Typed text',
      inputTypeImage: 'Photo',
      inputTypeVoice: 'Voice',
      checkedOnLabel: 'Checked on',
      reportIdLabel: 'Report ID',

      howTitle: 'How It Works',
      howSubtitle: 'Checking news takes just 3 simple steps.',
      step1Title: 'Enter your news',
      step1Desc: 'Type a message, upload a photo or speak out loud.',
      step2Title: 'We check the information',
      step2Desc: 'We look for warning signs and check trusted sources when available.',
      step3Title: 'Read or listen to the result',
      step3Desc: 'Get a clear answer and practical advice on what to do next.',

      historyTitle: 'History',
      historySubtitle: 'Your recent checks saved on this device.',
      clearAllBtn: 'Clear All',
      searchPlaceholder: 'Search past checks...',
      filterAllResults: 'All results',
      viewBtn: 'View',
      deleteBtn: 'Delete',
      historyEmptyTitle: 'No saved checks yet',
      historyEmptySub: 'Check a news message and it will appear here.',
      historyNoMatchTitle: 'Nothing matched your search',
      historyNoMatchSub: 'Try a different word or clear the search box.',

      aboutTitle: 'About TruthLens',
      aboutSubtitle: 'A simple tool to help everyone spot misleading news before believing or sharing it.',
      aboutGoalTitle: 'Why we built this',
      aboutGoal1: 'Help ordinary people check WhatsApp forwards and news quickly.',
      aboutGoal2: 'Give clear, simple answers in both English and Hindi.',
      aboutGoal3: 'Allow users to speak claims and listen to results out loud.',
      aboutGoal4: 'Encourage safe and responsible sharing.',
      aboutTechTitle: 'How it is built',
      aboutTechDesc: 'TruthLens uses HTML, CSS, Vanilla JavaScript, Node.js, Express, the Google Gemini API for reasoning, and the Tavily Search API for real-time internet verification (with a built-in warning-sign backup check when offline). Past checks are saved only in your own browser. Photos are never stored.',
      aboutBackBtn: 'Back to Home',

      footerTagline: 'TruthLens • Simple news checking for everyone.',
      footerDisclaimer: 'Always confirm important news before sharing.',

      confirmCancel: 'Cancel',
      confirmOk: 'Delete',
      confirmClearTitle: 'Delete all history?',
      confirmClearMsg: 'This will remove all saved checks from this device.',

      errEmptyText: 'Please write or paste a news message first.',
      errSpacesOnly: 'Please write some words, not just spaces.',
      errTooLong: 'Message is too long. Maximum 5000 characters allowed.',
      errImageFormat: 'Please choose a JPG, JPEG, PNG or WEBP photo.',
      errImageSize: 'This photo is too large. Please choose a photo under 5 MB.',
      errImageNoText: 'No readable text was found in this photo. Try a clearer photo or type the text.',
      errImageNeedText: 'Please read the photo or type the text before checking.',
      errVoiceUnsupported: 'Voice typing does not work in this browser. Please type the news instead.',
      errVoiceDenied: 'Microphone permission was blocked. Please allow it or type the news.',
      errVoiceNoSpeech: 'We could not hear anything. Please speak closer to the mic and try again.',
      errVoiceNoMic: 'No microphone found on this device. Please type the news instead.',
      errVoiceGeneral: 'Voice typing stopped due to an error. Please try again or type the news.',
      errVoiceNeedText: 'Please speak or type some words before checking.',
      errTtsUnsupported: 'Audio reading is not supported in this browser.',
      errPdfMissing: 'Could not create the PDF right now. Check your internet and try again.',

      toastCopied: 'Result copied.',
      toastCopyFail: 'Could not copy. Please try again.',
      toastPasted: 'Text pasted.',
      toastClipboardEmpty: 'Nothing copied in clipboard.',
      toastClipboardBlocked: 'Please press Ctrl+V (or long-press Paste) to paste.',
      toastImageLoaded: 'Photo added. Reading text...',
      toastTextExtracted: 'Text ready. Check it and tap "Check This Text".',
      toastImageRemoved: 'Photo removed.',
      toastSampleLoaded: 'Example added. Tap "Check News".',
      toastCancelled: 'Check cancelled.',
      toastDone: 'Check complete.',
      toastBasicMode: 'Showing basic check (offline mode).',
      toastPdfCreating: 'Preparing PDF...',
      toastPdfDone: 'PDF downloaded.',
      toastHistoryDeleted: 'Entry deleted.',
      toastHistoryCleared: 'All history cleared.',
      toastNoImageInClip: 'No photo found in clipboard.',
      toastPasteImageHint: 'Press Ctrl+V to paste a photo.',
      toastStorageFull: 'Could not save to history (storage is full).',
      toastImageFail: 'Could not read the photo. You can type the text yourself.',

      ttsVerdictPrefix: 'Result:',
      ttsReasonsPrefix: 'Why?',
      ttsActionPrefix: 'What you should do:',
    },

    hi: {
      pageTitle: 'TruthLens — क्या यह खबर सही है?',
      navHome: 'होम',
      navHistory: 'इतिहास',
      navHowItWorks: 'यह कैसे काम करता है',
      navAbout: 'प्रोजेक्ट के बारे में',
      langSwitchLabel: 'English',
      langSwitchAria: 'भाषा बदलकर अंग्रेज़ी करें',
      menuAria: 'मेनू खोलें',

      heroTitle: 'क्या यह खबर सही है?',
      heroSubtitle: 'खबर लिखें, बोलें या उसकी फोटो डालें।',
      audioHelpBtn: 'निर्देश सुनें',
      audioHelpStop: 'आवाज़ रोकें',
      audioHelpSpeech:
        'TruthLens में आपका स्वागत है। खबर जाँचने के लिए खबर लिखें, फोटो डालें या बोलें चुनें। फिर खबर जाँचें बटन दबाएँ। आप नतीजा पढ़ भी सकते हैं और सुन भी सकते हैं।',

      tabText: 'खबर लिखें',
      tabImage: 'फोटो डालें',
      tabVoice: 'बोलें',

      textPlaceholder: 'खबर, संदेश या व्हाट्सऐप फॉरवर्ड यहाँ लिखें या पेस्ट करें...',
      pasteBtn: 'पेस्ट करें',
      clearBtn: 'साफ़ करें',
      checkBtn: 'खबर जाँचें',
      charCount: '{count} / 5000',
      wordCountOne: '{count} शब्द',
      wordCountMany: '{count} शब्द',

      samplesHeading: 'एक उदाहरण आज़माएँ',
      sample1Label: 'चंद्रयान-3',
      sample2Label: '₹50,000 वाला मैसेज',
      sample3Label: 'सूरज की खबर',
      sample4Label: 'हिन्दी फॉरवर्ड',
      sample5Label: 'परीक्षा टाइम-टेबल',

      imageDropTitle: 'फोटो चुनने के लिए यहाँ दबाएँ',
      imageDropSub: 'व्हाट्सऐप स्क्रीनशॉट, खबर की फोटो या पोस्टर (JPG, PNG, WEBP • अधिकतम 5 MB)',
      browseBtn: 'फोटो चुनें',
      pasteImageBtn: 'फोटो पेस्ट करें',
      extractingLabel: 'फोटो में लिखा टेक्स्ट पढ़ा जा रहा है...',
      replaceBtn: 'फोटो बदलें',
      removeBtn: 'हटाएँ',
      extractedLabel: 'फोटो से पढ़ा गया टेक्स्ट (आप बदल सकते हैं)',
      extractedPlaceholder: 'फोटो का टेक्स्ट यहाँ दिखेगा। आप खुद भी लिख सकते हैं।',
      extractAgainBtn: 'दोबारा पढ़ें',
      analyzePhotoBtn: 'यह खबर जाँचें',
      photoNote: 'आपकी फोटो सेव नहीं होती। सिर्फ़ उसमें लिखा टेक्स्ट पढ़ा जाता है।',
      claimsFoundLabel: 'मुख्य बातें',

      voiceLangLabel: 'बोलने की भाषा',
      voiceLangEnIn: 'English (India)',
      voiceLangEnUs: 'English (US)',
      voiceLangHiIn: 'हिन्दी (भारत)',
      voiceStartHint: 'माइक दबाएँ और साफ़ बोलें',
      voiceListening: 'सुन रहे हैं... रोकने के लिए दबाएँ',
      voiceStartAria: 'बोलना शुरू करें',
      voiceStopAria: 'बोलना बंद करें',
      voiceTranscriptLabel: 'आपने जो बोला (आप बदल सकते हैं)',
      voicePlaceholder: 'आप जो बोलेंगे वह यहाँ दिखेगा। आप खुद भी लिख सकते हैं।',
      retryBtn: 'दोबारा बोलें',
      analyzeVoiceBtn: 'बोली हुई खबर जाँचें',

      loadingTitle: 'आपकी खबर की जाँच हो रही है...',
      loadingSub: 'कृपया थोड़ा इंतज़ार करें।',
      loadingStep1: 'आपकी खबर समझी जा रही है...',
      loadingStep2: 'संबंधित वेबसाइट खोजी जा रही हैं...',
      loadingStep3: 'आधिकारिक स्रोतों की जाँच हो रही है...',
      loadingStep4: 'मिली जानकारी का मिलान हो रहा है...',
      loadingStep5: 'नतीजा तैयार किया जा रहा है...',
      cancelBtn: 'रद्द करें',

      verdictReliable: 'यह खबर सही लगती है',
      verdictMisleading: 'यह खबर गलत या भ्रामक हो सकती है',
      verdictInsufficient: 'इस खबर की पुष्टि नहीं हो पाई',
      verdictUnable: 'खबर की पुष्टि नहीं हो सकी।',

      verdictReliableSub: 'उपलब्ध भरोसेमंद जानकारी इस खबर का समर्थन करती है।',
      verdictMisleadingSub: 'भरोसेमंद जानकारी इस खबर के खिलाफ है या इसमें गड़बड़ी है।',
      verdictInsufficientSub: 'इस खबर की पुष्टि के लिए पर्याप्त भरोसेमंद जानकारी नहीं मिली।',
      verdictUnableSub: 'ऑनलाइन जाँच अभी उपलब्ध नहीं है। केवल शुरुआती चेतावनी वाले संकेत जाँचे गए हैं।',

      tryAgainBtn: 'दोबारा कोशिश करें',
      clarifySubmitBtn: 'इस जानकारी से जाँचें',
      clarifyPlaceholder: 'जानकारी लिखें (जैसे शहर का नाम)...',
      scamWarningTitle: 'संदिग्ध संदेश की चेतावनी',

      sourcesCheckedHeading: 'इन स्रोतों से जाँच की गई',
      viewAllSourcesBtn: 'सभी स्रोत देखें',
      hideExtraSourcesBtn: 'कम स्रोत दिखाएँ',
      noReliableSources: 'इस खबर की पुष्टि के लिए भरोसेमंद स्रोत नहीं मिले।',
      noLiveSearchNote: 'अभी लाइव इंटरनेट खोज उपलब्ध नहीं है। कृपया ज़रूरी खबर की पुष्टि खुद भी कर लें।',
      supportingHeading: 'समर्थन में मिली जानकारी',
      contradictingHeading: 'खिलाफ में मिली जानकारी',
      unverifiedHeading: 'जिनकी पुष्टि नहीं हो पाई',
      categoryLabel: 'खबर की श्रेणी',
      scoreUnavailable: 'स्कोर के लिए पर्याप्त सबूत नहीं',

      whyHeading: 'क्यों?',
      whatToDoHeading: 'आपको क्या करना चाहिए?',
      listenResultBtn: 'नतीजा सुनें',
      stopListeningBtn: 'रोकें',
      moreDetailsBtn: 'अधिक जानकारी',
      lessDetailsBtn: 'जानकारी छुपाएँ',
      checkAnotherBtn: 'दूसरी खबर जाँचें',

      credibilityLabel: 'नतीजे पर भरोसा',
      detailedMetricsHeading: 'विस्तृत जाँच',
      metricNeutrality: 'साफ़ और शांत भाषा',
      metricPlausibility: 'बात कितनी सही लगती है',
      metricEvidence: 'सबूत या स्रोत',
      metricSensationalism: 'डराने या भड़काने वाले शब्द',
      metricHigh: 'अच्छा',
      metricMid: 'सामान्य',
      metricLow: 'कमज़ोर',
      metricRiskHigh: 'ज़्यादा',
      metricRiskMid: 'मध्यम',
      metricRiskLow: 'कम',

      keyClaimsHeading: 'खबर के मुख्य दावे',
      highlightsHeading: 'ध्यान देने वाले शब्द',
      legendHigh: 'ज़्यादा ख़तरा',
      legendMedium: 'जल्दबाज़ी / सनसनी',
      legendLow: 'जाँच ज़रूरी',
      noHighlights: 'इस खबर में कोई संदिग्ध शब्द नहीं मिले।',
      severityHigh: 'ज़्यादा ख़तरा',
      severityMedium: 'जल्दबाज़ी / सनसनी',
      severityLow: 'जाँच ज़रूरी',

      sourcesHeading: 'जाँचे गए स्रोत',
      sourcesUnavailable: 'अभी ऑनलाइन स्रोत जाँच उपलब्ध नहीं है।',
      sourcesNoneFound: 'इस खबर के पक्ष में कोई पक्का स्रोत नहीं मिला।',
      sourceVerifiedBadge: '{count} स्रोत मिले',
      sourceVerifiedBadgeOne: '1 स्रोत मिला',
      sourceUnavailableBadge: 'उपलब्ध नहीं',
      sourceInsufficientBadge: 'नहीं मिले',
      openSourceBtn: 'खोलें',
      relSupports: 'सही बताता है',
      relContradicts: 'गलत बताता है',
      relContext: 'संबंधित जानकारी',

      downloadPdfBtn: 'PDF डाउनलोड करें',
      copyResultBtn: 'नतीजा कॉपी करें',
      disclaimerText: 'यह एक स्वचालित जाँच है। ज़रूरी खबर शेयर करने से पहले सरकारी या भरोसेमंद स्रोत से पक्का कर लें।',
      modeLabelLocal: 'सामान्य जाँच (ऑफ़लाइन)',
      modeLabelAi: 'पूरी AI जाँच',
      inputTypeText: 'लिखी खबर',
      inputTypeImage: 'फोटो',
      inputTypeVoice: 'आवाज़',
      checkedOnLabel: 'जाँच की तारीख',
      reportIdLabel: 'रिपोर्ट नंबर',

      howTitle: 'यह कैसे काम करता है',
      howSubtitle: 'खबर जाँचना बस 3 आसान काम हैं।',
      step1Title: 'अपनी खबर डालें',
      step1Desc: 'खबर लिखें, फोटो डालें या बोलकर बताएं।',
      step2Title: 'हम खबर की जाँच करेंगे',
      step2Desc: 'हम गलत खबर के संकेत देखते हैं और उपलब्ध होने पर भरोसेमंद स्रोत जाँचते हैं।',
      step3Title: 'नतीजा पढ़ें या सुनें',
      step3Desc: 'आसान भाषा में जवाब और सही सलाह पाएँ।',

      historyTitle: 'इतिहास',
      historySubtitle: 'आपकी पिछली जाँच इसी फोन या कंप्यूटर में सेव रहती हैं।',
      clearAllBtn: 'सब हटाएँ',
      searchPlaceholder: 'पुरानी खबर खोजें...',
      filterAllResults: 'सभी नतीजे',
      viewBtn: 'देखें',
      deleteBtn: 'हटाएँ',
      historyEmptyTitle: 'अभी कोई पुरानी जाँच नहीं है',
      historyEmptySub: 'कोई खबर जाँचेंगे तो वह यहाँ दिख जाएगी।',
      historyNoMatchTitle: 'खोज से जुड़ी कोई खबर नहीं मिली',
      historyNoMatchSub: 'दूसरा शब्द लिखकर देखें या खोज साफ़ करें।',

      aboutTitle: 'प्रोजेक्ट के बारे में',
      aboutSubtitle: 'एक आसान टूल जो हर किसी को झूठी या भ्रामक खबर पहचानने में मदद करता है।',
      aboutGoalTitle: 'यह क्यों बनाया गया',
      aboutGoal1: 'आम लोग व्हाट्सऐप फॉरवर्ड और खबरें तुरंत जाँच सकें।',
      aboutGoal2: 'हिन्दी और अंग्रेज़ी दोनों में सरल जवाब मिले।',
      aboutGoal3: 'पढ़ने में दिक्कत हो तो लोग बोलकर पूछें और नतीजा सुनें।',
      aboutGoal4: 'गलत खबरें आगे भेजने से बचें।',
      aboutTechTitle: 'कैसे बना है',
      aboutTechDesc: 'TruthLens को HTML, CSS, Vanilla JavaScript, Node.js, Express, समझ के लिए Google Gemini API और असली वेबसाइट खोज के लिए Tavily Search API से बनाया गया है (इंटरनेट न होने पर शुरुआती चेतावनी जाँच चलती है)। पुरानी जाँच सिर्फ़ आपके ब्राउज़र में रहती है। फोटो कहीं सेव नहीं होती।',
      aboutBackBtn: 'होम पर वापस जाएँ',

      footerTagline: 'TruthLens • सबके लिए आसान खबर जाँच।',
      footerDisclaimer: 'ज़रूरी खबर शेयर करने से पहले हमेशा पक्का करें।',

      confirmCancel: 'नहीं, रहने दें',
      confirmOk: 'हाँ, हटाएँ',
      confirmClearTitle: 'सारा इतिहास हटाएँ?',
      confirmClearMsg: 'इस डिवाइस से सभी पुरानी जाँच हमेशा के लिए हट जाएँगी।',

      errEmptyText: 'कृपया पहले कोई खबर लिखें या पेस्ट करें।',
      errSpacesOnly: 'सिर्फ़ खाली जगह न छोड़ें, कृपया खबर लिखें।',
      errTooLong: 'खबर बहुत लंबी है। ज़्यादा से ज़्यादा 5000 अक्षर लिख सकते हैं।',
      errImageFormat: 'कृपया JPG, JPEG, PNG या WEBP फोटो ही चुनें।',
      errImageSize: 'यह फोटो बहुत बड़ी है। 5 MB से छोटी फोटो चुनें।',
      errImageNoText: 'फोटो में कोई साफ़ लिखावट नहीं मिली। दूसरी साफ़ फोटो डालें या खुद लिखें।',
      errImageNeedText: 'जाँचने से पहले फोटो पढ़वाएँ या टेक्स्ट खुद लिखें।',
      errVoiceUnsupported: 'इस ब्राउज़र में बोलकर लिखना उपलब्ध नहीं है। कृपया खबर लिखें।',
      errVoiceDenied: 'माइक की अनुमति बंद है। सेटिंग में माइक चालू करें या खबर लिखें।',
      errVoiceNoSpeech: 'कुछ सुनाई नहीं दिया। माइक के पास थोड़ा ज़ोर से बोलकर दोबारा कोशिश करें।',
      errVoiceNoMic: 'इस डिवाइस में माइक नहीं मिला। कृपया खबर लिखें।',
      errVoiceGeneral: 'आवाज़ सुनने में दिक्कत आई। दोबारा कोशिश करें या खबर लिखें।',
      errVoiceNeedText: 'जाँचने से पहले बोलें या कुछ शब्द लिखें।',
      errTtsUnsupported: 'इस ब्राउज़र में आवाज़ में पढ़कर सुनाना उपलब्ध नहीं है।',
      errPdfMissing: 'अभी PDF नहीं बन पाई। इंटरनेट चेक करके दोबारा कोशिश करें।',

      toastCopied: 'नतीजा कॉपी हो गया।',
      toastCopyFail: 'कॉपी नहीं हो पाया। दोबारा कोशिश करें।',
      toastPasted: 'टेक्स्ट पेस्ट हो गया।',
      toastClipboardEmpty: 'पेस्ट करने के लिए कुछ कॉपी नहीं है।',
      toastClipboardBlocked: 'पेस्ट करने के लिए Ctrl+V या स्क्रीन दबाकर पेस्ट चुनें।',
      toastImageLoaded: 'फोटो लग गई। लिखा टेक्स्ट पढ़ रहे हैं...',
      toastTextExtracted: 'टेक्स्ट तैयार है। जाँच लें और "यह खबर जाँचें" दबाएँ।',
      toastImageRemoved: 'फोटो हटा दी गई।',
      toastSampleLoaded: 'उदाहरण डाल दिया गया। "खबर जाँचें" दबाएँ।',
      toastCancelled: 'जाँच रोक दी गई।',
      toastDone: 'जाँच पूरी हुई।',
      toastBasicMode: 'सामान्य जाँच (ऑफ़लाइन) दिखाई जा रही है।',
      toastPdfCreating: 'PDF तैयार हो रही है...',
      toastPdfDone: 'PDF डाउनलोड हो गई।',
      toastHistoryDeleted: 'एंट्री हटा दी गई।',
      toastHistoryCleared: 'सारा इतिहास हटा दिया गया।',
      toastNoImageInClip: 'क्लिपबोर्ड में कोई फोटो नहीं मिली।',
      toastPasteImageHint: 'फोटो पेस्ट करने के लिए Ctrl+V दबाएँ।',
      toastStorageFull: 'इतिहास में सेव नहीं हो पाया (जगह भर गई है)।',
      toastImageFail: 'फोटो नहीं पढ़ पाए। आप खुद टेक्स्ट लिख सकते हैं।',

      ttsVerdictPrefix: 'नतीजा:',
      ttsReasonsPrefix: 'क्यों?',
      ttsActionPrefix: 'आपको क्या करना चाहिए:',
    },
  };

  let currentLang = 'en';
  const listeners = new Set();

  function loadInitialLang() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'hi' || saved === 'en') return saved;
    } catch {}
    return 'en';
  }

  function t(key, vars = null) {
    const dict = STRINGS[currentLang] || STRINGS.en;
    let str = dict[key] !== undefined ? dict[key] : STRINGS.en[key] || key;
    if (vars && typeof vars === 'object') {
      Object.keys(vars).forEach((k) => {
        str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), String(vars[k]));
      });
    }
    return str;
  }

  function applyDom(root = document) {
    document.documentElement.lang = currentLang;
    document.title = t('pageTitle');

    root.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key);
    });

    root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (key) el.setAttribute('placeholder', t(key));
    });

    root.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      const key = el.getAttribute('data-i18n-aria');
      if (key) el.setAttribute('aria-label', t(key));
    });

    const langBtn = document.getElementById('langToggleBtn');
    const langBtnText = document.getElementById('langToggleLabel');
    if (langBtn && langBtnText) {
      langBtnText.textContent = t('langSwitchLabel');
      langBtn.setAttribute('aria-label', t('langSwitchAria'));
    }
  }

  function setLang(lang) {
    const next = lang === 'hi' ? 'hi' : 'en';
    currentLang = next;
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {}
    applyDom(document);
    listeners.forEach((fn) => {
      try {
        fn(next);
      } catch {}
    });
  }

  function toggleLang() {
    setLang(currentLang === 'en' ? 'hi' : 'en');
  }

  function onChange(fn) {
    if (typeof fn === 'function') listeners.add(fn);
  }

  function getVerdictLabel(verdict) {
    const v = String(verdict || '').toLowerCase();
    if (v.includes('unable')) return t('verdictUnable');
    if (v.includes('reliable')) return t('verdictReliable');
    if (v.includes('misleading')) return t('verdictMisleading');
    return t('verdictInsufficient');
  }

  function getVerdictSubtitle(verdict) {
    const v = String(verdict || '').toLowerCase();
    if (v.includes('unable')) return t('verdictUnableSub');
    if (v.includes('reliable')) return t('verdictReliableSub');
    if (v.includes('misleading')) return t('verdictMisleadingSub');
    return t('verdictInsufficientSub');
  }

  function init() {
    currentLang = loadInitialLang();
    applyDom(document);
  }

  return {
    init,
    t,
    getLang: () => currentLang,
    setLang,
    toggleLang,
    applyDom,
    onChange,
    getVerdictLabel,
    getVerdictSubtitle,
  };
})();
