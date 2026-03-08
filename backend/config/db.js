// =============================================
// DATABASE CONFIGURATION
// File: backend/config/db.js
// Purpose: Connect to MongoDB using Mongoose
// =============================================

const mongoose = require('mongoose');

/**
 * connectDB()
 * -----------
 * Establishes connection to MongoDB database.
 * Called once when server starts.
 * 
 * Why Mongoose?
 *   - Provides schema validation
 *   - Makes querying easier with methods like .find(), .create()
 *   - Auto-manages connection pooling
 * 
 * Data Flow:
 *   server.js → connectDB() → mongoose.connect(MONGO_URI)
 *   → MongoDB Atlas / Local MongoDB
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      // These options prevent deprecation warnings
      useNewUrlParser:    true,
      useUnifiedTopology: true,
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    // Exit process if DB connection fails — app cannot work without DB
    process.exit(1);
  }
};

module.exports = connectDB;
