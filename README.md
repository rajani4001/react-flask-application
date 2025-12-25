# Task Manager

A simple task management application built with Flask and React.

## Features

- Create, edit, and delete tasks
- Add comments to tasks
- Mark tasks as complete
- Clean and responsive interface

## Project Structure

```
task-manager/
├── backend/
│   ├── app.py
│   ├── requirements.txt
│   └── mongodb_tasks.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── TaskForm.js
│   │   │   ├── TaskList.js
│   │   │   ├── TaskItem.js
│   │   │   └── Comments.js
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.js
│   │   └── App.css
│   └── package.json
└── README.md
```

## Setup

### Backend
```bash
cd backend
pip install -r requirements.txt
python app.py
```

### Frontend
```bash
cd frontend
npm install
npm start
```

## API Endpoints

- GET /api/tasks - Get all tasks
- POST /api/tasks - Create task
- PUT /api/tasks/{id} - Update task
- DELETE /api/tasks/{id} - Delete task
- POST /api/tasks/{id}/comments - Add comment
- PUT /api/comments/{id} - Update comment
- DELETE /api/comments/{id} - Delete comment

## Technologies Used

**Backend:**
- Flask
- MongoDB (JSON file storage)
- Flask-CORS

**Frontend:**
- React
- Axios
- CSS3

## How to Use

1. Start the backend server on port 5000
2. Start the frontend server on port 3000
3. Open http://localhost:3000 in your browser
4. Create tasks using the form
5. Add comments by clicking on tasks
6. Edit or delete tasks and comments as needed

## Notes

- Tasks are stored in a JSON file that acts like MongoDB
- Only updated tasks are shown in the interface
- The app uses a warm sky blue color theme
- All operations work without page refresh