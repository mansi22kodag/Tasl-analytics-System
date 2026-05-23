require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();

// Connect to MongoDB first
connectDB();

// Middleware
app.use(cors());
app.use(express.json());

// Mount all routes
app.use('/tasks', require('./routes/tasks'));
app.use('/analytics', require('./routes/analytics'));
app.use('/agent', require('./routes/agent'));

// Health check endpoint
app.get('/', (req, res) => {
  res.json({ status: 'Task Analytics API is running' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});