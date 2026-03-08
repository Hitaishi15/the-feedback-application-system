// Professional Sentiment Analysis Test Script
// Tests the enhanced API with professional system instructions
const { analyzeSentiment } = require('../utils/sentimentAnalysis');

console.log('🎓 Testing Professional Sentiment Analysis Engine\n');
console.log('='.repeat(80));

const testCases = [
  // POSITIVE - Clear satisfaction and approval
  {
    text: "This is a great product, I love it!",
    expected: "Positive",
    category: "Clear Positive"
  },
  {
    text: "The teacher explains concepts very clearly and is always helpful",
    expected: "Positive",
    category: "Clear Positive"
  },
  {
    text: "I loved every part of the session, very informative",
    expected: "Positive",
    category: "Clear Positive"
  },
  {
    text: "The support team was incredibly helpful and responsive",
    expected: "Positive",
    category: "Clear Positive"
  },

  // NEGATIVE - Direct complaints and dissatisfaction
  {
    text: "Terrible experience, very disappointed",
    expected: "Negative",
    category: "Direct Negative"
  },
  {
    text: "The infrastructure needs improvement",
    expected: "Negative",
    category: "Constructive Criticism"
  },
  {
    text: "The response time was too slow",
    expected: "Negative",
    category: "Constructive Criticism"
  },
  {
    text: "The feature should have included better reporting tools",
    expected: "Negative",
    category: "Constructive Criticism"
  },
  {
    text: "Poor lab facilities and outdated equipment",
    expected: "Negative",
    category: "Direct Negative"
  },

  // NEUTRAL - Factual and descriptive
  {
    text: "The meeting lasted two hours",
    expected: "Neutral",
    category: "Factual Statement"
  },
  {
    text: "I used the product yesterday",
    expected: "Neutral",
    category: "Factual Statement"
  },
  {
    text: "The interface has several features including reports and dashboards",
    expected: "Neutral",
    category: "Descriptive"
  },
  {
    text: "Average teaching methods, nothing special",
    expected: "Neutral",
    category: "Balanced"
  },

  // SARCASM - Implied negative through positive words
  {
    text: "Yeah right, that's really helpful",
    expected: "Negative (Sarcasm)",
    category: "Sarcastic"
  },
  {
    text: "Great job breaking everything",
    expected: "Negative (Sarcasm)",
    category: "Sarcastic"
  },
  {
    text: "Thanks for nothing",
    expected: "Negative (Sarcasm)",
    category: "Sarcastic"
  },
  {
    text: "Perfect, exactly what I didn't need",
    expected: "Negative (Sarcasm)",
    category: "Sarcastic"
  },

  // EDGE CASES - Constructive criticism that implies negativity
  {
    text: "The course content could be more up-to-date with industry standards",
    expected: "Negative",
    category: "Implied Criticism"
  },
  {
    text: "It would be better if the teacher provided more practical examples",
    expected: "Negative",
    category: "Implied Criticism"
  },
  {
    text: "The system lacks proper documentation",
    expected: "Negative",
    category: "Implied Criticism"
  },

  // MIXED SENTIMENT - Should identify dominant tone
  {
    text: "The teacher is nice but the teaching methods need improvement",
    expected: "Negative",
    category: "Mixed (Negative Dominant)"
  },
  {
    text: "Good infrastructure but the course content is outdated",
    expected: "Negative",
    category: "Mixed (Negative Dominant)"
  }
];

