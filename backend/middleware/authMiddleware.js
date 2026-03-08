// ============================================================
//  backend/middleware/authMiddleware.js
//
//  JWT Authentication Middleware
//  ─────────────────────────────────────────────────────────
//  How it works:
//  1. Client sends request with header:
//     Authorization: Bearer <jwt_token>
//  2. This middleware extracts and verifies the token
//  3. If valid: attaches decoded user info to req.user
//  4. If invalid/missing: returns 401 Unauthorized
//
//  Usage in routes:
//     router.post('/issues', protect, createIssue);
//     router.patch('/issues/:id', protect, adminOnly, updateStatus);
// ============================================================

const jwt  = require('jsonwebtoken');
const User = require('../models/User');

// ── Protect: Verify JWT token ─────────────────────────────
const protect = async (req, res, next) => {
  let token;

  // Extract token from Authorization header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized. No token provided.' });
  }

  try {
    // Verify token using the secret key
    // jwt.verify throws an error if token is expired or tampered
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user info to request object for use in controllers
    req.user = await User.findById(decoded.userId).select('-password');

    if (!req.user) {
      return res.status(401).json({ message: 'User not found.' });
    }

    next(); // Token is valid, proceed to the route handler
  } catch (err) {
    return res.status(401).json({ message: 'Token invalid or expired.' });
  }
};

// ── adminOnly: Restrict route to admin users only ─────────
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Access denied. Admins only.' });
  }
};

module.exports = { protect, adminOnly };
