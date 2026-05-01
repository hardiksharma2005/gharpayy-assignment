import { useState, useEffect } from 'react';
import { getLeads, createLead, updateLead, deleteLead, getUsers, getLead } from '../api';
import { useAuth } from '../AuthContext';

const STAGES = ['NEW', 'CONTACTED', 'VISIT_SCHEDULED', 'NEGOTIATION', 'WON', 'LOST'];
const SOURCES = ['WEBSITE', 'REFERRAL', 'SOCIAL_MEDIA', 'WALK_IN', 'PHONE', 'OTHER'];

const btn = (color) => ({
  background: color, color: '#fff', border: 'none', borderRadius: 5, padding: '6px 12px',
  cursor: 'pointer', fontSize: 12, fontWeight: 500,
});
const inp = { width: '100%', padding: '8px 10px', borderRadius: 5, border: '1px solid #cbd5e1', fontSize: 13, boxSizing: 'border-box' };
const STAGE_COLORS = { NEW: '#6366f1', CONTACTED: '#f59e0b', VISIT_SCHEDULED: '#3b82f6', NEGOTIATION: '#8b5cf6', WON: '#10b981', LOST: '#ef4444' };

function Badge({ stage }) {
  return (
    <span style={{ background: STAGE_COLORS[stage] + '22', color: STAGE_COLORS[stage], padding: '2px 8px', borderRadius: 10, fontSize: 11, fontWeight: 600 }}>
      {stage.replace('_', ' ')}
    </span>
  );
}

