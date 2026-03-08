# Content Moderation System

## Overview

The Content Moderation System automatically reviews all feedback submissions and decides whether they should be accepted (ALLOW) or rejected (AUTO_CLEAR) based on content analysis.

## Decision Logic

### AUTO_CLEAR

Feedback is automatically cleared if it contains:

1. **Profanity**: Strong offensive language including:
   - fuck, shit, bullshit, asshole, bitch, bastard, motherfucker, etc.

2. **Insults**: Degrading or demeaning language such as:
   - idiot, moron, stupid, dumb, garbage, useless, worthless, pathetic, etc.

3. **Aggressive Language**: Hostile phrases like:
   - "fucking ridiculous", "fucking useless", "go to hell", "fuck off", etc.

4. **Hate Speech**: Discriminatory or hateful content

5. **Threats**: Language indicating intent to harm

6. **Excessive Caps + Profanity/Insults**: Aggressive shouting (e.g., "THIS IS FUCKING BROKEN")

7. **Spam-like Abuse**: Repetitive abusive content

### ALLOW

Feedback is allowed if it:
- Provides constructive criticism without profanity or insults
- Expresses dissatisfaction respectfully
- Describes problems or issues professionally
- Suggests improvements without aggressive language

## Examples

### AUTO_CLEAR Examples

❌ "This fucking system is broken"
❌ "You are an idiot for making this"
❌ "This is bullshit and useless"
❌ "What a piece of shit"
❌ "THIS SYSTEM IS FUCKING USELESS"

### ALLOW Examples

✓ "The system needs improvement in several areas"
✓ "I'm disappointed with the performance"
✓ "This feature doesn't work as expected"
✓ "The interface is confusing and hard to navigate"
✓ "I expected better quality from this product"

## Implementation

### Backend Integration

The moderation system is integrated into the feedback submission flow:

```javascript
const { moderateContent } = require('../utils/contentFilter');

// In feedback submission route
const moderationResult = moderateContent(feedbackText);

if (moderationResult.decision === 'AUTO_CLEAR') {
  return res.status(400).json({
    error: 'Inappropriate content detected',
    details: 'Your feedback contains inappropriate language...'
  });
}
```

### Database Schema

Feedback documents include moderation metadata:

```javascript
{
  moderationStatus: 'ALLOW' | 'AUTO_CLEAR' | 'PENDING',
  moderationReason: String,
  moderationSeverity: 'none' | 'low' | 'medium' | 'high' | 'critical',
  moderationDetails: Object,
  autoCleared: Boolean
}
```

## Testing

### Run Full Test Suite

```bash
node backend/scripts/test-moderation.js
```

This runs 20+ test cases covering various scenarios.

### Test Individual Messages

```bash
node backend/scripts/moderate-feedback.js "Your feedback text here"
```

Example:
```bash
node backend/scripts/moderate-feedback.js "This system is great"
# Output: ALLOW

node backend/scripts/moderate-feedback.js "This fucking sucks"
# Output: AUTO_CLEAR
```

## API Response

When feedback is rejected due to moderation:

```json
{
  "error": "Inappropriate content detected",
  "details": "Your feedback contains inappropriate language or content that violates our community guidelines. Please revise and resubmit with respectful language.",
  "moderationReason": "Contains profanity, insults"
}
```

## Severity Levels

- **none**: No issues detected
- **low**: Minor concerns (reserved for future use)
- **medium**: Single profanity or insult
- **high**: Multiple issues or aggressive patterns
- **critical**: Threats or severe violations

## Customization

To add or modify detection patterns, edit `backend/utils/contentFilter.js`:

```javascript
// Add new profanity
const profanity = [
  'existing', 'words',
  'new-word' // Add here
];

// Add new insults
const insults = [
  'existing', 'insults',
  'new-insult' // Add here
];

// Add new aggressive patterns
const aggressivePatterns = [
  'existing pattern',
  'new pattern' // Add here
];
```

## Best Practices

1. **Balance**: The system aims to filter abuse while allowing constructive criticism
2. **Transparency**: Users receive clear feedback about why content was rejected
3. **Improvement**: Encourage users to rephrase feedback respectfully
4. **Logging**: All moderation decisions are logged for review and improvement

## Future Enhancements

- Machine learning-based detection
- Context-aware analysis
- Multi-language support
- Admin review queue for edge cases
- User appeal system
