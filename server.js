'use strict';

require('dotenv').config();

const path = require('path');
const express = require('express');
const analysisRoutes = require('./routes/analysisRoutes');
const { isConfigured, getActiveModelName } = require('./services/geminiService');
const tavilyService = require('./services/tavilyService');

const app = express();
const PORT = Number.parseInt(process.env.PORT, 10) || 5000;

app.disable('x-powered-by');

// Basic security headers for clean demo hygiene
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Body parsing with explicit size limit
app.use(express.json({ limit: '64kb' }));
app.use(express.urlencoded({ extended: false, limit: '64kb' }));

// API routes
app.use('/api', analysisRoutes);

// Static frontend files
app.use(
  express.static(path.join(__dirname, 'public'), {
    extensions: ['html'],
    maxAge: 0,
  })
);

// SPA fallback for non-API GET routes
app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ ok: false, error: 'API endpoint not found.' });
  }
  return res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Centralized error handler (handles malformed JSON payloads gracefully)
app.use((err, _req, res, _next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ ok: false, error: 'Invalid JSON request payload.' });
  }
  console.error('[TruthLens] Server error:', err?.message || err);
  return res.status(500).json({ ok: false, error: 'An unexpected server error occurred.' });
});

app.listen(PORT, () => {
  const mode = isConfigured()
    ? `Gemini AI Connected (Model: ${getActiveModelName()})`
    : 'Offline Screening Mode (GEMINI_API_KEY not set)';
  const searchStatus = tavilyService.isConfigured() ? 'Tavily Search Ready' : 'Tavily Not Configured';
  console.log('');
  console.log('==============================================');
  console.log('  TruthLens — AI Misinformation Detector');
  console.log(`  Server running at: http://localhost:${PORT}`);
  console.log(`  AI: ${mode}`);
  console.log(`  Search: ${searchStatus}`);
  console.log('==============================================');
  console.log('');
});
