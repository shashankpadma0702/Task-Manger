const express = require('express');
const db = require('../models/Task');
const router = express.Router();

// POST /tasks - Create new task
router.post('/', (req, res) => {
  const { title, description, priority, due_date, status } = req.body;
  
  if (!title) {
    return res.status(400).json({ error: 'Title is required' });
  }

  const sql = `INSERT INTO tasks (title, description, priority, due_date, status) 
               VALUES (?, ?, ?, ?, ?)`;
  
  db.run(sql, [title, description, priority, due_date, status], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ 
      id: this.lastID,
      message: 'Task created successfully'
    });
  });
});

// GET /tasks - List all tasks with filtering
router.get('/', (req, res) => {
  const { status, priority, sort } = req.query;
  let sql = 'SELECT * FROM tasks WHERE 1=1';
  const params = [];

  if (status) {
    sql += ' AND status = ?';
    params.push(status);
  }

  if (priority) {
    sql += ' AND priority = ?';
    params.push(priority);
  }

  if (sort === 'due_date') {
    sql += ' ORDER BY due_date ASC';
  } else {
    sql += ' ORDER BY created_at DESC';
  }

  db.all(sql, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// PATCH /tasks/:id - Update task
router.patch('/:id', (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  
  const allowedFields = ['title', 'description', 'priority', 'due_date', 'status'];
  const updateFields = [];
  const values = [];

  Object.keys(updates).forEach(key => {
    if (allowedFields.includes(key)) {
      updateFields.push(`${key} = ?`);
      values.push(updates[key]);
    }
  });

  if (updateFields.length === 0) {
    return res.status(400).json({ error: 'No valid fields to update' });
  }

  values.push(id);
  const sql = `UPDATE tasks SET ${updateFields.join(', ')} WHERE id = ?`;

  db.run(sql, values, function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: 'Task updated successfully' });
  });
});

module.exports = router;