function LeadForm({ initial, users, isManager, onSave, onClose }) {
  const [form, setForm] = useState({
    name: '', email: '', phone: '', source: 'OTHER', property_interest: '', notes: '', stage: 'NEW', owner_id: '',
    ...initial,
  });
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, owner_id: form.owner_id ? Number(form.owner_id) : undefined };
      if (initial?.id) await updateLead(initial.id, payload);
      else await createLead(payload);
      onSave();
    } catch (err) {
      alert(err.response?.data?.error || 'Error saving lead');
    } finally { setSaving(false); }
  }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
      <div style={{ background: '#fff', borderRadius: 10, padding: 28, width: 460, maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 8px 40px rgba(0,0,0,0.15)' }}>
        <h3 style={{ margin: '0 0 20px', color: '#1e293b' }}>{initial?.id ? 'Edit Lead' : 'Add New Lead'}</h3>
        <form onSubmit={submit}>
          {[['name', 'Name *'], ['email', 'Email *'], ['phone', 'Phone'], ['property_interest', 'Property Interest']].map(([k, label]) => (
            <div key={k} style={{ marginBottom: 12 }}>
              <label style={{ display: 'block', marginBottom: 4, fontSize: 12, fontWeight: 500, color: '#374151' }}>{label}</label>
              <input style={inp} value={form[k]} onChange={set(k)} required={k === 'name' || k === 'email'} />
            </div>
          ))}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
            <div>
              <label style={{ display: 'block', marginBottom: 4, fontSize: 12, fontWeight: 500, color: '#374151' }}>Source</label>
              <select style={inp} value={form.source} onChange={set('source')}>
                {SOURCES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 4, fontSize: 12, fontWeight: 500, color: '#374151' }}>Stage</label>
              <select style={inp} value={form.stage} onChange={set('stage')}>
                {STAGES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          {isManager && (
            <div style={{ marginBottom: 12 }}>
              <label style={{ display: 'block', marginBottom: 4, fontSize: 12, fontWeight: 500, color: '#374151' }}>Assign To</label>
              <select style={inp} value={form.owner_id} onChange={set('owner_id')}>
                <option value="">— Self —</option>
                {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            </div>
          )}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 4, fontSize: 12, fontWeight: 500, color: '#374151' }}>Notes</label>
            <textarea style={{ ...inp, minHeight: 72, resize: 'vertical' }} value={form.notes} onChange={set('notes')} />
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button type="button" onClick={onClose} style={{ ...btn('#94a3b8') }}>Cancel</button>
            <button type="submit" disabled={saving} style={{ ...btn('#3b82f6'), opacity: saving ? 0.7 : 1 }}>{saving ? 'Saving…' : 'Save'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DetailModal({ leadId, isManager, users, onClose, onRefresh }) {
  const [lead, setLead] = useState(null);
  useEffect(() => { getLead(leadId).then((r) => setLead(r.data)); }, [leadId]);

  if (!lead) return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
      <div style={{ background: '#fff', borderRadius: 10, padding: 40 }}>Loading...</div>
    </div>
  );

  async function reassign(e) {
    await updateLead(lead.id, { owner_id: Number(e.target.value) });
    getLead(leadId).then((r) => setLead(r.data));
    onRefresh();
  }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
      <div style={{ background: '#fff', borderRadius: 10, padding: 28, width: 500, maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 8px 40px rgba(0,0,0,0.15)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
          <h3 style={{ margin: 0, color: '#1e293b' }}>{lead.name}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#94a3b8' }}>×</button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 16, fontSize: 13 }}>
          {[['Email', lead.email], ['Phone', lead.phone || '—'], ['Source', lead.source], ['Stage', ''], ['Property', lead.property_interest || '—'], ['Owner', lead.owner_name || '—']].map(([l, v]) => (
            <div key={l} style={{ background: '#f8fafc', borderRadius: 6, padding: '8px 12px' }}>
              <div style={{ color: '#94a3b8', fontSize: 11, marginBottom: 2 }}>{l}</div>
              {l === 'Stage' ? <Badge stage={lead.stage} /> : <div style={{ fontWeight: 500, color: '#1e293b' }}>{v}</div>}
            </div>
          ))}
        </div>
        {lead.notes && <div style={{ background: '#f8fafc', borderRadius: 6, padding: '10px 12px', marginBottom: 16, fontSize: 13, color: '#374151' }}><b>Notes:</b> {lead.notes}</div>}
        {isManager && (
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 12, fontWeight: 500, color: '#374151' }}>Reassign Owner: </label>
            <select style={{ ...inp, display: 'inline-block', width: 'auto', marginLeft: 8 }} value={lead.owner_id || ''} onChange={reassign}>
              {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </div>
        )}
        {lead.visits?.length > 0 && (
          <div>
            <h4 style={{ margin: '0 0 10px', fontSize: 13, color: '#374151' }}>Visits ({lead.visits.length})</h4>
            {lead.visits.map((v) => (
              <div key={v.id} style={{ background: '#f0f9ff', borderRadius: 6, padding: '8px 12px', marginBottom: 8, fontSize: 12 }}>
                <div style={{ fontWeight: 600 }}>{new Date(v.visit_date).toLocaleString()}</div>
                {v.location && <div style={{ color: '#64748b' }}>{v.location}</div>}
                {v.notes && <div style={{ color: '#64748b' }}>{v.notes}</div>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function Leads() {
  const { user } = useAuth();
  const [leads, setLeads] = useState([]);
  const [users, setUsers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editLead, setEditLead] = useState(null);
  const [detailId, setDetailId] = useState(null);

  const isManager = user?.role === 'MANAGER';

  function load() {
    getLeads().then((r) => setLeads(r.data));
    if (isManager) getUsers().then((r) => setUsers(r.data));
  }

  useEffect(() => { load(); }, []);

  async function handleDelete(id) {
    if (!confirm('Delete this lead?')) return;
    await deleteLead(id);
    load();
  }

  const thStyle = { padding: '10px 12px', textAlign: 'left', fontSize: 12, color: '#64748b', fontWeight: 600, borderBottom: '1px solid #e2e8f0' };
  const tdStyle = { padding: '10px 12px', fontSize: 13, color: '#374151', borderBottom: '1px solid #f1f5f9' };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={{ margin: 0, color: '#1e293b' }}>Leads</h2>
        <button onClick={() => { setEditLead(null); setShowForm(true); }} style={{ ...btn('#3b82f6'), padding: '8px 18px', fontSize: 13 }}>+ Add Lead</button>
      </div>

      <div style={{ background: '#fff', borderRadius: 10, boxShadow: '0 1px 4px rgba(0,0,0,0.07)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              {['Name', 'Email', 'Phone', 'Source', 'Property', 'Stage', 'Owner', 'Actions'].map((h) => <th key={h} style={thStyle}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {leads.length === 0 && <tr><td colSpan={8} style={{ ...tdStyle, textAlign: 'center', color: '#94a3b8' }}>No leads yet</td></tr>}
            {leads.map((l) => (
              <tr key={l.id} style={{ cursor: 'pointer' }}>
                <td style={tdStyle}><a onClick={() => setDetailId(l.id)} style={{ color: '#3b82f6', cursor: 'pointer', textDecoration: 'none', fontWeight: 600 }}>{l.name}</a></td>
                <td style={tdStyle}>{l.email}</td>
                <td style={tdStyle}>{l.phone || '—'}</td>
                <td style={tdStyle}>{l.source}</td>
                <td style={{ ...tdStyle, maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{l.property_interest || '—'}</td>
                <td style={tdStyle}><Badge stage={l.stage} /></td>
                <td style={tdStyle}>{l.owner_name || '—'}</td>
                <td style={tdStyle}>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button onClick={() => { setEditLead(l); setShowForm(true); }} style={btn('#6366f1')}>Edit</button>
                    {isManager && <button onClick={() => handleDelete(l.id)} style={btn('#ef4444')}>Del</button>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && <LeadForm initial={editLead} users={users} isManager={isManager} onSave={() => { setShowForm(false); load(); }} onClose={() => setShowForm(false)} />}
      {detailId && <DetailModal leadId={detailId} isManager={isManager} users={users} onClose={() => setDetailId(null)} onRefresh={load} />}
    </div>
  );
}
