// =============================================
// CLOUDINARY CONFIGURATION
// File: backend/config/cloudinary.js
// Purpose: Setup Cloudinary for image uploads
// =============================================

const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

/**
 * Why Cloudinary?
 *   - Free tier: 25GB storage, 25GB bandwidth/month
 *   - Auto-optimizes images (compression, format conversion)
 *   - Returns a permanent public URL for each uploaded image
 *   - Multer middleware handles multipart/form-data (file upload)
 * 
 * Image Upload Flow:
 *   User selects file → Frontend sends FormData via fetch()
 *   → Express receives it → Multer parses file buffer
 *   → CloudinaryStorage uploads to cloud
 *   → Returns { secure_url } → Saved in MongoDB issue.image
 */

// Configure Cloudinary with API credentials from .env
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Configure Multer storage to upload directly to Cloudinary
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder:         'civicconnect',   // Folder name in your Cloudinary dashboard
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    transformation: [{ width: 800, height: 600, crop: 'limit', quality: 'auto' }],
  },
});

// Multer instance — used as middleware in route handlers
const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // Max 10MB
  fileFilter: (req, file, cb) => {
    // Only allow image files
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only image files are allowed'), false);
  }
});

module.exports = { upload, cloudinary };
