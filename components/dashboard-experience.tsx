"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArchiveRestore, Bell, Copy, Eye, EyeOff, Heart, KeyRound, LockKeyhole, LogOut, Plus, RefreshCcw, Search, ShieldAlert, ShieldCheck, SlidersHorizontal, Sparkles, Star, Trash2, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input, Select, Textarea } from "@/components/ui/input";
import { analyzePassword, generatePassphrase, generatePassword } from "@/lib/password-health";

const categories = ["Social Media", "Banking", "Education", "Shopping", "Development", "Cloud", "Entertainment", "Email", "Work", "Finance", "Other"];
const seedEntries = [
  { id: "1", websiteName: "GitHub", websiteUrl: "https://github.com", username: "amjath", email: "amjath@example.com", password: "Github-Amjath#K7mQp2Rs481", category: "Development", favorite: true, archived: false, tags: ["code", "work"], updatedAt: "Today" },
  { id: "2", websiteName: "Bank Portal", websiteUrl: "https://bank.example.com", username: "amjath", email: "amjath@example.com", password: "Banking!82VaultKey#44", category: "Banking", favorite: false, archived: false, tags: ["finance"], updatedAt: "Yesterday" },
  { id: "3", websiteName: "Old Forum", websiteUrl: "https://forum.example.com", username: "amjath", email: "amjath@example.com", password: "password123", category: "Social Media", favorite: false, archived: true, tags: ["archive"], updatedAt: "12 days ago" }
];

