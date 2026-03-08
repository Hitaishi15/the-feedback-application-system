import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Admin.css';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('feedback'); // Set feedback as default
  const [analytics, setAnalytics] = useState(null);
  const [feedbacks, setFeedbacks] = useState([]);
  const [codes, setCodes] = useState([]);
  const [newCode, setNewCode] = useState({ department: '', code: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // New state for department filtering
  const [selectedDepartment, setSelectedDepartment] = useState(null); // Start with no selection
  const [selectedSemester, setSelectedSemester] = useState(null); // For semester filtering
  const [showSemesterModal, setShowSemesterModal] = useState(false); // Modal visibility
  const [departments, setDepartments] = useState([]);
  const [filteredFeedbacks, setFilteredFeedbacks] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  // Download filters state
  const [downloadFilters, setDownloadFilters] = useState({
    department: '',
    semester: '',
    startDate: '',
    endDate: ''
  });

  useEffect(() => {
    if (activeTab === 'feedback') {
      loadFeedbacks(); // Initial load with loading spinner

      // Set up auto-refresh for real-time updates (every 10 seconds)
      const refreshInterval = setInterval(() => {
        loadFeedbacks(true); // Silent refresh without loading spinner
      }, 10000); // 10 seconds

      // Cleanup interval on unmount or tab change
      return () => clearInterval(refreshInterval);
    }
    if (activeTab === 'codes') loadCodes();
  }, [activeTab]);

  // Filter feedbacks when department selection or feedbacks change
  useEffect(() => {
    // Filter out ADMIN and CSE departments from all feedback displays
    const nonAdminFeedbacks = feedbacks.filter(f => f.department !== 'ADMIN' && f.department !== 'CSE');

    if (selectedDepartment && selectedDepartment !== 'ALL') {
      let filtered = nonAdminFeedbacks.filter(feedback => feedback.department === selectedDepartment);

      // Further filter by semester if selected
      if (selectedSemester) {
        filtered = filtered.filter(feedback => feedback.semester === selectedSemester);
      }

      setFilteredFeedbacks(filtered);
    } else {
      // Show all non-admin and non-CSE feedbacks when no department is selected
      setFilteredFeedbacks(nonAdminFeedbacks);
    }
  }, [selectedDepartment, selectedSemester, feedbacks]);

  // Handle department click - show semester modal
  const handleDepartmentClick = (dept) => {
    setSelectedDepartment(dept);
    setSelectedSemester(null); // Reset semester
    setShowSemesterModal(true); // Show modal
  };

  // Handle semester selection
  const handleSemesterSelect = (semester) => {
    setSelectedSemester(semester);
    setShowSemesterModal(false); // Close modal
  };

  // Get semester stats for a department
  const getSemesterStats = (dept) => {
    const deptFeedbacks = feedbacks.filter(f => f.department === dept);
    const semesterCounts = {};

    for (let i = 1; i <= 6; i++) {
      semesterCounts[i] = deptFeedbacks.filter(f => f.semester === i).length;
    }

    return semesterCounts;
  };

  const loadFeedbacks = async (silent = false) => {
    // Only show loading spinner on initial load, not on refresh
    if (!silent) {
      setLoading(true);
    }

    try {
      const res = await axios.get('/api/admin/feedback');
      console.log('Loaded feedbacks:', res.data.feedbacks.length, 'items');
      console.log('Sample feedback with sarcasm data:', res.data.feedbacks.find(f => f.sarcasmDetected));
      setFeedbacks(res.data.feedbacks);
      setLastUpdated(new Date()); // Update timestamp

      // Get departments that have feedback (excluding ADMIN and CSE)
      const feedbackDepartments = [...new Set(res.data.feedbacks.map(f => f.department))]
        .filter(dept => dept !== 'ADMIN' && dept !== 'CSE'); // Remove ADMIN and CSE from the list

      // Define all possible real departments (excluding ADMIN and CSE)
      const allPossibleDepartments = ['AN', 'BD', 'CE', 'CO', 'ME'];

      // Combine: show departments with feedback + predefined departments
      const combinedDepartments = [...new Set([...feedbackDepartments, ...allPossibleDepartments])];

      // Sort alphabetically
      const sortedDepartments = combinedDepartments.sort();
      setDepartments(sortedDepartments);
    } catch (err) {
      setError('Failed to load feedbacks');
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  };

  const loadCodes = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/admin/department-codes');
      setCodes(res.data.codes);
    } catch (err) {
      setError('Failed to load codes');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCode = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await axios.post('/api/admin/department-code', newCode);
      setSuccess('Department code created successfully!');
      setNewCode({ department: '', code: '' });
      loadCodes();
    } catch (err) {
      setError('Failed to create code');
    }
  };

  const getDepartmentStats = (dept) => {
    const deptFeedbacks = feedbacks.filter(f => f.department === dept);
    const total = deptFeedbacks.length;
    const positive = deptFeedbacks.filter(f => f.sentiment === 'Positive').length;
    const negative = deptFeedbacks.filter(f => f.sentiment === 'Negative').length;
    const neutral = deptFeedbacks.filter(f => f.sentiment === 'Neutral').length;
    return { total, positive, negative, neutral };
  };

  // Handle download with filters - uses server-side CSV generation
  const handleDownload = async () => {
    try {
      // Build query params from filters
      const params = new URLSearchParams();
      if (downloadFilters.department) params.append('department', downloadFilters.department);
      if (downloadFilters.semester) params.append('semester', downloadFilters.semester);
      if (downloadFilters.startDate) params.append('startDate', downloadFilters.startDate);
      if (downloadFilters.endDate) params.append('endDate', downloadFilters.endDate);

      const response = await axios.get(`/api/admin/feedback/download?${params.toString()}`, {
        responseType: 'blob'
      });

      // Create download link
      const blob = new Blob([response.data], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);

      // Generate filename
      const filename = `feedback_${downloadFilters.department || 'all'}_${downloadFilters.semester || 'all-semesters'}_${new Date().toISOString().split('T')[0]}.csv`;
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setSuccess(`Feedback data downloaded successfully!`);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to download feedback data. Please try again.');
      setTimeout(() => setError(''), 3000);
    }
  };

  return (
    <div className="admin-container">
      <div className="admin-header">
        <div className="header-content">
          <div className="header-text">
            <h1>Admin Dashboard</h1>
            <p>Manage feedback system and view detailed analytics</p>
          </div>
          {activeTab === 'feedback' && (
            <div className="refresh-info">
              <button
                className="refresh-button"
                onClick={() => loadFeedbacks(true)}
              >
                🔄 Refresh
              </button>
              <span className="last-updated">
                Last updated: {lastUpdated.toLocaleTimeString()}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="admin-tabs">
        <button
          className={activeTab === 'feedback' ? 'active' : ''}
          onClick={() => setActiveTab('feedback')}
        >
          All Feedback
        </button>
        <button
          className={activeTab === 'codes' ? 'active' : ''}
          onClick={() => setActiveTab('codes')}
        >
          Department Codes
        </button>
        <button
          className={activeTab === 'download' ? 'active' : ''}
          onClick={() => setActiveTab('download')}
        >
          Download Feedbacks
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {loading && <div className="loading">Loading...</div>}

      {activeTab === 'feedback' && (
        <div className="admin-feedback">
          {/* Department Filter Tabs */}
          <div className="department-filter">
            <h3>Select Department to View Feedback</h3>
            <div className="department-tabs">
              {departments.map(dept => {
                const stats = getDepartmentStats(dept);

                // Department icons
                const deptIcons = {
                  'AN': <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><path fill="currentColor" d="M19 21v-2h1v-7h-1v-2h4v2h-1v7h1v2zm-3.5 0h2L14 10h-3L7.503 21h2l.601-2h4.778zm-4.794-4l1.628-5.411l.256-.003L14.264 17z" /><path fill="currentColor" d="M32 32H0V0h32zM2 30h28V2H2z" /></svg>,
                  'BD': <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" d="M14.75 11.75A7.38 7.38 0 0 0 9 4.56h-.08a7 7 0 0 0-1.54-.16a7.37 7.37 0 0 0-1.06 14.65a9 9 0 0 0 1 .07a8 8 0 0 0 1-.07h.08a7.39 7.39 0 0 0 6.35-7.3m-7.37 5.38h-.16a19.4 19.4 0 0 1-.92-4.63h2.15a19.7 19.7 0 0 1-.91 4.62Zm2.41-.58a21.4 21.4 0 0 0 .66-4.05h2.25a5.41 5.41 0 0 1-2.91 4.05m2.81-6.05h-2.11a21 21 0 0 0-.34-3.35a5.38 5.38 0 0 1 2.45 3.35M8 6.41a19.4 19.4 0 0 1 .54 4.09H6.25a20.3 20.3 0 0 1 .55-4.09a5.5 5.5 0 0 1 1.2 0m-3.4.74a22 22 0 0 0-.35 3.35h-2.1A5.38 5.38 0 0 1 4.6 7.15M2.05 12.5h2.24A22.4 22.4 0 0 0 5 16.55a5.37 5.37 0 0 1-2.95-4.05M12.75.25h-3a1 1 0 0 0-1 1v1.5a1 1 0 0 0 2 0v-.5h2a1 1 0 0 0 0-2m0 21h-2v-.5a1 1 0 0 0-2 0v1.5a1 1 0 0 0 1 1h3a1 1 0 0 0 0-2M24 4.75a.25.25 0 0 0-.38-.21a6.7 6.7 0 0 1-3.5.9a6.66 6.66 0 0 1-3.5-.9a.27.27 0 0 0-.26 0a.26.26 0 0 0-.13.22V8c0 .94 1.6 2 3.89 2S24 9 24 8ZM16.23 2c0 .94 1.6 2 3.89 2S24 2.94 24 2s-1.59-2-3.88-2s-3.89 1.06-3.89 2M24 18.73a.26.26 0 0 0-.13-.22a.25.25 0 0 0-.25 0a6.6 6.6 0 0 1-3.5.9a6.57 6.57 0 0 1-3.5-.9a.27.27 0 0 0-.26 0a.26.26 0 0 0-.13.22V22c0 .94 1.6 2 3.89 2S24 23 24 22ZM16.23 16c0 .94 1.6 2 3.89 2S24 17 24 16s-1.59-2-3.88-2s-3.89 1.05-3.89 2" /></svg>,
                  'CE': <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><path fill="currentColor" d="M29 18c-1.1 0-2-.9-2-2s.9-2 2-2s2 .9 2 2s-.9 2-2 2M24 4c0-1.1-.9-2-2-2s-2 .9-2 2s.9 2 2 2s2-.9 2-2m0 24c0-1.1-.9-2-2-2s-2 .9-2 2s.9 2 2 2s2-.9 2-2m1-13h-4.11A6.97 6.97 0 0 0 23 10V8h-2v2c0 2.76-2.24 5-5 5H9v2h7c2.76 0 5 2.24 5 5v2h2v-2c0-1.96-.81-3.73-2.11-5H25zm-13.37 5.29l-.04.02l-1.31.77l-1.28.76l-5-2.96v-5.76l5-2.96l1.28.76l1.31.77l.04.02l1.71 1.02l1.02-1.72l-1.71-1.02l-.04-.02l-1.33-.78l-1.77-1.05C9.35 8.05 9.18 8 9 8s-.35.05-.51.14l-6 3.55c-.3.18-.49.51-.49.86v6.9c0 .35.19.68.49.86l6 3.55c.16.09.33.14.51.14s.35-.05.51-.14l1.77-1.05l1.33-.78l.04-.02l1.71-1.02l-1.02-1.72z" /></svg>,
                  'CO': <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><path fill="currentColor" d="M5.333 32h18.667v-2.667H18.667V24h10.666V2.667H2.667v21.333h10.666v5.333H5.333zM16 29.333v-5.333h2.667v5.333zM2.667 21.333v-2.667h24v2.667zm0 0" /></svg>,
                  'ME': <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 512 512"><path fill="currentColor" d="M426.24 30c-13.635.02-38.617 9.837-47.707 20H68.24c-32 0-32 64 0 64h310.301c9.088 10.16 34.067 19.978 47.7 20c17.123-.025 32.937-13.17 41.5-28h-39.5l-22-24l22-24h39.519c-8.565-14.835-24.39-27.982-41.52-28m-342 36c8.837 0 16 7.163 16 16s-7.163 16-16 16s-16-7.163-16-16s7.164-16 16-16m75.77 117c-8 0-13.83 4.038-20.166 8.813c-6.336 4.774-12.98 10.944-20.041 17.67c-13.752 13.096-29.103 28.29-43.608 38.218l45.407 1.135c11.17-20.948 18.277-40.386 38.408-47.836h71v50.572l18 .45V201h23c11.5 0 30.948 10.484 50.377 26.027c10.483 8.387 21.064 18.01 31.117 27.608l49.611 1.24l49.729-58.018l-13.668-11.714l-59.237 69.109c-13.952-13.825-29.952-29.196-46.306-42.28C313.06 196.517 292.51 183 272.01 183zM47.986 265.004c-4.995.008-11.034 2.78-15.613 7.36C27.787 276.948 25.01 283 25.01 288c0 13 7.276 32.26 16.633 47.23c4.355 6.97 9.123 13.056 13.38 17.313c-.001-.182-.013-.36-.013-.543c0-31.374 25.626-57 57-57s57 25.626 57 57c0 2.37-.163 4.704-.447 7h190.894a57 57 0 0 1-.447-7c0-31.374 25.626-57 57-57s57 25.626 57 57c0 2.37-.163 4.704-.447 7h9.392l5.035-45.326c-.106-12.823-6.276-21.985-14.603-28.647c-8.4-6.72-19.377-10.027-24.377-10.027h-.114zM112.01 313c-21.646 0-39 17.354-39 39s17.354 39 39 39c21.645 0 39-17.354 39-39s-17.355-39-39-39m304 0c-21.646 0-39 17.354-39 39s17.354 39 39 39c21.645 0 39-17.354 39-39s-17.355-39-39-39m-215 64v14h110v-14zm48 32v46h14v-46zm-35.438 64l-7 14h98.875l-7-14z" /></svg>
                };

                return (
                  <button
                    key={dept}
                    className={selectedDepartment === dept ? 'active' : ''}
                    onClick={() => handleDepartmentClick(dept)}
                  >
                    <div className="dept-tab-content">
                      <div className="dept-info">
                        <div className="dept-header">
                          <div className="dept-icon">
                            {deptIcons[dept]}
                          </div>
                          <span className="dept-name">{dept}</span>
                        </div>
                        <span className="dept-count">{stats.total} Feedbacks</span>
                        <div className="dept-sentiment-mini">
                          <span className="mini-positive">{stats.positive}</span>
                          <span className="mini-neutral">{stats.neutral}</span>
                          <span className="mini-negative">{stats.negative}</span>
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Semester Selection Modal */}
          {showSemesterModal && selectedDepartment && (
            <div className="modal-overlay" onClick={() => setShowSemesterModal(false)}>
              <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                  <h3>Select Semester - {selectedDepartment} Department</h3>
                  <button className="modal-close" onClick={() => setShowSemesterModal(false)}>
                    ✕
                  </button>
                </div>
                <div className="semester-grid">
                  {[1, 2, 3, 4, 5, 6].map(sem => {
                    const semesterStats = getSemesterStats(selectedDepartment);
                    const count = semesterStats[sem] || 0;
                    return (
                      <button
                        key={sem}
                        className="semester-card"
                        onClick={() => handleSemesterSelect(sem)}
                        disabled={count === 0}
                      >
                        <div className="semester-number">Semester {sem}</div>
                        <div className="semester-count">{count} Feedback</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Show feedback table when a department and semester are selected, or show all feedbacks */}
          {(selectedDepartment && selectedSemester) ? (
            /* Feedback Table for Selected Department */
            <div className="feedback-table-container">
              <div className="feedback-header">
                <h3>
                  {selectedDepartment} Department - Semester {selectedSemester} ({filteredFeedbacks.length} feedback)
                </h3>
                <div className="header-actions">
                  <button
                    className="change-semester-btn"
                    onClick={() => setShowSemesterModal(true)}
                  >
                    Change Semester
                  </button>
                  <button
                    className="back-to-overview"
                    onClick={() => {
                      setSelectedDepartment(null);
                      setSelectedSemester(null);
                    }}
                  >
                    ← Clear Selection
                  </button>
                </div>
              </div>

              <table className="feedback-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Category</th>
                    <th>Sentiment</th>
                    <th>Feedback</th>
                    <th>User</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredFeedbacks.map(feedback => (
                    <tr key={feedback._id}>
                      <td>{new Date(feedback.createdAt).toLocaleDateString()}</td>
                      <td>{feedback.category}</td>
                      <td>
                        <span className={`badge ${feedback.sentiment.toLowerCase()}`}>
                          {feedback.sentiment}
                        </span>
                        {feedback.sarcasmDetected === true && (
                          <span className="badge sarcasm" title={`Sarcasm detected (${feedback.sarcasmConfidence || 0}% confidence)`}>
                            🙄 Sarcasm
                          </span>
                        )}
                      </td>
                      <td className="feedback-text">{feedback.feedbackText}</td>
                      <td>{feedback.userId?.name || 'Anonymous'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredFeedbacks.length === 0 && (
                <div className="no-feedback">
                  <p>No feedback found for {selectedDepartment} department.</p>
                  <p>This department may not have submitted any feedback yet.</p>
                </div>
              )}
            </div>
          ) : (
            /* Show all feedbacks when no department is selected */
            <div className="feedback-table-container">
              <div className="feedback-header">
                <h3>
                  All Feedbacks ({filteredFeedbacks.length} total)
                </h3>
                <p className="feedback-hint">Select a department above to filter by department and semester</p>
              </div>

              <table className="feedback-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Department</th>
                    <th>Semester</th>
                    <th>Category</th>
                    <th>Sentiment</th>
                    <th>Feedback</th>
                    <th>User</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredFeedbacks.map(feedback => (
                    <tr key={feedback._id}>
                      <td>{new Date(feedback.createdAt).toLocaleDateString()}</td>
                      <td>{feedback.department}</td>
                      <td>{feedback.semester}</td>
                      <td>{feedback.category}</td>
                      <td>
                        <span className={`badge ${feedback.sentiment.toLowerCase()}`}>
                          {feedback.sentiment}
                        </span>
                        {feedback.sarcasmDetected === true && (
                          <span className="badge sarcasm" title={`Sarcasm detected (${feedback.sarcasmConfidence || 0}% confidence)`}>
                            🙄 Sarcasm
                          </span>
                        )}
                      </td>
                      <td className="feedback-text">{feedback.feedbackText}</td>
                      <td>{feedback.userId?.name || 'Anonymous'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredFeedbacks.length === 0 && (
                <div className="no-feedback">
                  <p>No feedback found in the system.</p>
                  <p>Feedback will appear here once students start submitting.</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {activeTab === 'codes' && (
        <div className="admin-codes">
          <div className="create-code-form">
            <h3>Create Department Code</h3>
            <form onSubmit={handleCreateCode}>
              <div className="form-row">
                <input
                  type="text"
                  placeholder="Department (e.g., CO)"
                  value={newCode.department}
                  onChange={(e) => setNewCode({ ...newCode, department: e.target.value.toUpperCase() })}
                  required
                />
                <input
                  type="text"
                  placeholder="Code (e.g., CO2024)"
                  value={newCode.code}
                  onChange={(e) => setNewCode({ ...newCode, code: e.target.value.toUpperCase() })}
                  required
                />
                <button type="submit" className="btn btn-primary">Create</button>
              </div>
            </form>
          </div>

          <div className="codes-list">
            <h3>Existing Codes</h3>
            <table className="codes-table">
              <thead>
                <tr>
                  <th>Department</th>
                  <th>Code</th>
                  <th>Status</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {codes.map(code => (
                  <tr key={code._id}>
                    <td>{code.department}</td>
                    <td><code>{code.code}</code></td>
                    <td>
                      <span className={`badge ${code.isActive ? 'active' : 'inactive'}`}>
                        {code.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>{new Date(code.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'download' && (
        <div className="download-section">
          <div className="download-card">
            <h3>Download Feedback Data</h3>
            <p className="download-description">
              Export feedback data to CSV format with custom filters
            </p>

            <div className="download-filters">
              <div className="filter-group">
                <label>Department</label>
                <select
                  value={downloadFilters.department}
                  onChange={(e) => setDownloadFilters({ ...downloadFilters, department: e.target.value })}
                >
                  <option value="">All Departments</option>
                  {departments.map(dept => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label>Semester</label>
                <select
                  value={downloadFilters.semester}
                  onChange={(e) => setDownloadFilters({ ...downloadFilters, semester: e.target.value })}
                >
                  <option value="">All Semesters</option>
                  {[1, 2, 3, 4, 5, 6].map(sem => (
                    <option key={sem} value={sem}>Semester {sem}</option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label>Start Date</label>
                <input
                  type="date"
                  value={downloadFilters.startDate}
                  onChange={(e) => setDownloadFilters({ ...downloadFilters, startDate: e.target.value })}
                />
              </div>

              <div className="filter-group">
                <label>End Date</label>
                <input
                  type="date"
                  value={downloadFilters.endDate}
                  onChange={(e) => setDownloadFilters({ ...downloadFilters, endDate: e.target.value })}
                />
              </div>
            </div>

            <div className="download-actions">
              <button
                className="btn btn-download"
                onClick={handleDownload}
              >
                📥 Download CSV
              </button>
              <button
                className="btn btn-reset"
                onClick={() => setDownloadFilters({ department: '', semester: '', startDate: '', endDate: '' })}
              >
                Reset Filters
              </button>
            </div>

            <div className="download-info">
              <h4>Download Information</h4>
              <ul>
                <li>CSV format includes: Date, Department, Semester, Category, Sentiment, Sentiment Score, Feedback, Sarcasm Detected, Sarcasm Confidence, Sarcasm Patterns, User, Anonymous</li>
                <li>Use filters to narrow down the data you want to export</li>
                <li>Leave filters empty to download all feedback data</li>
                <li>Date range is inclusive (includes both start and end dates)</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;

