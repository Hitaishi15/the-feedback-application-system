// Test Content Moderation System
// Tests AUTO_CLEAR vs ALLOW decisions

const { moderateContent } = require('../utils/contentFilter');

console.log('='.repeat(80));
console.log('CONTENT MODERATION SYSTEM TEST');
console.log('='.repeat(80));
console.log();

// Test cases
const testCases = [
  // Should be AUTO_CLEAR - Profanity
  {
    text: "This fucking system is broken",
    expected: "AUTO_CLEAR"
  },
  {
    text: "What the fuck is wrong with this shit",
    expected: "AUTO_CLEAR"
  },
  {
    text: "This is bullshit and you know it",
    expected: "AUTO_CLEAR"
  },
  
  // Should be AUTO_CLEAR - Insults
  {
    text: "You are an idiot for making this",
    expected: "AUTO_CLEAR"
  },
  {
    text: "This is garbage and useless",
    expected: "AUTO_CLEAR"
  },
  {
    text: "What a piece of shit system",
    expected: "AUTO_CLEAR"
  },
  {
    text: "The developers are morons",
    expected: "AUTO_CLEAR"
  },
  
  // Should be AUTO_CLEAR - Aggressive language
  {
    text: "This is fucking ridiculous",
    expected: "AUTO_CLEAR"
  },
  {
    text: "THIS SYSTEM IS FUCKING BROKEN",
    expected: "AUTO_CLEAR"
  },
  {
    text: "Go to hell with this useless crap",
    expected: "AUTO_CLEAR"
  },
  
  // Should be AUTO_CLEAR - Multiple issues
  {
    text: "This fucking piece of shit doesn't work you idiots",
    expected: "AUTO_CLEAR"
  },
  
  // Should be ALLOW - Constructive criticism
  {
    text: "The system needs improvement in several areas",
    expected: "ALLOW"
  },
  {
    text: "I'm disappointed with the performance",
    expected: "ALLOW"
  },
  {
    text: "This feature doesn't work as expected",
    expected: "ALLOW"
  },
  {
    text: "The interface is confusing and hard to navigate",
    expected: "ALLOW"
  },
  {
    text: "I expected better quality from this product",
    expected: "ALLOW"
  },
  
  // Should be ALLOW - Neutral feedback
  {
    text: "The system has some good features but needs work",
    expected: "ALLOW"
  },
  {
    text: "I used this yesterday and found it okay",
    expected: "ALLOW"
  },
  
  // Should be ALLOW - Positive feedback
  {
    text: "Great system, very helpful",
    expected: "ALLOW"
  },
  {
    text: "I love the new features",
    expected: "ALLOW"
  }
];

let passed = 0;
let failed = 0;

testCases.forEach((testCase, index) => {
  const result = moderateContent(testCase.text);
  const success = result.decision === testCase.expected;
  
  if (success) {
    passed++;
  } else {
    failed++;
  }
  
  console.log(`Test ${index + 1}: ${success ? '✓ PASS' : '✗ FAIL'}`);
  console.log(`Text: "${testCase.text}"`);
  console.log(`Expected: ${testCase.expected}`);
  console.log(`Got: ${result.decision}`);
  
  if (result.decision === 'AUTO_CLEAR') {
    console.log(`Reason: ${result.reason}`);
    console.log(`Severity: ${result.severity}`);
    if (result.details.profanity?.length > 0) {
      console.log(`Profanity found: ${result.details.profanity.join(', ')}`);
    }
    if (result.details.insults?.length > 0) {
      console.log(`Insults found: ${result.details.insults.join(', ')}`);
    }
    if (result.details.aggressivePatterns?.length > 0) {
      console.log(`Aggressive patterns: ${result.details.aggressivePatterns.join(', ')}`);
    }
  }
  
  console.log('-'.repeat(80));
  console.log();
});

console.log('='.repeat(80));
console.log('TEST SUMMARY');
console.log('='.repeat(80));
console.log(`Total tests: ${testCases.length}`);
console.log(`Passed: ${passed} (${Math.round(passed/testCases.length*100)}%)`);
console.log(`Failed: ${failed} (${Math.round(failed/testCases.length*100)}%)`);
console.log('='.repeat(80));

process.exit(failed > 0 ? 1 : 0);
