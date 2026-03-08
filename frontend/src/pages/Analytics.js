import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './Analytics.css';

const Analytics = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);
  const pollingIntervalRef = useRef(null);

  useEffect(() => {
    // Check if user is authenticated
    if (!user) {
      navigate('/login');
      return;
    }

    loadAnalytics();

    // Set up polling for real-time updates (every 60 seconds)
    pollingIntervalRef.current = setInterval(() => {
      loadAnalytics(true); // Silent refresh
    }, 60000);

    // Cleanup polling on unmount
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, [user, navigate]);

  const loadAnalytics = async (silent = false) => {
    try {
      if (!silent) {
        setLoading(true);
      }
      
      let endpoint;

      if (user.role === 'admin') {
        // Admin sees all analytics
        endpoint = '/api/admin/analytics';
      } else {
        // Regular users see their department analytics
        endpoint = '/api/feedback/analytics';
      }

      const res = await axios.get(endpoint);
      setAnalytics(res.data);
      setLastUpdated(new Date());
      
      if (!silent) {
        setError(''); // Clear any previous errors
      }
    } catch (err) {
      if (!silent) {
        if (err.response?.status === 403) {
          setError('Access denied. Please verify your department to view analytics.');
        } else {
          setError('Failed to load analytics');
        }
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  };

  if (loading) return <div className="loading">Loading analytics...</div>;

  if (error) {
    return (
      <div className="analytics-container">
        <div className="alert alert-error">
          <h3>Unable to Load Analytics</h3>
          <p>{error}</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="btn btn-primary"
            style={{ marginTop: '1rem' }}
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const isAdmin = user.role === 'admin';

  const getSentimentData = () => {
    const data = { Positive: 0, Negative: 0, Neutral: 0 };
    analytics.sentimentStats.forEach(item => {
      data[item._id] = item.count;
    });
    return data;
  };

  const sentimentData = getSentimentData();
  const total = sentimentData.Positive + sentimentData.Negative + sentimentData.Neutral;

  return (
    <div className="analytics-container">
      <div className="analytics-header">
        <div>
          <h1>{isAdmin ? 'System Analytics' : 'Department Analytics'}</h1>
          <p>
            {isAdmin
              ? 'Comprehensive insights across all departments'
              : `Insights and trends for ${user.department} department`
            }
          </p>
        </div>
        {lastUpdated && (
          <div className="last-updated">
            <span>Last updated: {lastUpdated.toLocaleTimeString()}</span>
            <button 
              onClick={() => loadAnalytics()} 
              className="btn-refresh"
              title="Refresh analytics"
            >
              ↻ Refresh
            </button>
          </div>
        )}
      </div>

      <div className="analytics-grid">
        <div className="analytics-card">
          <h3>Sentiment Distribution</h3>
          <div className="sentiment-chart">
            <div className="sentiment-bar">
              <div
                className="bar positive"
                style={{ width: `${(sentimentData.Positive / total * 100) || 0}%` }}
              >
                <span>{sentimentData.Positive}</span>
              </div>
            </div>
            <div className="sentiment-bar">
              <div
                className="bar neutral"
                style={{ width: `${(sentimentData.Neutral / total * 100) || 0}%` }}
              >
                <span>{sentimentData.Neutral}</span>
              </div>
            </div>
            <div className="sentiment-bar">
              <div
                className="bar negative"
                style={{ width: `${(sentimentData.Negative / total * 100) || 0}%` }}
              >
                <span>{sentimentData.Negative}</span>
              </div>
            </div>
          </div>
          <div className="sentiment-legend">
            <span className="legend-item positive">Positive: {sentimentData.Positive}</span>
            <span className="legend-item neutral">Neutral: {sentimentData.Neutral}</span>
            <span className="legend-item negative">Negative: {sentimentData.Negative}</span>
          </div>
        </div>

        <div className="analytics-card">
          <h3>Feedback by Category</h3>
          <div className="category-list">
            {analytics.categoryStats.map(item => (
              <div key={item._id} className="category-item">
                <span className="category-name">{item._id}</span>
                <span className="category-count">{item.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Show department breakdown only for admins */}
        {isAdmin && analytics.departmentStats && (
          <div className="analytics-card">
            <h3>Activity by Department</h3>
            <div className="category-list">
              {analytics.departmentStats
                .filter(item => !['ADMIN', 'CSE'].includes(item._id)) // Filter out ADMIN and CSE
                .map(item => (
                  <div key={item._id} className="category-item">
                    <span className="category-name">{item._id}</span>
                    <span className="category-count">{item.count}</span>
                  </div>
                ))}
            </div>
          </div>
        )}

        <div className="analytics-card stats-card">
          <h3>Overall Statistics</h3>
          <div className="stats-grid">
            <div className="stat-item">
              <div className="stat-value">{total}</div>
              <div className="stat-label">
                {isAdmin ? 'Total Feedback' : 'Department Feedback'}
              </div>
            </div>
            <div className="stat-item">
              <div className="stat-value">
                {total > 0 ? ((sentimentData.Positive / total * 100).toFixed(1)) : 0}%
              </div>
              <div className="stat-label">Positive Rate</div>
            </div>
            {isAdmin && analytics.departmentStats && (
              <>
                <div className="stat-item">
                  <div className="stat-value">{analytics.departmentStats.length}</div>
                  <div className="stat-label">Active Departments</div>
                </div>
                <div className="stat-item">
                  <div className="stat-value">{analytics.categoryStats.length}</div>
                  <div className="stat-label">Categories</div>
                </div>
              </>
            )}
            {!isAdmin && (
              <div className="stat-item">
                <div className="stat-value">{analytics.categoryStats.length}</div>
                <div className="stat-label">Categories</div>
              </div>
            )}
          </div>
        </div>

        {/* Show trend data if available */}
        {analytics.trendData && analytics.trendData.length > 0 && (
          <div className="analytics-card trend-card">
            <h3>Recent Activity Trend</h3>
            <div className="trend-info">
              <p>
                {isAdmin
                  ? 'System-wide feedback activity over time'
                  : `${user.department} department activity over the last 30 days`
                }
              </p>
              <div className="trend-stats">
                <span>📈 {analytics.trendData.length} active days</span>
                <span>📊 {analytics.trendData.reduce((acc, day) => acc + day.count, 0)} total submissions</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Analytics;
