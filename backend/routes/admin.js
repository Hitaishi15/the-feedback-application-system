const express = require('express');
const router = express.Router();
const Feedback = require('../models/Feedback');
const DepartmentCode = require('../models/DepartmentCode');
const CommunityPost = require('../models/CommunityPost');
const { isAuthenticated, isAdmin } = require('../middleware/auth');
const { adminLimiter } = require('../middleware/rateLimiter');
const { validate, adminSchemas } = require('../middleware/validation');
const logger = require('../config/logger');

// Apply admin rate limiter to all admin routes
router.use(adminLimiter);

// Create department code
router.post('/department-code', isAuthenticated, isAdmin, validate(adminSchemas.createDepartmentCode), async (req, res) => {
  try {
    const { department, code, expiresAt } = req.body;

    const deptCode = await DepartmentCode.create({
      department,
      code,
      createdBy: req.user._id,
      ...(expiresAt && { expiresAt: new Date(expiresAt) })
    });

    logger.info('Department code created', {
      department,
      code,
      adminId: req.user._id
    });

    res.json({ success: true, deptCode });
  } catch (err) {
    logger.error('Error creating department code', { error: err.message, adminId: req.user._id });
    res.status(500).json({ error: err.message });
  }
});

// Get all department codes
router.get('/department-codes', isAuthenticated, isAdmin, async (req, res) => {
  try {
    const codes = await DepartmentCode.find().sort({ department: 1 });

    logger.info('Department codes fetched', {
      count: codes.length,
      adminId: req.user._id
    });

    res.json({ codes });
  } catch (err) {
    logger.error('Error fetching department codes', { error: err.message, adminId: req.user._id });
    res.status(500).json({ error: err.message });
  }
});

