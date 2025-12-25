import React, { useState } from 'react';
import TaskItem from './TaskItem';

const TaskList = ({ tasks, onEdit, onDelete, onToggleComplete, onAddComment, onUpdateComment, onDeleteComment }) => {
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('created_at');

  const filteredTasks = tasks.filter(task => {
    switch (filter) {
      case 'completed':
        return task.completed;
      case 'pending':
        return !task.completed;
      default:
        return true;
    }
  });

  const sortedTasks = [...filteredTasks].sort((a, b) => {
    switch (sortBy) {
      case 'title':
        return a.title.localeCompare(b.title);
      case 'completed':
        return a.completed - b.completed;
      case 'updated_at':
        return new Date(b.updated_at) - new Date(a.updated_at);
      default: // created_at
        return new Date(b.created_at) - new Date(a.created_at);
    }
  });

  const taskStats = {
    total: tasks.length,
    completed: tasks.filter(t => t.completed).length,
    pending: tasks.filter(t => !t.completed).length
  };

  return (
    <div className="task-list">
      <div className="task-list-header">
        <h2>Tasks ({taskStats.total})</h2>
        <div className="task-stats">
          <span className="stat completed">{taskStats.completed} Completed</span>
          <span className="stat pending">{taskStats.pending} Pending</span>
        </div>
      </div>

      <div className="task-controls">
        <div className="filter-controls">
          <label>Filter:</label>
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="all">All Tasks</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        <div className="sort-controls">
          <label>Sort by:</label>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="created_at">Date Created</option>
            <option value="updated_at">Date Updated</option>
            <option value="title">Title</option>
            <option value="completed">Status</option>
          </select>
        </div>
      </div>

      <div className="tasks-container">
        {sortedTasks.length === 0 ? (
          <div className="no-tasks">
            {tasks.length === 0 ? (
              <div>
                <h3>No Updated Tasks Found</h3>
                <p>Tasks will appear here once they have been updated. Create and then edit a task to see it in this list.</p>
              </div>
            ) : (
              <p>No tasks match the current filter.</p>
            )}
          </div>
        ) : (
          sortedTasks.map(task => (
            <TaskItem
              key={task.id}
              task={task}
              onEdit={onEdit}
              onDelete={onDelete}
              onToggleComplete={onToggleComplete}
              onAddComment={onAddComment}
              onUpdateComment={onUpdateComment}
              onDeleteComment={onDeleteComment}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default TaskList;