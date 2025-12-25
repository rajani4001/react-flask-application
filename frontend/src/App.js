import React, { useState, useEffect } from 'react';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';
import { taskAPI } from './services/api';
import './App.css';

function App() {
  const [tasks, setTasks] = useState([]);
  const [editingTask, setEditingTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    try {
      setLoading(true);
      const tasksData = await taskAPI.getAllTasks();
      // Only show tasks that have been updated (have updated_at different from created_at)
      const updatedTasks = tasksData.filter(task => 
        task.updated_at && task.updated_at !== task.created_at
      );
      setTasks(updatedTasks);
      setError('');
    } catch (err) {
      setError('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (message, type = 'success') => {
    if (type === 'success') {
      setSuccess(message);
      setError('');
    } else {
      setError(message);
      setSuccess('');
    }
    
    setTimeout(() => {
      setSuccess('');
      setError('');
    }, 3000);
  };

  const handleCreateTask = async (taskData) => {
    try {
      const newTask = await taskAPI.createTask(taskData);
      // Reload tasks to show updated list
      await loadTasks();
      showMessage('Task created successfully!');
    } catch (err) {
      showMessage('Failed to create task', 'error');
    }
  };

  const handleUpdateTask = async (taskData) => {
    try {
      const updatedTask = await taskAPI.updateTask(editingTask._id, taskData);
      setTasks(prev => {
        const filtered = prev.filter(task => task._id !== editingTask._id);
        return [updatedTask, ...filtered];
      });
      setEditingTask(null);
      showMessage('Task updated successfully!');
    } catch (err) {
      showMessage('Failed to update task', 'error');
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return;
    }

    try {
      await taskAPI.deleteTask(taskId);
      setTasks(prev => prev.filter(task => task._id !== taskId));
      showMessage('Task deleted successfully!');
    } catch (err) {
      showMessage('Failed to delete task', 'error');
    }
  };

  const handleToggleComplete = async (taskId, completed) => {
    try {
      const updatedTask = await taskAPI.updateTask(taskId, { completed });
      setTasks(prev => prev.map(task => 
        task._id === taskId ? updatedTask : task
      ));
      showMessage(`Task marked as ${completed ? 'completed' : 'pending'}!`);
    } catch (err) {
      showMessage('Failed to update task', 'error');
    }
  };

  const handleAddComment = async (taskId, commentData) => {
    try {
      const newComment = await taskAPI.addComment(taskId, commentData);
      setTasks(prev => prev.map(task => 
        task._id === taskId 
          ? { ...task, comments: [...(task.comments || []), newComment] }
          : task
      ));
      showMessage('Comment added successfully!');
    } catch (err) {
      showMessage('Failed to add comment', 'error');
    }
  };

  const handleUpdateComment = async (commentId, commentData) => {
    try {
      const updatedComment = await taskAPI.updateComment(commentId, commentData);
      setTasks(prev => prev.map(task => ({
        ...task,
        comments: task.comments?.map(comment => 
          comment._id === commentId ? updatedComment : comment
        ) || []
      })));
      showMessage('Comment updated successfully!');
    } catch (err) {
      showMessage('Failed to update comment', 'error');
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await taskAPI.deleteComment(commentId);
      setTasks(prev => prev.map(task => ({
        ...task,
        comments: task.comments?.filter(comment => comment._id !== commentId) || []
      })));
      showMessage('Comment deleted successfully!');
    } catch (err) {
      showMessage('Failed to delete comment', 'error');
    }
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
  };

  const handleCancelEdit = () => {
    setEditingTask(null);
  };

  if (loading) {
    return (
      <div className="app">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading updated tasks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <h1>Task Manager</h1>
          <p>Manage Your Task</p>
        </header>

        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        {success && (
          <div className="alert alert-success">
            {success}
          </div>
        )}

        <div className="main-content">
          <div className="sidebar">
            <TaskForm
              task={editingTask}
              onSubmit={editingTask ? handleUpdateTask : handleCreateTask}
              onCancel={handleCancelEdit}
              isEditing={!!editingTask}
            />
          </div>

          <div className="content">
            <TaskList
              tasks={tasks}
              onEdit={handleEditTask}
              onDelete={handleDeleteTask}
              onToggleComplete={handleToggleComplete}
              onAddComment={handleAddComment}
              onUpdateComment={handleUpdateComment}
              onDeleteComment={handleDeleteComment}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;