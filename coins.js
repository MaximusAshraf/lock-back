// The printed coins. Each coin has its own 4-digit number that a player types in the game. The list is saved to data/coins.json so printed sheets stay valid
// across restarts; the same coins are used by every game (each game keeps its own tally).
const path = require('path');
const fs = require('fs');

const FILE = path.join(require('./paths').DATA_DIR, 'coins.json');
// 2 gold + 8 silver + 12 bronze.
const TIERS = [
  { tier: 'gold', count: 2, points: 5, cooldownMs: 30000 },
  { tier: 'silver', count: 8, points: 3, cooldownMs: 20000 },
  { tier: 'bronze', count: 12, points: 1, cooldownMs: 10000 },
];
const COUNT = TIERS.reduce((n, t) => n + t.count, 0);
// A coin's code is 4 digits, typed like a player's number. Player numbers always have 4 different digits (see isHard
// in room.js), so a coin code has exactly 3 different digits (one digit twice): it can never be the same as a player's
// number. To keep it hard to remember the repeated digit is never next to itself (no 2244 / 3381) and there is no run of
// three digits going up or down by one (no 4561 / 8765).
function isCoinCode(c) {
  if (!/^\d{4}$/.test(c) || new Set(c).size !== 3) return false;
  const d = [...c].map(Number);
  for (let i = 0; i < 3; i++) if (d[i] === d[i + 1]) return false;
  for (let i = 0; i < 2; i++) if (Math.abs(d[i + 1] - d[i]) === 1 && d[i + 2] - d[i + 1] === d[i + 1] - d[i]) return false;
  return true;
}

function generate() {
  for (;;) {
    const c = String(Math.floor(Math.random() * 10000)).padStart(4, '0');
    if (isCoinCode(c)) return c;
  }
}

// data/coins.json keeps the codes per tier: { "gold": [...], "silver": [...], "bronze": [...] }, so adding coins never
// moves a printed coin to another tier. An older file is a plain list in the first layout (1 gold, 4 silver, 6 bronze).
const LEGACY = { gold: 1, silver: 4, bronze: 6 };
function read(file) {
  try {
    const c = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (Array.isArray(c)) {
      if (!c.every(isCoinCode)) return null;
      let i = 0;
      return Object.fromEntries(TIERS.map((t) => [t.tier, c.slice(i, (i += LEGACY[t.tier]))]));
    }
    if (c && TIERS.every((t) => Array.isArray(c[t.tier]) && c[t.tier].every(isCoinCode))) return c;
  } catch {}
  return null;
}

function load() {
  const saved = read(FILE) || {};
  // the standalone build copies data/ next to the program only once, so a copy made before coins were added is
  // topped up from the list baked into the program (the printed coins), not with random codes
  const bundled = (process.pkg && read(path.join(__dirname, 'data', 'coins.json'))) || {};
  const used = new Set();
  const out = {};
  let changed = false;
  for (const t of TIERS) {
    out[t.tier] = (saved[t.tier] || []).filter((c) => !used.has(c)).slice(0, t.count);
    out[t.tier].forEach((c) => used.add(c));
  }
  for (const t of TIERS) {
    const list = out[t.tier];
    for (const c of bundled[t.tier] || []) if (list.length < t.count && !used.has(c)) { list.push(c); used.add(c); }
    while (list.length < t.count) { const c = generate(); if (!used.has(c)) { list.push(c); used.add(c); } }
    if (list.length !== (saved[t.tier] || []).length) changed = true;
  }
  if (changed || !saved.gold) {
    fs.mkdirSync(path.dirname(FILE), { recursive: true });
    fs.writeFileSync(FILE, JSON.stringify(out, null, 2));
  }
  return out;
}

const byTier = load();
const codes = TIERS.flatMap((t) => byTier[t.tier]); // gold first, then silver, then bronze
const byCode = new Map();
for (const t of TIERS) for (const c of byTier[t.tier]) byCode.set(c, t);

// tier info of a code: { tier, points, cooldownMs }, or undefined if it is not a coin
module.exports = { isCoinCode, codes, info: (c) => byCode.get(c), tierOf: (n) => byCode.get(codes[n]), total: codes.length };
