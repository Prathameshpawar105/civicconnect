// =============================================
// USER MODEL (MongoDB Schema)
// File: backend/models/User.js
// =============================================

const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

/**
 * User Schema
 * -----------
 * Defines structure of a user document in MongoDB.
 * 
 * Fields:
 *   name      - Full name of the citizen
 *   email     - Unique identifier, lowercased before save
 *   password  - Hashed using bcrypt (NEVER store plain text)
 *   role      - 'user' (citizen) or 'admin' (authority)
 *   createdAt - Auto-timestamp
 * 
 * Why bcrypt?
 *   - One-way hash — password cannot be reversed
 *   - Salt rounds = 10 → makes brute-force attacks very slow
 *   - comparePassword() used during login to verify
 */
const UserSchema = new mongoose.Schema({
  name: {
    type:     String,
    required: [true, 'Name is required'],
    trim:     true,
    maxlength: [50, 'Name cannot exceed 50 characters'],
  },
  email: {
    type:      String,
    required:  [true, 'Email is required'],
    unique:    true,
    lowercase: true,
    trim:      true,
    match:     [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
  },
  password: {
    type:      String,
    required:  [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select:    false, // Do NOT return password in queries by default
  },
  role: {
    type:    String,
    enum:    ['user', 'admin'],
    default: 'user',
  },
  avatar: {
    type:    String,
    default: '',
  },
  createdAt: {
    type:    Date,
    default: Date.now,
  },
});

/**
 * Pre-save hook: Hash password before saving to DB
 * This runs automatically before every .save() call
 * 
 * Why 'pre save'?
 *   Ensures password is ALWAYS hashed, even if someone
 *   manually creates a user without hashing first.
 */
UserSchema.pre('save', async function (next) {
  // Only hash if password field was actually modified
  if (!this.isModified('password')) return next();

  // bcrypt.hash(plaintext, saltRounds) → returns hashed string
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

/**
 * Instance method: Compare entered password with hashed DB password
 * Used in: authController.login()
 * 
 * @param {string} enteredPassword - Plain text password from login form
 * @returns {boolean} - true if match, false otherwise
 */
UserSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);
