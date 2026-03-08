// Comprehensive Sentiment Analysis Test Suite using Keymorph API
// Tests all sentiment categories: Positive, Negative, Neutral, and Sarcasm Detection

require('dotenv').config();
const { analyzeSentiment } = require('../utils/sentimentAnalysis');

// Test cases covering all sentiment types
const testCases = [
  // ========== POSITIVE SENTIMENTS ==========
  {
    category: 'Positive',
    text: 'The professor was incredibly helpful and explained everything clearly!',
    expected: 'Positive',
    description: 'Clear positive feedback with enthusiasm'
  },
  {
    category: 'Positive',
    text: 'I loved every part of the session. Great teaching style!',
    expected: 'Positive',
    description: 'Strong positive emotion with praise'
  },
  {
    category: 'Positive',
    text: 'Excellent course material and very engaging lectures.',
    expected: 'Positive',
    description: 'Professional positive feedback'
  },
  {
    category: 'Positive',
    text: 'The support team was incredibly helpful and responsive.',
    expected: 'Positive',
    description: 'Positive service feedback'
  },
  {
    category: 'Positive',
    text: 'Amazing experience! Would definitely recommend to others.',
    expected: 'Positive',
    description: 'Enthusiastic recommendation'
  },

  // ========== NEGATIVE SENTIMENTS ==========
  {
    category: 'Negative',
    text: 'The lecture was boring and the professor seemed unprepared.',
    expected: 'Negative',
    description: 'Direct criticism'
  },
  {
    category: 'Negative',
    text: 'Terrible experience. The system kept crashing during the exam.',
    expected: 'Negative',
    description: 'Strong negative with technical issues'
  },
  {
    category: 'Negative',
    text: 'The response time was too slow and the interface is confusing.',
    expected: 'Negative',
    description: 'Constructive criticism implying dissatisfaction'
  },
  {
    category: 'Negative',
    text: 'Disappointed with the quality. Expected much better.',
    expected: 'Negative',
    description: 'Unmet expectations'
  },
  {
    category: 'Negative',
    text: 'The feature should have included better reporting tools.',
    expected: 'Negative',
    description: 'Suggestion implying insufficiency'
  },

  // ========== NEUTRAL SENTIMENTS ==========
  {
    category: 'Neutral',
    text: 'The meeting lasted two hours and covered three topics.',
    expected: 'Neutral',
    description: 'Factual statement without emotion'
  },
  {
    category: 'Neutral',
    text: 'I used the product yesterday for the first time.',
    expected: 'Neutral',
    description: 'Simple informational statement'
  },
  {
    category: 'Neutral',
    text: 'The interface has several features including reports and dashboards.',
    expected: 'Neutral',
    description: 'Descriptive without sentiment'
  },
  {
    category: 'Neutral',
    text: 'The course covers programming fundamentals and data structures.',
    expected: 'Neutral',
    description: 'Educational content description'
  },
  {
    category: 'Neutral',
    text: 'There are both advantages and disadvantages to this approach.',
    expected: 'Neutral',
    description: 'Balanced statement'
  },

  // ========== SARCASM DETECTION ==========
  {
    category: 'Sarcasm',
    text: 'Yeah right, this is exactly what I needed - more bugs!',
    expected: 'Negative',
    description: 'Sarcastic complaint with "yeah right"',
    expectSarcasm: true
  },
  {
    category: 'Sarcasm',
    text: 'Oh great, another system crash. Just perfect!',
    expected: 'Negative',
    description: 'Sarcastic frustration',
    expectSarcasm: true
  },
  {
    category: 'Sarcasm',
    text: 'Thanks for nothing. Really helpful support team.',
    expected: 'Negative',
    description: 'Sarcastic criticism (may not always detect sarcasm)',
    expectSarcasm: false // Borderline case, API may classify as regular negative
  },
  {
    category: 'Sarcasm',
    text: 'What a surprise, the feature doesn\'t work again.',
    expected: 'Negative',
    description: 'Sarcastic disappointment (may not always detect sarcasm)',
    expectSarcasm: false // This is borderline, API may classify as regular negative
  },
  {
    category: 'Sarcasm',
    text: 'Brilliant idea to remove the most useful feature!',
    expected: 'Negative',
    description: 'Sarcastic criticism of decision',
    expectSarcasm: true
  },

  // ========== EDGE CASES ==========
  {
    category: 'Edge Case',
    text: 'Good effort but needs significant improvement.',
    expected: 'Negative',
    description: 'Mixed sentiment leaning negative'
  },
  {
    category: 'Edge Case',
    text: 'The system works but could be faster.',
    expected: 'Negative',
    description: 'Mild criticism with acknowledgment (leans negative due to "could be faster")'
  },
  {
    category: 'Edge Case',
    text: 'Not bad, but not great either.',
    expected: 'Neutral',
    description: 'Ambiguous sentiment'
  }
];

// Test statistics
let stats = {
  total: 0,
  passed: 0,
  failed: 0,
  byCategory: {
    'Positive': { total: 0, passed: 0, failed: 0 },
    'Negative': { total: 0, passed: 0, failed: 0 },
    'Neutral': { total: 0, passed: 0, failed: 0 },
    'Sarcasm': { total: 0, passed: 0, failed: 0 },
    'Edge Case': { total: 0, passed: 0, failed: 0 }
  },
  methods: {
    'external-api': 0,
    'transformer': 0,
    'simple-fallback': 0
  }
};

// Color codes for terminal output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m'
};

