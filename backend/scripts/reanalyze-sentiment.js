/**
 * Migration script to re-analyze sentiment for all existing feedback
 * Run this once after updating the sentiment analysis engine to fix
 * previously misclassified feedback (e.g., "not good but not bad" was Positive, now correctly Neutral)
 */

const path = require('path');
// Try multiple paths for .env
const envPaths = [
    path.join(__dirname, '..', '..', '.env'),
    path.join(__dirname, '..', '.env'),
];
for (const p of envPaths) {
    require('dotenv').config({ path: p });
    if (process.env.MONGODB_URI) break;
}
console.log('MONGODB_URI found:', !!process.env.MONGODB_URI);
const mongoose = require('mongoose');
const Feedback = require('../models/Feedback');
const { analyzeSentiment } = require('../utils/sentimentAnalysis');

async function reAnalyzeFeedback() {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB.');

        const feedbacks = await Feedback.find({});
        console.log(`Found ${feedbacks.length} feedback entries to re-analyze.\n`);

        let updated = 0;
        let unchanged = 0;
        const changes = [];

        for (const feedback of feedbacks) {
            const result = await analyzeSentiment(feedback.feedbackText);
            const newSentiment = result.sentiment;
            const oldSentiment = feedback.sentiment;

            if (oldSentiment !== newSentiment) {
                changes.push({
                    id: feedback._id,
                    text: feedback.feedbackText.substring(0, 60),
                    oldSentiment,
                    newSentiment,
                    reasoning: result.reasoning.substring(0, 80)
                });

                feedback.sentiment = newSentiment;
                feedback.sentimentScore = result.score;
                await feedback.save();
                updated++;
            } else {
                unchanged++;
            }
        }

        console.log('=== Re-analysis Complete ===');
        console.log(`Total: ${feedbacks.length}`);
        console.log(`Updated: ${updated}`);
        console.log(`Unchanged: ${unchanged}`);

        if (changes.length > 0) {
            console.log('\n=== Changes Made ===');
            changes.forEach(c => {
                console.log(`  "${c.text}..." : ${c.oldSentiment} → ${c.newSentiment}`);
                console.log(`    Reason: ${c.reasoning}`);
            });
        }

        await mongoose.disconnect();
        console.log('\nDone. Database disconnected.');
    } catch (err) {
        console.error('Error:', err);
        process.exit(1);
    }
}

reAnalyzeFeedback();
