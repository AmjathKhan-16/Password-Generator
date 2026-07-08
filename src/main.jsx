import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  LockKeyhole,
  LogOut,
  Plus,
  Search,
  ShieldCheck,
  Shuffle,
  Sparkles,
  Trash2,
  UserPlus,
  X
} from 'lucide-react';
import './styles.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const emptyItem = {
  title: '',
  username: '',
  password: '',
  url: '',
  category: 'Login',
  notes: ''
};

function App() {
  const [token, setToken] = useState(() => localStorage.getItem('cipher-token'));
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('cipher-user') || 'null'));
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(emptyItem);
  const [showSecret, setShowSecret] = useState({});
  const [toast, setToast] = useState('');
  const [loading, setLoading] = useState(false);

  const authenticatedFetch = async (path, options = {}) => {
    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...options.headers
      }
    });

    if (response.status === 401) {
      signOut();
      throw new Error('Session expired.');
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.message || 'Request failed.');
    }

    return response.status === 204 ? null : response.json();
  };

  useEffect(() => {
    if (!token) return;
    setLoading(true);
    authenticatedFetch('/vault')
      .then((data) => setItems(data.items))
      .catch((error) => setToast(error.message))
      .finally(() => setLoading(false));
  }, [token]);

  const filteredItems = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return items;

    return items.filter((item) =>
      [item.title, item.username, item.url, item.category].some((field) => field?.toLowerCase().includes(needle))
    );
  }, [items, query]);

  const stats = useMemo(() => {
    const strong = items.filter((item) => scorePassword(item.password) >= 4).length;
    const weak = items.length - strong;
    return { total: items.length, strong, weak };
  }, [items]);

  function signOut() {
    localStorage.removeItem('cipher-token');
    localStorage.removeItem('cipher-user');
    setToken(null);
    setUser(null);
    setItems([]);
    setSelected(null);
  }

  function handleAuth({ authToken, authUser }) {
    localStorage.setItem('cipher-token', authToken);
    localStorage.setItem('cipher-user', JSON.stringify(authUser));
    setToken(authToken);
    setUser(authUser);
  }

  function startNewItem() {
    setSelected(null);
    setForm({ ...emptyItem, password: generatePassword(emptyItem) });
  }

  function editItem(item) {
    setSelected(item.id);
    setForm(item);
  }

  async function saveItem(event) {
    event.preventDefault();
    const path = selected ? `/vault/${selected}` : '/vault';
    const method = selected ? 'PUT' : 'POST';

    try {
      const data = await authenticatedFetch(path, {
        method,
        body: JSON.stringify(form)
      });

      setItems((current) =>
        selected
          ? current.map((item) => (item.id === selected ? data.item : item))
          : [data.item, ...current]
      );
      setToast(selected ? 'Entry updated.' : 'Entry saved.');
      setSelected(null);
      setForm(emptyItem);
    } catch (error) {
      setToast(error.message);
    }
  }

  async function deleteItem(id) {
    try {
      await authenticatedFetch(`/vault/${id}`, { method: 'DELETE' });
      setItems((current) => current.filter((item) => item.id !== id));
      if (selected === id) {
        setSelected(null);
        setForm(emptyItem);
      }
      setToast('Entry deleted.');
    } catch (error) {
      setToast(error.message);
    }
  }

  async function copySecret(value) {
    await navigator.clipboard.writeText(value);
    setToast('Copied to clipboard.');
  }

  if (!token) {
    return <AuthScreen onAuth={handleAuth} />;
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">
            <LockKeyhole size={22} />
          </span>
          <div>
            <strong>CipherSafe</strong>
            <span>Password manager</span>
          </div>
        </div>

        <nav className="nav-list" aria-label="Vault sections">
          <a className="active" href="#vault">
            <KeyRound size={18} />
            Vault
          </a>
          <a href="#generator">
            <Shuffle size={18} />
            Generator
          </a>
          <a href="#security">
            <ShieldCheck size={18} />
            Security
          </a>
        </nav>

        <div className="user-box">
          <div>
            <span>Signed in as</span>
            <strong>{user?.name}</strong>
          </div>
          <button className="icon-button" type="button" onClick={signOut} aria-label="Sign out">
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      <main className="workspace">
        <header className="topbar">
          <div>
            <p className="eyebrow">Encrypted vault</p>
            <h1>Your passwords, aligned and ready.</h1>
          </div>
          <button className="primary-button" type="button" onClick={startNewItem}>
            <Plus size={18} />
            Add entry
          </button>
        </header>

        <section className="stats-grid" id="security">
          <Stat label="Saved items" value={stats.total} icon={<KeyRound size={19} />} />
          <Stat label="Strong passwords" value={stats.strong} icon={<ShieldCheck size={19} />} />
          <Stat label="Needs review" value={stats.weak} icon={<Sparkles size={19} />} />
        </section>

        <section className="content-grid" id="vault">
          <div className="vault-panel">
            <div className="panel-header">
              <div>
                <h2>Vault</h2>
                <p>{loading ? 'Loading entries...' : `${filteredItems.length} visible entries`}</p>
              </div>
              <label className="search-box">
                <Search size={17} />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search vault"
                  type="search"
                />
              </label>
            </div>

            <div className="vault-list">
              {filteredItems.map((item) => (
                <article className="vault-card" key={item.id}>
                  <button className="card-main" type="button" onClick={() => editItem(item)}>
                    <span className="favicon">{item.title.slice(0, 1).toUpperCase()}</span>
                    <span>
                      <strong>{item.title}</strong>
                      <small>{item.username || item.url || item.category}</small>
                    </span>
                  </button>
                  <div className="card-actions">
                    <button
                      className="icon-button"
                      type="button"
                      onClick={() => setShowSecret((current) => ({ ...current, [item.id]: !current[item.id] }))}
                      aria-label={showSecret[item.id] ? 'Hide password' : 'Show password'}
                    >
                      {showSecret[item.id] ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                    <button className="icon-button" type="button" onClick={() => copySecret(item.password)} aria-label="Copy password">
                      <Copy size={17} />
                    </button>
                    <button className="icon-button danger" type="button" onClick={() => deleteItem(item.id)} aria-label="Delete entry">
                      <Trash2 size={17} />
                    </button>
                  </div>
                  <p className="secret-line">{showSecret[item.id] ? item.password : maskSecret(item.password)}</p>
                </article>
              ))}

              {!filteredItems.length && (
                <div className="empty-state">
                  <ShieldCheck size={34} />
                  <h3>No entries yet</h3>
                  <p>Add your first login, card, or secure note to start organizing the vault.</p>
                  <button className="secondary-button" type="button" onClick={startNewItem}>
                    <Plus size={17} />
                    Add entry
                  </button>
                </div>
              )}
            </div>
          </div>

          <EntryForm
            form={form}
            selected={selected}
            onChange={setForm}
            onSave={saveItem}
            onCancel={() => {
              setSelected(null);
              setForm(emptyItem);
            }}
          />
        </section>
      </main>

      {toast && (
        <button className="toast" type="button" onClick={() => setToast('')}>
          <Check size={16} />
          {toast}
        </button>
      )}
    </div>
  );
}

