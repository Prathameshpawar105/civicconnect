// ============================================================
//  backend/middleware/uploadMiddleware.js
//
//  Multer File Upload Middleware
//  ─────────────────────────────────────────────────────────
//  Multer handles multipart/form-data (file uploads).
//  Files are saved to /uploads/ folder with unique names.
//
//  In production: Replace diskStorage with Cloudinary storage:
//  const cloudinaryStorage = require('multer-storage-cloudinary');
// ============================================================

const multer = require('multer');
const path   = require('path');
const fs     = require('fs');

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// ── Storage configuration ─────────────────────────────────
const storage = multer.diskStorage({
  // Set destination folder for uploaded files
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  // Generate unique filename: timestamp + original extension
  filename: function (req, file, cb) {
    const uniqueName = `issue_${Date.now()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

// ── File type validation ──────────────────────────────────
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|webp/;
  const isValidExt   = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const isValidMime  = allowedTypes.test(file.mimetype);

  if (isValidExt && isValidMime) {
    cb(null, true);      // Accept file
  } else {
    cb(new Error('Only JPEG, PNG, and WEBP images are allowed.'), false);
  }
};

// ── Create multer instance ────────────────────────────────
const upload = multer({
  storage:   storage,
  limits:    { fileSize: 10 * 1024 * 1024 }, // Max 10MB per file
  fileFilter: fileFilter
});

module.exports = upload;
