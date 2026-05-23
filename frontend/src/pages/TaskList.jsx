import { useState, useEffect } from 'react';
import { getTasks, updateTask, deleteTask } from '../services/api';

const CATEGORIES = ['Work', 'Health', 'Learning', 'Personal'];
const CAT_COLORS = { Work: 'badge-work', Health: 'badge-health', Learning: 'badge-learning', Personal: 'badge-personal' };
const DOT_COLORS = { Work: '#5b4fcf', Health: '#1a7a52', Learning: '#c47d11', Personal: '#b5366e' };

export default function TaskList() {
  const [tasks, setTasks] = useState([]);
  const [catFilter, setCatFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchTasks = async () => {
    setLoading(true);
    const f = {};
    if (catFilter) f.category = catFilter;
    if (statusFilter) f.status = statusFilter;
    const data = await getTasks(f);
    setTasks(data);
    setLoading(false);
  };

  useEffect(() => { fetchTasks(); }, [catFilter, statusFilter]);

  const markComplete = async (id) => {
    await updateTask(id, { status: 'completed' });
    fetchTasks();
  };

  const remove = async (id) => {
    if (window.confirm('Delete this task?')) {
      await deleteTask(id);
      fetchTasks();
    }
  };

  return (
    <div className="page">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <h1 className="page-title" style={{ margin: 0 }}>My Tasks</h1>
        <span className="muted" style={{ fontSize: '13px' }}>{tasks.length} tasks</span>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
        <button
          className={`filter-pill${catFilter === '' && statusFilter === '' ? ' active' : ''}`}
          onClick={() => { setCatFilter(''); setStatusFilter(''); }}
        >All</button>
        {CATEGORIES.map(c => (
          <button
            key={c}
            className={`filter-pill${catFilter === c ? ' active' : ''}`}
            onClick={() => setCatFilter(catFilter === c ? '' : c)}
          >{c}</button>
        ))}
        <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px' }}>
          <button
            className={`filter-pill${statusFilter === 'pending' ? ' active' : ''}`}
            onClick={() => setStatusFilter(statusFilter === 'pending' ? '' : 'pending')}
          >⏳ Pending</button>
          <button
            className={`filter-pill${statusFilter === 'completed' ? ' active' : ''}`}
            onClick={() => setStatusFilter(statusFilter === 'completed' ? '' : 'completed')}
          >✅ Done</button>
        </div>
      </div>

      {/* Tasks */}
      <div className="surface">
        {loading && <p className="muted" style={{ textAlign: 'center', padding: '2rem' }}>Loading tasks...</p>}
        {!loading && tasks.length === 0 && (
          <p className="muted" style={{ textAlign: 'center', padding: '2rem' }}>No tasks found. Add one!</p>
        )}
        {tasks.map((task, i) => (
          <div key={task._id} className="task-row" style={{ opacity: task.status === 'completed' ? 0.6 : 1 }}>
            <div className="dot" style={{ background: DOT_COLORS[task.category] || '#888' }} />
            <span style={{
              flex: 1,
              fontSize: '14px',
              fontWeight: '500',
              textDecoration: task.status === 'completed' ? 'line-through' : 'none'
            }}>
              {task.title}
            </span>
            <span className={`badge ${CAT_COLORS[task.category] || 'badge-work'}`}>
              {task.category}
            </span>
            {task.due_date && (
              <span className="muted" style={{ fontSize: '12px', flexShrink: 0 }}>
                📅 {new Date(task.due_date).toLocaleDateString()}
              </span>
            )}
            {task.status === 'completed' ? (
              <span style={{ fontSize: '12px', color: '#1a7a52', fontWeight: 500, flexShrink: 0 }}>Completed</span>
            ) : (
              <button className="btn btn-complete" onClick={() => markComplete(task._id)}>✓ Done</button>
            )}
            <button className="btn btn-delete" onClick={() => remove(task._id)}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}