// =============================================
// ISSUE CONTROLLER
// File: backend/controllers/issueController.js
// Purpose: CRUD operations for civic issues
// =============================================

const Issue = require('../models/Issue');

// ── GET /api/issues ────────────────────────────────────────
/**
 * getAllIssues()
 * -------------
 * Returns all issues (public endpoint — no auth required).
 * Supports filtering by category and status via query params.
 * 
 * Request: GET /api/issues?category=Pothole&status=Pending
 * Response: { success, count, issues: [...] }
 * 
 * Data Flow:
 *   Frontend fetch('/api/issues?category=Pothole')
 *   → This function builds MongoDB filter object
 *   → Issue.find(filter).populate('userId', 'name') joins user name
 *   → Returns array of issues sorted newest-first
 */
const getAllIssues = async (req, res) => {
  try {
    const { category, status, limit = 100 } = req.query;

    // Build dynamic filter based on provided query params
    const filter = {};
    if (category && category !== 'all') filter.category = category;
    if (status   && status   !== 'all') filter.status   = status;

    const issues = await Issue.find(filter)
      .populate('userId', 'name email')   // JOIN user data
      .sort({ createdAt: -1 })            // Newest first
      .limit(parseInt(limit));

    res.json({ success: true, count: issues.length, issues });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── GET /api/issues/user/my ────────────────────────────────
/**
 * getMyIssues()
 * -------------
 * Returns only the logged-in user's reported issues.
 * Requires: protect middleware
 * 
 * req.user._id is set by auth middleware after JWT verification
 */
const getMyIssues = async (req, res) => {
  try {
    const issues = await Issue.find({ userId: req.user._id })
      .sort({ createdAt: -1 });

    res.json({ success: true, count: issues.length, issues });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── GET /api/issues/:id ────────────────────────────────────
/**
 * getIssueById()
 * --------------
 * Returns a single issue by issueId (e.g., "CC-1001").
 */
const getIssueById = async (req, res) => {
  try {
    const issue = await Issue.findOne({ issueId: req.params.id })
      .populate('userId', 'name email');

    if (!issue) {
      return res.status(404).json({ success: false, message: 'Issue not found.' });
    }
    res.json({ success: true, issue });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── POST /api/issues ───────────────────────────────────────
/**
 * createIssue()
 * -------------
 * Creates a new civic issue report.
 * Requires: protect middleware (user must be logged in)
 * 
 * Request Body: { title, description, category, latitude, longitude, location }
 * File:         req.file (handled by multer → Cloudinary)
 * 
 * Data Flow:
 *   Frontend FormData → multer middleware → Cloudinary upload
 *   → req.file.path = Cloudinary URL
 *   → Build issue object → Issue.create() → MongoDB save
 *   → pre-save hook auto-generates issueId
 *   → Return created issue with 201 status
 */
const createIssue = async (req, res) => {
  try {
    const { title, description, category, latitude, longitude, location } = req.body;

    // Validation
    if (!title || !description || !category || !latitude || !longitude) {
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    }

    // req.file.path = Cloudinary URL (set by multer-storage-cloudinary)
    const imageUrl = req.file ? req.file.path : '';

    const issue = await Issue.create({
      userId:      req.user._id,
      title,
      description,
      category,
      latitude:    parseFloat(latitude),
      longitude:   parseFloat(longitude),
      location:    location || 'Location pinned on map',
      image:       imageUrl,
      status:      'Pending',
    });

    // Populate user name before returning
    await issue.populate('userId', 'name email');

    res.status(201).json({ success: true, issue });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── PATCH /api/issues/:id/status ──────────────────────────
/**
 * updateIssueStatus()
 * -------------------
 * Updates issue status. Admin only.
 * Requires: protect + adminOnly middleware
 * 
 * Request Body: { status: 'In Progress' | 'Resolved' | 'Pending' }
 * 
 * Status Flow: Pending → In Progress → Resolved
 * 
 * Why PATCH not PUT?
 *   PUT replaces entire document.
 *   PATCH updates only specific fields (status here).
 */
const updateIssueStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Pending', 'In Progress', 'Resolved'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value.' });
    }

    const issue = await Issue.findOneAndUpdate(
      { issueId: req.params.id },
      { status, updatedAt: new Date() },
      { new: true }  // Return updated document (not old one)
    ).populate('userId', 'name email');

    if (!issue) {
      return res.status(404).json({ success: false, message: 'Issue not found.' });
    }

    res.json({ success: true, issue });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── DELETE /api/issues/:id ─────────────────────────────────
/**
 * deleteIssue()
 * -------------
 * Deletes a fake/invalid issue report. Admin only.
 */
const deleteIssue = async (req, res) => {
  try {
    const issue = await Issue.findOneAndDelete({ issueId: req.params.id });

    if (!issue) {
      return res.status(404).json({ success: false, message: 'Issue not found.' });
    }

    res.json({ success: true, message: `Issue ${req.params.id} deleted successfully.` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── GET /api/issues/stats ──────────────────────────────────
/**
 * getStats()
 * ----------
 * Returns aggregate statistics for the homepage counters.
 * Uses Promise.all() to run all 4 DB queries simultaneously.
 * 
 * Why Promise.all?
 *   Running queries sequentially takes 4x longer.
 *   Parallel execution is ~4x faster.
 */
const getStats = async (req, res) => {
  try {
    const [total, resolved, pending, inProgress, users] = await Promise.all([
      Issue.countDocuments(),
      Issue.countDocuments({ status: 'Resolved' }),
      Issue.countDocuments({ status: 'Pending' }),
      Issue.countDocuments({ status: 'In Progress' }),
      require('../models/User').countDocuments(),
    ]);

    res.json({
      success: true,
      stats: { total, resolved, pending, inProgress, users }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllIssues,
  getMyIssues,
  getIssueById,
  createIssue,
  updateIssueStatus,
  deleteIssue,
  getStats,
};
