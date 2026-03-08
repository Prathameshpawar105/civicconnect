// =============================================
// SERVER ENTRY POINT
// File: server.js
// Run: node server.js  OR  npm run dev
// =============================================

const express = require('express');
const cors    = require('cors');
const path    = require('path');
require('dotenv').config();          // Load .env variables first

const connectDB = require('./backend/config/db');

// ── Connect to MongoDB ─────────────────────────────────────
connectDB();

const app = express();

// ── MIDDLEWARE ─────────────────────────────────────────────

// CORS: Allow frontend (React on port 3000) to call this API
app.use(cors({
  origin: [
    process.env.CLIENT_URL || 'http://localhost:3000',
    'http://localhost:5500',    // VS Code Live Server
    'http://127.0.0.1:5500',
  ],
  methods:     ['GET', 'POST', 'PATCH', 'DELETE'],
  credentials: true,
}));

// Parse JSON request bodies (for login, status updates etc.)
app.use(express.json());

// Parse URL-encoded form data
app.use(express.urlencoded({ extended: true }));

// ── API ROUTES ─────────────────────────────────────────────
/**
 * All API routes are prefixed with /api/
 * 
 * /api/auth   → Signup, Login, Profile
 * /api/issues → CRUD operations for civic issues
 */
app.use('/api/auth',   require('./backend/routes/authRoutes'));
app.use('/api/issues', require('./backend/routes/issueRoutes'));

// ── HEALTH CHECK ───────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    status:    'OK',
    message:   'CivicConnect API is running',
    timestamp: new Date().toISOString(),
  });
});

// ── SERVE FRONTEND (for production) ───────────────────────
/**
 * In production, serve the built React/HTML frontend
 * from the frontend/public folder.
 * 
 * For development, run frontend separately on port 3000.
 */
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, 'frontend', 'public')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'frontend', 'public', 'index.html'));
  });
} else {
  // Development: serve the single HTML file
  app.use(express.static(path.join(__dirname, 'frontend', 'public')));
  app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'frontend', 'public', 'index.html'));
  });
}

// ── GLOBAL ERROR HANDLER ───────────────────────────────────
/**
 * Catches any unhandled errors from route handlers.
 * Always place this AFTER all routes.
 */
app.use((err, req, res, next) => {
  console.error('Server Error:', err.stack);

  // Multer file size error
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ success: false, message: 'File too large. Max 10MB allowed.' });
  }

  res.status(500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

// ── START SERVER ───────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log('');
  console.log('╔══════════════════════════════════════════╗');
  console.log('║   🏙️  CivicConnect Server Started!        ║');
  console.log(`║   🚀 Running on: http://localhost:${PORT}   ║`);
  console.log('║   📁 Open frontend/public/index.html     ║');
  console.log('╚══════════════════════════════════════════╝');
  console.log('');
});

module.exports = app;
