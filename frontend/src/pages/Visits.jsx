import { useState, useEffect } from 'react';
import { getVisits, createVisit, deleteVisit, getLeads } from '../api';

const btn = (color) => ({
  background: color, color: '#fff', border: 'none', borderRadius: 5, padding: '6px 12px',
  cursor: 'pointer', fontSize: 12, fontWeight: 500,
});
const inp = { width: '100%', padding: '8px 10px', borderRadius: 5, border: '1px solid #cbd5e1', fontSize: 13, boxSizing: 'border-box' };

function VisitForm({ leads, onSave, onClose }) {
  const [form, setForm] = useState({ lead_id: leads[0]?.id || '', visit_date: '', location: '', notes: '' });
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await createVisit({ ...form, lead_id: Number(form.lead_id) });
      onSave();
    } catch (err) {
      alert(err.response?.data?.error || 'Error scheduling visit');
    } finally { setSaving(false); }
  }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
      <div style={{ background: '#fff', borderRadius: 10, padding: 28, width: 420, boxShadow: '0 8px 40px rgba(0,0,0,0.15)' }}>
        <h3 style={{ margin: '0 0 20px', color: '#1e293b' }}>Schedule Visit</h3>
        <form onSubmit={submit}>
          <div style={{ marginBottom: 12 }}>
            <label style={{ display: 'block', marginBottom: 4, fontSize: 12, fontWeight: 500, color: '#374151' }}>Lead *</label>
            <select style={inp} value={form.lead_id} onChange={set('lead_id')} required>
              {leads.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          </div>
          <div style={{ marginBottom: 12 }}>
            <label style={{ display: 'block', marginBottom: 4, fontSize: 12, fontWeight: 500, color: '#374151' }}>Date & Time *</label>
            <input style={inp} type="datetime-local" value={form.visit_date} onChange={set('visit_date')} required />
          </div>
          <div style={{ marginBottom: 12 }}>
            <label style={{ display: 'block', marginBottom: 4, fontSize: 12, fontWeight: 500, color: '#374151' }}>Location</label>
            <input style={inp} value={form.location} onChange={set('location')} placeholder="e.g. Site office, Bandra West" />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', marginBottom: 4, fontSize: 12, fontWeight: 500, color: '#374151' }}>Notes</label>
            <textarea style={{ ...inp, minHeight: 64, resize: 'vertical' }} value={form.notes} onChange={set('notes')} />
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button type="button" onClick={onClose} style={btn('#94a3b8')}>Cancel</button>
            <button type="submit" disabled={saving} style={{ ...btn('#3b82f6'), opacity: saving ? 0.7 : 1 }}>{saving ? 'Saving…' : 'Schedule'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Visits() {
  const [visits, setVisits] = useState([]);
  const [leads, setLeads] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState('upcoming');

  function load() {
    const params = filter === 'upcoming' ? { upcoming: 'true' } : {};
    getVisits(params).then((r) => setVisits(r.data));
    getLeads().then((r) => setLeads(r.data));
  }
  useEffect(() => { load(); }, [filter]);

  async function cancel(id) {
    if (!confirm('Cancel this visit?')) return;
    await deleteVisit(id);
    load();
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={{ margin: 0, color: '#1e293b' }}>Visits</h2>
        <div style={{ display: 'flex', gap: 8 }}>
          <select value={filter} onChange={(e) => setFilter(e.target.value)}
            style={{ padding: '7px 12px', borderRadius: 5, border: '1px solid #cbd5e1', fontSize: 13 }}>
            <option value="upcoming">Upcoming</option>
            <option value="all">All Visits</option>
          </select>
          <button onClick={() => setShowForm(true)} style={{ ...btn('#3b82f6'), padding: '8px 18px', fontSize: 13 }}>+ Schedule Visit</button>
        </div>
      </div>

      {visits.length === 0 && <div style={{ background: '#fff', borderRadius: 10, padding: 40, textAlign: 'center', color: '#94a3b8', boxShadow: '0 1px 4px rgba(0,0,0,0.07)' }}>No visits found</div>}

      <div style={{ display: 'grid', gap: 12 }}>
        {visits.map((v) => (
          <div key={v.id} style={{ background: '#fff', borderRadius: 10, padding: '16px 20px', boxShadow: '0 1px 4px rgba(0,0,0,0.07)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: 15, color: '#1e293b', marginBottom: 4 }}>{v.lead_name}</div>
              <div style={{ display: 'flex', gap: 16, fontSize: 13, color: '#64748b' }}>
                <span>📅 {new Date(v.visit_date).toLocaleDateString()} {new Date(v.visit_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                {v.location && <span>📍 {v.location}</span>}
                {v.scheduled_by_name && <span>👤 {v.scheduled_by_name}</span>}
              </div>
              {v.notes && <div style={{ marginTop: 8, fontSize: 12, color: '#94a3b8' }}>{v.notes}</div>}
            </div>
            <button onClick={() => cancel(v.id)} style={{ ...btn('#ef4444'), flexShrink: 0 }}>Cancel</button>
          </div>
        ))}
      </div>

      {showForm && leads.length > 0 && <VisitForm leads={leads} onSave={() => { setShowForm(false); load(); }} onClose={() => setShowForm(false)} />}
    </div>
  );
}
