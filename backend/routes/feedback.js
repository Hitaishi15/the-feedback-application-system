const express = require('express');
const router = express.Router();
const Feedback = require('../models/Feedback');
const { isAuthenticated, isDepartmentVerified } = require('../middleware/auth');
const { moderateContent, filterAbusiveContent } = require('../utils/contentFilter');
const { preprocessText, analyzeSentiment } = require('../utils/sentimentAnalysis');
const { feedbackLimiter } = require('../middleware/rateLimiter');
const { validate, feedbackSchemas } = require('../middleware/validation');
const logger = require('../config/logger');

// Submit feedback
router.post('/', isAuthenticated, isDepartmentVerified, feedbackLimiter, validate(feedbackSchemas.submit), async (req, res) => {
  try {
    const { category, feedbackText, semester, isAnonymous } = req.body;

    // Validate required fields explicitly
    if (!category || !feedbackText || !semester) {
      return res.status(400).json({
        error: 'Missing required fields',
        details: 'Category, feedback text, and semester are required'
      });
    }

    // Step 1: Content Moderation - Check for AUTO_CLEAR
    const moderationResult = moderateContent(feedbackText);
    
    if (moderationResult.decision === 'AUTO_CLEAR') {
      logger.warn('Feedback auto-cleared due to moderation', { 
        userId: req.user._id,
        reason: moderationResult.reason,
        severity: moderationResult.severity
      });
      
      return res.status(400).json({
        error: 'Inappropriate content detected',
        details: 'Your feedback contains inappropriate language or content that violates our community guidelines. Please revise and resubmit with respectful language.',
        moderationReason: moderationResult.reason
      });
    }

    // Step 2: Filter abusive content (legacy support)
    const { cleanedText, wasFiltered } = filterAbusiveContent(feedbackText);

    if (wasFiltered) {
      logger.warn('Abusive content filtered', { userId: req.user._id });
      return res.status(400).json({
        error: 'Inappropriate content detected',
        details: 'Your feedback contains inappropriate content. Please revise and resubmit.'
      });
    }

    // Preprocess text
    const processedText = preprocessText(cleanedText);

    // Analyze sentiment with error handling
    let sentimentResult;
    try {
      sentimentResult = await analyzeSentiment(cleanedText);
      
      // Ensure sentiment result has required fields
      if (!sentimentResult || !sentimentResult.sentiment) {
        throw new Error('Invalid sentiment analysis result');
      }
    } catch (sentimentError) {
      logger.error('Sentiment analysis failed, using fallback', { 
        error: sentimentError.message,
        userId: req.user._id 
      });
      
      // Use neutral sentiment as fallback
      sentimentResult = {
        sentiment: 'Neutral',
        score: 0,
        confidence: 50,
        reasoning: 'Fallback sentiment (analysis unavailable)',
        sarcasm: {
          detected: false,
          confidence: 0,
          patterns: []
        }
      };
    }

    // Create feedback with error handling
    let feedback;
    try {
      feedback = await Feedback.create({
        userId: isAnonymous ? null : req.user._id,
        department: req.user.department,
        semester: parseInt(semester) || 1,
        category,
        feedbackText: cleanedText,
        cleanedText: processedText,
        sentiment: sentimentResult.sentiment,
        sentimentScore: sentimentResult.score || 0,
        isAnonymous,
        // Save sarcasm detection data
        sarcasmDetected: sentimentResult.sarcasm?.detected || false,
        sarcasmConfidence: sentimentResult.sarcasm?.confidence || 0,
        sarcasmPatterns: sentimentResult.sarcasm?.patterns || [],
        // Save moderation data
        moderationStatus: moderationResult.decision,
        moderationReason: moderationResult.reason,
        moderationSeverity: moderationResult.severity,
        moderationDetails: moderationResult.details,
        autoCleared: false
      });
    } catch (dbError) {
      logger.error('Database error during feedback creation', { 
        error: dbError.message,
        userId: req.user._id,
        department: req.user.department
      });
      
      // Check for specific database errors
      if (dbError.name === 'ValidationError') {
        return res.status(400).json({
          error: 'Validation error',
          details: dbError.message
        });
      }
      
      if (dbError.code === 11000) {
        return res.status(400).json({
          error: 'Duplicate submission',
          details: 'This feedback appears to be a duplicate. Please wait before submitting again.'
        });
      }
      
      throw dbError; // Re-throw for general error handler
    }

    logger.info('Feedback submitted successfully', {
      feedbackId: feedback._id,
      category,
      sentiment: sentimentResult.sentiment,
      isAnonymous,
      userId: req.user._id,
      department: req.user.department,
      sarcasmDetected: feedback.sarcasmDetected
    });
    
    console.log(`✓ Feedback submitted: ${category} - ${sentimentResult.sentiment} (${isAnonymous ? 'Anonymous' : req.user.email}) - ID: ${feedback._id}${feedback.sarcasmDetected ? ' [SARCASM DETECTED]' : ''}`);

    res.json({
      success: true,
      message: 'Feedback submitted successfully',
      sentiment: sentimentResult.sentiment,
      feedbackId: feedback._id,
      feedback: {
        _id: feedback._id,
        category: feedback.category,
        sentiment: feedback.sentiment,
        createdAt: feedback.createdAt,
        sarcasmDetected: feedback.sarcasmDetected
      }
    });
  } catch (err) {
    logger.error('Feedback submission error:', { 
      error: err.message,
      stack: err.stack,
      userId: req.user?._id 
    });
    
    // Provide more specific error messages
    if (err.message.includes('timeout')) {
      return res.status(503).json({ 
        error: 'Service temporarily unavailable',
        details: 'The system is experiencing high load. Please try again in a moment.'
      });
    }
    
    if (err.message.includes('network') || err.message.includes('ECONNREFUSED')) {
      return res.status(503).json({ 
        error: 'Service temporarily unavailable',
        details: 'Unable to connect to required services. Please try again shortly.'
      });
    }
    
    // Generic error with more helpful message
    res.status(500).json({ 
      error: 'Failed to submit feedback',
      details: 'An unexpected error occurred. Please try again. If the problem persists, contact support.',
      errorCode: 'SUBMISSION_ERROR'
    });
  }
});

