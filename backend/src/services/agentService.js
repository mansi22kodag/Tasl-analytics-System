const Groq = require('groq-sdk');
const Task = require('../models/Task');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// Tools defined in OpenAI-compatible format (Groq uses same format)
const tools = [
  {
    type: 'function',
    function: {
      name: 'create_task',
      description: 'Create a new task with a title, category, and optional due date',
      parameters: {
        type: 'object',
        properties: {
          title: { type: 'string', description: 'The task title' },
          category: { type: 'string', description: 'Category such as Work, Health, Learning, Personal' },
          due_date: { type: ['string', 'null'], description: 'Due date in YYYY-MM-DD format. Optional.' }
        },
        required: ['title', 'category']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'get_tasks',
      description: 'Fetch all tasks. Can filter by category or status. Pass null for any filter you do not want to use.',
      parameters: {
        type: 'object',
        properties: {
          category: { type: ['string', 'null'], description: 'Filter tasks by this category. Pass null to skip.' },
          status: { type: ['string', 'null'], description: 'Filter by status: pending or completed. Pass null to skip.' }
        }
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'update_task',
      description: 'Update a task by its ID. Use to mark tasks complete or edit details.',
      parameters: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'The MongoDB task ID' },
          status: { type: ['string', 'null'], description: 'New status: pending or completed' },
          title: { type: ['string', 'null'], description: 'New title' },
          category: { type: ['string', 'null'], description: 'New category' },
          due_date: { type: ['string', 'null'], description: 'New due date in YYYY-MM-DD format' }
        },
        required: ['id']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'delete_task',
      description: 'Delete a task permanently by its ID',
      parameters: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'The MongoDB task ID to delete' }
        },
        required: ['id']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'get_analytics',
      description: 'Get productivity analytics: total tasks, completion rate, category breakdown',
      parameters: {
        type: 'object',
        properties: {}
      }
    }
  }
];

// Execute the actual tool call against MongoDB
async function executeTool(name, args) {
  if (name === 'create_task') {
    const task = new Task({
      title: args.title,
      category: args.category,
      due_date: args.due_date || null
    });
    await task.save();
    return task;
  }

  if (name === 'get_tasks') {
  const filter = {};
  if (args.category && args.category !== 'null') filter.category = args.category;
  if (args.status && args.status !== 'null') filter.status = args.status;
  return await Task.find(filter).sort({ created_at: -1 });
}

  if (name === 'update_task') {
    const { id, ...updates } = args;
    const task = await Task.findByIdAndUpdate(
      id, updates, { returnDocument: 'after', runValidators: true }
    );
    if (!task) return { error: 'Task not found' };
    return task;
  }

  if (name === 'delete_task') {
    await Task.findByIdAndDelete(args.id);
    return { deleted: true, id: args.id };
  }

  if (name === 'get_analytics') {
    const total_tasks = await Task.countDocuments();
    const completed_tasks = await Task.countDocuments({ status: 'completed' });
    const completion_rate = total_tasks > 0
      ? Math.round((completed_tasks / total_tasks) * 100)
      : 0;
    const categoryAgg = await Task.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);
    const category_breakdown = {};
    categoryAgg.forEach(item => { category_breakdown[item._id] = item.count; });
    return { total_tasks, completed_tasks, completion_rate, category_breakdown };
  }

  return { error: `Unknown tool: ${name}` };
}

// Main agent function with full agentic loop
async function runAgent(userMessage, conversationHistory) {
  let historyArray = Array.isArray(conversationHistory) ? conversationHistory : [];

  // Build messages array — system prompt first, then history, then new message
  const messages = [
    {
      role: 'system',
      content: `You are a personal productivity assistant. You help users manage their tasks and give grounded productivity advice based on their real data.

Today's date is ${new Date().toISOString().split('T')[0]}.

Rules:
- Always use the available tools to read real data before giving advice
- Never make up or guess task data — always fetch it first
- When a user asks to do multiple things, chain multiple tool calls to accomplish all of them
- Ground every recommendation in the user's real analytics
- If the user's intent is unclear, ask a clarifying question instead of guessing`
    },
    // Add valid conversation history
    ...historyArray
      .filter(m => m.role === 'user' || m.role === 'assistant')
      .slice(-10)
      .map(m => ({ role: m.role, content: m.content })),
    // Add current user message
    { role: 'user', content: userMessage }
  ];

  const actionsLog = [];

  // Agentic loop — keep running until no more tool calls
  while (true) {
    const response = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      messages,
      tools,
      tool_choice: 'auto',
      max_tokens: 1024
    });

    const responseMessage = response.choices[0].message;
    messages.push(responseMessage);

    // No tool calls — return final reply
    if (!responseMessage.tool_calls || responseMessage.tool_calls.length === 0) {
      return { reply: responseMessage.content, actions: actionsLog };
    }

    // Execute each tool call
    for (const toolCall of responseMessage.tool_calls) {
      const name = toolCall.function.name;
      const args = JSON.parse(toolCall.function.arguments);

      console.log(`Agent calling tool: ${name}`, args);
      const result = await executeTool(name, args);
      actionsLog.push({ tool: name, args });

      // Add tool result back to messages
      messages.push({
        role: 'tool',
        tool_call_id: toolCall.id,
        content: JSON.stringify(result)
      });
    }
  }
}

module.exports = { runAgent };
