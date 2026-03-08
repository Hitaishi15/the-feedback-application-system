const rateLimit = require('express-rate-limit');

// General API rate limiter - simplified configuration
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  // Skip rate limiting for health checks and admin routes
  skip: (req) => req.path === '/health' || req.path.startsWith('/api/admin')
});

// Lenient rate limiter for admin routes (for auto-refresh functionality)
const adminLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 100, // Allow 100 requests per minute for admin
  message: 'Too many admin requests, please slow down.',
  standardHeaders: true,
  legacyHeaders: false
});

// Strict rate limiter for auth routes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 requests per windowMs
  message: 'Too many authentication attempts, please try again after 15 minutes.',
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true // Don't count successful requests
});

// Feedback submission limiter - More lenient to avoid blocking legitimate users
const feedbackLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20, // Increased from 10 to 20 feedback submissions per hour
  message: 'You have reached the maximum number of feedback submissions for this hour. Please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  // Custom handler to provide better error messages
  handler: (req, res) => {
    res.status(429).json({
      error: 'Rate limit exceeded',
      message: 'You have reached the maximum number of feedback submissions for this hour. Please try again later.',
      retryAfter: Math.ceil(req.rateLimit.resetTime / 1000)
    });
  }
});

module.exports = {
  apiLimiter,
  adminLimiter,
  authLimiter,
  feedbackLimiter
};
