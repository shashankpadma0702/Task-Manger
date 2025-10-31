const express = require('express');
const db = require('../models/Task');
const router = express.Router();

// GET /insights - Get smart insights
router.get('/', (req, res) => {
  const insights = {};

  // Count tasks by priority
  db.get(`SELECT 
    COUNT(*) as total,
    SUM(CASE WHEN priority = 'high' THEN 1 ELSE 0 END) as high_priority,
    SUM(CASE WHEN priority = 'medium' THEN 1 ELSE 0 END) as medium_priority,
    SUM(CASE WHEN priority = 'low' THEN 1 ELSE 0 END) as low_priority
    FROM tasks`, (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    insights.priorityBreakdown = {
      high: row.high_priority,
      medium: row.medium_priority,
      low: row.low_priority,
      total: row.total
    };

    // Get tasks due this week
    db.get(`SELECT COUNT(*) as due_soon FROM tasks 
            WHERE due_date BETWEEN date('now') AND date('now', '+7 days') 
            AND status != 'completed'`, (err, row) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      insights.dueThisWeek = row.due_soon;

      // Determine dominant priority
      const priorities = [
        { level: 'high', count: insights.priorityBreakdown.high },
        { level: 'medium', count: insights.priorityBreakdown.medium },
        { level: 'low', count: insights.priorityBreakdown.low }
      ];
      
      const dominant = priorities.reduce((max, curr) => 
        curr.count > max.count ? curr : max
      );

      insights.dominantPriority = dominant.level;
      insights.busyness = insights.dueThisWeek > 3 ? 'busy' : 
                         insights.dueThisWeek > 1 ? 'moderate' : 'light';

      res.json(insights);
    });
  });
});

module.exports = router;