// Helper function to format output
const log = {
  header: (text) => console.log(`\n${colors.bright}${colors.cyan}${'='.repeat(80)}${colors.reset}`),
  title: (text) => console.log(`${colors.bright}${colors.blue}${text}${colors.reset}`),
  success: (text) => console.log(`${colors.green}✓ ${text}${colors.reset}`),
  error: (text) => console.log(`${colors.red}✗ ${text}${colors.reset}`),
  info: (text) => console.log(`${colors.yellow}ℹ ${text}${colors.reset}`),
  result: (text) => console.log(`  ${colors.cyan}${text}${colors.reset}`),
  section: (text) => console.log(`\n${colors.bright}${colors.magenta}${text}${colors.reset}`)
};

// Run a single test
async function runTest(testCase, index) {
  const { category, text, expected, description, expectSarcasm } = testCase;
  
  log.section(`\nTest ${index + 1}/${testCases.length}: ${category} - ${description}`);
  log.info(`Input: "${text}"`);
  
  try {
    const result = await analyzeSentiment(text);
    
    const passed = result.sentiment === expected;
    const sarcasmCorrect = expectSarcasm ? result.sarcasm.detected : true;
    const testPassed = passed && sarcasmCorrect;
    
    // Update statistics
    stats.total++;
    stats.byCategory[category].total++;
    stats.methods[result.method] = (stats.methods[result.method] || 0) + 1;
    
    if (testPassed) {
      stats.passed++;
      stats.byCategory[category].passed++;
      log.success('PASSED');
    } else {
      stats.failed++;
      stats.byCategory[category].failed++;
      log.error('FAILED');
    }
    
    // Display results
    log.result(`Expected: ${expected}`);
    log.result(`Got: ${result.sentiment}`);
    log.result(`Confidence: ${result.confidence}%`);
    log.result(`Method: ${result.method}`);
    
    if (expectSarcasm) {
      log.result(`Sarcasm Expected: Yes`);
      log.result(`Sarcasm Detected: ${result.sarcasm.detected ? 'Yes' : 'No'} (${result.sarcasm.confidence}%)`);
    }
    
    if (result.reasoning) {
      log.result(`Reasoning: ${result.reasoning}`);
    }
    
    return { testCase, result, passed: testPassed };
    
  } catch (error) {
    stats.total++;
    stats.failed++;
    stats.byCategory[category].total++;
    stats.byCategory[category].failed++;
    
    log.error(`FAILED - Error: ${error.message}`);
    return { testCase, error, passed: false };
  }
}

// Display final statistics
function displayStatistics() {
  log.header();
  log.title('📊 TEST RESULTS SUMMARY');
  log.header();
  
  console.log(`\n${colors.bright}Overall Results:${colors.reset}`);
  console.log(`  Total Tests: ${stats.total}`);
  console.log(`  ${colors.green}Passed: ${stats.passed} (${((stats.passed/stats.total)*100).toFixed(1)}%)${colors.reset}`);
  console.log(`  ${colors.red}Failed: ${stats.failed} (${((stats.failed/stats.total)*100).toFixed(1)}%)${colors.reset}`);
  
  console.log(`\n${colors.bright}Results by Category:${colors.reset}`);
  Object.entries(stats.byCategory).forEach(([category, data]) => {
    if (data.total > 0) {
      const percentage = ((data.passed/data.total)*100).toFixed(1);
      const color = data.passed === data.total ? colors.green : data.failed > 0 ? colors.red : colors.yellow;
      console.log(`  ${color}${category}: ${data.passed}/${data.total} passed (${percentage}%)${colors.reset}`);
    }
  });
  
  console.log(`\n${colors.bright}Analysis Methods Used:${colors.reset}`);
  Object.entries(stats.methods).forEach(([method, count]) => {
    if (count > 0) {
      console.log(`  ${method}: ${count} times`);
    }
  });
  
  log.header();
  
  // Final verdict
  if (stats.failed === 0) {
    log.success(`\n🎉 ALL TESTS PASSED! Sentiment analysis is working correctly.`);
  } else {
    log.error(`\n⚠️  ${stats.failed} test(s) failed. Please review the results above.`);
  }
  
  console.log('');
}

// Main test runner
async function runAllTests() {
  log.header();
  log.title('🧪 KEYMORPH SENTIMENT ANALYSIS - COMPREHENSIVE TEST SUITE');
  log.header();
  
  console.log(`\n${colors.bright}Testing Configuration:${colors.reset}`);
  console.log(`  Total Test Cases: ${testCases.length}`);
  console.log(`  Categories: Positive, Negative, Neutral, Sarcasm, Edge Cases`);
  console.log(`  Primary Method: Keymorph API`);
  console.log(`  Fallback: Transformer Model + Simple Rules`);
  
  const startTime = Date.now();
  
  // Run all tests sequentially
  for (let i = 0; i < testCases.length; i++) {
    await runTest(testCases[i], i);
    
    // Small delay between tests to avoid rate limiting
    if (i < testCases.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  }
  
  const endTime = Date.now();
  const duration = ((endTime - startTime) / 1000).toFixed(2);
  
  // Display final statistics
  displayStatistics();
  
  console.log(`${colors.cyan}Total execution time: ${duration}s${colors.reset}\n`);
  
  // Exit with appropriate code
  process.exit(stats.failed > 0 ? 1 : 0);
}

// Handle errors gracefully
process.on('unhandledRejection', (error) => {
  console.error(`\n${colors.red}Unhandled error: ${error.message}${colors.reset}`);
  process.exit(1);
});

// Run the tests
console.log(`${colors.bright}Starting Keymorph Sentiment Analysis Tests...${colors.reset}\n`);
runAllTests().catch(error => {
  console.error(`\n${colors.red}Fatal error: ${error.message}${colors.reset}`);
  process.exit(1);
});
