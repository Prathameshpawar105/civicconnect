// =============================================
// AUTH MIDDLEWARE
// File: backend/middleware/auth.js
// Purpose: Protect routes that require login
// =============================================

const jwt  = require('jsonwebtoken');
const User = require('../models/User');

/**
 * protect()
 * ---------
 * Middleware that verifies JWT token on protected routes.
 * Attach to any route that requires authentication.
 * 
 * How JWT Works:
 *   1. User logs in → server creates token:
 *      jwt.sign({ userId, role }, SECRET, { expiresIn: '7d' })
 *   2. Token is sent to frontend and stored in localStorage
 *   3. Frontend sends token with every request:
 *      headers: { Authorization: 'Bearer <token>' }
 *   4. This middleware extracts and verifies the token
 *   5. Attaches decoded user data to req.user
 *   6. Route handler can then access req.user.userId etc.
 * 
 * Why JWT over sessions?
 *   - Stateless: server doesn't store session data
 *   - Scalable: works across multiple servers
 *   - Mobile-friendly: no cookies needed
 */
const protect = async (req, res, next) => {
  let token;

  // Extract token from Authorization header
  // Format: "Bearer eyJhbGciOiJIUzI1NiIsInR5..."
  if (req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. Please login first.'
    });
  }

  try {
    // Verify token signature using same secret used to create it
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Fetch fresh user data from DB (in case user was deleted/role changed)
    req.user = await User.findById(decoded.userId).select('-password');

    if (!req.user) {
      return res.status(401).json({ success: false, message: 'User not found.' });
    }

    next(); // Token valid → proceed to route handler
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token. Please login again.'
    });
  }
};

/**
 * adminOnly()
 * -----------
 * Middleware that restricts access to admin users only.
 * Must be used AFTER protect() middleware.
 * 
 * Usage: router.patch('/status', protect, adminOnly, updateStatus)
 */
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({
      success: false,
      message: 'Access denied. Admin privileges required.'
    });
  }
};

module.exports = { protect, adminOnly };
