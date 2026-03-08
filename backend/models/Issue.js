// =============================================
// ISSUE MODEL (MongoDB Schema)
// File: backend/models/Issue.js
// =============================================

const mongoose = require('mongoose');

/**
 * Issue Schema
 * ------------
 * Defines the structure of a civic issue report.
 * 
 * Fields:
 *   issueId     - Human-readable ID like "CC-1001"
 *   userId      - Reference to User who reported it
 *   image       - Cloudinary URL of uploaded photo
 *   title       - Short issue title
 *   description - Detailed description
 *   category    - Type of issue (Pothole, Garbage, etc.)
 *   location    - Text address / landmark
 *   latitude    - GPS coordinate for map pinning
 *   longitude   - GPS coordinate for map pinning
 *   status      - 'Pending' | 'In Progress' | 'Resolved'
 *   createdAt   - Timestamp when reported
 *   updatedAt   - Timestamp when status last changed
 * 
 * Why ref: 'User'?
 *   Enables Mongoose .populate() to join user data with issue.
 *   e.g., Issue.find().populate('userId', 'name email')
 *   → Returns issue with user name/email embedded
 */
const IssueSchema = new mongoose.Schema({
  issueId: {
    type:   String,
    unique: true,
  },
  userId: {
    type:     mongoose.Schema.Types.ObjectId,
    ref:      'User',          // References the User collection
    required: [true, 'User ID is required'],
  },
  image: {
    type:    String,
    default: '',
  },
  title: {
    type:      String,
    required:  [true, 'Issue title is required'],
    trim:      true,
    maxlength: [100, 'Title cannot exceed 100 characters'],
  },
  description: {
    type:     String,
    required: [true, 'Description is required'],
    maxlength: [1000, 'Description cannot exceed 1000 characters'],
  },
  category: {
    type:     String,
    required: [true, 'Category is required'],
    enum: ['Pothole', 'Garbage', 'Streetlight', 'Water Leakage',
           'Manhole Damage', 'Road Damage', 'Other'],
  },
  location: {
    type:    String,
    default: 'Location not specified',
  },
  latitude: {
    type:     Number,
    required: [true, 'Latitude is required'],
  },
  longitude: {
    type:     Number,
    required: [true, 'Longitude is required'],
  },
  status: {
    type:    String,
    enum:    ['Pending', 'In Progress', 'Resolved'],
    default: 'Pending',
  },
  createdAt: {
    type:    Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
  },
});

/**
 * Pre-save hook: Auto-generate human-readable issueId
 * Called before first .save() on a new issue.
 * 
 * Why custom ID?
 *   MongoDB's _id is a hex string like "64f3a1b2..."
 *   Citizens need a simple ID like "CC-1012" to
 *   reference when calling helplines.
 */
IssueSchema.pre('save', async function (next) {
  if (this.isNew && !this.issueId) {
    const count   = await mongoose.model('Issue').countDocuments();
    this.issueId  = `CC-${1000 + count + 1}`;
  }
  next();
});

module.exports = mongoose.model('Issue', IssueSchema);
