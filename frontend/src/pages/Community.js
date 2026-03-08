import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Community.css';

const Community = () => {
  const [posts, setPosts] = useState([]);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [postType, setPostType] = useState('');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [replyContent, setReplyContent] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const postTypes = ['Question', 'Discussion', 'Announcement', 'Event', 'Other'];

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    try {
      const res = await axios.get('/api/community/posts');
      setPosts(res.data.posts);
    } catch (err) {
      setError('Failed to load posts');
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await axios.post('/api/community/post', { postType, title, content });
      setSuccess('Post created successfully!');
      setShowCreatePost(false);
      setPostType('');
      setTitle('');
      setContent('');
      loadPosts();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create post');
    }
  };

  const handleReply = async (postId) => {
    if (!replyContent[postId]) return;

    try {
      await axios.post(`/api/community/post/${postId}/reply`, {
        content: replyContent[postId]
      });
      setReplyContent({ ...replyContent, [postId]: '' });
      loadPosts();
    } catch (err) {
      setError('Failed to add reply');
    }
  };

  if (loading) return <div className="loading">Loading community posts...</div>;

  return (
    <div className="community-container">
      <div className="community-header">
        <h1>Community Forum</h1>
        <button 
          className="btn btn-primary"
          onClick={() => setShowCreatePost(!showCreatePost)}
        >
          {showCreatePost ? 'Cancel' : '+ Create Post'}
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {showCreatePost && (
        <div className="create-post-form">
          <h3>Create New Post</h3>
          <form onSubmit={handleCreatePost}>
            <div className="form-group">
              <label>Post Type</label>
              <select
                value={postType}
                onChange={(e) => setPostType(e.target.value)}
                required
              >
                <option value="">Select Type</option>
                {postTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                placeholder="Enter post title"
              />
            </div>

            <div className="form-group">
              <label>Content</label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
                rows="5"
                placeholder="Write your post content..."
              />
            </div>

            <button type="submit" className="btn btn-primary">Post</button>
          </form>
        </div>
      )}

      <div className="posts-list">
        {posts.length === 0 ? (
          <div className="empty-state">
            <p>No posts yet. Be the first to create one!</p>
          </div>
        ) : (
          posts.map(post => (
            <div key={post._id} className="post-card">
              <div className="post-header">
                <span className="post-type">{post.postType}</span>
                <h3>{post.title}</h3>
                <div className="post-meta">
                  <span>By {post.userId?.name || 'Anonymous'}</span>
                  <span>•</span>
                  <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="post-content">
                <p>{post.content}</p>
              </div>

              <div className="post-replies">
                <h4>Replies ({post.replies?.length || 0})</h4>
                {post.replies?.map((reply, idx) => (
                  <div key={idx} className="reply">
                    <strong>{reply.userId?.name || 'Anonymous'}</strong>
                    <p>{reply.content}</p>
                    <small>{new Date(reply.createdAt).toLocaleDateString()}</small>
                  </div>
                ))}

                <div className="reply-form">
                  <input
                    type="text"
                    placeholder="Write a reply..."
                    value={replyContent[post._id] || ''}
                    onChange={(e) => setReplyContent({
                      ...replyContent,
                      [post._id]: e.target.value
                    })}
                  />
                  <button 
                    className="btn btn-secondary"
                    onClick={() => handleReply(post._id)}
                  >
                    Reply
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Community;