// Get detailed analytics
router.get('/analytics', isAuthenticated, isAdmin, async (req, res) => {
  try {
    const { startDate, endDate, department } = req.query;

    const filter = {};
    if (department) filter.department = department;
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    // Sentiment distribution
    const sentimentStats = await Feedback.aggregate([
      { $match: filter },
      { $group: { _id: '$sentiment', count: { $sum: 1 } } }
    ]);

    // Category-wise feedback
    const categoryStats = await Feedback.aggregate([
      { $match: filter },
      { $group: { _id: '$category', count: { $sum: 1 }, avgScore: { $avg: '$sentimentScore' } } }
    ]);

    // Department-wise stats
    const departmentStats = await Feedback.aggregate([
      { $match: filter },
      { $group: { _id: '$department', count: { $sum: 1 } } }
    ]);

    // Trend over time
    const trendData = await Feedback.aggregate([
      { $match: filter },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
          positiveCount: { $sum: { $cond: [{ $eq: ['$sentiment', 'Positive'] }, 1, 0] } },
          negativeCount: { $sum: { $cond: [{ $eq: ['$sentiment', 'Negative'] }, 1, 0] } },
          neutralCount: { $sum: { $cond: [{ $eq: ['$sentiment', 'Neutral'] }, 1, 0] } }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Community activity
    const communityStats = await CommunityPost.aggregate([
      { $group: { _id: '$postType', count: { $sum: 1 } } }
    ]);

    logger.info('Analytics fetched', {
      department,
      startDate,
      endDate,
      adminId: req.user._id
    });

    res.json({
      sentimentStats,
      categoryStats,
      departmentStats,
      trendData,
      communityStats
    });
  } catch (err) {
    logger.error('Error fetching analytics', { error: err.message, adminId: req.user._id });
    res.status(500).json({ error: err.message });
  }
});

// Download all feedback as CSV - fetches ALL data from MongoDB
// IMPORTANT: This route must come BEFORE /feedback to avoid route conflicts
router.get('/feedback/download', isAuthenticated, isAdmin, async (req, res) => {
  try {
    const { department, semester, startDate, endDate, category, sentiment } = req.query;

    const filter = {};
    if (department) filter.department = department;
    if (category) filter.category = category;
    if (sentiment) filter.sentiment = sentiment;
    if (semester) filter.semester = parseInt(semester);
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = end;
      }
    }

    // Exclude ADMIN department from exports
    if (!filter.department) {
      filter.department = { $ne: 'ADMIN' };
    }

    const feedbacks = await Feedback.find(filter)
      .select('userId department semester category feedbackText cleanedText sentiment sentimentScore isAnonymous sarcasmDetected sarcasmConfidence sarcasmPatterns createdAt')
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .lean();

    // Build CSV with BOM for Excel compatibility
    const BOM = '\uFEFF';
    const headers = ['Date', 'Department', 'Semester', 'Category', 'Sentiment', 'Sentiment Score', 'Feedback', 'Sarcasm Detected', 'Sarcasm Confidence', 'Sarcasm Patterns', 'User', 'Anonymous'];

    const escapeCsvField = (field) => {
      if (field === null || field === undefined) return '';
      const str = String(field);
      // If field contains comma, newline, or quote, wrap in quotes and escape inner quotes
      if (str.includes(',') || str.includes('\n') || str.includes('"') || str.includes('\r')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const csvRows = feedbacks.map(f => [
      escapeCsvField(new Date(f.createdAt).toLocaleDateString()),
      escapeCsvField(f.department),
      escapeCsvField(f.semester),
      escapeCsvField(f.category),
      escapeCsvField(f.sentiment),
      escapeCsvField(f.sentimentScore),
      escapeCsvField(f.feedbackText),
      escapeCsvField(f.sarcasmDetected ? 'Yes' : 'No'),
      escapeCsvField(f.sarcasmConfidence || 0),
      escapeCsvField((f.sarcasmPatterns || []).join('; ')),
      escapeCsvField(f.userId?.name || (f.isAnonymous ? 'Anonymous' : 'Unknown')),
      escapeCsvField(f.isAnonymous ? 'Yes' : 'No')
    ].join(','));

    const csvContent = BOM + [headers.join(','), ...csvRows].join('\n');

    // Generate filename
    const filename = `feedback_${department || 'all'}_${semester || 'all-semesters'}_${new Date().toISOString().split('T')[0]}.csv`;

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(csvContent);

    logger.info('Admin feedback CSV downloaded', {
      filters: { department, semester, startDate, endDate, category, sentiment },
      count: feedbacks.length,
      adminId: req.user._id
    });
  } catch (err) {
    logger.error('Error downloading feedback CSV', { error: err.message, adminId: req.user._id });
    res.status(500).json({ error: err.message });
  }
});

// Get all feedback (with filters) - loads ALL by default for admin panel
router.get('/feedback', isAuthenticated, isAdmin, async (req, res) => {
  try {
    const { department, category, sentiment, page = 1, limit = 0 } = req.query;

    const filter = {};
    if (department) filter.department = department;
    if (category) filter.category = category;
    if (sentiment) filter.sentiment = sentiment;

    let query = Feedback.find(filter)
      .select('userId department semester category feedbackText cleanedText sentiment sentimentScore isAnonymous sarcasmDetected sarcasmConfidence sarcasmPatterns createdAt')
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    // Only apply pagination if limit > 0
    const parsedLimit = parseInt(limit);
    if (parsedLimit > 0) {
      query = query.skip((parseInt(page) - 1) * parsedLimit).limit(parsedLimit);
    }

    const feedbacks = await query;
    const total = await Feedback.countDocuments(filter);

    logger.info('Admin feedback fetched', {
      department,
      category,
      sentiment,
      page,
      total,
      adminId: req.user._id
    });

    res.json({
      feedbacks,
      total,
      page: parseInt(page),
      pages: parsedLimit > 0 ? Math.ceil(total / parsedLimit) : 1
    });
  } catch (err) {
    logger.error('Error fetching admin feedback', { error: err.message, adminId: req.user._id });
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
