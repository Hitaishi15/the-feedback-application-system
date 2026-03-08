// Test script for feedback submission error handling
// This script helps verify the fixes work correctly

const axios = require('axios');

const BASE_URL = 'http://localhost:5000';

// Test cases
const testCases = [
  {
    name: 'Valid Feedback Submission',
    data: {
      category: 'Faculty',
      semester: 3,
      feedbackText: 'The teacher explains concepts very clearly and is always helpful.',
      isAnonymous: false
    },
    expectedStatus: 200,
    description: 'Should submit successfully with sentiment analysis'
  },
  {
    name: 'Missing Required Field',
    data: {
      semester: 3,
      feedbackText: 'Test feedback',
      isAnonymous: false
    },
    expectedStatus: 400,
    description: 'Should fail with validation error for missing category'
  },
  {
    name: 'Short Feedback Text',
    data: {
      category: 'Faculty',
      semester: 3,
      feedbackText: 'Short',
      isAnonymous: false
    },
    expectedStatus: 400,
    description: 'Should fail validation for text too short (min 10 chars)'
  },
  {
    name: 'Anonymous Feedback',
    data: {
      category: 'Infrastructure',
      semester: 2,
      feedbackText: 'The lab facilities need improvement and better equipment.',
      isAnonymous: true
    },
    expectedStatus: 200,
    description: 'Should submit successfully as anonymous'
  },
  {
    name: 'Sarcastic Feedback',
    data: {
      category: 'Teaching Methods',
      semester: 4,
      feedbackText: 'Yeah right, that teaching method was really helpful.',
      isAnonymous: false
    },
    expectedStatus: 200,
    description: 'Should detect sarcasm and classify as negative'
  }
];

// Helper function to make authenticated request
async function makeRequest(testCase, authToken) {
  try {
    console.log(`\n${'='.repeat(80)}`);
    console.log(`Test: ${testCase.name}`);
    console.log(`Description: ${testCase.description}`);
    console.log(`Expected Status: ${testCase.expectedStatus}`);
    console.log('-'.repeat(80));
    
    const response = await axios.post(`${BASE_URL}/api/feedback`, testCase.data, {
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      },
      validateStatus: () => true // Don't throw on any status
    });
    
    console.log(`Actual Status: ${response.status}`);
    console.log(`Response:`, JSON.stringify(response.data, null, 2));
    
    if (response.status === testCase.expectedStatus) {
      console.log('✅ PASS - Status code matches expected');
    } else {
      console.log('❌ FAIL - Status code does not match expected');
    }
    
    // Additional checks for successful submissions
    if (response.status === 200) {
      if (response.data.sentiment) {
        console.log(`✓ Sentiment detected: ${response.data.sentiment}`);
      }
      if (response.data.feedbackId) {
        console.log(`✓ Feedback ID: ${response.data.feedbackId}`);
      }
      if (response.data.feedback?.sarcasmDetected) {
        console.log(`✓ Sarcasm detected: ${response.data.feedback.sarcasmDetected}`);
      }
    }
    
    return response;
  } catch (error) {
    console.log('❌ ERROR:', error.message);
    return null;
  }
}

// Main test runner
async function runTests() {
  console.log('🧪 Feedback Submission Error Handling Tests');
  console.log('='.repeat(80));
  console.log('\nIMPORTANT: This script requires:');
  console.log('1. Backend server running on http://localhost:5000');
  console.log('2. Valid authentication token');
  console.log('3. User with verified department');
  console.log('\nTo get an auth token:');
  console.log('1. Log in to the application');
  console.log('2. Open browser DevTools > Application > Local Storage');
  console.log('3. Copy the "token" value');
  console.log('4. Set it as AUTH_TOKEN environment variable or edit this script');
  console.log('='.repeat(80));
  
  // Get auth token from environment or prompt user
  const authToken = process.env.AUTH_TOKEN;
  
  if (!authToken) {
    console.log('\n❌ ERROR: No authentication token provided');
    console.log('Please set AUTH_TOKEN environment variable:');
    console.log('  export AUTH_TOKEN="your_token_here"');
    console.log('  node backend/scripts/test-feedback-submission.js');
    process.exit(1);
  }
  
  console.log('\n✓ Auth token found, starting tests...\n');
  
  let passed = 0;
  let failed = 0;
  
  for (const testCase of testCases) {
    const response = await makeRequest(testCase, authToken);
    
    if (response && response.status === testCase.expectedStatus) {
      passed++;
    } else {
      failed++;
    }
    
    // Wait between requests to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  
  console.log(`\n${'='.repeat(80)}`);
  console.log('📊 TEST SUMMARY');
  console.log('='.repeat(80));
  console.log(`Total Tests: ${testCases.length}`);
  console.log(`✅ Passed: ${passed}`);
  console.log(`❌ Failed: ${failed}`);
  console.log('='.repeat(80));
  
  if (failed === 0) {
    console.log('\n🎉 All tests passed!\n');
  } else {
    console.log('\n⚠️  Some tests failed. Review the output above.\n');
  }
}

// Rate limit test
async function testRateLimit(authToken) {
  console.log('\n🔄 Testing Rate Limit (20 submissions per hour)');
  console.log('='.repeat(80));
  console.log('This will submit 21 feedbacks to test the rate limiter...\n');
  
  const testData = {
    category: 'Faculty',
    semester: 1,
    feedbackText: 'Rate limit test feedback submission.',
    isAnonymous: false
  };
  
  let successCount = 0;
  let rateLimitHit = false;
  
  for (let i = 1; i <= 21; i++) {
    try {
      const response = await axios.post(`${BASE_URL}/api/feedback`, {
        ...testData,
        feedbackText: `Rate limit test feedback #${i}`
      }, {
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        },
        validateStatus: () => true
      });
      
      if (response.status === 200) {
        successCount++;
        console.log(`✓ Submission ${i}: Success`);
      } else if (response.status === 429) {
        rateLimitHit = true;
        console.log(`⚠️  Submission ${i}: Rate limit hit (expected)`);
        console.log(`   Message: ${response.data.message}`);
        break;
      } else {
        console.log(`❌ Submission ${i}: Unexpected status ${response.status}`);
      }
      
      // Small delay between requests
      await new Promise(resolve => setTimeout(resolve, 500));
    } catch (error) {
      console.log(`❌ Submission ${i}: Error - ${error.message}`);
    }
  }
  
  console.log('\n' + '='.repeat(80));
  console.log('Rate Limit Test Results:');
  console.log(`Successful submissions: ${successCount}`);
  console.log(`Rate limit hit: ${rateLimitHit ? 'Yes' : 'No'}`);
  
  if (successCount === 20 && rateLimitHit) {
    console.log('✅ Rate limit working correctly (20 allowed, 21st blocked)');
  } else {
    console.log('⚠️  Rate limit behavior unexpected');
  }
  console.log('='.repeat(80) + '\n');
}

// Run tests
if (require.main === module) {
  const args = process.argv.slice(2);
  
  if (args.includes('--rate-limit')) {
    const authToken = process.env.AUTH_TOKEN;
    if (!authToken) {
      console.log('❌ ERROR: No authentication token provided');
      console.log('Set AUTH_TOKEN environment variable');
      process.exit(1);
    }
    testRateLimit(authToken).catch(console.error);
  } else {
    runTests().catch(console.error);
  }
}

module.exports = { runTests, testRateLimit };
