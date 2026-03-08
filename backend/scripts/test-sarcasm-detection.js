// Comprehensive Sarcasm Detection Test Script
// Tests 100+ feedback samples and evaluates accuracy

const { analyzeSentiment } = require('../utils/sentimentAnalysis');

// Test dataset with expected results
const testFeedbacks = [
  // SARCASTIC POSITIVE (should detect sarcasm and flip to Negative)
  { text: "Oh wow so amazing teacher", expected: { sentiment: 'Negative', sarcasm: true }, category: 'exaggeration' },
  { text: "Absolutely love how boring the lectures are", expected: { sentiment: 'Negative', sarcasm: true }, category: 'contradiction' },
  { text: "Just perfect, exactly what I didn't need", expected: { sentiment: 'Negative', sarcasm: true }, category: 'exaggeration' },
  { text: "Thanks for wasting my time", expected: { sentiment: 'Negative', sarcasm: true }, category: 'contradiction' },
  { text: "Best waste of my semester", expected: { sentiment: 'Negative', sarcasm: true }, category: 'contradiction' },
  { text: "So helpful, I learned absolutely nothing", expected: { sentiment: 'Negative', sarcasm: true }, category: 'exaggeration' },
  { text: "What a great way to confuse students", expected: { sentiment: 'Negative', sarcasm: true }, category: 'exaggeration' },
  { text: "Oh really great teaching methods", expected: { sentiment: 'Negative', sarcasm: true }, category: 'exaggeration' },
  { text: "Wow such fantastic infrastructure", expected: { sentiment: 'Negative', sarcasm: true }, category: 'exaggeration' },
  { text: "Totally love the outdated curriculum", expected: { sentiment: 'Negative', sarcasm: true }, category: 'exaggeration' },
  { text: "The 'modern' facilities are amazing", expected: { sentiment: 'Negative', sarcasm: true }, category: 'airQuotes' },
  { text: "So-called great teaching", expected: { sentiment: 'Negative', sarcasm: true }, category: 'airQuotes' },
  { text: "Who needs proper explanations anyway?", expected: { sentiment: 'Negative', sarcasm: true }, category: 'rhetoricalQuestions' },
  { text: "What could possibly go wrong with this approach?", expected: { sentiment: 'Negative', sarcasm: true }, category: 'rhetoricalQuestions' },
  { text: "Isn't that just wonderful?", expected: { sentiment: 'Negative', sarcasm: true }, category: 'rhetoricalQuestions' },
  { text: "Best teacher ever in my entire life", expected: { sentiment: 'Negative', sarcasm: true }, category: 'hyperbole' },
  { text: "Worst experience of all time", expected: { sentiment: 'Negative', sarcasm: true }, category: 'hyperbole' },
  { text: "At least the chairs are comfortable", expected: { sentiment: 'Negative', sarcasm: true }, category: 'backhandedCompliments' },
  { text: "Well that's one way to teach", expected: { sentiment: 'Negative', sarcasm: true }, category: 'backhandedCompliments' },
  { text: "Interesting choice of teaching methods", expected: { sentiment: 'Negative', sarcasm: true }, category: 'backhandedCompliments' },
  { text: "Great class... if you enjoy sleeping", expected: { sentiment: 'Negative', sarcasm: true }, category: 'trailing_ellipsis' },
  { text: "Perfect...", expected: { sentiment: 'Negative', sarcasm: true }, category: 'trailing_ellipsis' },
  { text: "Oh wow so very helpful indeed", expected: { sentiment: 'Negative', sarcasm: true }, category: 'exaggeration' },
  { text: "Absolutely brilliant way to waste time", expected: { sentiment: 'Negative', sarcasm: true }, category: 'exaggeration' },
  { text: "Definitely the best decision I ever made", expected: { sentiment: 'Negative', sarcasm: true }, category: 'hyperbole' },

  // GENUINE POSITIVE (should NOT detect sarcasm)
  { text: "The teacher is very helpful and explains concepts clearly", expected: { sentiment: 'Positive', sarcasm: false }, category: 'genuine_positive' },
  { text: "Great teaching methods, I learned a lot", expected: { sentiment: 'Positive', sarcasm: false }, category: 'genuine_positive' },
  { text: "Excellent infrastructure and modern facilities", expected: { sentiment: 'Positive', sarcasm: false }, category: 'genuine_positive' },
  { text: "The faculty is knowledgeable and supportive", expected: { sentiment: 'Positive', sarcasm: false }, category: 'genuine_positive' },
  { text: "I really appreciate the practical approach to teaching", expected: { sentiment: 'Positive', sarcasm: false }, category: 'genuine_positive' },
  { text: "The lab equipment is up to date and well maintained", expected: { sentiment: 'Positive', sarcasm: false }, category: 'genuine_positive' },
  { text: "Good subject coverage with relevant examples", expected: { sentiment: 'Positive', sarcasm: false }, category: 'genuine_positive' },
  { text: "The professor is always available for doubts", expected: { sentiment: 'Positive', sarcasm: false }, category: 'genuine_positive' },
  { text: "Interactive sessions make learning enjoyable", expected: { sentiment: 'Positive', sarcasm: false }, category: 'genuine_positive' },
  { text: "Well organized course structure", expected: { sentiment: 'Positive', sarcasm: false }, category: 'genuine_positive' },
  { text: "The teaching style is engaging and effective", expected: { sentiment: 'Positive', sarcasm: false }, category: 'genuine_positive' },
  { text: "Great library resources and study materials", expected: { sentiment: 'Positive', sarcasm: false }, category: 'genuine_positive' },
  { text: "Helpful staff and good administrative support", expected: { sentiment: 'Positive', sarcasm: false }, category: 'genuine_positive' },
  { text: "The campus events are well organized", expected: { sentiment: 'Positive', sarcasm: false }, category: 'genuine_positive' },
  { text: "Good placement support and career guidance", expected: { sentiment: 'Positive', sarcasm: false }, category: 'genuine_positive' },
  { text: "The curriculum is relevant to industry needs", expected: { sentiment: 'Positive', sarcasm: false }, category: 'genuine_positive' },
  { text: "Professors encourage critical thinking", expected: { sentiment: 'Positive', sarcasm: false }, category: 'genuine_positive' },
  { text: "Clean and comfortable classrooms", expected: { sentiment: 'Positive', sarcasm: false }, category: 'genuine_positive' },
  { text: "Good balance between theory and practical", expected: { sentiment: 'Positive', sarcasm: false }, category: 'genuine_positive' },
  { text: "The faculty is approachable and friendly", expected: { sentiment: 'Positive', sarcasm: false }, category: 'genuine_positive' },

  // GENUINE NEGATIVE (should NOT detect sarcasm, stay Negative)
  { text: "The teacher doesn't explain properly", expected: { sentiment: 'Negative', sarcasm: false }, category: 'genuine_negative' },
  { text: "Poor infrastructure and outdated equipment", expected: { sentiment: 'Negative', sarcasm: false }, category: 'genuine_negative' },
  { text: "The lectures are boring and monotonous", expected: { sentiment: 'Negative', sarcasm: false }, category: 'genuine_negative' },
  { text: "Not enough practical sessions", expected: { sentiment: 'Negative', sarcasm: false }, category: 'genuine_negative' },
  { text: "The syllabus is outdated", expected: { sentiment: 'Negative', sarcasm: false }, category: 'genuine_negative' },
  { text: "Faculty is often unavailable for doubts", expected: { sentiment: 'Negative', sarcasm: false }, category: 'genuine_negative' },
  { text: "Terrible teaching methods", expected: { sentiment: 'Negative', sarcasm: false }, category: 'genuine_negative' },
  { text: "The classroom is too crowded", expected: { sentiment: 'Negative', sarcasm: false }, category: 'genuine_negative' },
  { text: "Poor lab facilities", expected: { sentiment: 'Negative', sarcasm: false }, category: 'genuine_negative' },
  { text: "The teacher is rude and unhelpful", expected: { sentiment: 'Negative', sarcasm: false }, category: 'genuine_negative' },
  { text: "Assignments are not relevant to the subject", expected: { sentiment: 'Negative', sarcasm: false }, category: 'genuine_negative' },
  { text: "No proper guidance for projects", expected: { sentiment: 'Negative', sarcasm: false }, category: 'genuine_negative' },
  { text: "The pace of teaching is too fast", expected: { sentiment: 'Negative', sarcasm: false }, category: 'genuine_negative' },
  { text: "Lack of proper study materials", expected: { sentiment: 'Negative', sarcasm: false }, category: 'genuine_negative' },
  { text: "The exams are unfairly difficult", expected: { sentiment: 'Negative', sarcasm: false }, category: 'genuine_negative' },
  { text: "Poor administrative support", expected: { sentiment: 'Negative', sarcasm: false }, category: 'genuine_negative' },
  { text: "The library needs more books", expected: { sentiment: 'Negative', sarcasm: false }, category: 'genuine_negative' },
  { text: "Wifi connectivity is very poor", expected: { sentiment: 'Negative', sarcasm: false }, category: 'genuine_negative' },
  { text: "Not enough focus on practical skills", expected: { sentiment: 'Negative', sarcasm: false }, category: 'genuine_negative' },
  { text: "The teacher doesn't respond to emails", expected: { sentiment: 'Negative', sarcasm: false }, category: 'genuine_negative' },

  // NEUTRAL (should stay Neutral)
  { text: "The class is okay, nothing special", expected: { sentiment: 'Neutral', sarcasm: false }, category: 'neutral' },
  { text: "Average teaching methods", expected: { sentiment: 'Neutral', sarcasm: false }, category: 'neutral' },
  { text: "The infrastructure is adequate", expected: { sentiment: 'Neutral', sarcasm: false }, category: 'neutral' },
  { text: "It's fine, could be better", expected: { sentiment: 'Neutral', sarcasm: false }, category: 'neutral' },
  { text: "Neither good nor bad", expected: { sentiment: 'Neutral', sarcasm: false }, category: 'neutral' },
  { text: "The subject is moderately interesting", expected: { sentiment: 'Neutral', sarcasm: false }, category: 'neutral' },
  { text: "Standard teaching approach", expected: { sentiment: 'Neutral', sarcasm: false }, category: 'neutral' },
  { text: "The facilities are acceptable", expected: { sentiment: 'Neutral', sarcasm: false }, category: 'neutral' },
  { text: "Nothing to complain about", expected: { sentiment: 'Neutral', sarcasm: false }, category: 'neutral' },
  { text: "It's alright", expected: { sentiment: 'Neutral', sarcasm: false }, category: 'neutral' },

  // MIXED SENTIMENT WITH SARCASM
  { text: "The teacher is nice but oh wow such amazing teaching skills", expected: { sentiment: 'Negative', sarcasm: true }, category: 'mixed_sarcastic' },
  { text: "Good infrastructure but thanks for the terrible teaching", expected: { sentiment: 'Negative', sarcasm: true }, category: 'mixed_sarcastic' },
  { text: "The subject is interesting but who needs proper explanations?", expected: { sentiment: 'Negative', sarcasm: true }, category: 'mixed_sarcastic' },

  // EDGE CASES
  { text: "Great!", expected: { sentiment: 'Positive', sarcasm: false }, category: 'short_positive' },
  { text: "Terrible!", expected: { sentiment: 'Negative', sarcasm: false }, category: 'short_negative' },
  { text: "Great...", expected: { sentiment: 'Negative', sarcasm: true }, category: 'short_sarcastic' },
  { text: "Oh great", expected: { sentiment: 'Negative', sarcasm: true }, category: 'short_sarcastic' },
  { text: "Wow", expected: { sentiment: 'Neutral', sarcasm: false }, category: 'ambiguous' },
  
  // ADDITIONAL SARCASTIC SAMPLES
  { text: "Yeah right, like that's going to help", expected: { sentiment: 'Negative', sarcasm: true }, category: 'sarcastic_agreement' },
  { text: "Sure, because that makes total sense", expected: { sentiment: 'Negative', sarcasm: true }, category: 'sarcastic_agreement' },
  { text: "Oh absolutely, couldn't be better", expected: { sentiment: 'Negative', sarcasm: true }, category: 'exaggeration' },
  { text: "Fantastic way to confuse everyone", expected: { sentiment: 'Negative', sarcasm: true }, category: 'exaggeration' },
  { text: "Love how the teacher never shows up on time", expected: { sentiment: 'Negative', sarcasm: true }, category: 'contradiction' },
  { text: "Great job making everything complicated", expected: { sentiment: 'Negative', sarcasm: true }, category: 'contradiction' },
  { text: "Wonderful experience, learned nothing", expected: { sentiment: 'Negative', sarcasm: true }, category: 'contradiction' },
  { text: "Amazing how unprepared the teacher always is", expected: { sentiment: 'Negative', sarcasm: true }, category: 'exaggeration' },
  { text: "Perfect example of how not to teach", expected: { sentiment: 'Negative', sarcasm: true }, category: 'exaggeration' },
  { text: "Brilliant strategy to waste everyone's time", expected: { sentiment: 'Negative', sarcasm: true }, category: 'exaggeration' },
  
  // MORE GENUINE POSITIVE
  { text: "The teacher makes complex topics easy to understand", expected: { sentiment: 'Positive', sarcasm: false }, category: 'genuine_positive' },
  { text: "Really enjoyed the practical sessions", expected: { sentiment: 'Positive', sarcasm: false }, category: 'genuine_positive' },
  { text: "The course content is well structured and relevant", expected: { sentiment: 'Positive', sarcasm: false }, category: 'genuine_positive' },
  { text: "Excellent use of real world examples", expected: { sentiment: 'Positive', sarcasm: false }, category: 'genuine_positive' },
  { text: "The professor is passionate about the subject", expected: { sentiment: 'Positive', sarcasm: false }, category: 'genuine_positive' },
  { text: "Good feedback on assignments", expected: { sentiment: 'Positive', sarcasm: false }, category: 'genuine_positive' },
  { text: "The teaching pace is just right", expected: { sentiment: 'Positive', sarcasm: false }, category: 'genuine_positive' },
  { text: "Helpful teaching assistants", expected: { sentiment: 'Positive', sarcasm: false }, category: 'genuine_positive' },
  { text: "The lab sessions are very productive", expected: { sentiment: 'Positive', sarcasm: false }, category: 'genuine_positive' },
  { text: "Good variety in teaching methods", expected: { sentiment: 'Positive', sarcasm: false }, category: 'genuine_positive' },
];

