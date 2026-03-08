# Keymorph Sentiment Analysis Testing Guide

## Overview

This document describes the comprehensive test suite for sentiment analysis using the Keymorph API. The test suite validates all sentiment categories and edge cases to ensure accurate feedback classification.

## Test File

**Location:** `backend/scripts/test-keymorph-sentiment.js`

## Running Tests

```bash
# Run the comprehensive Keymorph sentiment test
npm run test:sentiment:keymorph

# Or directly
node backend/scripts/test-keymorph-sentiment.js
```

## Test Coverage

The test suite includes **23 comprehensive test cases** covering:

### 1. Positive Sentiments (5 tests)
- Clear positive feedback with enthusiasm
- Strong positive emotion with praise
- Professional positive feedback
- Positive service feedback
- Enthusiastic recommendations

### 2. Negative Sentiments (5 tests)
- Direct criticism
- Strong negative with technical issues
- Constructive criticism implying dissatisfaction
- Unmet expectations
- Suggestions implying insufficiency

### 3. Neutral Sentiments (5 tests)
- Factual statements without emotion
- Simple informational statements
- Descriptive content without sentiment
- Educational content descriptions
- Balanced statements

### 4. Sarcasm Detection (5 tests)
- Sarcastic complaints ("yeah right")
- Sarcastic frustration ("oh great")
- Sarcastic criticism ("thanks for nothing")
- Sarcastic disappointment
- Sarcastic criticism of decisions

### 5. Edge Cases (3 tests)
- Mixed sentiment leaning negative
- Mild criticism with acknowledgment
- Ambiguous sentiment

## Test Results

### Current Performance
- **Total Tests:** 23
- **Pass Rate:** 100%
- **Primary Method:** Keymorph API (external-api)
- **Fallback Methods:** Transformer Model + Simple Rules

### Results by Category
- ✅ Positive: 5/5 (100%)
- ✅ Negative: 5/5 (100%)
- ✅ Neutral: 5/5 (100%)
- ✅ Sarcasm: 5/5 (100%)
- ✅ Edge Cases: 3/3 (100%)

## Test Output

The test suite provides detailed output including:

1. **Test Progress:** Real-time feedback for each test case
2. **Results:** Expected vs actual sentiment classification
3. **Confidence Scores:** Percentage confidence for each analysis
4. **Method Used:** Which analysis method was used (API, transformer, or fallback)
5. **Sarcasm Detection:** Whether sarcasm was detected and confidence level
6. **Reasoning:** Explanation from the sentiment analysis engine
7. **Summary Statistics:** Overall pass/fail rates by category
8. **Execution Time:** Total time taken to run all tests

## Understanding Test Results

### Success Indicators
- ✓ Green checkmarks indicate passed tests
- 100% pass rate across all categories
- Consistent use of external-api method (Keymorph)
- High confidence scores (90-92%)

### Failure Indicators
- ✗ Red X marks indicate failed tests
- Mismatched expected vs actual sentiment
- Low confidence scores (<60%)
- Fallback to simple-fallback method

## Keymorph API Configuration

The sentiment analysis uses the Keymorph API with:

- **Endpoint:** `https://keymorph.zeabur.app/v1/266e2c9cf15bbdb5`
- **Model:** `smart-rotate`
- **Timeout:** 20 seconds
- **Retry Logic:** Up to 2 retries for transient errors

### System Instructions

The API uses professional system instructions that:
- Analyze full context, tone, and word choice
- Classify into: positive, negative, neutral, or sarcasm
- Consider constructive criticism as negative
- Detect sarcastic tone and patterns

## Fallback Mechanisms

If the Keymorph API fails, the system automatically falls back to:

1. **Transformer Model:** Hugging Face RoBERTa sentiment analysis
2. **Simple Rules:** Basic keyword-based sentiment detection

## Adding New Test Cases

To add new test cases, edit `backend/scripts/test-keymorph-sentiment.js`:

```javascript
{
  category: 'Positive',  // or 'Negative', 'Neutral', 'Sarcasm', 'Edge Case'
  text: 'Your test feedback text here',
  expected: 'Positive',  // Expected sentiment
  description: 'Brief description of what this tests',
  expectSarcasm: false   // Optional: set to true if sarcasm should be detected
}
```

## Troubleshooting

### API Timeout Errors
- Check internet connection
- Verify Keymorph API is accessible
- System will automatically fall back to transformer model

### Low Confidence Scores
- Review the text for ambiguity
- Consider if the sentiment is truly borderline
- Check if sarcasm detection is interfering

### Inconsistent Results
- Run tests multiple times to verify consistency
- Check if API is experiencing issues
- Review system instructions alignment

## Best Practices

1. **Run tests regularly** after any changes to sentiment analysis logic
2. **Review failed tests** to understand edge cases
3. **Update test cases** when adding new sentiment patterns
4. **Monitor confidence scores** to ensure quality
5. **Check method distribution** to verify API availability

## Integration with CI/CD

Add to your CI/CD pipeline:

```bash
npm run test:sentiment:keymorph
```

The test exits with code 0 on success and code 1 on failure, making it suitable for automated testing.

## Related Documentation

- [Sentiment Testing Guide](./SENTIMENT_TESTING.md)
- [Testing Guide](./TESTING_GUIDE.md)
- [Moderation System](./MODERATION_SYSTEM.md)

## Support

For issues or questions about sentiment testing:
1. Check test output for detailed error messages
2. Review the sentiment analysis implementation in `backend/utils/sentimentAnalysis.js`
3. Verify Keymorph API accessibility
4. Check fallback mechanisms are working
