// Test Keymorph Sentiment Analysis with Fallback Mechanism
// This script tests the fallback behavior when the API is unavailable

require('dotenv').config();
const { analyzeSentiment, analyzeWithTransformer } = require('../utils/sentimentAnalysis');

const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

console.log(`\n${colors.bright}${colors.cyan}Testing Keymorph Fallback Mechanism${colors.reset}\n`);

const testTexts = [
  'This is a great product and I love it!',
  'Terrible experience, very disappointed.',
  'The meeting was scheduled for 2pm.',
  'Yeah right, this is exactly what I needed!'
];

async function testFallback() {
  console.log(`${colors.yellow}Testing with Primary API (Keymorph)...${colors.reset}\n`);
  
  for (const text of testTexts) {
    try {
      const result = await analyzeSentiment(text);
      console.log(`${colors.green}✓${colors.reset} Text: "${text}"`);
      console.log(`  Sentiment: ${result.sentiment} (${result.confidence}%)`);
      console.log(`  Method: ${result.method}`);
      if (result.sarcasm.detected) {
        console.log(`  Sarcasm: Detected (${result.sarcasm.confidence}%)`);
      }
      console.log('');
    } catch (error) {
      console.log(`${colors.red}✗${colors.reset} Error: ${error.message}\n`);
    }
  }
  
  console.log(`\n${colors.yellow}Testing Transformer Fallback Directly...${colors.reset}\n`);
  
  try {
    const result = await analyzeWithTransformer('This is an excellent product!');
    console.log(`${colors.green}✓${colors.reset} Transformer fallback working`);
    console.log(`  Sentiment: ${result.sentiment} (${result.confidence}%)`);
    console.log(`  Method: ${result.method}`);
  } catch (error) {
    console.log(`${colors.red}✗${colors.reset} Transformer fallback failed: ${error.message}`);
  }
  
  console.log(`\n${colors.bright}${colors.green}Fallback mechanism test complete!${colors.reset}\n`);
}

testFallback().catch(error => {
  console.error(`${colors.red}Fatal error: ${error.message}${colors.reset}`);
  process.exit(1);
});
