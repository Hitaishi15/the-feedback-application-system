const mongoose = require('mongoose');

const communityPostSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  department: { type: String, required: true },
  postType: { type: String, enum: ['Question', 'Discussion', 'Announcement', 'Event', 'Other'], required: true },
  title: { type: String, required: true },
  content: { type: String, required: true },
  cleanedContent: { type: String },
  replies: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    content: { type: String },
    createdAt: { type: Date, default: Date.now }
  }],
  createdAt: { type: Date, default: Date.now }
});

// Indexes for query optimization
communityPostSchema.index({ department: 1, createdAt: -1 });
communityPostSchema.index({ postType: 1, createdAt: -1 });

module.exports = mongoose.model('CommunityPost', communityPostSchema);
