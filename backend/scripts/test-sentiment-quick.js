// Quick Sentiment Analysis Test - Key Scenarios Only
// Tests: Positive, Negative, Neutral, and Sarcasm using Keymorph API

const { analyzeSentiment } = require('../utils/sentimentAnalysis');

console.log('='.repeat(80));
console.log('QUICK SENTIMENT ANALYSIS TEST');
console.log('Testing Key Scenarios with Keymorph API');
console.log('Endpoint: https://keymorph.zeabur.app/v1/266e2c9cf15bbdb5');
console.log('='.repeat(80));
console.log();

// Focused test cases - one per category
const testCases = [
  {
    category: 'Positive',
    text: "The faculty is excellent and very supportive",
    expected: "Positive"
  },
  {
    category: 'Negative',
    text: "The teaching quality is poor and needs improvement",
    expected: "Negative"
  },
  {
    category: 'Neutral',
    text: "The college has both good and bad aspects",
    expected: "Neutral"
  },
  {
    category: 'Sarcasm',
    text: "Yeah right, the infrastructure is just perfect with all the broken equipment",
    expected: "Negative",
    expectSarcasm: true
  },
  {
    category: 'Sarcasm',
    text: "Oh great, another boring lecture",
    expected: "Negative",
    expectSarcasm: true
  }
];

let passed = 0;
let failed = 0;
let errors = 0;

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function runTests() {
  console.log('Starting quick tests...\n');
  
  for (let i = 0; i < testCases.length; i++) {
    const testCase = testCases[i];
    
    console.log(`Test ${i + 1}/${testCases.length}: ${testCase.category}`);
    console.log(`Text: "${testCase.text}"`);
    console.log(`Expected: ${testCase.expected}${testCase.expectSarcasm ? ' (with sarcasm)' : ''}`);
    
    try {
      const result = await Promise.race([
        analyzeSentiment(testCase.text),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Timeout after 30s')), 30000)
        )
      ]);
      
      const sentimentMatch = result.sentiment === testCase.expected;
      const sarcasmMatch = testCase.expectSarcasm 
        ? result.sarcasm?.detected === true 
        : true;
      
      if (sentimentMatch && sarcasmMatch) {
        passed++;
        console.log(`✓ PASS`);
      } else {
        failed++;
        console.log(`✗ FAIL`);
      }
      
      console.log(`Got: ${result.sentiment} (${result.confidence}% confidence)`);
      console.log(`Method: ${result.method}`);
      
      if (result.sarcasm?.detected) {
        console.log(`🎭 Sarcasm detected! (${result.sarcasm.confidence}% confidence)`);
      }
      
      if (testCase.expectSarcasm && !result.sarcasm?.detected) {
        console.log(`⚠️  Expected sarcasm but none detected`);
      }
      
    } catch (error) {
      failed++;
      errors++;
      console.log(`✗ ERROR: ${error.message}`);
    }
    
    console.log('-'.repeat(80));
    console.log();
    
    // Delay between requests
    if (i < testCases.length - 1) {
      await delay(1000);
    }
  }
  
  // Summary
  console.log('='.repeat(80));
  console.log('QUICK TEST SUMMARY');
  console.log('='.repeat(80));
  console.log();
  console.log(`Total: ${testCases.length}`);
  console.log(`Passed: ${passed} (${Math.round(passed/testCases.length*100)}%)`);
  console.log(`Failed: ${failed} (${Math.round(failed/testCases.length*100)}%)`);
  console.log(`Errors: ${errors}`);
  console.log();
  
  if (passed === testCases.length) {
    console.log('✓ All key sentiment scenarios working correctly!');
    console.log('  - Positive sentiment detection: ✓');
    console.log('  - Negative sentiment detection: ✓');
    console.log('  - Neutral sentiment detection: ✓');
    console.log('  - Sarcasm detection: ✓');
  } else {
    console.log('⚠️  Some tests failed. Review errors above.');
  }
  
  console.log();
  console.log('='.repeat(80));
  
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