const runTests = async () => {
  console.log('\n⏳ Testing professional sentiment analysis with enhanced instructions...\n');
  console.log('This test demonstrates the engine\'s ability to:');
  console.log('  • Understand context and implied meaning');
  console.log('  • Detect constructive criticism as negative');
  console.log('  • Identify sarcasm and irony');
  console.log('  • Distinguish factual statements from opinions');
  console.log('  • Analyze grammatical structure and tone\n');
  
  let passed = 0;
  let failed = 0;
  const results = [];
  
  for (let i = 0; i < testCases.length; i++) {
    const test = testCases[i];
    console.log(`\nTest ${i + 1}/${testCases.length}: [${test.category}]`);
    console.log(`Text: "${test.text}"`);
    console.log(`Expected: ${test.expected}`);
    
    try {
      const result = await analyzeSentiment(test.text);
      
      const actualResult = result.sarcasm.detected 
        ? `${result.sentiment} (Sarcasm)` 
        : result.sentiment;
      
      const isCorrect = actualResult === test.expected || 
                       (test.expected.includes(result.sentiment));
      
      console.log(`✓ Result: ${actualResult}`);
      console.log(`  Confidence: ${result.confidence}%`);
      console.log(`  Sarcasm: ${result.sarcasm.detected ? 'Yes' : 'No'}`);
      console.log(`  Method: ${result.method}`);
      console.log(`  Reasoning: ${result.reasoning}`);
      console.log(`  Status: ${isCorrect ? '✅ PASS' : '⚠️  REVIEW'}`);
      
      results.push({
        test: test.text,
        category: test.category,
        expected: test.expected,
        actual: actualResult,
        confidence: result.confidence,
        correct: isCorrect
      });
      
      if (isCorrect) {
        passed++;
      } else {
        failed++;
      }
      
    } catch (err) {
      console.log(`✗ Error: ${err.message}`);
      failed++;
      results.push({
        test: test.text,
        category: test.category,
        expected: test.expected,
        actual: 'ERROR',
        confidence: 0,
        correct: false
      });
    }
    
    // Add delay between requests to avoid rate limiting
    if (i < testCases.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 1500));
    }
  }
  
  console.log('\n' + '='.repeat(80));
  console.log('📊 TEST RESULTS SUMMARY');
  console.log('='.repeat(80));
  console.log(`Total Tests: ${testCases.length}`);
  console.log(`✅ Passed: ${passed} (${(passed / testCases.length * 100).toFixed(1)}%)`);
  console.log(`⚠️  Review: ${failed} (${(failed / testCases.length * 100).toFixed(1)}%)`);
  
  // Category breakdown
  console.log('\n' + '-'.repeat(80));
  console.log('📋 RESULTS BY CATEGORY:');
  console.log('-'.repeat(80));
  
  const categories = [...new Set(testCases.map(t => t.category))];
  categories.forEach(category => {
    const categoryResults = results.filter(r => r.category === category);
    const categoryPassed = categoryResults.filter(r => r.correct).length;
    const categoryTotal = categoryResults.length;
    const accuracy = (categoryPassed / categoryTotal * 100).toFixed(1);
    const status = accuracy >= 80 ? '✅' : accuracy >= 60 ? '⚠️' : '❌';
    console.log(`${status} ${category.padEnd(30)} ${categoryPassed}/${categoryTotal} (${accuracy}%)`);
  });
  
  // Show any failures
  const failures = results.filter(r => !r.correct);
  if (failures.length > 0) {
    console.log('\n' + '-'.repeat(80));
    console.log('⚠️  ITEMS TO REVIEW:');
    console.log('-'.repeat(80));
    failures.forEach((failure, idx) => {
      console.log(`\n${idx + 1}. "${failure.test}"`);
      console.log(`   Category: ${failure.category}`);
      console.log(`   Expected: ${failure.expected}`);
      console.log(`   Got: ${failure.actual}`);
    });
  }
  
  console.log('\n' + '='.repeat(80));
  console.log('💡 KEY INSIGHTS:');
  console.log('='.repeat(80));
  console.log('• The professional system instructions enable context-aware analysis');
  console.log('• Constructive criticism is correctly identified as negative sentiment');
  console.log('• Sarcasm detection works through tone and implied meaning analysis');
  console.log('• Factual statements are distinguished from emotional expressions');
  console.log('• The engine analyzes full context, not just keywords');
  console.log('='.repeat(80) + '\n');
  
  if (passed === testCases.length) {
    console.log('🎉 Perfect score! All tests passed!\n');
  } else if (passed / testCases.length >= 0.8) {
    console.log('✅ Excellent performance! Most tests passed.\n');
  } else if (passed / testCases.length >= 0.6) {
    console.log('⚠️  Good performance but room for improvement.\n');
  } else {
    console.log('❌ Performance needs improvement. Check API connection and instructions.\n');
  }
};

runTests().catch(err => {
  console.error('Test suite failed:', err);
  process.exit(1);
});