export function DashboardExperience({ screen = "dashboard" }: { screen?: "dashboard" | "vault" | "generator" | "profile" }) {
  const [entries, setEntries] = useState(seedEntries);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [showArchived, setShowArchived] = useState(false);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [visibleSecrets, setVisibleSecrets] = useState<Record<string, boolean>>({});
  const [generated, setGenerated] = useState("Vault-Ready#K7mQp2Rs481");
  const [generator, setGenerator] = useState({ length: 18, uppercase: true, lowercase: true, numbers: true, symbols: true, excludeSimilar: true, excludeAmbiguous: false });
  const [form, setForm] = useState({ websiteName: "", websiteUrl: "", username: "", email: "", password: "", category: "Development", notes: "", tags: "" });
  const [toast, setToast] = useState("");

  const health = useMemo(() => entries.map((entry) => ({ ...entry, health: analyzePassword(entry.password, entries.filter((item) => item.id !== entry.id).map((item) => item.password)) })), [entries]);
  const totals = useMemo(() => {
    const strong = health.filter((entry) => entry.health.strength === "STRONG").length;
    const medium = health.filter((entry) => entry.health.strength === "MEDIUM").length;
    const weak = health.filter((entry) => entry.health.strength === "WEAK").length;
    const score = health.length ? Math.round(health.reduce((sum, entry) => sum + entry.health.score, 0) / health.length) : 0;
    return { total: health.length, strong, medium, weak, score };
  }, [health]);
  const filtered = health.filter((entry) => {
    const matchesQuery = [entry.websiteName, entry.websiteUrl, entry.username, entry.email, entry.category, entry.tags.join(" ")].join(" ").toLowerCase().includes(query.toLowerCase());
    const matchesCategory = category === "All" || entry.category === category;
    const matchesArchive = showArchived ? entry.archived : !entry.archived;
    const matchesFavorite = !favoritesOnly || entry.favorite;
    return matchesQuery && matchesCategory && matchesArchive && matchesFavorite;
  });
  useEffect(() => {
    setGenerated(generatePassword(generator));
  }, []);

  const generatedHealth = analyzePassword(generated);
  const chartData = [{ name: "Strong", value: totals.strong }, { name: "Medium", value: totals.medium }, { name: "Weak", value: totals.weak }];
  const activity = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"].map((month, index) => ({ month, score: 62 + index * 6, changes: 3 + index }));

  function copy(value: string) {
    navigator.clipboard.writeText(value);
    setToast("Copied to clipboard");
  }

  function saveEntry() {
    const password = form.password || generated;
    setEntries([{ id: crypto.randomUUID(), ...form, password, favorite: false, archived: false, tags: form.tags.split(",").map((tag) => tag.trim()).filter(Boolean), updatedAt: "Now" }, ...entries]);
    setForm({ websiteName: "", websiteUrl: "", username: "", email: "", password: "", category: "Development", notes: "", tags: "" });
    setToast("Password entry encrypted and saved");
  }

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-72 border-r border-[var(--border)] bg-[var(--card)] p-5 lg:block">
        <a href="/" className="mb-8 flex items-center gap-3"><span className="grid size-11 place-items-center rounded-lg bg-[var(--primary)] text-white"><LockKeyhole /></span><span><strong>CipherSafe</strong><small className="block text-[var(--muted)]">Secure workspace</small></span></a>
        <nav className="grid gap-2 text-sm font-bold text-[var(--muted)]">
          {[['/dashboard', 'Dashboard'], ['/vault', 'Vault'], ['/generator', 'Generator'], ['/profile', 'Profile']].map(([href, label]) => <a className="rounded-lg px-3 py-3 hover:bg-emerald-50 dark:hover:bg-white/10" key={href} href={href}>{label}</a>)}
        </nav>
        <div className="absolute bottom-5 left-5 right-5 rounded-lg border border-[var(--border)] p-4 text-sm"><p className="font-bold">Session managed</p><p className="mt-1 text-[var(--muted)]">JWT session, secure cookies, timeout, and login history are wired in the backend scaffold.</p></div>
      </aside>

      <MobileNav />

      <main className="pb-24 lg:pb-0 lg:pl-72">
        <header className="sticky top-0 z-10 border-b border-[var(--border)] bg-[var(--background)]/90 px-3 py-3 backdrop-blur sm:px-6">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-2">
            <div className="min-w-0"><p className="text-[10px] font-black uppercase text-[var(--primary)] sm:text-xs">Protected route</p><h1 className="truncate text-lg font-black sm:text-2xl">{screen === "dashboard" ? "Security dashboard" : screen === "vault" ? "Password vault" : screen === "generator" ? "Advanced generator" : "User profile"}</h1></div>
            <div className="flex shrink-0 gap-1 sm:gap-2"><Button variant="ghost" className="min-h-10 px-3"><Bell size={18} /></Button><a href="/auth/login"><Button variant="secondary" className="min-h-10 px-3"><LogOut size={17} /><span className="hidden sm:inline">Logout</span></Button></a></div>
          </div>
        </header>

        <div className="mx-auto grid max-w-7xl gap-4 px-3 py-4 sm:gap-5 sm:px-6 sm:py-6">
          {(screen === "dashboard" || screen === "vault") && (
            <>
              <section className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-2 xl:grid-cols-5">
                <Metric label="Total Passwords" value={totals.total} icon={<KeyRound />} />
                <Metric label="Strong" value={totals.strong} icon={<ShieldCheck />} />
                <Metric label="Medium" value={totals.medium} icon={<ShieldAlert />} />
                <Metric label="Weak" value={totals.weak} icon={<ShieldAlert />} />
                <Metric label="Security Score" value={`${totals.score}%`} icon={<Star />} />
              </section>

              {screen === "dashboard" && <section className="grid gap-4 xl:grid-cols-[1.2fr_.8fr]">
                <Card><CardHeader><CardTitle>Password strength distribution</CardTitle></CardHeader><CardContent className="h-64 sm:h-72"><ResponsiveContainer><PieChart><Pie data={chartData} dataKey="value" nameKey="name" outerRadius={90}>{chartData.map((_, index) => <Cell key={index} fill={["#14746f", "#d4a017", "#bc4b28"][index]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></CardContent></Card>
                <Card><CardHeader><CardTitle>Security score trend</CardTitle></CardHeader><CardContent className="h-64 sm:h-72"><ResponsiveContainer><AreaChart data={activity}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="month" /><YAxis /><Tooltip /><Area dataKey="score" fill="#14746f55" stroke="#14746f" /></AreaChart></ResponsiveContainer></CardContent></Card>
              </section>}
            </>
          )}

          {screen === "dashboard" && <section className="grid gap-3 sm:gap-4 xl:grid-cols-3"><Card><CardHeader><CardTitle>Welcome card</CardTitle></CardHeader><CardContent className="text-[var(--muted)]">Welcome back. Your account is verified, session is active, and recent activity is monitored.</CardContent></Card><Card><CardHeader><CardTitle>Recent activity</CardTitle></CardHeader><CardContent className="space-y-2 text-sm text-[var(--muted)]"><p>Password changed notification sent</p><p>New device detection checked</p><p>Security audit log updated</p></CardContent></Card><Card><CardHeader><CardTitle>Account status</CardTitle></CardHeader><CardContent><Badge className="bg-emerald-50 text-emerald-800">Verified and protected</Badge></CardContent></Card></section>}

          {(screen === "vault" || screen === "dashboard") && <VaultPanel entries={filtered} query={query} setQuery={setQuery} category={category} setCategory={setCategory} favoritesOnly={favoritesOnly} setFavoritesOnly={setFavoritesOnly} showArchived={showArchived} setShowArchived={setShowArchived} visibleSecrets={visibleSecrets} setVisibleSecrets={setVisibleSecrets} copy={copy} setEntries={setEntries} allEntries={entries} />}

          {screen === "vault" && <EntryEditor form={form} setForm={setForm} generated={generated} saveEntry={saveEntry} />}
          {screen === "generator" && <GeneratorPanel generator={generator} setGenerator={setGenerator} generated={generated} setGenerated={setGenerated} health={generatedHealth} copy={copy} />}
          {screen === "profile" && <ProfilePanel />}
        </div>
      </main>
      {toast && <button onClick={() => setToast("")} className="fixed bottom-20 left-3 right-3 z-40 rounded-lg bg-slate-950 px-4 py-3 text-sm font-bold text-white shadow-xl sm:bottom-4 sm:left-auto lg:bottom-4">{toast}</button>}
    </div>
  );
}


function MobileNav() {
  const links = [
    ["/dashboard", "Dashboard", ShieldCheck],
    ["/vault", "Vault", LockKeyhole],
    ["/generator", "Generator", Sparkles],
    ["/profile", "Profile", UserRound]
  ] as const;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border)] bg-[var(--card)]/95 px-2 py-2 backdrop-blur lg:hidden">
      <div className="grid grid-cols-4 gap-1">
        {links.map(([href, label, Icon]) => (
          <a key={href} href={href} className="flex min-h-12 flex-col items-center justify-center gap-1 rounded-lg px-1 text-[11px] font-bold text-[var(--muted)] hover:bg-black/5 dark:hover:bg-white/10">
            <Icon size={17} />
            <span className="truncate">{label}</span>
          </a>
        ))}
      </div>
    </nav>
  );
}

