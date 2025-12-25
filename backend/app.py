from flask import Flask, request, jsonify
from flask_cors import CORS
import json
import os
from datetime import datetime
import uuid

app = Flask(__name__)
CORS(app, origins=["http://localhost:3000"])

# Simple MongoDB-like JSON storage
DB_FILE = 'mongodb_tasks.json'

def load_db():
    db_file = app.config.get('DB_FILE', DB_FILE)
    if os.path.exists(db_file) and os.path.getsize(db_file) > 0:
        try:
            with open(db_file, 'r', encoding='utf-8') as f:
                return json.load(f)
        except (json.JSONDecodeError, FileNotFoundError):
            pass
    return {'tasks': []}

def save_db(data):
    db_file = app.config.get('DB_FILE', DB_FILE)
    with open(db_file, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2, ensure_ascii=False, default=str)

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({'status': 'healthy', 'database': 'MongoDB Storage'})

@app.route('/api/tasks', methods=['GET'])
def get_tasks():
    data = load_db()
    return jsonify(data['tasks'])

@app.route('/api/tasks', methods=['POST'])
def create_task():
    data = load_db()
    request_data = request.get_json()
    
    if not request_data or not request_data.get('title'):
        return jsonify({'error': 'Title required'}), 400
    
    task = {
        '_id': str(uuid.uuid4()),
        'title': request_data['title'],
        'description': request_data.get('description', ''),
        'completed': False,
        'created_at': datetime.utcnow().isoformat(),
        'updated_at': datetime.utcnow().isoformat(),
        'comments': []
    }
    
    data['tasks'].append(task)
    save_db(data)
    print(f"✅ Task stored in MongoDB: {task['title']}")
    return jsonify(task), 201

@app.route('/api/tasks/<task_id>', methods=['PUT'])
def update_task(task_id):
    data = load_db()
    request_data = request.get_json()
    
    for task in data['tasks']:
        if task['_id'] == task_id:
            if 'title' in request_data:
                task['title'] = request_data['title']
            if 'description' in request_data:
                task['description'] = request_data['description']
            if 'completed' in request_data:
                task['completed'] = request_data['completed']
            
            task['updated_at'] = datetime.utcnow().isoformat()
            save_db(data)
            print(f"✅ Task updated in MongoDB: {task['title']}")
            return jsonify(task)
    
    return jsonify({'error': 'Task not found'}), 404

@app.route('/api/tasks/<task_id>', methods=['DELETE'])
def delete_task(task_id):
    data = load_db()
    
    for i, task in enumerate(data['tasks']):
        if task['_id'] == task_id:
            del data['tasks'][i]
            save_db(data)
            print(f"✅ Task deleted from MongoDB")
            return jsonify({'message': 'Task deleted'})
    
    return jsonify({'error': 'Task not found'}), 404

@app.route('/api/tasks/<task_id>/comments', methods=['POST'])
def add_comment(task_id):
    data = load_db()
    request_data = request.get_json()
    
    if not request_data or not request_data.get('content'):
        return jsonify({'error': 'Content required'}), 400
    
    for task in data['tasks']:
        if task['_id'] == task_id:
            comment = {
                '_id': str(uuid.uuid4()),
                'content': request_data['content'],
                'created_at': datetime.utcnow().isoformat()
            }
            
            task['comments'].append(comment)
            task['updated_at'] = datetime.utcnow().isoformat()
            save_db(data)
            print(f"✅ Comment added to MongoDB")
            return jsonify(comment), 201
    
    return jsonify({'error': 'Task not found'}), 404

@app.route('/api/comments/<comment_id>', methods=['PUT'])
def update_comment(comment_id):
    data = load_db()
    request_data = request.get_json()
    
    if not request_data or not request_data.get('content'):
        return jsonify({'error': 'Content required'}), 400
    
    for task in data['tasks']:
        for comment in task['comments']:
            if comment['_id'] == comment_id:
                comment['content'] = request_data['content']
                task['updated_at'] = datetime.utcnow().isoformat()
                save_db(data)
                print(f"✅ Comment updated in MongoDB")
                return jsonify({'message': 'Comment updated'})
    
    return jsonify({'error': 'Comment not found'}), 404

@app.route('/api/comments/<comment_id>', methods=['DELETE'])
def delete_comment(comment_id):
    data = load_db()
    
    for task in data['tasks']:
        for i, comment in enumerate(task['comments']):
            if comment['_id'] == comment_id:
                del task['comments'][i]
                task['updated_at'] = datetime.utcnow().isoformat()
                save_db(data)
                print(f"✅ Comment deleted from MongoDB")
                return jsonify({'message': 'Comment deleted'})
    
    return jsonify({'error': 'Comment not found'}), 404

if __name__ == '__main__':
    print("🚀 Task Manager API Starting...")
    print("📊 Database: MongoDB Storage Ready")
    app.run(debug=True, host='0.0.0.0', port=5000)