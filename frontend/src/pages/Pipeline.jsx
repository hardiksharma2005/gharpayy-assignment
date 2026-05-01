import { useState, useEffect } from 'react';
import { getLeads, updateLead } from '../api';

const STAGES = ['NEW', 'CONTACTED', 'VISIT_SCHEDULED', 'NEGOTIATION', 'WON', 'LOST'];
const STAGE_COLORS = { NEW: '#6366f1', CONTACTED: '#f59e0b', VISIT_SCHEDULED: '#3b82f6', NEGOTIATION: '#8b5cf6', WON: '#10b981', LOST: '#ef4444' };

export default function Pipeline() {
  const [leads, setLeads] = useState([]);
  const [dragging, setDragging] = useState(null);
  const [dragOver, setDragOver] = useState(null);

  function load() { getLeads().then((r) => setLeads(r.data)); }
  useEffect(() => { load(); }, []);

  const byStage = (stage) => leads.filter((l) => l.stage === stage);

  async function moveStage(leadId, newStage) {
    setLeads((prev) => prev.map((l) => l.id === leadId ? { ...l, stage: newStage } : l));
    try { await updateLead(leadId, { stage: newStage }); }
    catch { load(); }
  }

  function onDrop(stage) {
    if (dragging && dragging.stage !== stage) moveStage(dragging.id, stage);
    setDragging(null);
    setDragOver(null);
  }

  return (
    <div>
      <h2 style={{ margin: '0 0 20px', color: '#1e293b' }}>Pipeline</h2>
      <div style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 8 }}>
        {STAGES.map((stage) => (
          <div key={stage}
            onDragOver={(e) => { e.preventDefault(); setDragOver(stage); }}
            onDragLeave={() => setDragOver(null)}
            onDrop={() => onDrop(stage)}
            style={{
              minWidth: 200, flex: '0 0 200px', background: dragOver === stage ? '#e0f2fe' : '#f8fafc',
              borderRadius: 10, padding: 12, border: `2px solid ${dragOver === stage ? STAGE_COLORS[stage] : '#e2e8f0'}`, transition: 'all 0.15s',
            }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <span style={{ fontWeight: 700, fontSize: 12, color: STAGE_COLORS[stage] }}>{stage.replace('_', ' ')}</span>
              <span style={{ background: STAGE_COLORS[stage] + '22', color: STAGE_COLORS[stage], borderRadius: 10, padding: '1px 8px', fontSize: 11, fontWeight: 700 }}>{byStage(stage).length}</span>
            </div>
            {byStage(stage).map((lead) => (
              <div key={lead.id}
                draggable
                onDragStart={() => setDragging(lead)}
                onDragEnd={() => { setDragging(null); setDragOver(null); }}
                style={{
                  background: '#fff', borderRadius: 8, padding: '10px 12px', marginBottom: 8,
                  boxShadow: dragging?.id === lead.id ? '0 4px 12px rgba(0,0,0,0.15)' : '0 1px 3px rgba(0,0,0,0.08)',
                  cursor: 'grab', opacity: dragging?.id === lead.id ? 0.5 : 1, transition: 'all 0.15s',
                  borderLeft: `3px solid ${STAGE_COLORS[stage]}`,
                }}>
                <div style={{ fontWeight: 600, fontSize: 13, color: '#1e293b', marginBottom: 4 }}>{lead.name}</div>
                {lead.property_interest && (
                  <div style={{ fontSize: 11, color: '#64748b', marginBottom: 6, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{lead.property_interest}</div>
                )}
                <div style={{ fontSize: 11, color: '#94a3b8', marginBottom: 8 }}>{lead.owner_name || 'Unassigned'}</div>
                <select
                  value={lead.stage}
                  onChange={(e) => moveStage(lead.id, e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                  style={{ width: '100%', padding: '4px 6px', borderRadius: 4, border: '1px solid #e2e8f0', fontSize: 11, color: '#374151', cursor: 'pointer' }}>
                  {STAGES.map((s) => <option key={s}>{s.replace('_', ' ')}</option>)}
                </select>
              </div>
            ))}
            {byStage(stage).length === 0 && (
              <div style={{ textAlign: 'center', color: '#cbd5e1', fontSize: 12, padding: '20px 0' }}>Drop here</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
