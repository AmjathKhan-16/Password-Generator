const commonPasswords = new Set(["password", "123456", "qwerty", "admin", "welcome", "letmein"]);
const keyboardPatterns = ["qwerty", "asdf", "zxcv", "1234", "9876"];
const words = ["password", "admin", "login", "secret", "welcome", "user"];

export type HealthResult = {
  score: number;
  strength: "WEAK" | "MEDIUM" | "STRONG";
  entropy: number;
  crackTime: string;
  warnings: string[];
  suggestions: string[];
};

export function analyzePassword(password: string, existing: string[] = []): HealthResult {
  const warnings: string[] = [];
  const suggestions: string[] = [];
  const lower = password.toLowerCase();
  const diversity = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((rule) => rule.test(password)).length;
  let pool = 0;
  if (/[a-z]/.test(password)) pool += 26;
  if (/[A-Z]/.test(password)) pool += 26;
  if (/\d/.test(password)) pool += 10;
  if (/[^A-Za-z0-9]/.test(password)) pool += 32;
  const entropy = pool ? Math.round(password.length * Math.log2(pool)) : 0;

  let score = Math.min(100, Math.round(password.length * 4 + diversity * 12 + entropy / 2));

  if (password.length < 12) {
    score -= 25;
    warnings.push("Password is shorter than 12 characters.");
    suggestions.push("Use at least 14 characters for important accounts.");
  }
  if (diversity < 3) {
    score -= 20;
    warnings.push("Password uses limited character diversity.");
    suggestions.push("Mix uppercase, lowercase, numbers, and symbols.");
  }
  if (commonPasswords.has(lower) || words.some((word) => lower.includes(word))) {
    score -= 30;
    warnings.push("Password contains a common or dictionary word.");
    suggestions.push("Avoid dictionary words and predictable substitutions.");
  }
  if (/(.)\1{2,}/.test(password)) {
    score -= 15;
    warnings.push("Password repeats the same character.");
  }
  if (keyboardPatterns.some((pattern) => lower.includes(pattern))) {
    score -= 20;
    warnings.push("Password includes a keyboard pattern.");
  }
  if (existing.includes(password)) {
    score -= 35;
    warnings.push("Password is reused in this vault.");
    suggestions.push("Use a unique password for every account.");
  }

  score = Math.max(0, Math.min(100, score));
  const strength = score >= 80 ? "STRONG" : score >= 50 ? "MEDIUM" : "WEAK";
  const crackTime = entropy >= 90 ? "centuries" : entropy >= 70 ? "years" : entropy >= 50 ? "months" : entropy >= 35 ? "hours" : "minutes";

  if (!suggestions.length) suggestions.push("This password has a healthy structure. Rotate it if it is old or reused.");

  return { score, strength, entropy, crackTime, warnings, suggestions };
}

export function generatePassword(options: {
  length?: number;
  uppercase?: boolean;
  lowercase?: boolean;
  numbers?: boolean;
  symbols?: boolean;
  excludeSimilar?: boolean;
  excludeAmbiguous?: boolean;
} = {}) {
  const settings = { length: 18, uppercase: true, lowercase: true, numbers: true, symbols: true, excludeSimilar: true, excludeAmbiguous: false, ...options };
  const groups = [
    settings.uppercase ? "ABCDEFGHJKLMNPQRSTUVWXYZ" : "",
    settings.lowercase ? "abcdefghijkmnopqrstuvwxyz" : "",
    settings.numbers ? "23456789" : "",
    settings.symbols ? "!@#$%^&*_-+=?" : ""
  ];
  let chars = groups.join("");
  if (!settings.excludeSimilar) chars += "Il1O0";
  if (!settings.excludeAmbiguous) chars += "{}[]()/\\'\"`~,;:.<>";
  if (!chars) chars = "abcdefghijkmnopqrstuvwxyz23456789";
  return Array.from({ length: settings.length }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

export function generatePassphrase() {
  const words = ["river", "signal", "orbit", "cedar", "canvas", "harbor", "pixel", "summit", "ember", "matrix"];
  return Array.from({ length: 4 }, () => words[Math.floor(Math.random() * words.length)]).join("-") + "-" + Math.floor(100 + Math.random() * 900);
}