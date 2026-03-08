// Test script for external API sentiment analysis
const { analyzeSentiment } = require('../utils/sentimentAnalysis');

console.log('🧪 Testing External API Sentiment Analysis\n');
console.log('='.repeat(80));

const testCases = [
  { text: "This is a great product, I love it!", expected: "Positive" },
  { text: "Terrible experience, very disappointed", expected: "Negative" },
  { text: "The product is okay, nothing special", expected: "Neutral" },
  { text: "Yeah right, that's really helpful", expected: "Negative (Sarcasm)" },
  { text: "Great job breaking everything", expected: "Negative (Sarcasm)" },
  { text: "The teacher explains concepts very clearly", expected: "Positive" },
  { text: "The infrastructure needs improvement", expected: "Negative" },
  { text: "Average teaching methods", expected: "Neutral" }
];

const runTests = async () => {
  console.log('\n⏳ Testing API integration...\n');
  
  let passed = 0;
  let failed = 0;
  
  for (let i = 0; i < testCases.length; i++) {
    const test = testCases[i];
    console.log(`\nTest ${i + 1}: "${test.text}"`);
    console.log(`Expected: ${test.expected}`);
    
    try {
      const result = await analyzeSentiment(test.text);
      
      console.log(`✓ Result: ${result.sentiment}`);
      console.log(`  Confidence: ${result.confidence}%`);
      console.log(`  Sarcasm: ${result.sarcasm.detected ? 'Yes' : 'No'}`);
      console.log(`  Method: ${result.method}`);
      console.log(`  Reasoning: ${result.reasoning}`);
      
      passed++;
    } catch (err) {
      console.log(`✗ Error: ${err.message}`);
      failed++;
    }
    
    // Add delay between requests to avoid rate limiting
    if (i < testCases.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
  
  console.log('\n' + '='.repeat(80));
  console.log('📊 TEST RESULTS');
  console.log('='.repeat(80));
  console.log(`Total Tests: ${testCases.length}`);
  console.log(`✅ Completed: ${passed}`);
  console.log(`❌ Failed: ${failed}`);
  console.log('='.repeat(80));
  
  if (failed === 0) {
    console.log('\n🎉 All tests completed successfully!\n');
  } else {
    console.log('\n⚠️  Some tests failed. Check the API connection.\n');
  }
};

runTests().catch(err => {
  console.error('Test suite failed:', err);
  process.exit(1);
});
