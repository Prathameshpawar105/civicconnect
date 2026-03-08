// =============================================
// ISSUE ROUTES
// File: backend/routes/issueRoutes.js
// =============================================

const express = require('express');
const router  = express.Router();
const {
  getAllIssues,
  getMyIssues,
  getIssueById,
  createIssue,
  updateIssueStatus,
  deleteIssue,
  getStats,
} = require('../controllers/issueController');

const { protect, adminOnly } = require('../middleware/auth');
const { upload }             = require('../config/cloudinary');

/**
 * Route Table:
 * 
 * GET    /api/issues              → All issues (public, with optional filters)
 * GET    /api/issues/stats        → Platform statistics
 * GET    /api/issues/user/my      → My issues (auth required)
 * GET    /api/issues/:id          → Single issue by issueId
 * POST   /api/issues              → Create issue (auth + image upload)
 * PATCH  /api/issues/:id/status   → Update status (admin only)
 * DELETE /api/issues/:id          → Delete issue (admin only)
 * 
 * Middleware Chain:
 *   protect    → Verifies JWT, sets req.user
 *   adminOnly  → Checks req.user.role === 'admin'
 *   upload.single('image') → Multer processes file, uploads to Cloudinary
 */

router.get('/',         getAllIssues);
router.get('/stats',    getStats);
router.get('/user/my',  protect, getMyIssues);
router.get('/:id',      getIssueById);

// upload.single('image') → field name must match frontend FormData key
router.post('/',        protect, upload.single('image'), createIssue);

router.patch('/:id/status',  protect, adminOnly, updateIssueStatus);
router.delete('/:id',        protect, adminOnly, deleteIssue);

module.exports = router;
