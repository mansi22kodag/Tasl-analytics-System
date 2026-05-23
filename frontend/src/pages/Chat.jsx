import { useState, useEffect, useRef } from 'react';
import { chatWithAgent } from '../services/api';

const suggestions = [
  'Add a gym session for tomorrow under Health',
  'How am I doing this week?',
  'Show me all pending Work tasks',
  'Mark all Learning tasks complete',
];

export default function Chat() {
  const [messages, setMessages] = useState([{
    role: 'assistant',
    content: "Hi! I'm your productivity assistant.\n\nI can create tasks, check your progress, and give advice based on your real data. Try asking me something!"
  }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastActions, setLastActions] = useState([]);
  const bottomRef = useRef();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const send = async (text) => {
    const userMessage = text || input.trim();
    if (!userMessage || loading) return;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);
    setLastActions([]);

    try {
      const history = messages
        .filter(m => m.role === 'user' || m.role === 'assistant')
        .slice(-10)
        .map(m => ({ role: m.role, content: m.content }));

      while (history.length > 0 && history[0].role !== 'user') history.shift();

      const { reply, actions } = await chatWithAgent(userMessage, history);
      setMessages(prev => [...prev, { role: 'assistant', content: reply, actions }]);

      // Deduplicate actions for display
      const unique = [];
      const seen = new Set();
      for (const a of (actions || [])) {
        if (!seen.has(a.tool)) { seen.add(a.tool); unique.push(a); }
      }
      setLastActions(unique);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: '⚠️ Something went wrong. Please try again.' }]);
    }
    setLoading(false);
  };

  return (
    <div className="page" style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 60px)', paddingBottom: '1rem' }}>
      <h1 className="page-title">AI Assistant</h1>
      <p className="muted" style={{ fontSize: '13px', marginTop: '-1rem', marginBottom: '1rem' }}>
      </p>



      {/* Messages */}
      <div className="surface" style={{ flex: 1, overflowY: 'auto', padding: '1rem', marginBottom: '0.75rem', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {messages.map((msg, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
            <div
              className={msg.role === 'user' ? 'msg-user' : 'msg-ai'}
              style={{
                maxWidth: '72%',
                padding: '10px 14px',
                borderRadius: msg.role === 'user' ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
                fontSize: '14px',
                lineHeight: '1.55',
                whiteSpace: 'pre-wrap',
              }}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {loading && (
          <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
            <div className="msg-ai" style={{ padding: '10px 14px', borderRadius: '14px 14px 14px 4px', fontSize: '13px', fontStyle: 'italic' }}>
              Thinking and calling tools...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggestion chips — only at start */}
      {messages.length <= 1 && (
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
          {suggestions.map(s => (
            <button key={s} className="filter-pill" onClick={() => send(s)} style={{ fontSize: '12px' }}>
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div style={{ display: 'flex', gap: '10px' }}>
        <input
          className="input-field"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
          placeholder="Ask anything — 'Add a task', 'How am I doing?', 'Mark Work tasks done'"
          disabled={loading}
          style={{ flex: 1 }}
        />
        <button
          className="btn-primary"
          onClick={() => send()}
          disabled={loading || !input.trim()}
          style={{ width: 'auto', padding: '10px 20px', opacity: loading || !input.trim() ? 0.5 : 1 }}
        >
          Send
        </button>
      </div>
    </div>
  );
}