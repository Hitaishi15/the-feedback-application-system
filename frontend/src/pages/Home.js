import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Home.css';

const Home = () => {
  const { user } = useAuth();

  return (
    <div className="home-container">
      <section className="intro-section">
        <div className="intro-content">
          <h1 className="intro-title">Student Feedback System</h1>
          <p className="intro-description">
            A transparent platform where students share feedback about their academic experience,
            and departments track and respond to concerns. All submissions are reviewed and
            categorized to identify patterns and drive improvements.
          </p>
          
          <div className="intro-actions">
            {user ? (
              <>
                <Link to="/submit-feedback" className="action-btn primary">Submit Feedback</Link>
                <Link to="/community" className="action-btn secondary">View Community Posts</Link>
                <Link to="/my-feedback" className="action-btn secondary">My Submissions</Link>
              </>
            ) : (
              <>
                <Link to="/register" className="action-btn primary">Create Account</Link>
                <Link to="/login" className="action-btn secondary">Sign In</Link>
              </>
            )}
          </div>
        </div>
      </section>

      <section id="principles" className="principles-section">
        <div className="principles-content">
          <h2 className="principles-title">Why Your Voice Matters</h2>
          <p className="principles-intro">
            This platform exists to ensure student perspectives are heard, considered, and
            reflected in decisions that shape the academic environment.
          </p>

          <div className="principles-grid">
            <div className="principle-item">
              <h3 className="principle-heading">Thoughtful Consideration</h3>
              <p className="principle-text">
                Every perspective shared here is treated as meaningful input. Departments are
                responsible for engaging with student feedback and using it to inform their
                decisions and priorities.
              </p>
            </div>

            <div className="principle-item">
              <h3 className="principle-heading">Shared Visibility</h3>
              <p className="principle-text">
                Feedback becomes part of a collective record that both students and departments
                can access. This shared visibility creates mutual awareness and helps identify
                what matters most to the community.
              </p>
            </div>

            <div className="principle-item">
              <h3 className="principle-heading">Ongoing Dialogue</h3>
              <p className="principle-text">
                Improvement happens through continuous exchange. Students can discuss concerns,
                departments can respond, and the conversation evolves as circumstances change and
                new perspectives emerge.
              </p>
            </div>

            <div className="principle-item">
              <h3 className="principle-heading">Meaningful Outcomes</h3>
              <p className="principle-text">
                Participation contributes to tangible change. When feedback influences decisions,
                those outcomes are communicated back, creating a transparent connection between
                student input and institutional response.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="process" className="process-section">
        <div className="process-header">
          <h2 className="process-title">How Feedback Moves Through the System</h2>
          <p className="process-subtitle">From submission to resolution</p>
        </div>

        <div className="process-flow">
          <div className="process-step">
            <div className="step-number">1</div>
            <h3 className="step-title">Submit</h3>
            <p className="step-description">
              Students submit feedback anonymously or with their identity. Each submission is
              categorized and analyzed for sentiment.
            </p>
          </div>

          <div className="flow-arrow">→</div>

          <div className="process-step">
            <div className="step-number">2</div>
            <h3 className="step-title">Review</h3>
            <p className="step-description">
              Department administrators review submissions, identify patterns, and prioritize
              issues based on frequency and impact.
            </p>
          </div>

          <div className="flow-arrow">→</div>

          <div className="process-step">
            <div className="step-number">3</div>
            <h3 className="step-title">Action</h3>
            <p className="step-description">
              Departments implement changes, update policies, or provide responses. Progress
              is tracked and visible to the community.
            </p>
          </div>

          <div className="flow-arrow">→</div>

          <div className="process-step">
            <div className="step-number">4</div>
            <h3 className="step-title">Outcome</h3>
            <p className="step-description">
              Results are communicated back through the platform. Students see how their
              feedback contributed to tangible improvements.
            </p>
          </div>
        </div>
      </section>

      <section className="transparency-section">
        <div className="transparency-content">
          <div className="transparency-text">
            <h2 className="transparency-title">Feedback Lifecycle & Transparency</h2>
            <p className="transparency-description">
              Every submission goes through a documented review process. Departments mark feedback
              as acknowledged, under review, or resolved. This visibility ensures accountability
              and helps students understand how their input drives change.
            </p>
            <ul className="transparency-list">
              <li>All feedback is categorized by topic and department</li>
              <li>Sentiment analysis helps prioritize urgent concerns</li>
              <li>Status updates show progress on each submission</li>
              <li>Anonymous submissions protect student privacy</li>
              <li>Community discussions allow collaborative problem-solving</li>
            </ul>
          </div>
          
          <div className="transparency-visual">
            <div className="status-example">
              <div className="status-row">
                <span className="status-label">Submitted</span>
                <div className="status-bar">
                  <div className="status-fill" style={{ width: '100%', backgroundColor: '#94a3b8' }}></div>
                </div>
                <span className="status-count">247</span>
              </div>
              <div className="status-row">
                <span className="status-label">Under Review</span>
                <div className="status-bar">
                  <div className="status-fill" style={{ width: '65%', backgroundColor: '#3b82f6' }}></div>
                </div>
                <span className="status-count">161</span>
              </div>
              <div className="status-row">
                <span className="status-label">In Progress</span>
                <div className="status-bar">
                  <div className="status-fill" style={{ width: '40%', backgroundColor: '#f59e0b' }}></div>
                </div>
                <span className="status-count">99</span>
              </div>
              <div className="status-row">
                <span className="status-label">Resolved</span>
                <div className="status-bar">
                  <div className="status-fill" style={{ width: '85%', backgroundColor: '#10b981' }}></div>
                </div>
                <span className="status-count">210</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="engagement-section">
        <div className="engagement-content">
          <h2 className="engagement-title">Participate in Your Department's Feedback</h2>
          <p className="engagement-description">
            Browse feedback by department, contribute to ongoing discussions, or submit a new
            issue. Your participation helps identify priorities and drive meaningful change.
          </p>
          
          <div className="engagement-actions">
            {user ? (
              <>
                <Link to="/analytics" className="engagement-link">
                  {user.role === 'admin' 
                    ? 'View System Analytics →' 
                    : `View ${user.department} Analytics →`
                  }
                </Link>
                <Link to="/submit-feedback" className="engagement-link">
                  Submit New Feedback →
                </Link>
              </>
            ) : (
              <Link to="/register" className="engagement-link">
                Create an Account to Get Started →
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