function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');

    try {
      const response = await fetch(`${API_URL}/auth/${mode === 'login' ? 'login' : 'register'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to sign in.');
      onAuth({ authToken: data.token, authUser: data.user });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-screen">
      <section className="auth-visual">
        <div className="brand large">
          <span className="brand-mark">
            <LockKeyhole size={24} />
          </span>
          <div>
            <strong>CipherSafe</strong>
            <span>Private password vault</span>
          </div>
        </div>
        <div className="vault-phone" aria-hidden="true">
          <div className="phone-bar" />
          <div className="phone-row strong" />
          <div className="phone-row" />
          <div className="phone-row short" />
          <div className="phone-lock">
            <ShieldCheck size={28} />
          </div>
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-copy">
          <p className="eyebrow">Secure access</p>
          <h1>{mode === 'login' ? 'Welcome back' : 'Create your vault'}</h1>
          <p>Manage credentials from a dashboard that stays tidy on desktop and phone screens.</p>
        </div>

        <div className="segmented" role="tablist" aria-label="Authentication mode">
          <button className={mode === 'login' ? 'active' : ''} type="button" onClick={() => setMode('login')}>
            <KeyRound size={16} />
            Sign in
          </button>
          <button className={mode === 'register' ? 'active' : ''} type="button" onClick={() => setMode('register')}>
            <UserPlus size={16} />
            Register
          </button>
        </div>

        <form className="form-stack" onSubmit={submit}>
          {mode === 'register' && (
            <label>
              Name
              <input
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="Amjath"
                autoComplete="name"
              />
            </label>
          )}
          <label>
            Email
            <input
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              placeholder="you@example.com"
              type="email"
              autoComplete="email"
            />
          </label>
          <label>
            Password
            <input
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              placeholder="8+ characters"
              type="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            />
          </label>
          {error && <p className="form-error">{error}</p>}
          <button className="primary-button full" type="submit" disabled={busy}>
            <LockKeyhole size={18} />
            {busy ? 'Please wait...' : mode === 'login' ? 'Unlock vault' : 'Create account'}
          </button>
        </form>
      </section>
    </main>
  );
}

function EntryForm({ form, selected, onChange, onSave, onCancel }) {
  return (
    <aside className="editor-panel" id="generator">
      <div className="panel-header compact">
        <div>
          <h2>{selected ? 'Edit entry' : 'New entry'}</h2>
          <p>Generate and save credentials.</p>
        </div>
        {(selected || form.title || form.password) && (
          <button className="icon-button" type="button" onClick={onCancel} aria-label="Clear form">
            <X size={18} />
          </button>
        )}
      </div>

      <form className="form-stack" onSubmit={onSave}>
        <label>
          Title
          <input value={form.title} onChange={(event) => onChange({ ...form, title: event.target.value })} placeholder="GitHub" />
        </label>
        <label>
          Username
          <input value={form.username} onChange={(event) => onChange({ ...form, username: event.target.value })} placeholder="name or email" />
        </label>
        <label>
          Website
          <input value={form.url} onChange={(event) => onChange({ ...form, url: event.target.value })} placeholder="https://example.com" />
        </label>
        <label>
          Category
          <select value={form.category} onChange={(event) => onChange({ ...form, category: event.target.value })}>
            <option>Login</option>
            <option>Banking</option>
            <option>Work</option>
            <option>Social</option>
            <option>Secure note</option>
          </select>
        </label>
        <label>
          Password
          <div className="input-action">
            <input
              value={form.password}
              onChange={(event) => onChange({ ...form, password: event.target.value })}
              placeholder="Generated password"
            />
            <button className="icon-button" type="button" onClick={() => onChange({ ...form, password: generatePassword(form) })} aria-label="Generate password from title and email">
              <Shuffle size={17} />
            </button>
          </div>
        </label>
        <label>
          Notes
          <textarea value={form.notes} onChange={(event) => onChange({ ...form, notes: event.target.value })} placeholder="Recovery codes, hints, or context" />
        </label>
        <button className="primary-button full" type="submit">
          <Check size={18} />
          {selected ? 'Update entry' : 'Save entry'}
        </button>
      </form>
    </aside>
  );
}

function Stat({ label, value, icon }) {
  return (
    <article className="stat-card">
      <span>{icon}</span>
      <div>
        <strong>{value}</strong>
        <p>{label}</p>
      </div>
    </article>
  );
}

function scorePassword(password = '') {
  return [
    password.length >= 12,
    /[A-Z]/.test(password),
    /[a-z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password)
  ].filter(Boolean).length;
}

function generatePassword(context = {}) {
  const titlePart = cleanPasswordPart(context.title).slice(0, 6);
  const identitySource = context.username?.includes('@') ? context.username.split('@')[0] : context.username;
  const identityPart = cleanPasswordPart(identitySource).slice(0, 6);
  const baseParts = [titlePart, identityPart].filter(Boolean);
  const base = baseParts.length ? baseParts.join('-') : 'Vault';
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  const symbols = String.fromCharCode(33,64,35,36,37,94,38,42);
  const randomText = Array.from({ length: 8 }, function () { return chars[Math.floor(Math.random() * chars.length)]; }).join('');
  const randomSymbol = symbols[Math.floor(Math.random() * symbols.length)];
  const randomNumber = Math.floor(100 + Math.random() * 900);

  return capitalizePasswordPart(base) + randomSymbol + randomText + randomNumber;
}

function cleanPasswordPart(value = '') {
  return value.replace(new RegExp('['+String.fromCharCode(94)+'a-z0-9]', 'gi'), '');
}

function capitalizePasswordPart(value = '') {
  if (!value) return 'Vault';
  return value
    .split('-')
    .map(function (part) { return part.slice(0, 1).toUpperCase() + part.slice(1); })
    .join('-');
}

function maskSecret(secret = '') {
  return secret ? '•'.repeat(Math.min(secret.length, 18)) : 'No password set';
}

createRoot(document.getElementById('root')).render(<App />);
