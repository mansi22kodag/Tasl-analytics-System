What I Built — Personal Task Analytics App

Backend (Node.js + Express + MongoDB)
Built a REST API with 6 endpoints — create, read, update, delete tasks, get analytics, and an AI agent chat endpoint. 
Used MongoDB with Mongoose for data storage with two collections — Tasks and Messages.
Analytics uses MongoDB aggregation to calculate completion rate and category breakdown in real time.

AI Agent (Groq — llama-3.1-8b-instant)
Built a genuine agentic loop where the agent chains multiple tool calls in a single request. Exposed 5 tools to the agent — create task, get tasks, update task, delete task, and get analytics. The agent always fetches real data from MongoDB before responding — it never fabricates anything. Switched from Google Gemini (quota issues) to Groq (free, reliable).

Frontend (React + Vite)
Built 4 pages as required by the assignment — Task List with category and status filter pills, Add Task form, Analytics Dashboard with bar and pie charts using Recharts, and an AI Assistant chat page that shows which tools the agent called. Added light and dark theme toggle with localStorage persistence.

Database
Used MongoDB locally for development 