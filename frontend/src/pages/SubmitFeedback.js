import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Feedback.css';

const SubmitFeedback = () => {
  const navigate = useNavigate();
  const [category, setCategory] = useState('');
  const [semester, setSemester] = useState('');
  const [feedbackText, setFeedbackText] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sentiment, setSentiment] = useState('');

  const categories = [
    'Faculty',
    'Subjects',
    'Teaching Methods',
    'Infrastructure',
    'Events & Activities',
    'College Services'
  ];

  const semesters = ['1', '2', '3', '4', '5', '6'];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSentiment('');
    setLoading(true);

    try {
      const res = await axios.post('/api/feedback', {
        category,
        semester,
        feedbackText,
        isAnonymous
      });
      
      setSuccess(res.data.message);
      setSentiment(res.data.sentiment);
      
      // Reset form
      setCategory('');
      setSemester('');
      setFeedbackText('');
      setIsAnonymous(false);

      // Navigate to My Feedback page after 2 seconds to show the new feedback
      setTimeout(() => {
        navigate('/my-feedback', { state: { refresh: true, newFeedbackId: res.data.feedbackId } });
      }, 2000);
    } catch (err) {
      console.error('Feedback submission error:', err);
      
      // Handle different error types with specific messages
      if (err.response) {
        const { status, data } = err.response;
        
        if (status === 429) {
          // Rate limit error
          setError(data.message || 'You have submitted too many feedbacks. Please try again later.');
        } else if (status === 400) {
          // Validation or content error
          if (data.details) {
            setError(`${data.error}: ${data.details}`);
          } else {
            setError(data.error || 'Invalid feedback submission. Please check your input.');
          }
        } else if (status === 503) {
          // Service unavailable
          setError(data.details || 'Service temporarily unavailable. Please try again in a moment.');
        } else if (status === 401 || status === 403) {
          // Authentication error
          setError('Your session has expired. Please log in again.');
          setTimeout(() => navigate('/login'), 2000);
        } else {
          // Other errors
          setError(data.details || data.error || 'Failed to submit feedback. Please try again.');
        }
      } else if (err.request) {
        // Network error
        setError('Network error. Please check your internet connection and try again.');
      } else {
        // Other errors
        setError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="feedback-container">
      <h1 className="page-title">Submit Feedback</h1>

      {success && (
        <div className={`alert alert-success sentiment-${sentiment.toLowerCase()}`}>
          <strong>✓ {success}</strong>
          {sentiment && <span style={{ marginLeft: '12px' }}>Detected Sentiment: <strong>{sentiment}</strong></span>}
        </div>
      )}
      
      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit} className="feedback-form">
        <div className="form-row">
          <div className="form-group">
            <label>Category *</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
            >
              <option value="">Select Category</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Semester *</label>
            <select
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              required
            >
              <option value="">Select Semester</option>
              {semesters.map(sem => (
                <option key={sem} value={sem}>Semester {sem}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label>Your Feedback *</label>
          <textarea
            value={feedbackText}
            onChange={(e) => setFeedbackText(e.target.value)}
            required
            rows="8"
            placeholder="Share your detailed feedback here..."
            minLength="10"
          />
          <small>{feedbackText.length} characters</small>
        </div>

        <div className="form-group checkbox-group">
          <label>
            <input
              type="checkbox"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
            />
            <div className="checkbox-label">
              <span className="checkbox-title">Submit anonymously</span>
              <span className="checkbox-description">Your identity will not be revealed if checked</span>
            </div>
          </label>
        </div>

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Submitting...' : 'Submit Feedback'}
        </button>
      </form>

      <div className="feedback-info">
        <h3>Guidelines</h3>
        <ul>
          <li>Be honest and constructive in your feedback</li>
          <li>Avoid using inappropriate or offensive language</li>
          <li>Provide specific examples when possible</li>
          <li>Your feedback is analyzed for sentiment automatically</li>
        </ul>
      </div>
    </div>
  );
};

export default SubmitFeedback;
