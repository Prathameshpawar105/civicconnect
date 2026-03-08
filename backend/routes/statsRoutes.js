// backend/routes/statsRoutes.js
const express = require('express');
const router  = express.Router();
const { getStats } = require('../controllers/statsController');

// GET /api/stats → Live platform statistics
router.get('/', getStats);

module.exports = router;
