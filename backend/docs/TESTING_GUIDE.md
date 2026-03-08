# Complete Testing Guide

## Overview

This guide covers all testing capabilities for the Student Feedback System, including sentiment analysis, content moderation, and system integration tests.

## Quick Start

### Run All Tests

```bash
cd backend
npm run test:all
```

This runs both moderation and sentiment tests.

## Available Test Scripts

### 1. Sentiment Analysis Tests

#### Full Sentiment Test Suite
Tests all sentiment categories with 23 test cases.

```bash
npm run test:sentiment
```

**Coverage:**
- Positive sentiment (5 tests)
- Negative sentiment (11 tests)  
- Neutral sentiment (7 tests)
- Sarcasm detection (5 tests)
- Edge cases (3 tests)

**Expected Result:** 100% pass rate

#### Single Sentiment Test
Test individual text inputs quickly.

```bash
npm run test:sentiment:single "Your text here"
```

**Examples:**
```bash
npm run test:sentiment:single "The faculty is excellent"
npm run test:sentiment:single "This is terrible"
npm run test:sentiment:single "Yeah right, just perfect"
```

#### Fallback Mechanism Test
Tests the 3-tier fallback system.

```bash
npm run test:sentiment:fallback
```

**Tests:**
- Primary API (Keymorph)
- Transformer fallback (Hugging Face RoBERTa)
- Simple rule-based fallback

### 2. Content Moderation Tests

#### Full Moderation Test Suite
Tests AUTO_CLEAR vs ALLOW decisions.

```bash
npm run test:moderation
```

**Coverage:**
- Profanity detection
- Insult detection
- Aggressive language
- Constructive criticism (should pass)
- Neutral feedback (should pass)

**Expected Result:** 100% pass rate

#### Single Moderation Test
Test individual messages.

```bash
node backend/scripts/moderate-feedback.js "Your message here"
```

**Examples:**
```bash
node backend/scripts/moderate-feedback.js "This system is great"
node backend/scripts/moderate-feedback.js "This fucking sucks"
```

## Test Results Interpretation

### Sentiment Analysis

**Success Output:**
```
Total Tests: 23
Passed: 23 (100%)
Failed: 0 (0%)

Sentiment Accuracy:
  Positive: 5/5 (100%)
  Negative: 11/11 (100%)
  Neutral: 7/7 (100%)

Sarcasm Detection:
  Detected: 5/5 (100%)
```

**Failure Indicators:**
- API connectivity issues
- Incorrect sentiment classification
- Sarcasm not detected
- Fallback mechanism failures

### Content Moderation

**Success Output:**
```
Total tests: 20
Passed: 20 (100%)
Failed: 0 (0%)
```

**Failure Indicators:**
- Profanity not detected
- False positives (constructive criticism blocked)
- Pattern matching issues

## Integration Testing

### Test Complete Feedback Flow

```javascript
// 1. Moderate content
const { moderateContent } = require('./utils/contentFilter');
const moderation = moderateContent(feedbackText);

if (moderation.decision === 'AUTO_CLEAR') {
  console.log('❌ Rejected:', moderation.reason);
  return;
}

// 2. Analyze sentiment
const { analyzeSentiment } = require('./utils/sentimentAnalysis');
const sentiment = await analyzeSentiment(feedbackText);

console.log('✓ Sentiment:', sentiment.sentiment);
console.log('✓ Confidence:', sentiment.confidence);

if (sentiment.sarcasm?.detected) {
  console.log('🎭 Sarcasm detected!');
}

// 3. Save to database
const feedback = await Feedback.create({
  feedbackText,
  sentiment: sentiment.sentiment,
  moderationStatus: moderation.decision,
  sarcasmDetected: sentiment.sarcasm?.detected
});
```

## Test Data Examples

### Positive Sentiment Examples
```
✓ "The faculty is excellent and very supportive"
✓ "I love the new teaching methods"
✓ "Great infrastructure and facilities"
✓ "Amazing college events"
```

