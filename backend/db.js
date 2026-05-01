const fs = require('fs');
const path = require('path');

const FILE = path.join(__dirname, 'data.json');
const DEFAULTS = { users: [], leads: [], visits: [], seq: { users: 0, leads: 0, visits: 0 } };

function load() {
  try { return JSON.parse(fs.readFileSync(FILE, 'utf8')); }
  catch { return JSON.parse(JSON.stringify(DEFAULTS)); }
}

function save() { fs.writeFileSync(FILE, JSON.stringify(data, null, 2)); }

const data = load();

function nextId(table) { data.seq[table]++; return data.seq[table]; }

const db = {
  // Users
  findUser: (pred) => data.users.find(pred) || null,
  allUsers: () => data.users.map(({ password: _, ...u }) => u),
  insertUser(row) {
    const u = { id: nextId('users'), created_at: new Date().toISOString(), ...row };
    data.users.push(u); save(); return u;
  },

  // Leads
  insertLead(row) {
    const l = { id: nextId('leads'), created_at: new Date().toISOString(), ...row };
    data.leads.push(l); save(); return l;
  },
  findLead: (id) => data.leads.find((l) => l.id === id) || null,
  queryLeads({ ownerId, stage, isManager }) {
    let list = [...data.leads];
    if (!isManager) list = list.filter((l) => l.owner_id === ownerId);
    if (stage) list = list.filter((l) => l.stage === stage);
    return list
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .map((l) => ({ ...l, owner_name: data.users.find((u) => u.id === l.owner_id)?.name || null }));
  },
  updateLead(id, updates) {
    const idx = data.leads.findIndex((l) => l.id === id);
    if (idx === -1) return null;
    data.leads[idx] = { ...data.leads[idx], ...updates };
    save(); return data.leads[idx];
  },
  deleteLead(id) {
    const idx = data.leads.findIndex((l) => l.id === id);
    if (idx === -1) return false;
    data.leads.splice(idx, 1); save(); return true;
  },

  // Visits
  insertVisit(row) {
    const v = { id: nextId('visits'), created_at: new Date().toISOString(), ...row };
    data.visits.push(v); save(); return v;
  },
  queryVisits({ leadId, upcoming, ownerId, isManager }) {
    const now = new Date().toISOString();
    let list = [...data.visits];
    if (!isManager) {
      const myLeadIds = data.leads.filter((l) => l.owner_id === ownerId).map((l) => l.id);
      list = list.filter((v) => myLeadIds.includes(v.lead_id) || v.scheduled_by === ownerId);
    }
    if (leadId) list = list.filter((v) => v.lead_id === leadId);
    if (upcoming) list = list.filter((v) => v.visit_date >= now);
    return list
      .sort((a, b) => new Date(a.visit_date) - new Date(b.visit_date))
      .map((v) => ({
        ...v,
        lead_name: data.leads.find((l) => l.id === v.lead_id)?.name || null,
        scheduled_by_name: data.users.find((u) => u.id === v.scheduled_by)?.name || null,
      }));
  },
  deleteVisit(id) {
    const idx = data.visits.findIndex((v) => v.id === id);
    if (idx === -1) return false;
    data.visits.splice(idx, 1); save(); return true;
  },

  // Dashboard
  dashboardStats({ ownerId, isManager }) {
    const now = new Date().toISOString();
    let leads = isManager ? data.leads : data.leads.filter((l) => l.owner_id === ownerId);
    const total = leads.length;
    const won = leads.filter((l) => l.stage === 'WON').length;
    const lost = leads.filter((l) => l.stage === 'LOST').length;
    const conversion_rate = total > 0 ? Math.round((won / total) * 100) : 0;

    const stages = ['NEW', 'CONTACTED', 'VISIT_SCHEDULED', 'NEGOTIATION', 'WON', 'LOST'];
    const by_stage = stages.map((s) => ({ stage: s, count: leads.filter((l) => l.stage === s).length }));

    let allVisits = [...data.visits];
    if (!isManager) {
      const myLeadIds = leads.map((l) => l.id);
      allVisits = allVisits.filter((v) => myLeadIds.includes(v.lead_id) || v.scheduled_by === ownerId);
    }
    const upcoming = allVisits.filter((v) => v.visit_date >= now).sort((a, b) => new Date(a.visit_date) - new Date(b.visit_date));
    const upcoming_visits_count = upcoming.length;
    const upcoming_visits = upcoming.slice(0, 5).map((v) => ({
      ...v,
      lead_name: data.leads.find((l) => l.id === v.lead_id)?.name || null,
    }));

    const by_owner = isManager
      ? data.users
          .filter((u) => u.role === 'SALES_REP')
          .map((u) => ({ owner_name: u.name, count: data.leads.filter((l) => l.owner_id === u.id).length }))
      : null;

    return { total, won, lost, conversion_rate, by_stage, upcoming_visits_count, upcoming_visits, by_owner };
  },
};

module.exports = db;
