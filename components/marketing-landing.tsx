"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  LockKeyhole,
  Moon,
  Plus,
  RefreshCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  UserRound
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input, Select } from "@/components/ui/input";
import { analyzePassword, generatePassword } from "@/lib/password-health";

const vaultItems = [
  {
    id: "github",
    name: "GitHub",
    url: "https://github.com",
    username: "amjath",
    category: "Development",
    password: "Github-Amjath#K7mQp2Rs481",
    updated: "Today",
    favorite: true
  },
  {
    id: "bank",
    name: "Bank Portal",
    url: "https://bank.example.com",
    username: "amjath@example.com",
    category: "Finance",
    password: "Banking!82VaultKey#44",
    updated: "Yesterday",
    favorite: false
  },
  {
    id: "mail",
    name: "Mail Account",
    url: "https://mail.example.com",
    username: "amjath.inbox",
    category: "Email",
    password: "MailBox-73!Secure-Panel",
    updated: "2 days ago",
    favorite: false
  }
];

const quickActions = [
  { label: "Open Dashboard", href: "/dashboard", icon: ShieldCheck },
  { label: "Manage Vault", href: "/vault", icon: LockKeyhole },
  { label: "Generate Password", href: "/generator", icon: Sparkles }
];

export function MarketingLanding() {
  const [dark, setDark] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [visible, setVisible] = useState<Record<string, boolean>>({});
  const [generated, setGenerated] = useState("Vault-Ready#K7mQp2Rs481");
  const [toast, setToast] = useState("");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const enriched = useMemo(
    () => vaultItems.map((item) => ({ ...item, health: analyzePassword(item.password) })),
    []
  );

  const filtered = enriched.filter((item) => {
    const text = `${item.name} ${item.url} ${item.username} ${item.category}`.toLowerCase();
    const matchesQuery = text.includes(query.toLowerCase());
    const matchesCategory = category === "All" || item.category === category;
    return matchesQuery && matchesCategory;
  });

  const score = Math.round(enriched.reduce((sum, item) => sum + item.health.score, 0) / enriched.length);
  const generatedHealth = analyzePassword(generated);

  function copy(value: string) {
    navigator.clipboard.writeText(value);
    setToast("Copied to clipboard");
  }

  function refreshPassword() {
    setGenerated(
      generatePassword({
        length: 20,
        uppercase: true,
        lowercase: true,
        numbers: true,
        symbols: true,
        excludeSimilar: true,
        excludeAmbiguous: false
      })
    );
  }

  return (
    <main className="min-h-screen bg-[var(--background)]">
      <nav className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--background)]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:px-6">
          <a className="flex min-w-0 items-center gap-3" href="/">
            <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-[var(--primary)] text-white">
              <LockKeyhole size={22} />
            </span>
            <span className="min-w-0">
              <strong className="block truncate text-base">CipherSafe</strong>
              <small className="block truncate text-[var(--muted)]">Password manager</small>
            </span>
          </a>

          <div className="hidden items-center gap-5 text-sm font-bold text-[var(--muted)] md:flex">
            <a href="/dashboard">Dashboard</a>
            <a href="/vault">Vault</a>
            <a href="/generator">Generator</a>
            <a href="/profile">Profile</a>
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <Button variant="ghost" className="min-h-10 px-3" onClick={() => setDark((value) => !value)} aria-label="Toggle theme">
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </Button>
            <a href="/auth/login" className="hidden sm:block">
              <Button variant="secondary">Login</Button>
            </a>
            <a href="/dashboard">
              <Button className="min-h-10 px-3 sm:px-4"><span className="hidden sm:inline">Open App</span><span className="sm:hidden">App</span> <ArrowRight size={17} /></Button>
            </a>
          </div>
        </div>
      </nav>

      <div className="sticky top-[69px] z-20 border-b border-[var(--border)] bg-[var(--background)]/95 px-3 py-2 backdrop-blur md:hidden">
        <div className="grid grid-cols-3 gap-2 text-center text-xs font-bold text-[var(--muted)]">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <a key={action.href} href={action.href} className="flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2">
                <Icon size={16} />
                <span className="truncate">{action.label.replace("Open ", "").replace("Manage ", "").replace("Generate Password", "Generator")}</span>
              </a>
            );
          })}
        </div>
      </div>

      <section className="mx-auto grid max-w-7xl gap-4 px-3 py-4 pb-24 sm:gap-5 sm:px-6 sm:py-6 lg:grid-cols-[280px_1fr]">
        <aside className="hidden rounded-lg border border-[var(--border)] bg-[var(--card)] p-4 lg:block">
          <div className="mb-5 flex items-center gap-3 rounded-lg bg-emerald-50 p-3 text-emerald-950 dark:bg-emerald-950 dark:text-emerald-50">
            <UserRound size={20} />
            <div>
              <p className="text-sm font-black">Amjath workspace</p>
              <p className="text-xs opacity-75">Secure demo session</p>
            </div>
          </div>

          <nav className="grid gap-2 text-sm font-bold">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <a key={action.href} href={action.href} className="flex items-center gap-3 rounded-lg px-3 py-3 text-[var(--muted)] hover:bg-black/5 hover:text-[var(--foreground)] dark:hover:bg-white/10">
                  <Icon size={18} />
                  {action.label}
                </a>
              );
            })}
          </nav>

          <div className="mt-6 rounded-lg border border-[var(--border)] p-4">
            <p className="text-sm font-black">Vault health</p>
            <div className="mt-3 h-3 rounded-full bg-slate-200 dark:bg-slate-800">
              <div className="h-3 rounded-full bg-[var(--primary)]" style={{ width: `${score}%` }} />
            </div>
            <p className="mt-2 text-sm text-[var(--muted)]">{score}% average password score</p>
          </div>
        </aside>

        <div className="grid min-w-0 gap-4 sm:gap-5">
          <section className="grid gap-4 xl:grid-cols-[1fr_340px]">
            <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-4 shadow-sm sm:p-6">
              <Badge className="mb-4 bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-100">Encrypted vault dashboard</Badge>
              <h1 className="max-w-3xl text-3xl font-black leading-tight sm:text-5xl">Manage passwords, generate strong secrets, and monitor account health.</h1>
              <p className="mt-4 max-w-2xl text-sm leading-6 text-[var(--muted)] sm:text-base sm:leading-7">This is the frontend for your CipherSafe project. It gives users a real app entry point with vault search, password health, generator controls, and navigation to the protected screens.</p>
              <div className="mt-6 grid gap-3 sm:flex sm:flex-row">
                <a href="/auth/register"><Button className="w-full sm:w-auto"><Plus size={18} /> Create Vault</Button></a>
                <a href="/vault"><Button variant="secondary" className="w-full sm:w-auto"><KeyRound size={18} /> View Passwords</Button></a>
                <a href="/generator"><Button variant="ghost" className="w-full sm:w-auto"><Sparkles size={18} /> Try Generator</Button></a>
              </div>
            </motion.div>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between gap-3">
                  <CardTitle>Security snapshot</CardTitle>
                  <Badge>{score}%</Badge>
                </div>
              </CardHeader>
              <CardContent className="grid gap-3">
                {["AES-256-GCM vault encryption", "bcrypt account password hashing", "Protected dashboard routes", "Password strength analysis"].map((item) => (
                  <div key={item} className="flex items-center gap-3 rounded-lg border border-[var(--border)] p-3 text-sm font-bold">
                    <CheckCircle2 className="text-[var(--primary)]" size={18} />
                    {item}
                  </div>
                ))}
              </CardContent>
            </Card>
          </section>

          <section className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
            <Metric label="Saved passwords" value={enriched.length} icon={<KeyRound />} />
            <Metric label="Strong passwords" value={enriched.filter((item) => item.health.strength === "STRONG").length} icon={<ShieldCheck />} />
            <Metric label="Favorites" value={enriched.filter((item) => item.favorite).length} icon={<Bell />} />
            <Metric label="Health score" value={`${score}%`} icon={<Sparkles />} />
          </section>

          <section className="grid min-w-0 gap-4 sm:gap-5 xl:grid-cols-[1.2fr_.8fr]">
            <Card>
              <CardHeader>
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <CardTitle>Vault preview</CardTitle>
                  <div className="grid w-full gap-2 sm:grid-cols-[1fr_160px] lg:w-auto">
                    <div className="relative">
                      <Search className="absolute left-3 top-3 text-[var(--muted)]" size={17} />
                      <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search passwords" className="pl-9" />
                    </div>
                    <Select value={category} onChange={(event) => setCategory(event.target.value)}>
                      <option>All</option>
                      <option>Development</option>
                      <option>Finance</option>
                      <option>Email</option>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="grid gap-3">
                {filtered.map((item) => (
                  <article key={item.id} className="grid min-w-0 gap-3 rounded-lg border border-[var(--border)] p-3 sm:p-4 lg:grid-cols-[1fr_auto]">
                    <div className="min-w-0">
                      <div className="flex items-center gap-3">
                        <img alt="" src={`https://www.google.com/s2/favicons?domain=${item.url}&sz=64`} className="size-9 rounded-lg" />
                        <div className="min-w-0">
                          <h3 className="truncate font-black">{item.name}</h3>
                          <p className="truncate text-sm text-[var(--muted)]">{item.username} - {item.category} - {item.updated}</p>
                        </div>
                      </div>
                      <p className="mt-3 break-all font-mono text-sm text-[var(--muted)]">
                        {visible[item.id] ? item.password : "*".repeat(Math.min(item.password.length, 22))}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1 sm:gap-2">
                      <Badge>{item.health.strength}</Badge>
                      <Button variant="ghost" className="px-3" onClick={() => setVisible((old) => ({ ...old, [item.id]: !old[item.id] }))}>
                        {visible[item.id] ? <EyeOff size={17} /> : <Eye size={17} />}
                      </Button>
                      <Button variant="ghost" className="px-3" onClick={() => copy(item.password)}>
                        <Copy size={17} />
                      </Button>
                    </div>
                  </article>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between gap-3">
                  <CardTitle>Password generator</CardTitle>
                  <Button variant="ghost" className="px-3" onClick={refreshPassword} aria-label="Generate password">
                    <RefreshCcw size={18} />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="break-all rounded-lg bg-slate-950 p-4 font-mono text-base text-emerald-200">{generated}</div>
                <div className="mt-4 h-3 rounded-full bg-slate-200 dark:bg-slate-800">
                  <div className="h-3 rounded-full bg-[var(--primary)]" style={{ width: `${generatedHealth.score}%` }} />
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
                  <MiniStat label="Strength" value={generatedHealth.strength} />
                  <MiniStat label="Health" value={`${generatedHealth.score}%`} />
                  <MiniStat label="Crack time" value={generatedHealth.crackTime} />
                </div>
                <Button className="mt-4 w-full" onClick={() => copy(generated)}><Copy size={17} /> Copy Password</Button>
              </CardContent>
            </Card>
          </section>
        </div>
      </section>

      {toast && (
        <button onClick={() => setToast("")} className="fixed bottom-4 left-3 right-3 rounded-lg bg-slate-950 sm:left-auto px-4 py-3 text-sm font-bold text-white shadow-xl">
          {toast}
        </button>
      )}
    </main>
  );
}

function Metric({ label, value, icon }: { label: string; value: number | string; icon: React.ReactNode }) {
  return (
    <Card>
      <CardContent className="flex min-w-0 items-center gap-3 p-4 sm:p-5 sm:pt-5">
        <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-emerald-50 text-[var(--primary)] dark:bg-emerald-950">{icon}</span>
        <span className="min-w-0">
          <strong className="block truncate text-2xl">{value}</strong>
          <small className="block truncate text-[var(--muted)]">{label}</small>
        </span>
      </CardContent>
    </Card>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-[var(--border)] p-3">
      <p className="text-xs font-bold uppercase text-[var(--muted)]">{label}</p>
      <p className="mt-1 break-words font-black">{value}</p>
    </div>
  );
}
