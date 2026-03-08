const Joi = require('joi');
const logger = require('../config/logger');

// Validation middleware factory
const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, { abortEarly: false });
    
    if (error) {
      const errors = error.details.map(detail => detail.message);
      logger.warn('Validation error', { errors, path: req.path });
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: errors 
      });
    }
    
    next();
  };
};

// Auth validation schemas
const authSchemas = {
  register: Joi.object({
    email: Joi.string().email().required().messages({
      'string.email': 'Please enter a valid email address',
      'any.required': 'Email is required'
    }),
    password: Joi.string().min(6).required().messages({
      'string.min': 'Password must be at least 6 characters',
      'any.required': 'Password is required'
    }),
    name: Joi.string().min(2).max(100).required().messages({
      'string.min': 'Name must be at least 2 characters',
      'string.max': 'Name cannot exceed 100 characters',
      'any.required': 'Name is required'
    })
  }),

  login: Joi.object({
    email: Joi.string().email().required().messages({
      'string.email': 'Please enter a valid email address',
      'any.required': 'Email is required'
    }),
    password: Joi.string().required().messages({
      'any.required': 'Password is required'
    })
  }),

  verifyDepartment: Joi.object({
    departmentCode: Joi.string().required().messages({
      'any.required': 'Department code is required'
    }),
    department: Joi.string().required().messages({
      'any.required': 'Department is required'
    })
  })
};

// Feedback validation schemas
const feedbackSchemas = {
  submit: Joi.object({
    category: Joi.string().valid(
      'Faculty', 
      'Subjects', 
      'Teaching Methods', 
      'Infrastructure', 
      'Events & Activities', 
      'College Services'
    ).required().messages({
      'any.only': 'Invalid category selected',
      'any.required': 'Category is required'
    }),
    feedbackText: Joi.string().min(10).max(2000).required().messages({
      'string.min': 'Feedback must be at least 10 characters',
      'string.max': 'Feedback cannot exceed 2000 characters',
      'any.required': 'Feedback text is required'
    }),
    semester: Joi.number().integer().min(1).max(8).required().messages({
      'number.min': 'Semester must be between 1 and 8',
      'number.max': 'Semester must be between 1 and 8',
      'any.required': 'Semester is required'
    }),
    isAnonymous: Joi.boolean().default(false)
  })
};

// Community validation schemas
const communitySchemas = {
  createPost: Joi.object({
    postType: Joi.string().valid('Question', 'Discussion', 'Announcement', 'Event', 'Other').required().messages({
      'any.only': 'Post type must be Question, Discussion, Announcement, Event, or Other',
      'any.required': 'Post type is required'
    }),
    title: Joi.string().min(5).max(200).required().messages({
      'string.min': 'Title must be at least 5 characters',
      'string.max': 'Title cannot exceed 200 characters',
      'any.required': 'Title is required'
    }),
    content: Joi.string().min(10).max(5000).required().messages({
      'string.min': 'Content must be at least 10 characters',
      'string.max': 'Content cannot exceed 5000 characters',
      'any.required': 'Content is required'
    })
  }),

  addReply: Joi.object({
    content: Joi.string().min(1).max(1000).required().messages({
      'string.min': 'Reply cannot be empty',
      'string.max': 'Reply cannot exceed 1000 characters',
      'any.required': 'Reply content is required'
    })
  })
};

// Admin validation schemas
const adminSchemas = {
  createDepartmentCode: Joi.object({
    department: Joi.string().required().messages({
      'any.required': 'Department is required'
    }),
    code: Joi.string().min(4).max(20).required().messages({
      'string.min': 'Code must be at least 4 characters',
      'string.max': 'Code cannot exceed 20 characters',
      'any.required': 'Code is required'
    }),
    expiresAt: Joi.date().greater('now').optional().messages({
      'date.greater': 'Expiration date must be in the future'
    })
  })
};

module.exports = {
  validate,
  authSchemas,
  feedbackSchemas,
  communitySchemas,
  adminSchemas
};
