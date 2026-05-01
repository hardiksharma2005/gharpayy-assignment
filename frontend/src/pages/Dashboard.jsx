import { useState, useEffect } from 'react';
import { getDashboard } from '../api';

const STAGE_COLORS = {
  NEW: '#6366f1', CONTACTED: '#f59e0b', VISIT_SCHEDULED: '#3b82f6',
  NEGOTIATION: '#8b5cf6', WON: '#10b981', LOST: '#ef4444',
};

function StatCard({ label, value, color }) {
  return (
    <div style={{ background: '#fff', borderRadius: 10, padding: '20px 24px', boxShadow: '0 1px 4px rgba(0,0,0,0.07)', borderLeft: `4px solid ${color || '#3b82f6'}` }}>
      <div style={{ fontSize: 13, color: '#64748b', marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 28, fontWeight: 700, color: '#1e293b' }}>{value}</div>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getDashboard().then((r) => setStats(r.data)).catch(() => setError('Failed to load dashboard'));
  }, []);

  if (error) return <div style={{ color: '#ef4444' }}>{error}</div>;
  if (!stats) return <div style={{ color: '#64748b' }}>Loading...</div>;

  const maxStage = Math.max(...stats.by_stage.map((s) => s.count), 1);

  return (
    <div>
      <h2 style={{ margin: '0 0 20px', color: '#1e293b' }}>Dashboard</h2>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 16, marginBottom: 28 }}>
        <StatCard label="Total Leads" value={stats.total} color="#3b82f6" />
        <StatCard label="Won Leads" value={stats.won} color="#10b981" />
        <StatCard label="Lost Leads" value={stats.lost} color="#ef4444" />
        <StatCard label="Conversion Rate" value={`${stats.conversion_rate}%`} color="#8b5cf6" />
        <StatCard label="Upcoming Visits" value={stats.upcoming_visits_count} color="#f59e0b" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: stats.by_owner ? '1fr 1fr' : '1fr', gap: 20, marginBottom: 24 }}>
        <div style={{ background: '#fff', borderRadius: 10, padding: 20, boxShadow: '0 1px 4px rgba(0,0,0,0.07)' }}>
          <h3 style={{ margin: '0 0 16px', fontSize: 15, color: '#1e293b' }}>Leads by Stage</h3>
          {stats.by_stage.map((s) => (
            <div key={s.stage} style={{ marginBottom: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 13 }}>
                <span style={{ color: '#374151' }}>{s.stage.replace('_', ' ')}</span>
                <span style={{ fontWeight: 600 }}>{s.count}</span>
              </div>
              <div style={{ background: '#e2e8f0', borderRadius: 4, height: 8 }}>
                <div style={{ width: `${(s.count / maxStage) * 100}%`, height: '100%', borderRadius: 4, background: STAGE_COLORS[s.stage] || '#3b82f6', transition: 'width 0.3s' }} />
              </div>
            </div>
          ))}
        </div>

        {stats.by_owner && (
          <div style={{ background: '#fff', borderRadius: 10, padding: 20, boxShadow: '0 1px 4px rgba(0,0,0,0.07)' }}>
            <h3 style={{ margin: '0 0 16px', fontSize: 15, color: '#1e293b' }}>Leads by Sales Rep</h3>
            {stats.by_owner.map((o) => (
              <div key={o.owner_name} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f1f5f9', fontSize: 14 }}>
                <span style={{ color: '#374151' }}>{o.owner_name}</span>
                <span style={{ fontWeight: 600, color: '#3b82f6' }}>{o.count} leads</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {stats.upcoming_visits.length > 0 && (
        <div style={{ background: '#fff', borderRadius: 10, padding: 20, boxShadow: '0 1px 4px rgba(0,0,0,0.07)' }}>
          <h3 style={{ margin: '0 0 16px', fontSize: 15, color: '#1e293b' }}>Upcoming Visits</h3>
          {stats.upcoming_visits.map((v) => (
            <div key={v.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f1f5f9', fontSize: 14 }}>
              <div>
                <div style={{ fontWeight: 600, color: '#1e293b' }}>{v.lead_name}</div>
                <div style={{ color: '#64748b', fontSize: 12 }}>{v.location || 'No location set'}</div>
              </div>
              <div style={{ color: '#3b82f6', fontWeight: 500, fontSize: 13 }}>
                {new Date(v.visit_date).toLocaleDateString()} {new Date(v.visit_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
