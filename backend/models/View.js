const mongoose = require('mongoose');

const viewSchema = new mongoose.Schema({
  question: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Question',
    required: true,
    index: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
    index: true
  },
  ip: {
    type: String,
    default: null,
    index: true
  },
  viewedAt: {
    type: Date,
    default: Date.now,
    expires: 1800 // TTL: auto-delete after 30 minutes (1800 seconds)
  }
});

// Compound index for fast duplicate-check queries
viewSchema.index({ question: 1, user: 1, viewedAt: -1 });
viewSchema.index({ question: 1, ip: 1, viewedAt: -1 });

module.exports = mongoose.model('View', viewSchema);

