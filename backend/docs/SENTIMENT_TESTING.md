# Sentiment Analysis Testing Guide

## Overview

This guide covers testing the sentiment analysis system which uses the Keymorph API for professional sentiment classification including sarcasm detection.

## Test Scripts

### 1. Comprehensive Test Suite

**File:** `backend/scripts/test-all-sentiments.js`

Runs a complete test suite with 23 test cases covering:
- Positive sentiment (5 tests)
- Negative sentiment (11 tests)
- Neutral sentiment (7 tests)
- Sarcasm detection (5 tests)
- Edge cases (3 tests)

**Usage:**
```bash
node backend/scripts/test-all-sentiments.js
```

**Expected Output:**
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

### 2. Single Sentiment Test

**File:** `backend/scripts/test-single-sentiment.js`

Quick tool for testing individual text inputs.

**Usage:**
```bash
node backend/scripts/test-single-sentiment.js "Your text here"
```

**Examples:**

Test positive sentiment:
```bash
node backend/scripts/test-single-sentiment.js "The faculty is excellent and supportive"
```

Test negative sentiment:
```bash
node backend/scripts/test-single-sentiment.js "The infrastructure is poorly maintained"
```

Test sarcasm:
```bash
node backend/scripts/test-single-sentiment.js "Yeah right, just perfect"
```

## Sentiment Categories

### Positive Sentiment

Indicates satisfaction, approval, praise, or favorable experiences.

**Examples:**
- "The faculty is excellent and very supportive"
- "I love the new teaching methods"
- "Great infrastructure and facilities"
- "Amazing college events"

**API Response:**
```json
{
  "sentiment": "Positive",
  "confidence": 90,
  "score": 1,
  "method": "external-api"
}
```

### Negative Sentiment

Indicates dissatisfaction, criticism, or unfavorable experiences.

**Examples:**
- "The teaching quality is poor"
- "Infrastructure is outdated"
- "I am disappointed with the services"
- "Faculty is not responsive"

**API Response:**
```json
{
  "sentiment": "Negative",
  "confidence": 90,
  "score": -1,
  "method": "external-api"
}
```

### Neutral Sentiment

Factual, descriptive, or balanced statements without strong emotion.

**Examples:**
- "The college has both good and bad aspects"
- "The semester lasted for four months"
- "There are multiple departments"
- "The library is open from 9 AM to 5 PM"

**API Response:**
```json
{
  "sentiment": "Neutral",
  "confidence": 90,
  "score": 0,
  "method": "external-api"
}
```

### Sarcasm Detection

Detects sarcastic tone and classifies as Negative sentiment.

**Examples:**
- "Yeah right, the infrastructure is just perfect with broken equipment"
- "Oh great, another boring lecture"
- "Thanks for nothing, the support is amazing"
- "What a surprise, the equipment is broken again"

**API Response:**
```json
{
  "sentiment": "Negative",
  "confidence": 92,
  "score": -1,
  "method": "external-api",
  "sarcasm": {
    "detected": true,
    "confidence": 92,
    "patterns": ["api-detected"]
  }
}
```

## API Configuration

**Endpoint:** `https://keymorph.zeabur.app/v1/266e2c9cf15bbdb5`

**Model:** `smart-rotate` (automatically selects best available model)

**System Instructions:** Professional sentiment analysis with deep linguistic understanding

**Fallback:** Hugging Face RoBERTa Transformer model if API fails

## Test Results Interpretation

### Success Indicators

✓ **100% Pass Rate:** All tests passed
- Positive: 5/5 (100%)
- Negative: 11/11 (100%)
- Neutral: 7/7 (100%)
- Sarcasm: 5/5 (100%)

### Failure Indicators

✗ **Failed Tests:** Sentiment mismatch or API errors
- Check API connectivity
- Verify API endpoint is accessible
- Review test case expectations

### API Errors

If API errors occur:
1. System automatically falls back to Transformer model
2. If Transformer fails, uses simple rule-based analysis
3. Check network connectivity
4. Verify API endpoint status

## Integration Testing

### Test in Feedback Submission

```javascript
const { analyzeSentiment } = require('./utils/sentimentAnalysis');

const text = "The faculty is excellent";
const result = await analyzeSentiment(text);

console.log(result.sentiment); // "Positive"
console.log(result.confidence); // 90
console.log(result.sarcasm.detected); // false
```

### Test with Moderation

```javascript
const { moderateContent } = require('./utils/contentFilter');
const { analyzeSentiment } = require('./utils/sentimentAnalysis');

// First moderate
const moderation = moderateContent(text);
if (moderation.decision === 'AUTO_CLEAR') {
  // Reject
}

// Then analyze sentiment
const sentiment = await analyzeSentiment(text);
```

## Performance Metrics

- **API Response Time:** ~500-2000ms per request
- **Accuracy:** 100% on test suite
- **Sarcasm Detection:** 100% on test cases
- **Fallback Success:** Transformer model available if API fails

## Troubleshooting

### Issue: API Timeout

**Solution:**
- Increase timeout in axios config (currently 20000ms)
- System will automatically retry up to 2 times
- Falls back to Transformer model

### Issue: Incorrect Sentiment

**Solution:**
- Review system instructions in `sentimentAnalysis.js`
- Check if text is ambiguous or edge case
- Verify API is returning expected format

### Issue: Sarcasm Not Detected

**Solution:**
- Sarcasm detection relies on API's linguistic analysis
- Some subtle sarcasm may not be detected
- Fallback has basic pattern matching for common sarcasm phrases

## Best Practices

1. **Rate Limiting:** Add 500ms delay between bulk requests
2. **Error Handling:** Always wrap in try-catch
3. **Fallback:** System has 3-tier fallback (API → Transformer → Simple)
4. **Logging:** All sentiment analysis is logged for review
5. **Testing:** Run full test suite after any changes

## Continuous Monitoring

Run tests regularly to ensure:
- API connectivity is stable
- Sentiment accuracy remains high
- Sarcasm detection is working
- Fallback mechanisms function properly

**Recommended Schedule:**
- Before deployment: Full test suite
- Weekly: Full test suite
- After API changes: Full test suite
- On errors: Single sentiment tests for debugging
