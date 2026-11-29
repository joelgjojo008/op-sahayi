// OP Sahayi mock backend: serves the static UI and an in-memory OP token booking API.
const express = require('express');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const CAPACITY = 20;

const HOSPITALS = new Set(['kollam', 'karunagappally', 'kottarakkara']);
const DEPTS = new Set(['gm', 'ortho', 'ent', 'eye', 'peds', 'gyn']);
const VALID_DAYS = new Set([1, 2, 3]);

// Map of "hospital|dept|day" -> Set of active token numbers (1..CAPACITY).
const slots = new Map();

// Seed each slot with a believable initial set of occupied tokens.
function seedCount(hospital, dept, day) {
  if (hospital === 'karunagappally' && dept === 'ortho' && day === 1) {
    return CAPACITY; // Demo: Karunagappally + Orthopaedics + tomorrow is full.
  }
  return ((hospital.length * 7 + dept.length * 3 + day * 5) % 14) + 2;
}

function getSlot(hospital, dept, day) {
  const key = `${hospital}|${dept}|${day}`;
  if (!slots.has(key)) {
    const initial = seedCount(hospital, dept, day);
    const active = new Set();
    for (let token = 1; token <= initial; token += 1) {
      active.add(token);
    }
    slots.set(key, active);
  }
  return slots.get(key);
}

function parsePositiveInt(value) {
  if (typeof value === 'number') {
    return Number.isInteger(value) ? value : NaN;
  }
  if (typeof value === 'string' && /^\d+$/.test(value.trim())) {
    return Number(value.trim());
  }
  return NaN;
}

function validateHospitalAndDept(hospital, dept) {
  if (typeof hospital !== 'string' || !HOSPITALS.has(hospital)) {
    return `Invalid or missing hospital. Allowed: ${Array.from(HOSPITALS).join(', ')}.`;
  }
  if (typeof dept !== 'string' || !DEPTS.has(dept)) {
    return `Invalid or missing dept. Allowed: ${Array.from(DEPTS).join(', ')}.`;
  }
  return null;
}

function validateDay(day) {
  const parsed = parsePositiveInt(day);
  if (!VALID_DAYS.has(parsed)) {
    return { error: 'Invalid or missing day. Allowed: 1, 2, or 3.' };
  }
  return { day: parsed };
}

function validateToken(token) {
  const parsed = parsePositiveInt(token);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > CAPACITY) {
    return { error: `Invalid or missing token. Allowed: integer 1-${CAPACITY}.` };
  }
  return { token: parsed };
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

app.use(express.json());
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON request body.' });
  }
  return next(err);
});
app.use(express.static('public'));

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'op-sahayi',
    uptimeSeconds: Math.floor(process.uptime()),
    capacityPerSlot: CAPACITY,
    hospitals: Array.from(HOSPITALS),
    departments: Array.from(DEPTS)
  });
});

app.get('/api/availability', (req, res) => {
  const { hospital, dept } = req.query;
  const fieldError = validateHospitalAndDept(hospital, dept);
  if (fieldError) {
    return res.status(400).json({ error: fieldError });
  }
  const availability = [1, 2, 3].map(day => ({
    day,
    left: CAPACITY - getSlot(hospital, dept, day).size
  }));
  return res.json(availability);
});

app.post('/api/book', (req, res) => {
  if (!isPlainObject(req.body)) {
    return res.status(400).json({ error: 'Request body must be a JSON object.' });
  }
  const { hospital, dept, day } = req.body;
  const fieldError = validateHospitalAndDept(hospital, dept);
  if (fieldError) {
    return res.status(400).json({ error: fieldError });
  }
  const dayCheck = validateDay(day);
  if (dayCheck.error) {
    return res.status(400).json({ error: dayCheck.error });
  }

  const active = getSlot(hospital, dept, dayCheck.day);
  if (active.size >= CAPACITY) {
    return res.status(409).json({ error: 'This slot is full. Please pick another day.' });
  }

  let nextToken = null;
  for (let candidate = 1; candidate <= CAPACITY; candidate += 1) {
    if (!active.has(candidate)) {
      nextToken = candidate;
      break;
    }
  }
  active.add(nextToken);

  return res.json({
    token: nextToken,
    left: CAPACITY - active.size,
    hospital,
    dept,
    day: dayCheck.day
  });
});

app.post('/api/cancel', (req, res) => {
  if (!isPlainObject(req.body)) {
    return res.status(400).json({ error: 'Request body must be a JSON object.' });
  }
  const { hospital, dept, day, token } = req.body;
  const fieldError = validateHospitalAndDept(hospital, dept);
  if (fieldError) {
    return res.status(400).json({ error: fieldError });
  }
  const dayCheck = validateDay(day);
  if (dayCheck.error) {
    return res.status(400).json({ error: dayCheck.error });
  }
  const tokenCheck = validateToken(token);
  if (tokenCheck.error) {
    return res.status(400).json({ error: tokenCheck.error });
  }

  const active = getSlot(hospital, dept, dayCheck.day);
  if (!active.has(tokenCheck.token)) {
    return res.status(404).json({ error: 'Token not found or already cancelled.' });
  }
  active.delete(tokenCheck.token);

  return res.json({
    ok: true,
    cancelled: tokenCheck.token,
    left: CAPACITY - active.size,
    hospital,
    dept,
    day: dayCheck.day
  });
});

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

app.listen(PORT, () => {
  console.log(`OP Sahayi running on http://localhost:${PORT}`);
});