// Statistics tracking
const stats = {
  total: 0,
  correct: 0,
  incorrect: 0,
  sarcasmDetected: 0,
  sarcasmMissed: 0,
  falsePositives: 0,
  sentimentCorrect: 0,
  sentimentIncorrect: 0,
  byCategory: {}
};

const errors = [];

// Run tests
const runTests = async () => {
  console.log('🧪 Starting Sarcasm Detection Test Suite');
  console.log('=' .repeat(80));
  console.log(`Testing ${testFeedbacks.length} feedback samples...`);
  console.log('⏳ Loading AI model (this may take 1-2 minutes on first run)...\n');

  let processed = 0;
  const progressInterval = setInterval(() => {
    if (processed < testFeedbacks.length) {
      const percent = ((processed / testFeedbacks.length) * 100).toFixed(0);
      process.stdout.write(`\r⏳ Progress: ${processed}/${testFeedbacks.length} (${percent}%)`);
    }
  }, 500);

  for (const test of testFeedbacks) {
    stats.total++;
    
    try {
      const result = await analyzeSentiment(test.text);
      
      const sarcasmDetected = result.sarcasm?.detected || false;
      const sentiment = result.sentiment;
      
      // Check sarcasm detection
      const sarcasmCorrect = sarcasmDetected === test.expected.sarcasm;
      const sentimentCorrect = sentiment === test.expected.sentiment;
      
      if (sarcasmCorrect && sentimentCorrect) {
        stats.correct++;
        stats.sentimentCorrect++;
      } else {
        stats.incorrect++;
        
        errors.push({
          text: test.text,
          category: test.category,
          expected: test.expected,
          actual: { sentiment, sarcasm: sarcasmDetected, confidence: result.sarcasm?.confidence || 0 },
          patterns: result.sarcasm?.patterns || []
        });
      }
      
      // Track sarcasm detection accuracy
      if (test.expected.sarcasm) {
        if (sarcasmDetected) {
          stats.sarcasmDetected++;
        } else {
          stats.sarcasmMissed++;
        }
      } else {
        if (sarcasmDetected) {
          stats.falsePositives++;
        }
      }
      
      // Track by category
      if (!stats.byCategory[test.category]) {
        stats.byCategory[test.category] = { total: 0, correct: 0, incorrect: 0 };
      }
      stats.byCategory[test.category].total++;
      if (sarcasmCorrect && sentimentCorrect) {
        stats.byCategory[test.category].correct++;
      } else {
        stats.byCategory[test.category].incorrect++;
      }
      
      processed++;
      
    } catch (err) {
      console.error(`\n❌ Error testing: "${test.text}"`, err.message);
      stats.incorrect++;
      processed++;
    }
  }
  
  clearInterval(progressInterval);
  process.stdout.write(`\r✅ Progress: ${processed}/${testFeedbacks.length} (100%)\n`);
  
  // Print results
  console.log('\n' + '='.repeat(80));
  console.log('📊 TEST RESULTS');
  console.log('='.repeat(80));
  console.log(`Total Tests: ${stats.total}`);
  console.log(`✅ Correct: ${stats.correct} (${(stats.correct / stats.total * 100).toFixed(1)}%)`);
  console.log(`❌ Incorrect: ${stats.incorrect} (${(stats.incorrect / stats.total * 100).toFixed(1)}%)`);
  console.log('');
  console.log('Sarcasm Detection:');
  console.log(`  ✅ Correctly Detected: ${stats.sarcasmDetected}`);
  console.log(`  ❌ Missed: ${stats.sarcasmMissed}`);
  console.log(`  ⚠️  False Positives: ${stats.falsePositives}`);
  
  const totalSarcastic = testFeedbacks.filter(t => t.expected.sarcasm).length;
  const sarcasmAccuracy = (stats.sarcasmDetected / totalSarcastic * 100).toFixed(1);
  console.log(`  📈 Sarcasm Detection Rate: ${sarcasmAccuracy}%`);
  
  console.log('\n' + '-'.repeat(80));
  console.log('📋 ACCURACY BY CATEGORY:');
  console.log('-'.repeat(80));
  
  Object.keys(stats.byCategory).sort().forEach(category => {
    const cat = stats.byCategory[category];
    const accuracy = (cat.correct / cat.total * 100).toFixed(1);
    const status = accuracy >= 80 ? '✅' : accuracy >= 60 ? '⚠️' : '❌';
    console.log(`${status} ${category.padEnd(30)} ${cat.correct}/${cat.total} (${accuracy}%)`);
  });
  
  // Show errors
  if (errors.length > 0) {
    console.log('\n' + '='.repeat(80));
    console.log('❌ ERRORS AND MISCLASSIFICATIONS:');
    console.log('='.repeat(80));
    
    errors.slice(0, 20).forEach((err, idx) => {
      console.log(`\n${idx + 1}. "${err.text}"`);
      console.log(`   Category: ${err.category}`);
      console.log(`   Expected: ${err.expected.sentiment} (Sarcasm: ${err.expected.sarcasm})`);
      console.log(`   Actual:   ${err.actual.sentiment} (Sarcasm: ${err.actual.sarcasm}, Confidence: ${err.actual.confidence}%)`);
      if (err.patterns.length > 0) {
        console.log(`   Patterns: ${err.patterns.join(', ')}`);
      }
    });
    
    if (errors.length > 20) {
      console.log(`\n... and ${errors.length - 20} more errors`);
    }
  }
  
  console.log('\n' + '='.repeat(80));
  console.log('💡 RECOMMENDATIONS:');
  console.log('='.repeat(80));
  
  if (stats.sarcasmMissed > 5) {
    console.log('⚠️  High number of missed sarcasm cases. Consider:');
    console.log('   - Adding more sarcasm patterns');
    console.log('   - Lowering the confidence threshold');
    console.log('   - Using a dedicated sarcasm detection ML model');
  }
  
  if (stats.falsePositives > 5) {
    console.log('⚠️  High number of false positives. Consider:');
    console.log('   - Making patterns more specific');
    console.log('   - Increasing the confidence threshold');
    console.log('   - Adding context-aware detection');
  }
  
  const overallAccuracy = (stats.correct / stats.total * 100);
  if (overallAccuracy >= 85) {
    console.log('✅ Excellent accuracy! The sarcasm detection is working well.');
  } else if (overallAccuracy >= 70) {
    console.log('⚠️  Good accuracy but room for improvement.');
  } else {
    console.log('❌ Low accuracy. Significant improvements needed.');
  }
  
  console.log('\n' + '='.repeat(80));
};

// Run the tests
runTests().catch(err => {
  console.error('Test suite failed:', err);
  process.exit(1);
});
