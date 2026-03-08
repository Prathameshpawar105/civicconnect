// =============================================
// AUTH CONTROLLER
// File: backend/controllers/authController.js
// Purpose: Handle user signup, login, profile
// =============================================

const jwt  = require('jsonwebtoken');
const User = require('../models/User');

/**
 * generateToken(userId)
 * ----------------------
 * Creates a JWT token that expires in 7 days.
 * Token payload contains userId and role.
 * 
 * @param {string} userId - MongoDB ObjectId of user
 * @returns {string} - Signed JWT token
 */
const generateToken = (userId, role) => {
  return jwt.sign(
    { userId, role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

// ── POST /api/auth/signup ──────────────────────────────────
/**
 * signup()
 * --------
 * Registers a new citizen user.
 * 
 * Request Body: { name, email, password }
 * Response:     { success, token, user: { id, name, email, role } }
 * 
 * Steps:
 * 1. Check if email already exists
 * 2. Create user (password auto-hashed by pre-save hook)
 * 3. Generate JWT token
 * 4. Return token + user info
 */
const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Basic validation
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    }

    // Check duplicate email
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Email already registered.' });
    }

    // Create user (bcrypt hashing handled in model pre-save)
    const user  = await User.create({ name, email, password });
    const token = generateToken(user._id, user.role);

    res.status(201).json({
      success: true,
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── POST /api/auth/login ───────────────────────────────────
/**
 * login()
 * -------
 * Authenticates an existing user.
 * 
 * Request Body: { email, password }
 * Response:     { success, token, user }
 * 
 * Steps:
 * 1. Find user by email (select +password since it's hidden by default)
 * 2. Compare entered password with bcrypt hash
 * 3. Generate JWT and return it
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password required.' });
    }

    // Find user and explicitly select password (hidden by default in schema)
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    // Use model method to compare password via bcrypt
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    const token = generateToken(user._id, user.role);

    res.json({
      success: true,
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── GET /api/auth/me ───────────────────────────────────────
/**
 * getMe()
 * -------
 * Returns logged-in user's profile.
 * Requires: protect middleware (JWT verified)
 * 
 * req.user is set by protect middleware after token verification
 */
const getMe = async (req, res) => {
  try {
    res.json({ success: true, user: req.user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { signup, login, getMe };
