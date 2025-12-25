import React, { useState } from 'react';
import Comments from './Comments';

const TaskItem = ({ task, onEdit, onDelete, onToggleComplete, onAddComment, onUpdateComment, onDeleteComment }) => {
  const [showComments, setShowComments] = useState(false);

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

  const handleToggleComplete = () => {
    onToggleComplete(task._id, !task.completed);
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      onDelete(task._id);
    }
  };

  return (
    <div className={`task-item ${task.completed ? 'completed' : ''}`}>
      <div className="task-content">
        <div className="task-header">
          <h4 className="task-title">{task.title}</h4>
          <div className="task-status">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={task.completed}
                onChange={handleToggleComplete}
              />
              <span className="checkmark"></span>
              {task.completed ? 'Completed' : 'Pending'}
            </label>
          </div>
        </div>
        
        {task.description && (
          <p className="task-description">{task.description}</p>
        )}
        
        <div className="task-meta">
          <small className="task-dates">
            Created: {formatDate(task.created_at)}
            {task.updated_at !== task.created_at && (
              <> | Updated: {formatDate(task.updated_at)}</>
            )}
          </small>
        </div>

        <div className="task-actions-row">
          <button
            onClick={() => setShowComments(!showComments)}
            className="btn btn-comment"
          >
            {showComments ? 'Hide Comments' : `Comments (${task.comments?.length || 0})`}
          </button>
        </div>

        {showComments && (
          <Comments
            task={task}
            onAddComment={onAddComment}
            onUpdateComment={onUpdateComment}
            onDeleteComment={onDeleteComment}
          />
        )}
      </div>
      
      <div className="task-actions">
        <button 
          onClick={() => onEdit(task)} 
          className="btn btn-edit"
          title="Edit task"
        >
          Edit
        </button>
        <button 
          onClick={handleDelete} 
          className="btn btn-delete"
          title="Delete task"
        >
          Delete
        </button>
      </div>
    </div>
  );
};

export default TaskItem;