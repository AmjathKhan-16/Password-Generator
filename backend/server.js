import 'dotenv/config';
import bcrypt from 'bcryptjs';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuid } from 'uuid';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, 'data');
const dataFile = path.join(dataDir, 'store.json');

const app = express();
const port = Number(process.env.PORT || 5000);
const jwtSecret = process.env.JWT_SECRET || 'local-development-secret-change-me';
const clientOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:3001';

app.use(helmet());
app.use(cors({ origin: clientOrigin, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false
  })
);

async function readStore() {
  try {
    const data = await fs.readFile(dataFile, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return { users: [], vaults: {} };
  }
}

async function writeStore(store) {
  await fs.mkdir(dataDir, { recursive: true });
  await fs.writeFile(dataFile, JSON.stringify(store, null, 2));
}

function issueToken(user) {
  return jwt.sign({ sub: user.id, email: user.email }, jwtSecret, { expiresIn: '12h' });
}

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: 'Authentication required.' });
  }

  try {
    req.user = jwt.verify(token, jwtSecret);
    next();
  } catch {
    res.status(401).json({ message: 'Session expired. Please sign in again.' });
  }
}

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email };
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'CipherSafe API' });
});

app.post('/api/auth/register', async (req, res) => {
  const { name = '', email = '', password = '' } = req.body;
  const normalizedEmail = email.trim().toLowerCase();

  if (!name.trim() || !normalizedEmail || password.length < 8) {
    return res.status(400).json({ message: 'Name, email, and an 8+ character password are required.' });
  }

  const store = await readStore();
  if (store.users.some((user) => user.email === normalizedEmail)) {
    return res.status(409).json({ message: 'An account with this email already exists.' });
  }

  const user = {
    id: uuid(),
    name: name.trim(),
    email: normalizedEmail,
    passwordHash: await bcrypt.hash(password, 12),
    createdAt: new Date().toISOString()
  };

  store.users.push(user);
  store.vaults[user.id] = [];
  await writeStore(store);

  res.status(201).json({ token: issueToken(user), user: publicUser(user) });
});

app.post('/api/auth/login', async (req, res) => {
  const { email = '', password = '' } = req.body;
  const normalizedEmail = email.trim().toLowerCase();
  const store = await readStore();
  const user = store.users.find((item) => item.email === normalizedEmail);

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ message: 'Invalid email or password.' });
  }

  res.json({ token: issueToken(user), user: publicUser(user) });
});

app.get('/api/vault', requireAuth, async (req, res) => {
  const store = await readStore();
  res.json({ items: store.vaults[req.user.sub] || [] });
});

app.post('/api/vault', requireAuth, async (req, res) => {
  const { title = '', username = '', password = '', url = '', notes = '', category = 'Login' } = req.body;

  if (!title.trim() || !password) {
    return res.status(400).json({ message: 'Title and password are required.' });
  }

  const store = await readStore();
  const item = {
    id: uuid(),
    title: title.trim(),
    username: username.trim(),
    password,
    url: url.trim(),
    notes: notes.trim(),
    category,
    updatedAt: new Date().toISOString()
  };

  store.vaults[req.user.sub] = [item, ...(store.vaults[req.user.sub] || [])];
  await writeStore(store);
  res.status(201).json({ item });
});

app.put('/api/vault/:id', requireAuth, async (req, res) => {
  const store = await readStore();
  const vault = store.vaults[req.user.sub] || [];
  const index = vault.findIndex((item) => item.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ message: 'Vault item not found.' });
  }

  vault[index] = {
    ...vault[index],
    ...req.body,
    id: vault[index].id,
    updatedAt: new Date().toISOString()
  };

  store.vaults[req.user.sub] = vault;
  await writeStore(store);
  res.json({ item: vault[index] });
});

app.delete('/api/vault/:id', requireAuth, async (req, res) => {
  const store = await readStore();
  const vault = store.vaults[req.user.sub] || [];
  store.vaults[req.user.sub] = vault.filter((item) => item.id !== req.params.id);
  await writeStore(store);
  res.status(204).end();
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ message: 'Something went wrong.' });
});

app.listen(port, () => {
  console.log(`CipherSafe API running on http://localhost:${port}`);
});
