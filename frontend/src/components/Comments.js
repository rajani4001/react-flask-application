import React, { useState } from 'react';

const Comments = ({ task, onAddComment, onUpdateComment, onDeleteComment }) => {
  const [newComment, setNewComment] = useState({
    content: ''
  });
  const [editingComment, setEditingComment] = useState(null);
  const [editContent, setEditContent] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!newComment.content.trim()) {
      return;
    }

    onAddComment(task._id, {
      content: newComment.content.trim(),
      author: 'Anonymous'
    });
    setNewComment({ content: '' });
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    
    if (!editContent.trim()) {
      return;
    }

    onUpdateComment(editingComment._id, {
      content: editContent.trim()
    });
    setEditingComment(null);
    setEditContent('');
  };

  const handleEditClick = (comment) => {
    setEditingComment(comment);
    setEditContent(comment.content);
  };

  const handleCancelEdit = () => {
    setEditingComment(null);
    setEditContent('');
  };

  const handleDeleteComment = (commentId) => {
    if (window.confirm('Are you sure you want to delete this comment?')) {
      onDeleteComment(commentId);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="comments-section">
      <h4>Comments ({task.comments?.length || 0})</h4>
      
      {/* Add Comment Form */}
      <form onSubmit={handleSubmit} className="comment-form">
        <div className="form-row">
          <textarea
            placeholder="Add a comment..."
            value={newComment.content}
            onChange={(e) => setNewComment(prev => ({ ...prev, content: e.target.value }))}
            rows="3"
            required
          />
        </div>
        <button 
          type="submit" 
          className="btn btn-comment"
          disabled={!newComment.content.trim()}
        >
          Add Comment
        </button>
      </form>

      {/* Comments List */}
      <div className="comments-list">
        {task.comments && task.comments.length > 0 ? (
          task.comments.map(comment => (
            <div key={comment._id} className="comment-item">
              {editingComment && editingComment._id === comment._id ? (
                /* Edit Form */
                <form onSubmit={handleEditSubmit} className="edit-comment-form">
                  <textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    rows="3"
                    required
                  />
                  <div className="edit-actions">
                    <button type="submit" className="btn btn-edit-comment">
                      Save
                    </button>
                    <button type="button" onClick={handleCancelEdit} className="btn btn-delete-comment">
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                /* Display Comment */
                <>
                  <div className="comment-header">
                    <span className="comment-date">{formatDate(comment.created_at)}</span>
                    <div className="comment-actions">
                      <button
                        onClick={() => handleEditClick(comment)}
                        className="btn btn-edit-comment"
                        title="Edit comment"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteComment(comment._id)}
                        className="btn btn-delete-comment"
                        title="Delete comment"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  <div className="comment-content">
                    {comment.content}
                  </div>
                </>
              )}
            </div>
          ))
        ) : (
          <p className="no-comments">No comments yet. Be the first to comment!</p>
        )}
      </div>
    </div>
  );
};

export default Comments;