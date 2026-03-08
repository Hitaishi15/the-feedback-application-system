const express = require('express');
const router = express.Router();
const CommunityPost = require('../models/CommunityPost');
const { isAuthenticated, isDepartmentVerified } = require('../middleware/auth');
const { filterAbusiveContent } = require('../utils/contentFilter');
const { validate, communitySchemas } = require('../middleware/validation');
const logger = require('../config/logger');

// Create community post
router.post('/post', isAuthenticated, isDepartmentVerified, validate(communitySchemas.createPost), async (req, res) => {
  try {
    const { postType, title, content } = req.body;
    
    // Filter abusive content
    const { cleanedText: cleanedTitle, wasFiltered: titleFiltered } = filterAbusiveContent(title);
    const { cleanedText: cleanedContent, wasFiltered: contentFiltered } = filterAbusiveContent(content);
    
    if (titleFiltered || contentFiltered) {
      logger.warn('Abusive content detected in community post', { 
        userId: req.user._id, 
        department: req.user.department 
      });
      return res.status(400).json({ 
        error: 'Your post contains inappropriate content. Please revise.' 
      });
    }
    
    const post = await CommunityPost.create({
      userId: req.user._id,
      department: req.user.department,
      postType,
      title: cleanedTitle,
      content: cleanedContent,
      cleanedContent: cleanedContent
    });
    
    logger.info('Community post created', { 
      postId: post._id, 
      userId: req.user._id, 
      postType,
      department: req.user.department 
    });
    console.log(`Community post created: ${postType} - "${cleanedTitle}" by ${req.user.email}`);
    
    res.json({ success: true, post });
  } catch (err) {
    logger.error('Error creating community post', { error: err.message, userId: req.user._id });
    res.status(500).json({ error: err.message });
  }
});

// Get community posts with pagination
router.get('/posts', isAuthenticated, isDepartmentVerified, async (req, res) => {
  try {
    const { department, postType, page = 1, limit = 10 } = req.query;
    
    const filter = {};
    if (department) filter.department = department;
    if (postType) filter.postType = postType;
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [posts, total] = await Promise.all([
      CommunityPost.find(filter)
        .populate('userId', 'name semester')
        .populate('replies.userId', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      CommunityPost.countDocuments(filter)
    ]);
    
    logger.info('Community posts fetched', { 
      department, 
      postType, 
      page, 
      total,
      userId: req.user._id 
    });
    
    res.json({ 
      posts,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (err) {
    logger.error('Error fetching community posts', { error: err.message, userId: req.user._id });
    res.status(500).json({ error: err.message });
  }
});

// Add reply to post
router.post('/post/:postId/reply', isAuthenticated, isDepartmentVerified, validate(communitySchemas.addReply), async (req, res) => {
  try {
    const { content } = req.body;
    const { postId } = req.params;
    
    // Filter abusive content
    const { cleanedText, wasFiltered } = filterAbusiveContent(content);
    
    if (wasFiltered) {
      logger.warn('Abusive content detected in reply', { 
        userId: req.user._id, 
        postId 
      });
      return res.status(400).json({ 
        error: 'Your reply contains inappropriate content. Please revise.' 
      });
    }
    
    const post = await CommunityPost.findById(postId);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }
    
    post.replies.push({
      userId: req.user._id,
      content: cleanedText
    });
    
    await post.save();
    
    logger.info('Reply added to community post', { 
      postId, 
      userId: req.user._id 
    });
    
    res.json({ success: true, message: 'Reply added successfully' });
  } catch (err) {
    logger.error('Error adding reply', { error: err.message, userId: req.user._id, postId: req.params.postId });
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
