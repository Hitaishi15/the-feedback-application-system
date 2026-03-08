#!/usr/bin/env node
// Quick Sentiment Analysis Test Tool
// Usage: node test-single-sentiment.js "Your text here"

const { analyzeSentiment } = require('../utils/sentimentAnalysis');

const text = process.argv[2];

if (!text) {
  console.log('Usage: node test-single-sentiment.js "Your text here"');
  console.log();
  console.log('Examples:');
  console.log('  node test-single-sentiment.js "The faculty is excellent"');
  console.log('  node test-single-sentiment.js "This is terrible"');
  console.log('  node test-single-sentiment.js "Yeah right, just perfect"');
  process.exit(1);
}

console.log('='.repeat(80));
console.log('SENTIMENT ANALYSIS TEST');
console.log('='.repeat(80));
console.log();
console.log('Input Text:');
console.log(`"${text}"`);
console.log();
console.log('-'.repeat(80));

analyzeSentiment(text)
  .then(result => {
    console.log();
    console.log('RESULTS:');
    console.log();
    console.log(`Sentiment: ${result.sentiment}`);
    console.log(`Confidence: ${result.confidence}%`);
    console.log(`Score: ${result.score}`);
    console.log(`Method: ${result.method}`);
    console.log();
    
    if (result.sarcasm?.detected) {
      console.log('🎭 SARCASM DETECTED!');
      console.log(`Sarcasm Confidence: ${result.sarcasm.confidence}%`);
      if (result.sarcasm.patterns?.length > 0) {
        console.log(`Patterns: ${result.sarcasm.patterns.join(', ')}`);
      }
      console.log();
    }
    
    console.log('Analysis Details:');
    console.log(`Reasoning: ${result.reasoning}`);
    console.log();
    
    // Visual indicator
    if (result.sentiment === 'Positive') {
      console.log('😊 POSITIVE SENTIMENT');
    } else if (result.sentiment === 'Negative') {
      console.log('😞 NEGATIVE SENTIMENT');
    } else {
      console.log('😐 NEUTRAL SENTIMENT');
    }
    
    console.log();
    console.log('='.repeat(80));
    process.exit(0);
  })
  .catch(error => {
    console.error();
    console.error('❌ ERROR:', error.message);
    console.error();
    console.error('Stack:', error.stack);
    console.error();
    console.error('='.repeat(80));
    process.exit(1);
  });
