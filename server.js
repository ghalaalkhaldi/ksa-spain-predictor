const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;
const DATA_FILE = path.join(__dirname, 'predictions.json');
const RESULT_FILE = path.join(__dirname, 'result.json');

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ---------- helpers ----------
function readJSON(file, fallback) {
  try {
    if (!fs.existsSync(file)) return fallback;
    const raw = fs.readFileSync(file, 'utf8').trim();
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (e) {
    console.error('Read error for', file, e.message);
    return fallback;
  }
}

function writeJSON(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');
}

// ---------- routes ----------

// Get all predictions
app.get('/api/predictions', (req, res) => {
  const predictions = readJSON(DATA_FILE, []);
  res.json({ predictions });
});

// Submit a new prediction
app.post('/api/predictions', (req, res) => {
  const { name, ksa, esp, note } = req.body || {};

  if (!name || typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'Name is required' });
  }
  const ksaScore = Number(ksa);
  const espScore = Number(esp);
  if (!Number.isInteger(ksaScore) || !Number.isInteger(espScore) || ksaScore < 0 || espScore < 0 || ksaScore > 30 || espScore > 30) {
    return res.status(400).json({ error: 'Invalid score' });
  }

  const predictions = readJSON(DATA_FILE, []);

  const entry = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    name: String(name).trim().slice(0, 30),
    note: note ? String(note).trim().slice(0, 140) : '',
    ksa: ksaScore,
    esp: espScore,
    ts: Date.now()
  };

  predictions.push(entry);
  writeJSON(DATA_FILE, predictions);

  res.status(201).json({ entry, predictions });
});

// Get the official result (if set)
app.get('/api/result', (req, res) => {
  const result = readJSON(RESULT_FILE, null);
  res.json({ result });
});

// Set the official result — protected by a simple admin key
app.post('/api/result', (req, res) => {
  const { ksa, esp, adminKey } = req.body || {};
  const ADMIN_KEY = process.env.ADMIN_KEY || 'changeme123';

  if (adminKey !== ADMIN_KEY) {
    return res.status(401).json({ error: 'Wrong admin key' });
  }

  const ksaScore = Number(ksa);
  const espScore = Number(esp);
  if (!Number.isInteger(ksaScore) || !Number.isInteger(espScore) || ksaScore < 0 || espScore < 0) {
    return res.status(400).json({ error: 'Invalid score' });
  }

  const result = { ksa: ksaScore, esp: espScore, ts: Date.now() };
  writeJSON(RESULT_FILE, result);
  res.json({ result });
});

// Clear the result (undo)
app.delete('/api/result', (req, res) => {
  const { adminKey } = req.body || {};
  const ADMIN_KEY = process.env.ADMIN_KEY || 'changeme123';
  if (adminKey !== ADMIN_KEY) {
    return res.status(401).json({ error: 'Wrong admin key' });
  }
  if (fs.existsSync(RESULT_FILE)) fs.unlinkSync(RESULT_FILE);
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Saudi vs Spain predictor running on http://localhost:${PORT}`);
});
