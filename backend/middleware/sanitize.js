const { sanitizeUserInput } = require('../utils/sanitize');
const logger = require('../config/logger');

/**
 * Middleware to sanitize request body, query, and params
 */
const sanitizeRequest = (req, res, next) => {
  try {
    // Sanitize request body
    if (req.body && typeof req.body === 'object') {
      req.body = sanitizeUserInput(req.body);
    }

    // Sanitize query parameters
    if (req.query && typeof req.query === 'object') {
      req.query = sanitizeUserInput(req.query);
    }

    // Sanitize URL parameters
    if (req.params && typeof req.params === 'object') {
      req.params = sanitizeUserInput(req.params);
    }

    next();
  } catch (error) {
    logger.error('Sanitization error:', error);
    res.status(400).json({ error: 'Invalid request data' });
  }
};

module.exports = sanitizeRequest;
