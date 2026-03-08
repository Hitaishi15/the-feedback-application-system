// Content Moderation System - AUTO_CLEAR Detection
// Detects profanity, abusive language, insults, and aggressive wording

// Strong profanity list
const profanity = [
  'fuck', 'fucking', 'fucked', 'fucker', 'fck', 'f\\*ck',
  'shit', 'shit', 'bullshit', 'bs',
  'asshole', 'ass hole', 'arse',
  'bitch', 'btch', 'b\\*tch',
  'bastard', 'bstrd',
  'motherfucker', 'mofo', 'mf',
  'damn', 'damned', 'dammit',
  'crap', 'crappy',
  'piss', 'pissed',
  'dick', 'cock', 'pussy',
  'whore', 'slut', 'hoe'
];

// Insults and degrading terms
const insults = [
  'idiot', 'idiotic', 'moron', 'moronic', 'stupid', 'dumb', 'dumbass',
  'retard', 'retarded',
  'loser', 'losers',
  'garbage', 'trash', 'worthless', 'useless',
  'pathetic', 'joke',
  'incompetent', 'incompetence',
  'piece of shit', 'pos',
  'scum', 'filth',
  'morons' // plural form
];

// Aggressive/hostile phrases
const aggressivePatterns = [
  'go to hell', 'fuck off', 'piss off', 'shut up', 'shut the fuck up',
  'fucking ridiculous', 'fucking useless', 'fucking broken',
  'this is shit', 'this is bullshit', 'total shit',
  'complete garbage', 'absolute trash',
  'waste of time', 'waste of money',
  'you suck', 'this sucks', 'it sucks'
];

// Hate speech and slurs (basic detection)
const hateTerms = [
  'hate', 'racist', 'sexist', 'bigot',
  // Add specific slurs as needed but be careful with false positives
];

// Threat indicators
const threatPatterns = [
  'i will', 'i\'ll kill', 'i\'ll hurt', 'i\'ll destroy',
  'you better', 'or else', 'watch out'
];

/**
 * Main moderation function - decides AUTO_CLEAR or ALLOW
 * @param {string} text - The feedback text to moderate
 * @returns {object} - { decision: 'AUTO_CLEAR' | 'ALLOW', reason: string, severity: string, details: object }
 */
const moderateContent = (text) => {
  if (!text || text.trim().length === 0) {
    return {
      decision: 'ALLOW',
      reason: 'Empty text',
      severity: 'none',
      details: {}
    };
  }

  const lowerText = text.toLowerCase();
  const detectedIssues = [];
  let severity = 'none';

  // 1. Check for profanity
  const profanityFound = profanity.filter(word => {
    const regex = new RegExp(`\\b${word}\\b`, 'i');
    return regex.test(lowerText);
  });

  if (profanityFound.length > 0) {
    detectedIssues.push('profanity');
    severity = profanityFound.length > 2 ? 'high' : 'medium';
  }

  // 2. Check for insults
  const insultsFound = insults.filter(word => {
    const regex = new RegExp(`\\b${word}\\b`, 'i');
    return regex.test(lowerText);
  });

  if (insultsFound.length > 0) {
    detectedIssues.push('insults');
    if (severity !== 'high') severity = 'medium';
  }

  // 3. Check for aggressive patterns
  const aggressiveFound = aggressivePatterns.filter(phrase => 
    lowerText.includes(phrase)
  );

  if (aggressiveFound.length > 0) {
    detectedIssues.push('aggressive_language');
    severity = 'high';
  }

  // 4. Check for hate speech
  const hateFound = hateTerms.filter(word => {
    const regex = new RegExp(`\\b${word}\\b`, 'i');
    return regex.test(lowerText);
  });

  if (hateFound.length > 0) {
    detectedIssues.push('hate_speech');
    severity = 'high';
  }

  // 5. Check for threats
  const threatsFound = threatPatterns.filter(phrase => 
    lowerText.includes(phrase)
  );

  if (threatsFound.length > 0) {
    detectedIssues.push('threats');
    severity = 'critical';
  }

  // 6. Check for excessive caps (aggressive shouting)
  const capsRatio = (text.match(/[A-Z]/g) || []).length / text.length;
  const hasExcessiveCaps = capsRatio > 0.6 && text.length > 20;
  
  if (hasExcessiveCaps && (profanityFound.length > 0 || insultsFound.length > 0)) {
    detectedIssues.push('excessive_caps');
    severity = 'high';
  }

  // 7. Check for spam-like repetition
  const words = text.split(/\s+/);
  const uniqueWords = new Set(words.map(w => w.toLowerCase()));
  const repetitionRatio = 1 - (uniqueWords.size / words.length);
  
  if (repetitionRatio > 0.7 && words.length > 10 && (profanityFound.length > 0 || insultsFound.length > 0)) {
    detectedIssues.push('spam_abuse');
    severity = 'high';
  }

  // Decision logic
  if (detectedIssues.length > 0) {
    return {
      decision: 'AUTO_CLEAR',
      reason: `Contains ${detectedIssues.join(', ')}`,
      severity,
      details: {
        profanity: profanityFound,
        insults: insultsFound,
        aggressivePatterns: aggressiveFound,
        hateTerms: hateFound,
        threats: threatsFound,
        excessiveCaps: hasExcessiveCaps,
        spamLike: repetitionRatio > 0.7
      }
    };
  }

  return {
    decision: 'ALLOW',
    reason: 'Content is acceptable',
    severity: 'none',
    details: {}
  };
};

/**
 * Legacy function - filters abusive content by replacing with ***
 * @deprecated Use moderateContent for moderation decisions
 */
const filterAbusiveContent = (text) => {
  if (!text) return { cleanedText: '', wasFiltered: false, originalText: '' };
  
  let cleaned = text;
  let wasFiltered = false;
  
  const allBadWords = [...profanity, ...insults];
  
  allBadWords.forEach(word => {
    const regex = new RegExp(`\\b${word}\\b`, 'gi');
    if (regex.test(cleaned)) {
      wasFiltered = true;
      cleaned = cleaned.replace(regex, '***');
    }
  });
  
  return {
    cleanedText: cleaned,
    wasFiltered,
    originalText: text
  };
};

/**
 * Legacy function - checks if content contains abusive words
 * @deprecated Use moderateContent for comprehensive moderation
 */
const containsAbusiveContent = (text) => {
  if (!text) return false;
  const result = moderateContent(text);
  return result.decision === 'AUTO_CLEAR';
};

module.exports = { 
  moderateContent,
  filterAbusiveContent, 
  containsAbusiveContent 
};
