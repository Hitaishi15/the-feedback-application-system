const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false },
  department: { type: String, required: true },
  semester: { type: Number, required: true },
  category: {
    type: String,
    required: true,
    enum: ['Faculty', 'Subjects', 'Teaching Methods', 'Infrastructure', 'Events & Activities', 'College Services']
  },
  feedbackText: { type: String, required: true },
  cleanedText: { type: String },
  sentiment: { type: String, enum: ['Positive', 'Negative', 'Neutral'] },
  sentimentScore: { type: Number },
  isAnonymous: { type: Boolean, default: false },
  archivedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], // Users who archived this feedback from their view
  // Sarcasm detection fields
  sarcasmDetected: { type: Boolean, default: false },
  sarcasmConfidence: { type: Number, default: 0 },
  sarcasmPatterns: [{ type: String }],
  // Content moderation fields
  moderationStatus: { 
    type: String, 
    enum: ['ALLOW', 'AUTO_CLEAR', 'PENDING'], 
    default: 'PENDING' 
  },
  moderationReason: { type: String },
  moderationSeverity: { 
    type: String, 
    enum: ['none', 'low', 'medium', 'high', 'critical'], 
    default: 'none' 
  },
  moderationDetails: { type: Object },
  autoCleared: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

feedbackSchema.index({ department: 1, category: 1, sentiment: 1 });

// Custom validation: userId is required when feedback is not anonymous
feedbackSchema.pre('save', function (next) {
  if (!this.isAnonymous && !this.userId) {
    next(new Error('userId is required for non-anonymous feedback'));
  } else {
    next();
  }
});

module.exports = mongoose.model('Feedback', feedbackSchema);
