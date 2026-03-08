import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import axios from 'axios';
import './Feedback.css';

const MyFeedback = () => {
  const location = useLocation();
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);
  const [highlightedFeedbackId, setHighlightedFeedbackId] = useState(null);
  const pollingIntervalRef = useRef(null);

  // Check URL query parameter on mount
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('tab') === 'archived') {
      setShowArchived(true);
    }
  }, [location.search]);

  // Handle navigation state for newly submitted feedback
  useEffect(() => {
    if (location.state?.refresh) {
      setSuccess('Your feedback has been submitted successfully!');
      setHighlightedFeedbackId(location.state.newFeedbackId);
      setTimeout(() => setSuccess(''), 5000);
      setTimeout(() => setHighlightedFeedbackId(null), 5000);
      
      // Clear the navigation state
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  useEffect(() => {
    loadFeedbacks();
    
    // Set up polling for real-time updates (every 30 seconds)
    if (!showArchived) {
      pollingIntervalRef.current = setInterval(() => {
        loadFeedbacks(true); // Silent refresh
      }, 30000);
    }

    // Cleanup polling on unmount or when switching to archived
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, [showArchived]);

  const loadFeedbacks = async (silent = false) => {
    try {
      if (!silent) {
        setLoading(true);
      }
      const res = await axios.get(`/api/feedback/my-feedback?showArchived=${showArchived}`);
      setFeedbacks(res.data.feedbacks);
      if (!silent) {
        setError(''); // Clear any previous errors on successful load
      }
    } catch (err) {
      if (!silent) {
        setError('Failed to load feedback');
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  };

  const handleArchive = async (feedbackId) => {
    if (!window.confirm('Archive this feedback? It will be hidden from your view but preserved in the system. You can restore it anytime from the Archived tab.')) {
      return;
    }

    try {
      setActionLoading(feedbackId);
      setError('');
      setSuccess('');
      
      await axios.patch(`/api/feedback/archive/${feedbackId}`);
      
      setSuccess('Feedback archived successfully');
      setTimeout(() => setSuccess(''), 3000);
      
      // Reload feedbacks
      loadFeedbacks();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to archive feedback');
      setTimeout(() => setError(''), 5000);
    } finally {
      setActionLoading(null);
    }
  };

  const handleRestore = async (feedbackId) => {
    try {
      setActionLoading(feedbackId);
      setError('');
      setSuccess('');
      
      await axios.patch(`/api/feedback/restore/${feedbackId}`);
      
      setSuccess('Feedback restored successfully');
      setTimeout(() => setSuccess(''), 3000);
      
      // Reload feedbacks
      loadFeedbacks();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to restore feedback');
      setTimeout(() => setError(''), 5000);
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) return <div className="loading">Loading your feedback...</div>;

  return (
    <div className="feedback-container">
      <h1 className="page-title">{showArchived ? 'Archived Feedback' : 'My Feedback History'}</h1>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {feedbacks.length === 0 ? (
        <div className="empty-state">
          {showArchived ? (
            <>
              <p>No archived feedback.</p>
              <p className="text-muted">Archived feedback is hidden from your view but preserved in the system for analytics.</p>
            </>
          ) : (
            <>
              <p>You haven't submitted any feedback yet.</p>
              <a href="/submit-feedback" className="btn btn-primary">Submit Your First Feedback</a>
            </>
          )}
        </div>
      ) : (
        <div className="feedback-list">
          {feedbacks.map(feedback => (
            <div 
              key={feedback._id} 
              className={`feedback-card ${highlightedFeedbackId === feedback._id ? 'feedback-card-highlighted' : ''}`}
            >
              <div className="feedback-card-header">
                <span className="feedback-category">{feedback.category}</span>
                <span 
                  className={`feedback-sentiment ${feedback.sentiment.toLowerCase()}`}
                >
                  {feedback.sentiment}
                </span>
              </div>
              
              <div className="feedback-content">
                <p>{feedback.feedbackText}</p>
              </div>
              
              <div className="feedback-meta">
                <span>Semester: {feedback.semester}</span>
                <span>•</span>
                <span>{new Date(feedback.createdAt).toLocaleDateString()}</span>
              </div>

              <div className="feedback-actions">
                {showArchived ? (
                  <button 
                    className="btn btn-restore"
                    onClick={() => handleRestore(feedback._id)}
                    disabled={actionLoading === feedback._id}
                  >
                    {actionLoading === feedback._id ? 'Restoring...' : 'Restore'}
                  </button>
                ) : (
                  <button 
                    className="btn btn-archive"
                    onClick={() => handleArchive(feedback._id)}
                    disabled={actionLoading === feedback._id}
                  >
                    {actionLoading === feedback._id ? 'Archiving...' : 'Archive'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyFeedback;
