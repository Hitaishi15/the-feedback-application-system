const winston = require('winston');
const path = require('path');

// Custom format for better terminal readability
const terminalFormat = winston.format.combine(
  winston.format.timestamp({ format: 'HH:mm:ss' }),
  winston.format.colorize(),
  winston.format.printf(({ timestamp, level, message, service }) => {
    const emoji = level.includes('error') ? '❌' : 
                  level.includes('warn') ? '⚠️' : 
                  level.includes('info') ? '✅' : '📝';
    return `${emoji} [${timestamp}] ${message}`;
  })
);

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.splat(),
    winston.format.json()
  ),
  defaultMeta: { service: 'feedback-system' },
  transports: [
    new winston.transports.File({ 
      filename: path.join(__dirname, '../logs/error.log'), 
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5
    }),
    new winston.transports.File({ 
      filename: path.join(__dirname, '../logs/combined.log'),
      maxsize: 5242880,
      maxFiles: 5
    })
  ]
});

// Add console transport with better formatting for development
if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: terminalFormat,
    level: 'info' // Only show info and above in console to reduce noise
  }));
}

module.exports = logger;
