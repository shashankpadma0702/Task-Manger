Task Tracker with Smart Insights
A simple web application to manage your tasks with smart insights about your workload and priorities.

What This Project Does
This is a task management tool where you can:

Create tasks with titles, descriptions, priorities, and due dates

View all your tasks in an organized list

Filter tasks by status or priority

Sort tasks by due date

Get smart insights about your workload (like how busy your week looks)

🛠 Technologies I Used
Backend
Node.js - Runtime environment

Express.js - Web framework

SQLite - Database (simple file-based, no setup needed)

CORS - To allow frontend-backend communication

Frontend
HTML5 - Page structure

CSS3 - Styling and layout

JavaScript - Interactive functionality

Fetch API - To communicate with backend

📁 Project Structure
text
task-tracker/
├── backend/ # Server code
│ ├── models/ # Database setup
│ ├── routes/ # API endpoints
│ └── server.js # Main server file
├── frontend/ # Client code
│ ├── index.html # Main page
│ ├── styles.css # All styling
│ └── script.js # Frontend logic
└── README.md # This file
How to Run This Project
Prerequisites
Node.js installed on your computer

Python (for frontend server) or use Live Server in VS Code

Step 1: Start the Backend
Open terminal and run:

bash
cd backend
node server.js
You should see: Server running on http://10.92.197.174:5000

Step 2: Start the Frontend
Open another terminal and run:

bash
cd frontend
python -m http.server 8000
Or if you have VS Code, right-click index.html and choose "Open with Live Server"

Step 3: Open in Browser
Go to:http://10.92.197.174:8080/
