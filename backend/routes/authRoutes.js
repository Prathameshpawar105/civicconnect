// =============================================
// AUTH ROUTES
// File: backend/routes/authRoutes.js
// =============================================

const express = require('express');
const router  = express.Router();
const { signup, login, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

/**
 * Route Definitions:
 * 
 * POST /api/auth/signup  → Register new user
 * POST /api/auth/login   → Login and get JWT token
 * GET  /api/auth/me      → Get logged-in user profile (protected)
 */

router.post('/signup', signup);
router.post('/login',  login);
router.get('/me',      protect, getMe);   // protect = auth middleware

module.exports = router;
