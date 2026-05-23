import { useState, useEffect } from 'react';
import { getAnalytics } from '../services/api';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';

const COLORS = ['#5b4fcf', '#1a7a52', '#c47d11', '#b5366e', '#0e7490'];
const DARK_COLORS = ['#a89cf7', '#4ade80', '#fbbf24', '#f472b6', '#22d3ee'];

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const isDark = document.body.classList.contains('dark');
  const colors = isDark ? DARK_COLORS : COLORS;

  useEffect(() => {
    getAnalytics().then(d => { setData(d); setLoading(false); });
  }, []);

  if (loading) return (
    <div className="page">
      <h1 className="page-title">Analytics</h1>
      <p className="muted">Loading analytics...</p>
    </div>
  );

  const barData = Object.entries(data.category_breakdown).map(([name, value]) => ({ name, Tasks: value }));
  const pieData = [
    { name: 'Completed', value: data.completed_tasks },
    { name: 'Pending', value: data.total_tasks - data.completed_tasks }
  ].filter(d => d.value > 0);

  return (
    <div className="page">
      <h1 className="page-title">Analytics Dashboard</h1>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px', marginBottom: '1.5rem' }}>
        {[
          { label: 'Total Tasks', value: data.total_tasks },
          { label: 'Completed', value: data.completed_tasks },
          { label: 'Pending', value: data.total_tasks - data.completed_tasks },
          { label: 'Completion Rate', value: `${data.completion_rate}%` },
        ].map(card => (
          <div key={card.label} className="stat-card">
            <div className="muted" style={{ fontSize: '12px', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              {card.label}
            </div>
            <div style={{ fontFamily: 'Syne, sans-serif', fontSize: '28px', fontWeight: 800 }}>
              {card.value}
            </div>
          </div>
        ))}
      </div>

      {barData.length === 0 ? (
        <div className="surface">
          <p className="muted" style={{ textAlign: 'center', padding: '2rem' }}>
            No task data yet. Add some tasks to see charts!
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
          <div className="surface">
            <div style={{ fontSize: '14px', fontWeight: 600, marginBottom: '1rem' }}>Tasks by Category</div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={barData} barSize={32}>
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: isDark ? '#666' : '#999' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: isDark ? '#666' : '#999' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    background: isDark ? '#17171f' : 'white',
                    border: `1px solid ${isDark ? '#2a2a38' : '#e8e6e0'}`,
                    borderRadius: '8px', fontSize: '13px'
                  }}
                />
                <Bar dataKey="Tasks" fill={colors[0]} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="surface">
            <div style={{ fontSize: '14px', fontWeight: 600, marginBottom: '1rem' }}>Completion Overview</div>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} innerRadius={40} dataKey="value"
                  label={({ name, percent }) => `${name} ${Math.round(percent * 100)}%`}
                  labelLine={false}
                >
                  {pieData.map((_, i) => <Cell key={i} fill={colors[i]} />)}
                </Pie>
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Tooltip
                  contentStyle={{
                    background: isDark ? '#17171f' : 'white',
                    border: `1px solid ${isDark ? '#2a2a38' : '#e8e6e0'}`,
                    borderRadius: '8px', fontSize: '13px'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}