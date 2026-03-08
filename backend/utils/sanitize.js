// Backend input sanitization utilities

const validator = require('validator');

/**
 * Sanitize string input by trimming and escaping
 */
const sanitizeString = (input) => {
  if (typeof input !== 'string') return input;
  
  // Trim whitespace
  let sanitized = input.trim();
  
  // Remove null bytes
  sanitized = sanitized.replace(/\0/g, '');
  
  // Limit consecutive whitespace
  sanitized = sanitized.replace(/\s+/g, ' ');
  
  return sanitized;
};

/**
 * Sanitize email address
 */
const sanitizeEmail = (email) => {
  if (typeof email !== 'string') return '';
  
  const sanitized = validator.normalizeEmail(email, {
    all_lowercase: true,
    gmail_remove_dots: false
  });
  
  return sanitized || '';
};

/**
 * Escape HTML to prevent XSS
 */
const escapeHtml = (text) => {
  if (typeof text !== 'string') return text;
  return validator.escape(text);
};

/**
 * Strip HTML tags
 */
const stripHtml = (html) => {
  if (typeof html !== 'string') return html;
  return validator.stripLow(html.replace(/<[^>]*>/g, ''));
};

/**
 * Sanitize MongoDB query to prevent injection
 */
const sanitizeMongoQuery = (query) => {
  if (typeof query !== 'object' || query === null) return query;
  
  const sanitized = {};
  
  for (const key in query) {
    if (query.hasOwnProperty(key)) {
      // Remove $ operators from user input
      if (key.startsWith('$')) {
        continue;
      }
      
      const value = query[key];
      
      // Recursively sanitize nested objects
      if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
        sanitized[key] = sanitizeMongoQuery(value);
      } else if (typeof value === 'string') {
        sanitized[key] = sanitizeString(value);
      } else {
        sanitized[key] = value;
      }
    }
  }
  
  return sanitized;
};

/**
 * Sanitize user input object
 */
const sanitizeUserInput = (input) => {
  if (typeof input !== 'object' || input === null) {
    return typeof input === 'string' ? sanitizeString(input) : input;
  }
  
  if (Array.isArray(input)) {
    return input.map(sanitizeUserInput);
  }
  
  const sanitized = {};
  for (const key in input) {
    if (input.hasOwnProperty(key)) {
      const value = input[key];
      
      if (typeof value === 'string') {
        sanitized[key] = sanitizeString(value);
      } else if (typeof value === 'object') {
        sanitized[key] = sanitizeUserInput(value);
      } else {
        sanitized[key] = value;
      }
    }
  }
  
  return sanitized;
};

module.exports = {
  sanitizeString,
  sanitizeEmail,
  escapeHtml,
  stripHtml,
  sanitizeMongoQuery,
  sanitizeUserInput
};
