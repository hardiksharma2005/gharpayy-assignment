require('dotenv').config();
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

// Clear existing data file so db.js loads fresh defaults
const dataFile = path.join(__dirname, 'data.json');
if (fs.existsSync(dataFile)) fs.unlinkSync(dataFile);

const db = require('./db');
const hash = (p) => bcrypt.hashSync(p, 10);

const manager = db.insertUser({ name: 'Admin Manager', email: 'manager@crm.com', password: hash('password123'), role: 'MANAGER' });
const alice = db.insertUser({ name: 'Alice Rep', email: 'alice@crm.com', password: hash('password123'), role: 'SALES_REP' });
const bob = db.insertUser({ name: 'Bob Rep', email: 'bob@crm.com', password: hash('password123'), role: 'SALES_REP' });

const leadsData = [
  { name: 'Ravi Kumar', email: 'ravi@example.com', phone: '9876543210', source: 'REFERRAL', property_interest: '3BHK Apartment, Bandra', notes: 'Interested in sea-facing units', stage: 'NEW', owner_id: alice.id },
  { name: 'Priya Sharma', email: 'priya@example.com', phone: '9123456789', source: 'WEBSITE', property_interest: '2BHK Flat, Andheri', notes: 'Budget around 80L', stage: 'CONTACTED', owner_id: alice.id },
  { name: 'Amit Singh', email: 'amit@example.com', phone: '9988776655', source: 'SOCIAL_MEDIA', property_interest: 'Villa, Lonavala', notes: 'Weekend home', stage: 'VISIT_SCHEDULED', owner_id: alice.id },
  { name: 'Sunita Patel', email: 'sunita@example.com', phone: '9871234560', source: 'WALK_IN', property_interest: '1BHK Studio, Powai', notes: 'First-time buyer', stage: 'NEGOTIATION', owner_id: alice.id },
  { name: 'Deepak Joshi', email: 'deepak@example.com', phone: '9765432100', source: 'PHONE', property_interest: '4BHK Penthouse, Worli', notes: 'High-budget buyer', stage: 'WON', owner_id: alice.id },
  { name: 'Meena Gupta', email: 'meena@example.com', phone: '9654321000', source: 'REFERRAL', property_interest: '2BHK, Thane', notes: 'Nearby school required', stage: 'NEW', owner_id: bob.id },
  { name: 'Suresh Rao', email: 'suresh@example.com', phone: '9543210987', source: 'WEBSITE', property_interest: '3BHK, Navi Mumbai', notes: 'Vastu compliance needed', stage: 'CONTACTED', owner_id: bob.id },
  { name: 'Kavita Nair', email: 'kavita@example.com', phone: '9432109876', source: 'SOCIAL_MEDIA', property_interest: 'Row House, Pune', notes: 'Garden space required', stage: 'NEGOTIATION', owner_id: bob.id },
  { name: 'Arjun Mehta', email: 'arjun@example.com', phone: '9321098765', source: 'OTHER', property_interest: '2BHK, Borivali', notes: 'Ready to move in', stage: 'LOST', owner_id: bob.id },
  { name: 'Lata Verma', email: 'lata@example.com', phone: '9210987654', source: 'REFERRAL', property_interest: '3BHK, Goregaon', notes: 'NRI investor', stage: 'WON', owner_id: bob.id },
];
const leads = leadsData.map((l) => db.insertLead({ ...l, created_by: manager.id }));

const future = (days) => new Date(Date.now() + days * 86400000).toISOString();
db.insertVisit({ lead_id: leads[2].id, scheduled_by: alice.id, visit_date: future(2), location: 'Villa Site, Lonavala', notes: 'Bring property brochure' });
db.insertVisit({ lead_id: leads[0].id, scheduled_by: alice.id, visit_date: future(5), location: 'Bandra West Office', notes: 'Sea-facing unit demo' });
db.insertVisit({ lead_id: leads[5].id, scheduled_by: bob.id, visit_date: future(3), location: 'Thane Project Site', notes: 'School proximity tour' });

console.log('Seeded: 1 manager, 2 reps, 10 leads, 3 visits');
console.log('Login credentials (all use password: password123):');
console.log('  manager@crm.com  (Manager)');
console.log('  alice@crm.com    (Sales Rep)');
console.log('  bob@crm.com      (Sales Rep)');
