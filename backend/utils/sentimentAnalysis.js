// Hybrid Sentiment Analysis Engine with Fallback
// Primary: External API (Keymorph) for fast, professional analysis
// Fallback: Hugging Face RoBERTa Transformer for reliability
// API: https://keymorph.zeabur.app/v1/d35e49e2c3958d53

const axios = require('axios');

// API Configuration
const SENTIMENT_API_URL = 'https://keymorph.zeabur.app/v1/d35e49e2c3958d53';
const SENTIMENT_API_HEADERS = {
  'Content-Type': 'application/json'
};

// Transformer Model State
let transformerPipeline = null;
let transformerReady = false;
let transformerLoading = false;
let transformerLoadError = null;

// Professional System Instructions for Sentiment Analysis
const SYSTEM_INSTRUCTIONS = `You are a professional sentiment analysis engine with deep expertise in computational linguistics, natural language understanding, and affective computing.

Your task is to perform a precise sentiment classification of user-submitted feedback text. You must analyze the full context, tone, word choice, grammatical structure, and implied meaning — not just surface-level keywords.

Classification Categories:

positive - The text conveys satisfaction, approval, praise, gratitude, enthusiasm, or a favorable experience. The overall emotional tone is constructive, appreciative, and affirming. Examples: "Great product!", "I loved every part of the session.", "The support team was incredibly helpful."

negative - The text conveys dissatisfaction, frustration, disappointment, criticism, or an unfavorable experience. The overall tone indicates that expectations were not met or that something could have been improved. This includes:
- Direct complaints or expressions of displeasure.
- Statements highlighting problems, defects, or poor performance.
- Constructive criticism or suggestions that imply something was insufficient, lacking, or below expectations (e.g., "The feature should have included better reporting tools.", "The response time was too slow.").

neutral - The text conveys neither clear satisfaction nor dissatisfaction. It is primarily factual, descriptive, informational, or balanced without strong emotional tone. The statement may simply describe an experience, provide information, or include both mild positive and negative elements without a dominant sentiment. Examples: "The meeting lasted two hours.", "I used the product yesterday.", "The interface has several features including reports and dashboards."

IMPORTANT: Reply with ONLY ONE WORD: positive, negative, neutral, or sarcasm (if sarcastic tone detected).`;

// Load Hugging Face Transformer Model (lazy loading)
const loadTransformerModel = async () => {
  if (transformerReady || transformerLoading) return transformerReady;
  
  transformerLoading = true;
  console.log('⏳ Loading Hugging Face RoBERTa Transformer model (fallback)...');
  
  try {
    const { pipeline } = await import('@xenova/transformers');
    transformerPipeline = await pipeline(
      'sentiment-analysis',
      'Xenova/twitter-roberta-base-sentiment-latest'
    );
    transformerReady = true;
    transformerLoadError = null;
    console.log('✅ Transformer model loaded successfully (fallback ready)');
    return true;
  } catch (err) {
    console.error('❌ Failed to load transformer model:', err.message);
    transformerLoadError = err.message;
    transformerReady = false;
    return false;
  } finally {
    transformerLoading = false;
  }
};

// Analyze sentiment using Transformer Model (Fallback)
const analyzeWithTransformer = async (text) => {
  try {
    // Ensure model is loaded
    if (!transformerReady) {
      const loaded = await loadTransformerModel();
      if (!loaded) {
        throw new Error('Transformer model failed to load');
      }
    }

    // Wait for model to be ready (with timeout)
    let waited = 0;
    while (transformerLoading && waited < 60000) {
      await new Promise(r => setTimeout(r, 500));
      waited += 500;
    }

    if (!transformerReady) {
      throw new Error('Transformer model not ready');
    }

    // Analyze with transformer
    const result = await transformerPipeline(text, { topk: 3 });

    // Map transformer labels to our format
    const labelMap = {
      'positive': 'Positive',
      'negative': 'Negative',
      'neutral': 'Neutral',
      'POSITIVE': 'Positive',
      'NEGATIVE': 'Negative',
      'NEUTRAL': 'Neutral',
      'LABEL_0': 'Negative',
      'LABEL_1': 'Neutral',
      'LABEL_2': 'Positive'
    };

    const topResult = result[0];
    const sentiment = labelMap[topResult.label] || 'Neutral';
    const confidence = Math.round(topResult.score * 100);

    // Check for sarcasm patterns (simple detection for transformer fallback)
    const sarcasmCheck = detectSarcasmPatterns(text);

    return formatResult(
      text,
      sarcasmCheck.isSarcastic ? 'Negative' : sentiment,
      confidence,
      `Transformer model analysis: ${sentiment}${sarcasmCheck.isSarcastic ? ' (sarcasm detected)' : ''}`,
      sarcasmCheck.isSarcastic,
      'transformer'
    );

  } catch (err) {
    console.error('Transformer analysis error:', err.message);
    throw err;
  }
};

// Simple sarcasm pattern detection for transformer fallback
const detectSarcasmPatterns = (text) => {
  const lower = text.toLowerCase();
  
  // Direct sarcasm phrases
  const sarcasmPhrases = [
    'yeah right', 'thanks for nothing', 'just perfect',
    'what a surprise', 'good job breaking', 'oh great',
    'how wonderful', 'brilliant idea'
  ];

  for (const phrase of sarcasmPhrases) {
    if (lower.includes(phrase)) {
      return { isSarcastic: true, confidence: 85 };
    }
  }

  // Positive + negative contradiction
  const positiveWords = ['great', 'amazing', 'perfect', 'excellent', 'wonderful', 'fantastic', 'love', 'best'];
  const negativeWords = ['broken', 'failed', 'error', 'bug', 'crash', 'slow', 'terrible', 'awful', 'worst'];

  const hasPositive = positiveWords.some(w => lower.includes(w));
  const hasNegative = negativeWords.some(w => lower.includes(w));

  if (hasPositive && hasNegative) {
    return { isSarcastic: true, confidence: 75 };
  }

  return { isSarcastic: false, confidence: 0 };
};