function Metric({ label, value, icon }: { label: string; value: number | string; icon: React.ReactNode }) {
  return <Card><CardContent className="flex min-w-0 items-center gap-3 p-4 sm:p-5 sm:pt-5"><span className="grid size-10 shrink-0 place-items-center rounded-lg bg-emerald-50 text-[var(--primary)] dark:bg-emerald-950 sm:size-11">{icon}</span><span className="min-w-0"><strong className="block truncate text-xl sm:text-2xl">{value}</strong><small className="block truncate text-[var(--muted)]">{label}</small></span></CardContent></Card>;
}

function VaultPanel(props: any) {
  const { entries, query, setQuery, category, setCategory, favoritesOnly, setFavoritesOnly, showArchived, setShowArchived, visibleSecrets, setVisibleSecrets, copy, setEntries, allEntries } = props;
  return <Card><CardHeader><div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between"><CardTitle>Recent passwords</CardTitle><div className="grid gap-2 sm:grid-cols-2 xl:flex xl:flex-row"><div className="relative"><Search className="absolute left-3 top-3 text-[var(--muted)]" size={17} /><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Instant search" className="pl-9" /></div><Select value={category} onChange={(event) => setCategory(event.target.value)}><option>All</option>{categories.map((item) => <option key={item}>{item}</option>)}</Select><Button variant={favoritesOnly ? "primary" : "secondary"} onClick={() => setFavoritesOnly(!favoritesOnly)}><Heart size={17} /> Favorites</Button><Button variant={showArchived ? "primary" : "secondary"} onClick={() => setShowArchived(!showArchived)}><ArchiveRestore size={17} /> Archived</Button></div></div></CardHeader><CardContent className="grid gap-3">{entries.map((entry: any) => <motion.article layout key={entry.id} className="grid min-w-0 gap-3 rounded-lg border border-[var(--border)] p-3 sm:p-4 lg:grid-cols-[1fr_auto]"><div className="flex min-w-0 gap-3"><img alt="favicon" src={`https://www.google.com/s2/favicons?domain=${entry.websiteUrl}&sz=64`} className="size-10 rounded-lg" /><div className="min-w-0"><h3 className="truncate font-black">{entry.websiteName}</h3><p className="truncate text-sm text-[var(--muted)]">{entry.email || entry.username} - {entry.category} - {entry.updatedAt}</p><p className="mt-2 break-all font-mono text-sm text-[var(--muted)]">{visibleSecrets[entry.id] ? entry.password : "*".repeat(Math.min(entry.password.length, 20))}</p><div className="mt-2 flex flex-wrap gap-2"><Badge>{entry.health.strength}</Badge><Badge>{entry.health.score}% health</Badge>{entry.tags.map((tag: string) => <Badge key={tag}>{tag}</Badge>)}</div></div></div><div className="grid grid-cols-4 gap-2 sm:flex lg:items-start"><Button variant="ghost" className="px-3" onClick={() => setVisibleSecrets((old: any) => ({ ...old, [entry.id]: !old[entry.id] }))}>{visibleSecrets[entry.id] ? <EyeOff size={17} /> : <Eye size={17} />}</Button><Button variant="ghost" className="px-3" onClick={() => copy(entry.username || entry.email || "")}><UserRound size={17} /></Button><Button variant="ghost" className="px-3" onClick={() => copy(entry.password)}><Copy size={17} /></Button><Button variant="danger" className="px-3" onClick={() => setEntries(allEntries.filter((item: any) => item.id !== entry.id))}><Trash2 size={17} /></Button></div></motion.article>)}</CardContent></Card>;
}

