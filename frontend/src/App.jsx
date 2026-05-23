import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import TaskList from './pages/TaskList';
import AddTask from './pages/AddTask';
import Analytics from './pages/Analytics';
import Chat from './pages/Chat';
import './index.css';

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef();

  useEffect(() => {
    document.body.className = theme;
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    const handleClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const navItems = [
    { to: '/', label: 'Tasks', icon: '📋' },
    { to: '/add', label: 'Add Task', icon: '➕' },
    { to: '/analytics', label: 'Analytics', icon: '📊' },
    { to: '/chat', label: 'AI Assistant', icon: '🤖' },
  ];

  return (
    <BrowserRouter>
      <nav className="nav">
        <span className="nav-logo">Task Analytics</span>

        {navItems.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => `navlink${isActive ? ' active' : ''}`}
          >
            <span>{icon}</span> {label}
          </NavLink>
        ))}

        {/* Theme toggle */}
        <button
          className="theme-btn"
          onClick={() => setTheme(t => t === 'light' ? 'dark' : 'light')}
          title="Toggle theme"
          style={{ border: 'none', marginLeft: '8px' }}
        >
          {theme === 'light' ? '🌙' : '☀️'}
        </button>

        {/* Profile icon */}
        <div className="profile-btn" ref={profileRef} onClick={() => setProfileOpen(o => !o)}>
          AK
          {profileOpen && (
            <div className="dropdown">
              <div style={{ padding: '8px 12px 6px', fontSize: '12px' }} className="muted">
                Signed in as
              </div>
              <div style={{ padding: '2px 12px 8px', fontSize: '13px', fontWeight: 500 }}>
                Aditya Kodag
              </div>
              <div style={{ height: '1px', background: 'currentColor', opacity: 0.08, margin: '4px 0' }} />
              <div className="dropdown-item">⚙️ Settings</div>
              <div className="dropdown-item">🚪 Sign out</div>
            </div>
          )}
        </div>
      </nav>

      <Routes>
        <Route path="/" element={<TaskList />} />
        <Route path="/add" element={<AddTask />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/chat" element={<Chat />} />
      </Routes>
    </BrowserRouter>
  );
}