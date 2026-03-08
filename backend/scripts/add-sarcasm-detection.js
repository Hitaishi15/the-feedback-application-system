// Script to add sarcasm detection to existing feedback
// Run this once to update all existing feedback with sarcasm analysis

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const Feedback = require('../models/Feedback');
const { analyzeSentiment } = require('../utils/sentimentAnalysis');

const addSarcasmDetection = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Get all feedback that doesn't have sarcasm detection yet
    const feedbacks = await Feedback.find({
      $or: [
        { sarcasmDetected: { $exists: false } },
        { sarcasmDetected: null }
      ]
    });

    console.log(`📊 Found ${feedbacks.length} feedback items to analyze`);

    let updated = 0;
    let errors = 0;

    for (const feedback of feedbacks) {
      try {
        console.log(`\n🔍 Analyzing feedback ${feedback._id}...`);
        console.log(`   Text: "${feedback.feedbackText.substring(0, 50)}..."`);
        console.log(`   Current sentiment: ${feedback.sentiment}`);

        // Re-analyze the feedback
        const result = await analyzeSentiment(feedback.feedbackText);

        // Update the feedback with sarcasm data
        feedback.sarcasmDetected = result.sarcasm?.detected || false;
        feedback.sarcasmConfidence = result.sarcasm?.confidence || 0;
        feedback.sarcasmPatterns = result.sarcasm?.patterns || [];
        
        // Also update sentiment if it changed due to sarcasm detection
        feedback.sentiment = result.sentiment;
        feedback.sentimentScore = result.score;

        await feedback.save();

        if (feedback.sarcasmDetected) {
          console.log(`   ✅ SARCASM DETECTED! Confidence: ${feedback.sarcasmConfidence}%`);
          console.log(`   Patterns: ${feedback.sarcasmPatterns.join(', ')}`);
          console.log(`   Updated sentiment: ${feedback.sentiment}`);
        } else {
          console.log(`   ℹ️  No sarcasm detected`);
        }

        updated++;
      } catch (err) {
        console.error(`   ❌ Error analyzing feedback ${feedback._id}:`, err.message);
        errors++;
      }
    }

    console.log('\n' + '='.repeat(60));
    console.log(`✅ Migration complete!`);
    console.log(`   Updated: ${updated} feedback items`);
    console.log(`   Errors: ${errors}`);
    console.log(`   Sarcasm detected in: ${feedbacks.filter(f => f.sarcasmDetected).length} items`);
    console.log('='.repeat(60));

    await mongoose.connection.close();
    console.log('✅ Database connection closed');
    process.exit(0);
  } catch (err) {
    console.error('❌ Migration failed:', err);
    process.exit(1);
  }
};

// Run the migration
addSarcasmDetection();