// Main sentiment analysis function with automatic fallback
const analyzeSentiment = async (text, retryCount = 0) => {
  const MAX_RETRIES = 2;
  
  if (!text || text.trim().length === 0) {
    return formatResult(text, 'Neutral', 0, 'Empty text', false, 'none');
  }

  try {
    // Try primary API first
    const response = await axios.post(SENTIMENT_API_URL, {
      model: 'gemini-2.5-flash',
      prompt: `${SYSTEM_INSTRUCTIONS}\n\nAnalyze this feedback text:\n"${text}"\n\nYour classification:`
    }, {
      headers: SENTIMENT_API_HEADERS,
      timeout: 20000
    });

    // Extract sentiment from response
    const sentimentText = response.data.text?.toLowerCase().trim();
    
    let sentiment = 'Neutral';
    let sarcasmDetected = false;
    let confidence = 90;

    // Map API response to our sentiment format
    if (sentimentText === 'positive') {
      sentiment = 'Positive';
    } else if (sentimentText === 'negative') {
      sentiment = 'Negative';
    } else if (sentimentText === 'neutral') {
      sentiment = 'Neutral';
    } else if (sentimentText === 'sarcasm') {
      sentiment = 'Negative';
      sarcasmDetected = true;
      confidence = 92;
    } else {
      sentiment = 'Neutral';
      confidence = 50;
    }

    return formatResult(
      text, 
      sentiment, 
      confidence, 
      `Professional sentiment analysis: ${sentimentText}${sarcasmDetected ? ' (sarcasm detected)' : ''}`,
      sarcasmDetected,
      'external-api'
    );

  } catch (err) {
    console.error(`Sentiment API error (attempt ${retryCount + 1}/${MAX_RETRIES + 1}):`, err.message);
    
    // Retry logic for transient errors
    if (retryCount < MAX_RETRIES && (err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT' || err.response?.status >= 500)) {
      console.log(`Retrying sentiment analysis... (attempt ${retryCount + 2}/${MAX_RETRIES + 1})`);
      await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1)));
      return analyzeSentiment(text, retryCount + 1);
    }
    
    // API failed after retries - switch to Transformer fallback
    console.log('⚠️  Primary API failed, switching to Transformer fallback...');
    
    try {
      const transformerResult = await analyzeWithTransformer(text);
      console.log('✅ Transformer fallback successful');
      return transformerResult;
    } catch (transformerErr) {
      console.error('❌ Transformer fallback also failed:', transformerErr.message);
      
      // Final fallback to simple rule-based analysis
      console.log('⚠️  Using simple rule-based fallback as last resort');
      return simpleFallback(text);
    }
  }
};

// Format the result object
const formatResult = (text, sentiment, confidence, reasoning, sarcasmDetected = false, method = 'external-api') => {
  const result = {
    sentiment,
    score: sentiment === 'Positive' ? 1 : sentiment === 'Negative' ? -1 : 0,
    comparative: 0,
    confidence,
    tokens: text.split(/\s+/),
    positive: sentiment === 'Positive' ? ['positive'] : [],
    negative: sentiment === 'Negative' ? ['negative'] : [],
    reasoning,
    method, // 'external-api', 'transformer', or 'simple-fallback'
    sarcasm: {
      detected: sarcasmDetected,
      confidence: sarcasmDetected ? confidence : 0,
      patterns: sarcasmDetected ? ['api-detected'] : []
    }
  };

  return result;
};

// Simple fallback if both API and Transformer fail
const simpleFallback = (text) => {
  const lower = text.toLowerCase();
  const posWords = ['good', 'great', 'excellent', 'amazing', 'love', 'best', 'helpful', 'nice', 'wonderful', 'happy', 'satisfied', 'perfect', 'awesome'];
  const negWords = ['bad', 'terrible', 'horrible', 'awful', 'hate', 'worst', 'poor', 'useless', 'boring', 'rude', 'broken', 'dirty', 'slow', 'disappointing', 'waste', 'pointless'];

  const posCount = posWords.filter(w => lower.includes(w)).length;
  const negCount = negWords.filter(w => lower.includes(w)).length;

  let sentiment = 'Neutral';
  if (posCount > negCount) sentiment = 'Positive';
  else if (negCount > posCount) sentiment = 'Negative';
  else if (posCount > 0 && negCount > 0) sentiment = 'Neutral';

  return formatResult(text, sentiment, 60, 'Simple rule-based fallback (API and Transformer unavailable)', false, 'simple-fallback');
};

// Preprocess text
const preprocessText = (text) => {
  if (!text) return '';
  return text.trim().replace(/\s+/g, ' ');
};

// Metrics tracking (kept for compatibility)
const evaluationMetrics = {
  totalAnalyzed: 0,
  sentimentCounts: { Positive: 0, Negative: 0, Neutral: 0 }
};

const getEvaluationMetrics = () => ({ ...evaluationMetrics });
const updateConfusionMatrix = () => { };

// Legacy detectSarcasm function (kept for compatibility but not used)
const detectSarcasm = (text) => {
  return {
    isSarcastic: false,
    confidence: 0,
    patterns: [],
    reason: 'Sarcasm detection handled by external API'
  };
};

module.exports = {
  preprocessText,
  analyzeSentiment,
  detectSarcasm,
  getEvaluationMetrics,
  updateConfusionMatrix,
  loadTransformerModel, // Export for manual loading if needed
  analyzeWithTransformer // Export for testing
};
