const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const nodemailer = require('nodemailer');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Initialize SQLite DB (in file leads.db)
const db = new sqlite3.Database('leads.db', (err) => {
  if (err) {
    console.error('Failed to open DB', err);
  } else {
    console.log('Connected to SQLite DB');
  }
});

// Create tables if they don't exist
const initSql = `
CREATE TABLE IF NOT EXISTS leads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  source TEXT,
  status TEXT DEFAULT 'New',
  owner TEXT,
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
`;

db.exec(initSql, (err) => {
  if (err) console.error('Failed to init DB', err);
});

// ----- API Endpoints ----- //

// Get list of leads with optional filtering & sorting
app.get('/api/leads', (req, res) => {
  const { status, owner, sort } = req.query;
  let sql = 'SELECT * FROM leads';
  const conditions = [];
  const params = [];
  if (status) { conditions.push('status = ?'); params.push(status); }
  if (owner) { conditions.push('owner = ?'); params.push(owner); }
  if (conditions.length) sql += ' WHERE ' + conditions.join(' AND ');
  if (sort) sql += ` ORDER BY ${sort}`; // trust client for simple column
  db.all(sql, params, (err, rows) => {
    if (err) return res.status(500).json({error: err.message});
    res.json(rows);
  });
});

// Get details of a single lead
app.get('/api/leads/:id', (req, res) => {
  db.get('SELECT * FROM leads WHERE id = ?', [req.params.id], (err, row) => {
    if (err) return res.status(500).json({error: err.message});
    if (!row) return res.status(404).json({error: 'Lead not found'});
    res.json(row);
  });
});

// Create a new lead (also send email notification if email provided)
app.post('/api/leads', async (req, res) => {
  const { name, email, phone, source, owner, notes } = req.body;
  const stmt = db.prepare(`INSERT INTO leads (name, email, phone, source, owner, notes) VALUES (?,?,?,?,?,?)`);
  stmt.run([name, email, phone, source, owner, notes], function(err) {
    if (err) return res.status(500).json({error: err.message});
    const newId = this.lastID;
    // optional email notification
    if (email) {
      // configure a simple transporter (SMTP details should be set as env vars)
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT)||587,
        secure: false,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS
        }
      });
      const mailOptions = {
        from: process.env.SMTP_FROM || 'no-reply@example.com',
        to: email,
        subject: 'Thank you for your enquiry',
        text: `Hi ${name},\n\nWe have received your property enquiry and will get back shortly.\n\nBest,\nTeam`
      };
      transporter.sendMail(mailOptions).catch(console.error);
    }
    res.status(201).json({id: newId});
  });
});

// Update lead (status, owner, notes, etc.)
app.put('/api/leads/:id', (req, res) => {
  const fields = [];
  const params = [];
  const allowed = ['name','email','phone','source','status','owner','notes'];
  for (const key of allowed) {
    if (key in req.body) {
      fields.push(`${key} = ?`);
      params.push(req.body[key]);
    }
  }
  if (!fields.length) return res.status(400).json({error: 'No updatable fields'});
  params.push(req.params.id);
  const sql = `UPDATE leads SET ${fields.join(', ')} WHERE id = ?`;
  db.run(sql, params, function(err) {
    if (err) return res.status(500).json({error: err.message});
    res.json({changed: this.changes});
  });
});

// Delete lead
app.delete('/api/leads/:id', (req, res) => {
  db.run('DELETE FROM leads WHERE id = ?', [req.params.id], function(err) {
    if (err) return res.status(500).json({error: err.message});
    res.json({deleted: this.changes});
  });
});

// ----- Serve simple front‑end ----- //
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
