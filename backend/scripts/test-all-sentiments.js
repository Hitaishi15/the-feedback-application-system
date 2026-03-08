// Comprehensive Sentiment Analysis Test Suite
// Tests Positive, Negative, Neutral, and Sarcasm detection using Keymorph API

const { analyzeSentiment } = require('../utils/sentimentAnalysis');

console.log('='.repeat(80));
console.log('COMPREHENSIVE SENTIMENT ANALYSIS TEST SUITE');
console.log('Testing: Positive, Negative, Neutral, and Sarcasm Detection');
console.log('API: Keymorph (https://keymorph.zeabur.app/v1/266e2c9cf15bbdb5)');
console.log('='.repeat(80));
console.log();

// Test cases organized by expected sentiment
const testCases = [
  // POSITIVE SENTIMENT
  {
    category: 'Positive',
    text: "The faculty is excellent and very supportive",
    expected: "Positive"
  },
  {
    category: 'Positive',
    text: "I love the new teaching methods, they are very effective",
    expected: "Positive"
  },
  {
    category: 'Positive',
    text: "Great infrastructure and well-maintained facilities",
    expected: "Positive"
  },
  {
    category: 'Positive',
    text: "The professors are knowledgeable and always willing to help",
    expected: "Positive"
  },
  {
    category: 'Positive',
    text: "Amazing college events and activities throughout the year",
    expected: "Positive"
  },
  
  // NEGATIVE SENTIMENT
  {
    category: 'Negative',
    text: "The teaching quality is poor and needs improvement",
    expected: "Negative"
  },
  {
    category: 'Negative',
    text: "The infrastructure is outdated and poorly maintained",
    expected: "Negative"
  },
  {
    category: 'Negative',
    text: "I am disappointed with the lack of practical sessions",
    expected: "Negative"
  },
  {
    category: 'Negative',
    text: "The faculty is not responsive to student queries",
    expected: "Negative"
  },
  {
    category: 'Negative',
    text: "The college services are inadequate and frustrating",
    expected: "Negative"
  },
  
  // NEUTRAL SENTIMENT
  {
    category: 'Neutral',
    text: "The college has both good and bad aspects",
    expected: "Neutral"
  },
  {
    category: 'Neutral',
    text: "The semester lasted for four months",
    expected: "Neutral"
  },
  {
    category: 'Neutral',
    text: "There are multiple departments in the college",
    expected: "Neutral"
  },
  {
    category: 'Neutral',
    text: "The library is open from 9 AM to 5 PM",
    expected: "Neutral"
  },
  {
    category: 'Neutral',
    text: "We have classes on weekdays and some events on weekends",
    expected: "Neutral"
  },
  
  // SARCASM DETECTION
  {
    category: 'Sarcasm',
    text: "Yeah right, the infrastructure is just perfect with all the broken equipment",
    expected: "Negative", // Sarcasm should be detected as Negative
    expectSarcasm: true
  },
  {
    category: 'Sarcasm',
    text: "Oh great, another boring lecture with no practical examples",
    expected: "Negative",
    expectSarcasm: true
  },
  {
    category: 'Sarcasm',
    text: "Thanks for nothing, the support system is amazing",
    expected: "Negative",
    expectSarcasm: true
  },
  {
    category: 'Sarcasm',
    text: "What a surprise, the lab equipment is broken again",
    expected: "Negative",
    expectSarcasm: true
  },
  {
    category: 'Sarcasm',
    text: "Just perfect, the WiFi never works when you need it",
    expected: "Negative",
    expectSarcasm: true
  },
  
  // EDGE CASES
  {
    category: 'Edge Case',
    text: "The faculty is good but the infrastructure needs work",
    expected: "Neutral" // Mixed sentiment
  },
  {
    category: 'Edge Case',
    text: "Some professors are excellent while others need improvement",
    expected: "Neutral"
  },
  {
    category: 'Edge Case',
    text: "I appreciate the effort but the results are disappointing",
    expected: "Negative" // Overall negative despite appreciation
  }
];

// Test statistics
let totalTests = 0;
let passedTests = 0;
let failedTests = 0;
let apiErrors = 0;

const results = {
  positive: { correct: 0, total: 0 },
  negative: { correct: 0, total: 0 },
  neutral: { correct: 0, total: 0 },
  sarcasm: { detected: 0, total: 0 }
};

