const express = require('express');
const router = express.Router();
const Task = require('../models/Task');

// GET /analytics
router.get('/', async (req, res) => {
  try {
    const total_tasks = await Task.countDocuments();
    const completed_tasks = await Task.countDocuments({ status: 'completed' });
    const completion_rate = total_tasks > 0
      ? Math.round((completed_tasks / total_tasks) * 100)
      : 0;

    // Group by category using MongoDB aggregation
    const categoryAgg = await Task.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

    const category_breakdown = {};
    categoryAgg.forEach(item => {
      category_breakdown[item._id] = item.count;
    });

    res.json({ total_tasks, completed_tasks, completion_rate, category_breakdown });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;