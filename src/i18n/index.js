import en from './en.js';
import hi from './hi.js';
import bn from './bn.js';
import mr from './mr.js';
import te from './te.js';
import ta from './ta.js';
import kn from './kn.js';

export const LANGS = [
  { code: 'en', label: 'English', bcp: 'en-IN' },
  { code: 'hi', label: 'हिन्दी', bcp: 'hi-IN' },
  { code: 'bn', label: 'বাংলা', bcp: 'bn-IN' },
  { code: 'mr', label: 'मराठी', bcp: 'mr-IN' },
  { code: 'te', label: 'తెలుగు', bcp: 'te-IN' },
  { code: 'ta', label: 'தமிழ்', bcp: 'ta-IN' },
  { code: 'kn', label: 'ಕನ್ನಡ', bcp: 'kn-IN' },
];

const TABLES = { en, hi, bn, mr, te, ta, kn };

export const bcpOf = (code) => (LANGS.find((l) => l.code === code) || LANGS[0]).bcp;

const inr = new Intl.NumberFormat('en-IN');
export const rupees = (n) => '₹' + inr.format(Math.round(n));

// Dates are ISO strings like 2027-01-31; shown as "31 Jan" in each language, with Latin digits.
export function fmtDate(code, iso) {
  const d = new Date(iso + 'T12:00:00');
  try {
    return new Intl.DateTimeFormat(bcpOf(code), { day: 'numeric', month: 'short', numberingSystem: 'latn' }).format(d);
  } catch {
    return d.toDateString().slice(4, 10);
  }
}
export function fmtDateLong(code, iso) {
  const d = new Date(iso + 'T12:00:00');
  try {
    return new Intl.DateTimeFormat(bcpOf(code), { day: 'numeric', month: 'long', numberingSystem: 'latn' }).format(d);
  } catch {
    return d.toDateString().slice(4, 10);
  }
}

// t(key, vars): looks up the key in the language, then English; fills {name}-style holes.
export function makeT(code) {
  const table = TABLES[code] || en;
  const t = (key, vars) => {
    let s = table[key] ?? en[key] ?? key;
    if (vars) for (const k of Object.keys(vars)) s = s.split('{' + k + '}').join(vars[k]);
    return s;
  };
  t.code = code;
  t.date = (iso) => fmtDate(code, iso);
  t.dateLong = (iso) => fmtDateLong(code, iso);
  t.who = (id) => t('n_' + id);
  t.dateYear = (iso) => {
    try { return new Intl.DateTimeFormat(bcpOf(code), { day: 'numeric', month: 'short', year: 'numeric', numberingSystem: 'latn' }).format(new Date(iso + 'T12:00:00')); }
    catch { return iso; }
  };
  return t;
}
