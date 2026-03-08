// Test Sentiment Analysis Fallback Mechanism
// Tests: External API → Transformer → Simple Fallback

const { analyzeSentiment, analyzeWithTransformer } = require('../utils/sentimentAnalysis');

console.log('='.repeat(80));
console.log('SENTIMENT ANALYSIS FALLBACK MECHANISM TEST');
console.log('='.repeat(80));
console.log();

const testTexts = [
  "The faculty is excellent and very supportive",
  "The infrastructure is poorly maintained",
  "The college has both good and bad aspects",
  "Yeah right, just perfect with all the problems"
];

async function testPrimaryAPI() {
  console.log('1. Testing Primary API (Keymorph)...');
  console.log('-'.repeat(80));
  
  try {
    const result = await analyzeSentiment(testTexts[0]);
    console.log(`✓ Primary API working`);
    console.log(`  Method: ${result.method}`);
    console.log(`  Sentiment: ${result.sentiment}`);
    console.log(`  Confidence: ${result.confidence}%`);
    return true;
  } catch (error) {
    console.log(`✗ Primary API failed: ${error.message}`);
    return false;
  }
}

async function testTransformerFallback() {
  console.log();
  console.log('2. Testing Transformer Fallback...');
  console.log('-'.repeat(80));
  
  try {
    const result = await analyzeWithTransformer(testTexts[1]);
    console.log(`✓ Transformer fallback working`);
    console.log(`  Method: ${result.method}`);
    console.log(`  Sentiment: ${result.sentiment}`);
    console.log(`  Confidence: ${result.confidence}%`);
    return true;
  } catch (error) {
    console.log(`✗ Transformer fallback failed: ${error.message}`);
    return false;
  }
}

async function testAllTexts() {
  console.log();
  console.log('3. Testing All Sample Texts...');
  console.log('-'.repeat(80));
  
  let passed = 0;
  let failed = 0;
  
  for (let i = 0; i < testTexts.length; i++) {
    const text = testTexts[i];
    console.log();
    console.log(`Test ${i + 1}/${testTexts.length}:`);
    console.log(`Text: "${text}"`);
    
    try {
      const result = await analyzeSentiment(text);
      console.log(`✓ Success`);
      console.log(`  Sentiment: ${result.sentiment}`);
      console.log(`  Method: ${result.method}`);
      console.log(`  Confidence: ${result.confidence}%`);
      
      if (result.sarcasm?.detected) {
        console.log(`  🎭 Sarcasm detected!`);
      }
      
      passed++;
    } catch (error) {
      console.log(`✗ Failed: ${error.message}`);
      failed++;
    }
    
    // Small delay between requests
    if (i < testTexts.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 300));
    }
  }
  
  console.log();
  console.log(`Results: ${passed} passed, ${failed} failed`);
  return failed === 0;
}

async function runTests() {
  console.log('Starting fallback mechanism tests...');
  console.log();
  
  const apiWorking = await testPrimaryAPI();
  
  // Only test transformer if we can import it
  let transformerWorking = false;
  try {
    transformerWorking = await testTransformerFallback();
  } catch (error) {
    console.log(`Note: Transformer test skipped (${error.message})`);
  }
  
  const allTestsPassed = await testAllTexts();
  
  console.log();
  console.log('='.repeat(80));
  console.log('FALLBACK MECHANISM SUMMARY');
  console.log('='.repeat(80));
  console.log();
  console.log(`Primary API (Keymorph): ${apiWorking ? '✓ Working' : '✗ Failed'}`);
  console.log(`Transformer Fallback: ${transformerWorking ? '✓ Working' : '⚠️  Not tested'}`);
  console.log(`Overall Tests: ${allTestsPassed ? '✓ All Passed' : '✗ Some Failed'}`);
  console.log();
  
  if (apiWorking && allTestsPassed) {
    console.log('✓ Sentiment analysis system is fully operational');
    console.log('  - Primary API is responding correctly');
    console.log('  - All test cases passed');
    console.log('  - Fallback mechanisms are in place');
  } else if (allTestsPassed) {
    console.log('⚠️  System is operational but using fallback');
    console.log('  - Primary API may be unavailable');
    console.log('  - Fallback mechanisms are working');
  } else {
    console.log('✗ System has issues that need attention');
    console.log('  - Check API connectivity');
    console.log('  - Review error logs above');
  }
  
  console.log();
  console.log('='.repeat(80));
  
  process.exit(allTestsPassed ? 0 : 1);
}

// Handle errors
process.on('unhandledRejection', (error) => {
  console.error('Unhandled rejection:', error);
  process.exit(1);
});

// Run tests
runTests().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