function EntryEditor({ form, setForm, generated, saveEntry }: any) {
  return <Card><CardHeader><CardTitle>Add password</CardTitle></CardHeader><CardContent className="grid gap-3 md:grid-cols-2"><Input placeholder="Website Name" value={form.websiteName} onChange={(e) => setForm({ ...form, websiteName: e.target.value })} /><Input placeholder="Website URL" value={form.websiteUrl} onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })} /><Input placeholder="Username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} /><Input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /><Input placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /><Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{categories.map((item) => <option key={item}>{item}</option>)}</Select><Input placeholder="Tags separated by comma" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} /><Textarea placeholder="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /><Button onClick={saveEntry} className="md:col-span-2"><Plus size={17} /> Encrypt and save</Button></CardContent></Card>;
}

function GeneratorPanel({ generator, setGenerator, generated, setGenerated, health, copy }: any) {
  function refresh(memorable = false) { setGenerated(memorable ? generatePassphrase() : generatePassword(generator)); }
  return <section className="grid min-w-0 gap-4 xl:grid-cols-[.9fr_1.1fr]"><Card><CardHeader><CardTitle>Advanced password generator</CardTitle></CardHeader><CardContent className="grid gap-4"><label className="grid gap-2 text-sm font-bold">Password Length <Input type="number" min={8} max={128} value={generator.length} onChange={(e) => setGenerator({ ...generator, length: Number(e.target.value) })} /></label>{[["uppercase", "Uppercase"], ["lowercase", "Lowercase"], ["numbers", "Numbers"], ["symbols", "Symbols"], ["excludeSimilar", "Exclude similar characters"], ["excludeAmbiguous", "Exclude ambiguous characters"]].map(([key, label]) => <label key={key} className="flex items-center justify-between rounded-lg border border-[var(--border)] p-3 text-sm font-bold"><span>{label}</span><input type="checkbox" checked={generator[key]} onChange={(e) => setGenerator({ ...generator, [key]: e.target.checked })} /></label>)}<Button onClick={() => refresh(false)}><RefreshCcw size={17} /> Refresh Password</Button><Button variant="secondary" onClick={() => refresh(true)}><SlidersHorizontal size={17} /> Memorable Passphrase</Button></CardContent></Card><Card><CardHeader><CardTitle>Generated result</CardTitle></CardHeader><CardContent><div className="break-all rounded-lg bg-slate-950 p-3 font-mono text-sm text-emerald-200 sm:p-4 sm:text-lg">{generated}</div><div className="mt-4 h-3 rounded-full bg-slate-200 dark:bg-slate-800"><div className="h-3 rounded-full bg-[var(--primary)]" style={{ width: `${health.score}%` }} /></div><div className="mt-4 grid gap-3 sm:grid-cols-3"><Metric label="Entropy" value={health.entropy} icon={<ShieldCheck />} /><Metric label="Crack time" value={health.crackTime} icon={<ShieldAlert />} /><Metric label="Health" value={`${health.score}%`} icon={<Star />} /></div><Button onClick={() => copy(generated)} className="mt-4 w-full"><Copy size={17} /> Copy</Button><div className="mt-4 grid gap-2 text-sm text-[var(--muted)]">{health.suggestions.map((item: string) => <p key={item}>* {item}</p>)}</div></CardContent></Card></section>;
}

function ProfilePanel() {
  return <section className="grid gap-3 sm:gap-4 xl:grid-cols-3"><Card className="xl:col-span-2"><CardHeader><CardTitle>User profile</CardTitle></CardHeader><CardContent className="grid gap-3 md:grid-cols-2"><Input placeholder="Name" defaultValue="Amjath" /><Input placeholder="Email" defaultValue="amjath@example.com" /><Input type="password" placeholder="Change password" /><Button>Update profile</Button><Button variant="secondary">Enable two-factor authentication</Button><Button variant="danger">Delete account</Button></CardContent></Card><Card><CardHeader><CardTitle>Manage sessions</CardTitle></CardHeader><CardContent className="space-y-3 text-sm text-[var(--muted)]"><p>Current device - Active</p><p>Login notification enabled</p><p>Password expiration reminders enabled</p></CardContent></Card></section>;
}