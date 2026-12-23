# TruthLens — AI Fake News & Misinformation Detector

**Tagline:** *Detect Misinformation. Discover the Truth.*

TruthLens is a full-stack, presentation-ready misinformation screening web application built with **HTML5, CSS3, Vanilla JavaScript (ES6+), Node.js, Express.js, and the Google Gemini API** (`@google/genai`). It allows users to analyze news articles, headlines, social media posts, WhatsApp forwards, screenshots, and voice-based claims with explainable scoring, interactive suspicious phrase highlighting, live source verification via Google Search Grounding, LocalStorage history, and downloadable PDF reports.

---

## Features

- **Multi-Modal Input Panel:**
  - **Text Input:** English, Hindi, and Hinglish support, live character/word counter (max 5,000 chars), clipboard paste, clear, validation, and `Ctrl + Enter` shortcut.
  - **Image Upload:** Drag-and-drop, browse files, or paste screenshots (`JPG`, `JPEG`, `PNG`, `WEBP`, max `5 MB`). Uses Gemini multimodal capabilities to extract visible text and identify main claims in memory without permanently storing images.
  - **Voice Input:** Speech-to-text using the Web Speech API with live transcription, animated audio visualizer, recording timer, and language options (`English (India)`, `English (US)`, `Hindi (India)`).
- **Try a Sample:** Five clickable demo examples (historical fact, WhatsApp forward, extraordinary claim, Hindi claim, unverified campus notice).
- **6-Stage AI Scanning Animation:** Circular progress dial, rotating rings, moving scan line, dynamic status messages, sequential checkmarks, and cancel support. Runs concurrently with the real backend API request.
- **Explainable Result Dashboard:**
  - Verdict banner (`LIKELY RELIABLE`, `POTENTIALLY MISLEADING`, or `INSUFFICIENT EVIDENCE`).
  - Animated circular **Estimated Credibility Score** gauge (0–100).
  - Detailed assessment bars: *Language Neutrality*, *Claim Plausibility*, *Evidence Quality*, and *Sensationalism Risk*.
  - *Why This Verdict?*, *Key Findings*, *Identified Main Claims*, and *Recommended Action*.
- **Interactive Suspicious Text Highlighting:** Color-coded highlights (`Red` high risk, `Orange` sensational/urgency, `Yellow` unverified/caution) with hover tooltips and a click-to-inspect detail panel. Supports English, Hindi, and repeated phrases safely.
- **Source Verification & Evidence:** Uses Gemini Google Search Grounding (separate call from structured JSON analysis) to return real, non-fabricated web citations prioritized toward official portals, PIB Fact Check, scientific agencies, fact-checkers, and reputable news agencies.
- **Deterministic Local Fallback Engine:** Automatically activates **Local Screening Mode** when the Gemini API key is missing, invalid, rate-limited, timed out, or offline.
- **Analysis History:** Browser `LocalStorage` persistence (up to 50 records; no images/audio stored) with search, verdict/input filters, full view, delete, and clear-all confirmation modal.
- **PDF Report Export:** Generates formatted white A4 PDF reports (`TruthLens_Analysis_YYYY-MM-DD_HH-MM-SS.pdf`) using `jsPDF` + `html2canvas` for full Unicode/Hindi (Devanagari) shaping support.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | HTML5, CSS3, Vanilla JavaScript (ES6+), Web Speech API, LocalStorage, jsPDF, html2canvas, Google Fonts (`Plus Jakarta Sans`, `Inter`, `Noto Sans Devanagari`), inline Lucide-style SVGs |
| **Backend** | Node.js (>= 20), Express.js, dotenv, Multer (memory storage), in-memory rate limiter |
| **AI & Grounding** | Official `@google/genai` SDK, Gemini Flash (`gemini-3.5-flash-lite` default), multimodal image extraction, Google Search Grounding |
| **Fallback** | Deterministic JavaScript rule-driven heuristic engine (English, Hindi, Hinglish) |

*No React/Vue/Angular, no Tailwind/Bootstrap, no database, no authentication, and no custom ML model training.*

---

## Installation & Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` (already created for local setup) and insert your Gemini API key:
   ```env
   GEMINI_API_KEY=your_actual_gemini_api_key
   GEMINI_MODEL=gemini-3.5-flash-lite
   PORT=5000
   API_TIMEOUT_MS=25000
   ```
   You can obtain a Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey).

   > **Note:** TruthLens works for text and voice screening **even without a Gemini API key** via Local Screening Mode. Image text extraction and live Google Search Grounding require a valid `GEMINI_API_KEY`.

3. **Run the application:**
   ```bash
   npm start
   ```

4. **Open in browser:**
   ```
   http://localhost:5000
   ```

---

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Returns backend status, whether Gemini is configured, and active model name. |
| `POST` | `/api/analyze` | Accepts `{ text, inputType }`, runs structured Gemini analysis and Google Search Grounding in parallel, validates output, and triggers graceful fallback flags on errors. |
| `POST` | `/api/extract-text` | Accepts `multipart/form-data` with field `image` (JPG/JPEG/PNG/WEBP, max 5 MB), extracts readable text and claims in memory via Gemini multimodal API. |

---

## Project Structure

```text
TruthLens/
├── public/
│   ├── index.html
│   ├── css/
│   │   ├── style.css
│   │   ├── animations.css
│   │   └── responsive.css
│   ├── js/
│   │   ├── icons.js
│   │   ├── fallback.js
│   │   ├── highlighting.js
│   │   ├── history.js
│   │   ├── pdf.js
│   │   ├── image.js
│   │   ├── voice.js
│   │   ├── analysis.js
│   │   └── app.js
│   └── assets/
│       └── icons/
│           └── logo.svg
├── routes/
│   └── analysisRoutes.js
├── services/
│   ├── geminiService.js
│   └── sourceService.js
├── server.js
├── package.json
├── .env
├── .env.example
├── .gitignore
└── README.md
```

---

## Fallback Mechanism

When `GEMINI_API_KEY` is absent or an API call fails (quota, timeout, network error, invalid key, or malformed response), `/api/analyze` responds with `{ ok: false, fallback: true, ... }` and the frontend seamlessly invokes `public/js/fallback.js`.

- Results are clearly badged **`Local Screening Mode`**.
- The engine evaluates capitalization, repeated punctuation, forwarding cues, monetary promises, extraordinary claims, urgency phrasing, clickbait, suspicious links, and vague attribution in English, Hindi, and Hinglish.
- It never fabricates external source verification or random scores.

---

## Known Limitations

- **No deepfake detection:** Image upload performs OCR/claim extraction only and does not verify whether an image is manipulated or AI-generated.
- **Browser speech support:** Voice input relies on the Web Speech API, which works best in Chromium-based browsers (Chrome, Edge) over `localhost` or HTTPS.
- **Screening estimate:** The 0–100 credibility score is an automated indicator for educational screening — always independently verify critical claims.
- **LocalStorage cap:** History stores up to 50 recent text records per browser profile without server sync.
- **Rate limits & API availability:** Live Gemini analysis and Google Search Grounding depend on your API key quota and internet connectivity.

---

## Deployment Notes

TruthLens runs as a single Express server serving both `/api/*` and the static `public/` frontend:
1. Deploy to any Node.js host (Render, Railway, Fly.io, etc.).
2. Set `GEMINI_API_KEY`, `GEMINI_MODEL`, and `PORT` as environment secrets (never commit `.env`).
3. Ensure the start command is `npm start`.