// Get user's feedback history
router.get('/my-feedback', isAuthenticated, isDepartmentVerified, async (req, res) => {
  try {
    const { showArchived } = req.query;

    const query = {
      userId: req.user._id,
      isAnonymous: false
    };

    // Filter based on archived status
    if (showArchived === 'true') {
      // Show only archived feedback
      query.archivedBy = req.user._id;
    } else {
      // Show only non-archived feedback (default)
      query.archivedBy = { $ne: req.user._id };
    }

    const feedbacks = await Feedback.find(query).sort({ createdAt: -1 });

    logger.info('Feedback history retrieved', {
      userId: req.user._id,
      count: feedbacks.length,
      showArchived: showArchived === 'true'
    });

    res.json({
      feedbacks,
      count: feedbacks.length,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    logger.error('Get feedback history error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Archive feedback (hide from user's view, but keep in system)
router.patch('/archive/:id', isAuthenticated, isDepartmentVerified, async (req, res) => {
  try {
    const feedback = await Feedback.findOne({
      _id: req.params.id,
      userId: req.user._id,
      isAnonymous: false
    });

    if (!feedback) {
      return res.status(404).json({ error: 'Feedback not found or you do not have permission to archive it' });
    }

    // Check if already archived
    if (feedback.archivedBy.includes(req.user._id)) {
      return res.status(400).json({ error: 'Feedback is already archived' });
    }

    // Add user to archivedBy array
    feedback.archivedBy.push(req.user._id);
    await feedback.save();

    logger.info('Feedback archived', {
      feedbackId: feedback._id,
      userId: req.user._id,
      userEmail: req.user.email
    });

    res.json({
      message: 'Feedback archived successfully. It is hidden from your view but preserved in the system.',
      feedback
    });
  } catch (err) {
    logger.error('Archive feedback error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Restore archived feedback (show in user's view again)
router.patch('/restore/:id', isAuthenticated, isDepartmentVerified, async (req, res) => {
  try {
    const feedback = await Feedback.findOne({
      _id: req.params.id,
      userId: req.user._id,
      isAnonymous: false
    });

    if (!feedback) {
      return res.status(404).json({ error: 'Feedback not found or you do not have permission to restore it' });
    }

    // Check if actually archived
    if (!feedback.archivedBy.includes(req.user._id)) {
      return res.status(400).json({ error: 'Feedback is not archived' });
    }

    // Remove user from archivedBy array
    feedback.archivedBy = feedback.archivedBy.filter(
      id => id.toString() !== req.user._id.toString()
    );
    await feedback.save();

    logger.info('Feedback restored', {
      feedbackId: feedback._id,
      userId: req.user._id,
      userEmail: req.user.email
    });

    res.json({
      message: 'Feedback restored successfully. It is now visible in your feedback history.',
      feedback
    });
  } catch (err) {
    logger.error('Restore feedback error:', err);
    res.status(500).json({ error: err.message });
  }
});


// Get recent feedback for home page (public)
router.get('/recent', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 3;

    // Get recent feedback (anonymized)
    const feedback = await Feedback.find()
      .select('category feedbackText sentiment department createdAt')
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    // Get stats
    const total = await Feedback.countDocuments();
    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const thisWeek = await Feedback.countDocuments({ createdAt: { $gte: oneWeekAgo } });
    const departments = await Feedback.distinct('department');

    res.json({
      feedback,
      stats: {
        total,
        thisWeek,
        departments: departments.length
      }
    });
  } catch (err) {
    logger.error('Get recent feedback error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Get department-specific analytics for regular users
router.get('/analytics', isAuthenticated, isDepartmentVerified, async (req, res) => {
  try {
    // Regular users can only see their own department's analytics
    const filter = { department: req.user.department };

    const sentimentStats = await Feedback.aggregate([
      { $match: filter },
      { $group: { _id: '$sentiment', count: { $sum: 1 } } }
    ]);

    const categoryStats = await Feedback.aggregate([
      { $match: filter },
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

    // Get basic trend data for the department
    const trendData = await Feedback.aggregate([
      { $match: filter },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
          positiveCount: { $sum: { $cond: [{ $eq: ['$sentiment', 'Positive'] }, 1, 0] } },
          negativeCount: { $sum: { $cond: [{ $eq: ['$sentiment', 'Negative'] }, 1, 0] } }
        }
      },
      { $sort: { _id: 1 } },
      { $limit: 30 } // Last 30 days
    ]);

    logger.info('Department analytics fetched', {
      department: req.user.department,
      userId: req.user._id
    });

    res.json({
      sentimentStats,
      categoryStats,
      trendData,
      department: req.user.department,
      scope: 'department'
    });
  } catch (err) {
    logger.error('Get department analytics error:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