// Helper function to add delay between API calls
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Timeout wrapper for sentiment analysis
async function analyzeSentimentWithTimeout(text, timeoutMs = 30000) {
  return Promise.race([
    analyzeSentiment(text),
    new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Analysis timeout')), timeoutMs)
    )
  ]);
}

// Run tests
async function runTests() {
  console.log('Starting tests...\n');
  
  for (let i = 0; i < testCases.length; i++) {
    const testCase = testCases[i];
    totalTests++;
    
    console.log(`Test ${i + 1}/${testCases.length}: ${testCase.category}`);
    console.log(`Text: "${testCase.text}"`);
    console.log(`Expected: ${testCase.expected}${testCase.expectSarcasm ? ' (with sarcasm)' : ''}`);
    
    try {
      // Call sentiment analysis with timeout
      const result = await analyzeSentimentWithTimeout(testCase.text, 30000);
      
      // Check sentiment
      const sentimentMatch = result.sentiment === testCase.expected;
      const sarcasmMatch = testCase.expectSarcasm 
        ? result.sarcasm?.detected === true 
        : true; // If not expecting sarcasm, don't check
      
      const testPassed = sentimentMatch && sarcasmMatch;
      
      if (testPassed) {
        passedTests++;
        console.log(`✓ PASS`);
      } else {
        failedTests++;
        console.log(`✗ FAIL`);
      }
      
      console.log(`Got: ${result.sentiment} (confidence: ${result.confidence}%)`);
      console.log(`Method: ${result.method}`);
      
      if (result.sarcasm?.detected) {
        console.log(`🎭 Sarcasm detected! (confidence: ${result.sarcasm.confidence}%)`);
      }
      
      if (testCase.expectSarcasm && !result.sarcasm?.detected) {
        console.log(`⚠️  Expected sarcasm but none detected`);
      }
      
      console.log(`Reasoning: ${result.reasoning}`);
      
      // Update statistics
      const expectedLower = testCase.expected.toLowerCase();
      if (results[expectedLower]) {
        results[expectedLower].total++;
        if (sentimentMatch) {
          results[expectedLower].correct++;
        }
      }
      
      if (testCase.expectSarcasm) {
        results.sarcasm.total++;
        if (result.sarcasm?.detected) {
          results.sarcasm.detected++;
        }
      }
      
    } catch (error) {
      failedTests++;
      apiErrors++;
      console.log(`✗ ERROR: ${error.message}`);
      
      // Don't print full stack for timeout errors
      if (!error.message.includes('timeout') && !error.message.includes('Analysis timeout')) {
        console.log(`Stack: ${error.stack}`);
      }
    }
    
    console.log('-'.repeat(80));
    console.log();
    
    // Add delay to avoid rate limiting (1 second between requests for stability)
    if (i < testCases.length - 1) {
      await delay(1000);
    }
  }
  
  // Print summary
  printSummary();
}

function printSummary() {
  console.log('='.repeat(80));
  console.log('TEST SUMMARY');
  console.log('='.repeat(80));
  console.log();
  
  console.log(`Total Tests: ${totalTests}`);
  console.log(`Passed: ${passedTests} (${Math.round(passedTests/totalTests*100)}%)`);
  console.log(`Failed: ${failedTests} (${Math.round(failedTests/totalTests*100)}%)`);
  console.log(`API Errors: ${apiErrors}`);
  console.log();
  
  console.log('Sentiment Accuracy:');
  console.log(`  Positive: ${results.positive.correct}/${results.positive.total} (${results.positive.total > 0 ? Math.round(results.positive.correct/results.positive.total*100) : 0}%)`);
  console.log(`  Negative: ${results.negative.correct}/${results.negative.total} (${results.negative.total > 0 ? Math.round(results.negative.correct/results.negative.total*100) : 0}%)`);
  console.log(`  Neutral: ${results.neutral.correct}/${results.neutral.total} (${results.neutral.total > 0 ? Math.round(results.neutral.correct/results.neutral.total*100) : 0}%)`);
  console.log();
  
  console.log('Sarcasm Detection:');
  console.log(`  Detected: ${results.sarcasm.detected}/${results.sarcasm.total} (${results.sarcasm.total > 0 ? Math.round(results.sarcasm.detected/results.sarcasm.total*100) : 0}%)`);
  console.log();
  
  console.log('='.repeat(80));
  
  // Exit with appropriate code
  process.exit(failedTests > 0 ? 1 : 0);
}

// Handle errors
process.on('unhandledRejection', (error) => {
  console.error('Unhandled rejection:', error);
  process.exit(1);
});

// Run the tests
runTests().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
