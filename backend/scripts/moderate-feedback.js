#!/usr/bin/env node
// Standalone Moderation CLI Tool
// Usage: node moderate-feedback.js "Your feedback text here"

const { moderateContent } = require('../utils/contentFilter');

const feedbackText = process.argv[2];

if (!feedbackText) {
  console.log('Usage: node moderate-feedback.js "Your feedback text here"');
  console.log();
  console.log('Example:');
  console.log('  node moderate-feedback.js "This system is great"');
  console.log('  node moderate-feedback.js "This fucking system sucks"');
  process.exit(1);
}

console.log('='.repeat(80));
console.log('CONTENT MODERATION ANALYSIS');
console.log('='.repeat(80));
console.log();
console.log('Input Text:');
console.log(`"${feedbackText}"`);
console.log();
console.log('-'.repeat(80));

const result = moderateContent(feedbackText);

console.log();
console.log('DECISION:', result.decision);
console.log();

if (result.decision === 'AUTO_CLEAR') {
  console.log('❌ This feedback will be AUTOMATICALLY CLEARED');
  console.log();
  console.log('Reason:', result.reason);
  console.log('Severity:', result.severity.toUpperCase());
  console.log();
  
  if (result.details.profanity?.length > 0) {
    console.log('Profanity detected:', result.details.profanity.join(', '));
  }
  if (result.details.insults?.length > 0) {
    console.log('Insults detected:', result.details.insults.join(', '));
  }
  if (result.details.aggressivePatterns?.length > 0) {
    console.log('Aggressive patterns:', result.details.aggressivePatterns.join(', '));
  }
  if (result.details.hateTerms?.length > 0) {
    console.log('Hate speech detected:', result.details.hateTerms.join(', '));
  }
  if (result.details.threats?.length > 0) {
    console.log('Threats detected:', result.details.threats.join(', '));
  }
  if (result.details.excessiveCaps) {
    console.log('Excessive caps detected (aggressive shouting)');
  }
  if (result.details.spamLike) {
    console.log('Spam-like repetition detected');
  }
  
  console.log();
  console.log('Action: Feedback will be rejected and user will be asked to revise.');
} else {
  console.log('✓ This feedback is ALLOWED');
  console.log();
  console.log('The feedback is constructive and respectful.');
  console.log('Action: Feedback will be accepted and processed.');
}

console.log();
console.log('='.repeat(80));
