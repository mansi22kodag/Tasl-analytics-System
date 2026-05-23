const express = require('express');
const router = express.Router();
const { runAgent } = require('../services/agentService');
const Message = require('../models/Message');

// POST /agent/chat
router.post('/chat', async (req, res) => {
  try {
    const { message, conversation_history } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'message is required' });
    }

    // Always pass a clean array — never undefined or null
    const history = Array.isArray(conversation_history) ? conversation_history : [];

    const { reply, actions } = await runAgent(message, history);

    // Save to DB
    await Message.create({ role: 'user', content: message });
    await Message.create({ role: 'assistant', content: reply, actions });

    res.json({ reply, actions });
  } catch (err) {
    console.error('Agent error:', err.message);
    res.status(500).json({ error: 'Agent failed: ' + err.message });
  }
});

// GET /agent/history
router.get('/history', async (req, res) => {
  try {
    const messages = await Message.find().sort({ created_at: 1 }).limit(50);
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;