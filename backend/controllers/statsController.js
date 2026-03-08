// ============================================================
//  backend/controllers/statsController.js
//
//  Live Statistics Controller
//  ─────────────────────────────────────────────────────────
//  GET /api/stats → Returns live counts for homepage dashboard
//  Uses MongoDB aggregation pipeline for efficient counting
// ============================================================

const Issue = require('../models/Issue');
const User  = require('../models/User');

const getStats = async (req, res) => {
  try {
    // Run all count queries in parallel using Promise.all
    // This is faster than sequential await calls
    const [total, resolved, inProgress, pending, users] = await Promise.all([
      Issue.countDocuments(),
      Issue.countDocuments({ status: 'Resolved' }),
      Issue.countDocuments({ status: 'In Progress' }),
      Issue.countDocuments({ status: 'Pending' }),
      User.countDocuments()
    ]);

    res.json({ total, resolved, inProgress, pending, users });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getStats };
