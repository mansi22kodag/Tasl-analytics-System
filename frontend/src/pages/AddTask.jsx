import { useState } from 'react';
import { createTask } from '../services/api';
import { useNavigate } from 'react-router-dom';

const CATEGORIES = ['Work', 'Health', 'Learning', 'Personal'];

export default function AddTask() {
  const [form, setForm] = useState({ title: '', category: 'Work', due_date: '' });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async () => {
    if (!form.title.trim()) return setMessage('error:Please enter a task title.');
    setLoading(true);
    try {
      await createTask(form);
      setMessage('success:Task created successfully!');
      setTimeout(() => navigate('/'), 1200);
    } catch {
      setMessage('error:Failed to create task. Please try again.');
    }
    setLoading(false);
  };

  const isSuccess = message.startsWith('success:');
  const msgText = message.split(':').slice(1).join(':');

  return (
    <div className="page">
      <h1 className="page-title">Add New Task</h1>

      <div className="surface" style={{ maxWidth: '520px' }}>
        {message && (
          <div style={{
            padding: '10px 14px',
            borderRadius: '8px',
            marginBottom: '1.25rem',
            fontSize: '13px',
            fontWeight: 500,
            background: isSuccess ? '#e6f7f0' : '#fdecea',
            color: isSuccess ? '#1a7a52' : '#c0392b',
            border: `1px solid ${isSuccess ? '#9ae6b4' : '#f5c6cb'}`
          }}>
            {isSuccess ? '✅' : '❌'} {msgText}
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
          <div>
            <label>Task Title *</label>
            <input
              className="input-field"
              placeholder="e.g. Go to gym, Read for 30 minutes"
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
            />
          </div>

          <div>
            <label>Category *</label>
            <select
              className="select-field"
              value={form.category}
              onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
            >
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>

          <div>
            <label>Due Date (optional)</label>
            <input
              type="date"
              className="input-field"
              value={form.due_date}
              onChange={e => setForm(f => ({ ...f, due_date: e.target.value }))}
            />
          </div>

          <button
            className="btn-primary"
            onClick={handleSubmit}
            disabled={loading}
            style={{ opacity: loading ? 0.7 : 1, marginTop: '0.5rem' }}
          >
            {loading ? 'Creating...' : '+ Create Task'}
          </button>
        </div>
      </div>
    </div>
  );
}