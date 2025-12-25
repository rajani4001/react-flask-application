import pytest
import json
import os
import sys
import tempfile

# Add the backend directory to Python path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app import app

@pytest.fixture
def client():
    """Create test client"""
    # Create temporary file for testing
    db_fd, app.config['DB_FILE'] = tempfile.mkstemp()
    app.config['TESTING'] = True
    
    with app.test_client() as client:
        yield client
    
    # Clean up
    os.close(db_fd)
    os.unlink(app.config['DB_FILE'])

@pytest.fixture
def sample_task():
    """Sample task data for testing"""
    return {
        'title': 'Test Task',
        'description': 'This is a test task'
    }

class TestTaskAPI:
    """Test cases for Task CRUD operations"""
    
    def test_health_check(self, client):
        """Test health endpoint"""
        response = client.get('/api/health')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['status'] == 'healthy'
    
    def test_create_task(self, client, sample_task):
        """Test creating a new task"""
        response = client.post('/api/tasks', 
                             data=json.dumps(sample_task),
                             content_type='application/json')
        
        assert response.status_code == 201
        data = json.loads(response.data)
        assert data['title'] == sample_task['title']
        assert data['description'] == sample_task['description']
        assert data['completed'] == False
        assert '_id' in data
        assert 'created_at' in data
        assert 'updated_at' in data
    
    def test_create_task_missing_title(self, client):
        """Test creating task without title should fail"""
        response = client.post('/api/tasks',
                             data=json.dumps({'description': 'No title'}),
                             content_type='application/json')
        
        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'error' in data
    
    def test_get_all_tasks(self, client, sample_task):
        """Test getting all tasks"""
        # Create a task first
        client.post('/api/tasks',
                   data=json.dumps(sample_task),
                   content_type='application/json')
        
        response = client.get('/api/tasks')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert len(data) == 1
        assert data[0]['title'] == sample_task['title']
    
    def test_update_task(self, client, sample_task):
        """Test updating a task"""
        # Create a task first
        create_response = client.post('/api/tasks',
                                    data=json.dumps(sample_task),
                                    content_type='application/json')
        task_data = json.loads(create_response.data)
        task_id = task_data['_id']
        
        # Update the task
        updated_data = {
            'title': 'Updated Task',
            'completed': True
        }
        
        response = client.put(f'/api/tasks/{task_id}',
                            data=json.dumps(updated_data),
                            content_type='application/json')
        
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['title'] == updated_data['title']
        assert data['completed'] == updated_data['completed']
    
    def test_delete_task(self, client, sample_task):
        """Test deleting a task"""
        # Create a task first
        create_response = client.post('/api/tasks',
                                    data=json.dumps(sample_task),
                                    content_type='application/json')
        task_data = json.loads(create_response.data)
        task_id = task_data['_id']
        
        # Delete the task
        response = client.delete(f'/api/tasks/{task_id}')
        assert response.status_code == 200
        
        # Verify task is deleted
        get_response = client.get('/api/tasks')
        tasks = json.loads(get_response.data)
        assert len(tasks) == 0
    
    def test_get_nonexistent_task_update(self, client):
        """Test updating a task that doesn't exist"""
        response = client.put('/api/tasks/nonexistent-id',
                            data=json.dumps({'title': 'Updated'}),
                            content_type='application/json')
        assert response.status_code == 404

class TestCommentAPI:
    """Test cases for Comment CRUD operations"""
    
    def test_add_comment(self, client, sample_task):
        """Test adding a comment to a task"""
        # Create a task first
        create_response = client.post('/api/tasks',
                                    data=json.dumps(sample_task),
                                    content_type='application/json')
        task_data = json.loads(create_response.data)
        task_id = task_data['_id']
        
        # Add comment
        comment_data = {'content': 'This is a test comment'}
        response = client.post(f'/api/tasks/{task_id}/comments',
                             data=json.dumps(comment_data),
                             content_type='application/json')
        
        assert response.status_code == 201
        data = json.loads(response.data)
        assert data['content'] == comment_data['content']
        assert '_id' in data
        assert 'created_at' in data
    
    def test_add_comment_missing_content(self, client, sample_task):
        """Test adding comment without content should fail"""
        # Create a task first
        create_response = client.post('/api/tasks',
                                    data=json.dumps(sample_task),
                                    content_type='application/json')
        task_data = json.loads(create_response.data)
        task_id = task_data['_id']
        
        response = client.post(f'/api/tasks/{task_id}/comments',
                             data=json.dumps({}),
                             content_type='application/json')
        
        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'error' in data
    
    def test_update_comment(self, client, sample_task):
        """Test updating a comment"""
        # Create task and comment
        create_response = client.post('/api/tasks',
                                    data=json.dumps(sample_task),
                                    content_type='application/json')
        task_data = json.loads(create_response.data)
        task_id = task_data['_id']
        
        comment_response = client.post(f'/api/tasks/{task_id}/comments',
                                     data=json.dumps({'content': 'Original comment'}),
                                     content_type='application/json')
        comment_data = json.loads(comment_response.data)
        comment_id = comment_data['_id']
        
        # Update comment
        updated_comment = {'content': 'Updated comment'}
        response = client.put(f'/api/comments/{comment_id}',
                            data=json.dumps(updated_comment),
                            content_type='application/json')
        
        assert response.status_code == 200
    
    def test_delete_comment(self, client, sample_task):
        """Test deleting a comment"""
        # Create task and comment
        create_response = client.post('/api/tasks',
                                    data=json.dumps(sample_task),
                                    content_type='application/json')
        task_data = json.loads(create_response.data)
        task_id = task_data['_id']
        
        comment_response = client.post(f'/api/tasks/{task_id}/comments',
                                     data=json.dumps({'content': 'Comment to delete'}),
                                     content_type='application/json')
        comment_data = json.loads(comment_response.data)
        comment_id = comment_data['_id']
        
        # Delete comment
        response = client.delete(f'/api/comments/{comment_id}')
        assert response.status_code == 200
    
    def test_add_comment_to_nonexistent_task(self, client):
        """Test adding comment to non-existent task"""
        response = client.post('/api/tasks/nonexistent-id/comments',
                             data=json.dumps({'content': 'Test comment'}),
                             content_type='application/json')
        assert response.status_code == 404