### Negative Sentiment Examples
```
✓ "The teaching quality is poor"
✓ "Infrastructure is outdated"
✓ "I am disappointed with the services"
✓ "Faculty is not responsive"
```

### Neutral Sentiment Examples
```
✓ "The college has both good and bad aspects"
✓ "The semester lasted for four months"
✓ "There are multiple departments"
```

### Sarcasm Examples
```
✓ "Yeah right, the infrastructure is just perfect"
✓ "Oh great, another boring lecture"
✓ "Thanks for nothing, the support is amazing"
```

### Moderation Examples

**AUTO_CLEAR (Rejected):**
```
❌ "This fucking system is broken"
❌ "You are an idiot"
❌ "This is bullshit"
❌ "What a piece of shit"
```

**ALLOW (Accepted):**
```
✓ "The system needs improvement"
✓ "I'm disappointed with the performance"
✓ "This feature doesn't work as expected"
✓ "The interface is confusing"
```

## Continuous Integration

### Pre-Deployment Checklist

```bash
# 1. Run all tests
npm run test:all

# 2. Check sentiment fallback
npm run test:sentiment:fallback

# 3. Verify moderation
npm run test:moderation

# 4. Test API connectivity
node backend/scripts/test-single-sentiment.js "Test message"
```

### Automated Testing Schedule

**Before Every Deployment:**
- Full test suite (sentiment + moderation)
- Fallback mechanism verification

**Weekly:**
- Full test suite
- API health check
- Performance monitoring

**After Code Changes:**
- Relevant test suite
- Integration tests
- Edge case verification

## Troubleshooting

### Issue: Sentiment Tests Failing

**Symptoms:**
- API timeout errors
- Incorrect sentiment classification
- Low confidence scores

**Solutions:**
1. Check API connectivity:
   ```bash
   npm run test:sentiment:fallback
   ```

2. Verify API endpoint:
   ```
   https://keymorph.zeabur.app/v1/266e2c9cf15bbdb5
   ```

3. Test fallback mechanism:
   - Transformer model should load
   - Simple fallback should work

### Issue: Moderation Tests Failing

**Symptoms:**
- Profanity not detected
- False positives
- Pattern matching errors

**Solutions:**
1. Review word lists in `contentFilter.js`
2. Check regex patterns
3. Test individual cases:
   ```bash
   node backend/scripts/moderate-feedback.js "Test text"
   ```

### Issue: Sarcasm Not Detected

**Symptoms:**
- Sarcastic text classified as Positive
- Low sarcasm confidence

**Solutions:**
1. Verify API is responding with sarcasm detection
2. Check system instructions in `sentimentAnalysis.js`
3. Test with known sarcastic phrases:
   ```bash
   npm run test:sentiment:single "Yeah right, just perfect"
   ```

## Performance Benchmarks

### Expected Performance

**Sentiment Analysis:**
- API Response: 500-2000ms
- Transformer Fallback: 1000-3000ms
- Simple Fallback: <100ms

**Content Moderation:**
- Pattern Matching: <50ms
- Decision Making: <100ms

**Overall Feedback Submission:**
- With API: 1-3 seconds
- With Fallback: 2-4 seconds

## Best Practices

1. **Always test before deployment**
   ```bash
   npm run test:all
   ```

2. **Monitor API health regularly**
   ```bash
   npm run test:sentiment:fallback
   ```

3. **Keep test cases updated**
   - Add new edge cases as discovered
   - Update expected results if API improves

4. **Log all test failures**
   - Review logs for patterns
   - Update detection logic as needed

5. **Test with real user data**
   - Periodically review actual feedback
   - Add challenging cases to test suite

## Documentation

- **Sentiment Testing:** `backend/docs/SENTIMENT_TESTING.md`
- **Moderation System:** `backend/docs/MODERATION_SYSTEM.md`
- **API Documentation:** `backend/utils/sentimentAnalysis.js`
- **Filter Documentation:** `backend/utils/contentFilter.js`

## Support

For issues or questions:
1. Check documentation in `backend/docs/`
2. Review test output for specific errors
3. Test individual components in isolation
4. Check API status and connectivity
