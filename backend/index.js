require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('./db');
const { authenticate, requireManager } = require('./middleware');

const app = express();
app.use(cors());
app.use(express.json());

const sign = (u) =>
  jwt.sign({ id: u.id, email: u.email, role: u.role, name: u.name }, process.env.JWT_SECRET, { expiresIn: '8h' });

// ── Auth ──────────────────────────────────────────────────────────────────────

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
  const user = db.findUser((u) => u.email === email);
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const { password: _, ...safe } = user;
  res.json({ token: sign(user), user: safe });
});

app.get('/api/auth/me', authenticate, (req, res) => {
  const user = db.findUser((u) => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  const { password: _, ...safe } = user;
  res.json(safe);
});

// ── Users ─────────────────────────────────────────────────────────────────────

app.get('/api/users', authenticate, requireManager, (req, res) => {
  res.json(db.allUsers());
});

// ── Leads ─────────────────────────────────────────────────────────────────────

app.post('/api/leads', authenticate, (req, res) => {
  const { name, email, phone, source, property_interest, notes, stage, owner_id } = req.body;
  if (!name || !email) return res.status(400).json({ error: 'Name and email required' });
  const lead = db.insertLead({
    name, email,
    phone: phone || null,
    source: source || 'OTHER',
    property_interest: property_interest || null,
    notes: notes || null,
    stage: stage || 'NEW',
    owner_id: owner_id || req.user.id,
    created_by: req.user.id,
  });
  res.status(201).json(lead);
});

app.get('/api/leads', authenticate, (req, res) => {
  const leads = db.queryLeads({
    ownerId: req.user.id,
    stage: req.query.stage || null,
    isManager: req.user.role === 'MANAGER',
  });
  res.json(leads);
});

app.get('/api/leads/:id', authenticate, (req, res) => {
  const lead = db.findLead(Number(req.params.id));
  if (!lead) return res.status(404).json({ error: 'Lead not found' });
  if (req.user.role !== 'MANAGER' && lead.owner_id !== req.user.id) {
    return res.status(403).json({ error: 'Access denied' });
  }
  const visits = db.queryVisits({ leadId: lead.id, isManager: true });
  res.json({ ...lead, visits });
});

app.patch('/api/leads/:id', authenticate, (req, res) => {
  const lead = db.findLead(Number(req.params.id));
  if (!lead) return res.status(404).json({ error: 'Lead not found' });
  if (req.user.role !== 'MANAGER' && lead.owner_id !== req.user.id) {
    return res.status(403).json({ error: 'Access denied' });
  }
  const allowed = ['name', 'email', 'phone', 'source', 'property_interest', 'notes', 'stage'];
  if (req.user.role === 'MANAGER') allowed.push('owner_id');
  const updates = {};
  allowed.forEach((f) => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });
  if (!Object.keys(updates).length) return res.status(400).json({ error: 'Nothing to update' });
  res.json(db.updateLead(lead.id, updates));
});

app.delete('/api/leads/:id', authenticate, requireManager, (req, res) => {
  if (!db.deleteLead(Number(req.params.id))) return res.status(404).json({ error: 'Lead not found' });
  res.json({ success: true });
});

// ── Visits ────────────────────────────────────────────────────────────────────

app.post('/api/visits', authenticate, (req, res) => {
  const { lead_id, visit_date, location, notes } = req.body;
  if (!lead_id || !visit_date) return res.status(400).json({ error: 'lead_id and visit_date required' });
  const visit = db.insertVisit({
    lead_id: Number(lead_id),
    scheduled_by: req.user.id,
    visit_date,
    location: location || null,
    notes: notes || null,
  });
  // Auto-advance stage
  const lead = db.findLead(Number(lead_id));
  if (lead && ['NEW', 'CONTACTED'].includes(lead.stage)) {
    db.updateLead(lead.id, { stage: 'VISIT_SCHEDULED' });
  }
  res.status(201).json(visit);
});

app.get('/api/visits', authenticate, (req, res) => {
  const visits = db.queryVisits({
    leadId: req.query.lead_id ? Number(req.query.lead_id) : null,
    upcoming: req.query.upcoming === 'true',
    ownerId: req.user.id,
    isManager: req.user.role === 'MANAGER',
  });
  res.json(visits);
});

app.delete('/api/visits/:id', authenticate, (req, res) => {
  if (!db.deleteVisit(Number(req.params.id))) return res.status(404).json({ error: 'Visit not found' });
  res.json({ success: true });
});

// ── Dashboard ─────────────────────────────────────────────────────────────────

app.get('/api/dashboard', authenticate, (req, res) => {
  res.json(db.dashboardStats({ ownerId: req.user.id, isManager: req.user.role === 'MANAGER' }));
});

// ─────────────────────────────────────────────────────────────────────────────

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`CRM backend running on http://localhost:${PORT}`));
