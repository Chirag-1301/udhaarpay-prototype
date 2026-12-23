// The shop's book and the demo's state. This is the one dataset and timeline shared with the
// demo video: the same customers, flat tags, amounts, dates and times. Story steps build the
// state step by step, and every tap in the phones changes it through the reducer below.
//
// Timeline
//   15 Jul          Ramesh sets up UdhaarPay (setup chat)
//   18 Jan 7:30 pm  Sunita buys ₹280 on credit, promises 31 Jan (tab ₹1,840).
//                   Earlier that evening (6:30 pm) Ramesh recorded ₹60 for Raju, who has a keypad phone.
//   30 Jan          Geeta pays the ₹210 she promised for 31 Jan
//    1 Feb 9:15 am  Month-end: ₹14,650 due from 9 customers, ₹3,900 already paid. AI plan: remind 3, wait 6.
//    1 Feb 7:00 pm  Reminder to Sunita.  Ending A: she pays ₹1,840 at 7:38 pm.
//   Ending B: she doesn't pay. 3 Feb second reminder. 7 Feb 9:10 am Ramesh is alerted.
//    9 Feb 6:45 pm  Sunita asks for ₹250 more; over Ramesh's ₹1,000 rule, so it needs his approval.
//                   He approves after a ₹900 part payment, then lowers his limit to ₹500.

export const SETUP_DAY = '2026-07-15';
export const DAY1 = '2027-01-18';
export const MONTH_END = '2027-02-01';
export const DAY_ALERT = '2027-02-07';
export const DAY_ASK = '2027-02-09';
// A customer counts as late once a promise is more than this many days old.
export const GRACE = 1;

const H = (date, amount, kind, time) => ({ date, amount, kind, time });

// Balances at 18 Jan, 7:30 pm (before Sunita's ₹280). Histories are newest first.
export const CUSTOMERS = [
  { id: 'farida', lang: 'hi', tag: 'C-12', owes: 2350, due: '2027-01-25', channel: 'wa', record: 'rec_visits',
    history: [H('2027-01-18', 90, 'credit', '18:48'), H('2027-01-09', 1160, 'credit'), H('2027-01-02', 1100, 'credit')] },
  { id: 'sunita', lang: 'en', tag: 'B-204', owes: 1560, due: '2027-01-31', channel: 'wa', record: 'rec_evening',
    history: [H('2027-01-14', 160, 'credit', '18:12'), H('2027-01-09', 780, 'credit'), H('2027-01-03', 620, 'credit'), H('2026-12-31', -2100, 'paid')] },
  { id: 'mohan', lang: 'kn', tag: 'A-7', owes: 620, due: '2027-01-31', channel: 'wa', record: 'rec_noremind',
    history: [H('2027-01-18', 140, 'credit', '19:12'), H('2027-01-18', 120, 'credit', '14:10'), H('2027-01-10', 360, 'credit'), H('2026-12-30', -700, 'paid')] },
  { id: 'raju', lang: 'kn', tag: 'SMS', owes: 450, due: '2027-01-31', channel: 'sms', record: 'rec_sms',
    history: [H('2027-01-18', 60, 'sms', '18:30'), H('2027-01-08', 390, 'sms'), H('2026-12-31', -380, 'paid')] },
  { id: 'suresh', lang: 'en', tag: 'A-14', owes: 3240, due: '2027-02-10', channel: 'wa', record: 'rec_late2',
    history: [H('2027-01-18', 540, 'credit', '16:40'), H('2027-01-18', 90, 'credit', '10:15'), H('2027-01-16', 610, 'credit'), H('2027-01-06', 2000, 'credit')] },
  { id: 'imran', lang: 'hi', tag: 'D-3', owes: 2170, due: '2027-02-15', channel: 'wa', record: 'rec_ontime',
    history: [H('2027-01-18', 370, 'credit', '15:50'), H('2027-01-17', 600, 'credit'), H('2027-01-12', 1200, 'credit'), H('2027-01-10', -1100, 'paid'), H('2027-01-03', 1100, 'credit')] },
  { id: 'geeta', lang: 'ta', tag: 'B-110', owes: 2100, due: '2027-01-31', channel: 'wa', record: 'rec_salary',
    history: [H('2027-01-18', 210, 'credit', '17:55'), H('2027-01-18', 130, 'credit', '11:40'), H('2027-01-12', 1760, 'credit'), H('2027-01-04', -1540, 'paid')] },
  { id: 'meena', lang: 'te', tag: 'C-11', owes: 1410, due: '2027-02-05', channel: 'wa', record: 'rec_late2',
    history: [H('2027-01-18', 210, 'credit', '13:20'), H('2027-01-15', 400, 'credit'), H('2027-01-12', -600, 'paid'), H('2027-01-04', 800, 'credit'), H('2027-01-02', 600, 'credit')] },
  { id: 'anil', lang: 'mr', tag: 'D-8', owes: 680, due: '2027-02-07', channel: 'wa', record: 'rec_ontime',
    history: [H('2027-01-18', 180, 'credit', '12:30'), H('2027-01-13', 500, 'credit'), H('2027-01-08', -450, 'paid'), H('2027-01-02', 450, 'credit')] },
];

// Credit given on 18 Jan before Sunita: 11 entries, ₹2,140 (with Sunita: 12 entries, ₹2,420).
const ENTRIES_18 = [
  ['mohan', 140, '19:12', '2027-01-31', 'wa'], ['farida', 90, '18:48', '2027-01-25', 'wa'], ['raju', 60, '18:30', '2027-01-31', 'sms'],
  ['geeta', 210, '17:55', '2027-01-31', 'wa'], ['suresh', 540, '16:40', '2027-02-10', 'wa'], ['imran', 370, '15:50', '2027-02-15', 'wa'],
  ['mohan', 120, '14:10', '2027-01-31', 'wa'], ['meena', 210, '13:20', '2027-02-05', 'wa'], ['anil', 180, '12:30', '2027-02-07', 'wa'],
  ['geeta', 130, '11:40', '2027-02-05', 'wa'], ['suresh', 90, '10:15', '2027-02-10', 'wa'],
];
// Credit given on 9 Feb before Sunita's request: 8 entries, ₹1,610.
const ENTRIES_9 = [
  ['geeta', 180, '18:31', '2027-02-28', 'wa'], ['mohan', 95, '18:10', '2027-02-28', 'wa'], ['imran', 320, '17:40', '2027-02-15', 'wa'],
  ['suresh', 250, '16:20', '2027-02-10', 'wa'], ['meena', 305, '15:30', '2027-02-28', 'wa'], ['anil', 180, '13:15', '2027-02-28', 'wa'],
  ['raju', 120, '12:40', '2027-02-28', 'sms'], ['suresh', 160, '11:05', '2027-02-10', 'wa'],
];
const toEntries = (rows) => rows.map(([id, amount, time, due, kind], i) => ({ id, amount, time, due, kind, key: id + time + i }));

export const RAJU_ENTRY = { amount: 60, time: '18:30', date: '2027-01-31' };

export function baseWorld() {
  const cust = {};
  for (const c of CUSTOMERS) {
    // consent: the buyer's first WhatsApp message opts them in; keypad buyers are recorded by Ramesh
    const credits = c.history.filter((h) => h.amount > 0);
    const first = '2026-07-18';
    const log = [{ date: first, k: c.channel === 'sms' ? 'lg_optin_sms' : 'lg_optin' }];
    cust[c.id] = { ...c, history: c.history.map((h) => ({ ...h })), paused: false, stopped: false, late: 0, sent: [], log };
  }
  const w = {
    day: SETUP_DAY,
    clock: '10:30',
    onboarded: true,
    obTurn: 0, // how far the setup chat has got (see OB_TURNS)
    obTarget: 0, // the story plays the chat up to this turn
    waMode: 'business',
    cust,
    entries: [],
    planApproved: false,
    planEdits: {},
    autoSend: false,
    sbMode: 'full', // what the soundbox says: 'full' (amount and date), 'amount', 'off'
    limit: 1000,
    reminders: 0,
    sunitaPaid: false,
    learned: false,
    request: null,
    requestDone: null,
    alertDone: false,
    buyerDevice: 'smart',
    buyer: 'home',
    buyerDate: null,
    upiAmount: 1840,
    shop: 'today',
    shopCust: 'sunita',
    rajuSaved: true,
    flashback: null, // a clock shown while the story looks back (Raju at 6:30 pm)
    fix: null, // a corrected entry waiting for the buyer: { key, id, from, to, status }
    coDone: false,
    coLater: false,
    soundbox: null,
    toast: null,
    buyerNote: null,
    lastPaid: null,
    auto: null, // a scripted demo the current screen should play ('onBehalf', 'ob')
    stamp: 0, // changes whenever the story jumps, so scripted demos replay
    seq: 0,
  };
  return w;
}

// ---------- helpers used by steps and the reducer ----------

const DAY_MS = 86400000;
export const daysBetween = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / DAY_MS);
export const addDays = (iso, n) => new Date(new Date(iso + 'T12:00:00').getTime() + n * DAY_MS).toISOString().slice(0, 10);

// Overdue days always follow the story date (they were frozen before).
function refresh(w) {
  for (const c of Object.values(w.cust)) {
    const raw = c.owes > 0 ? daysBetween(c.due, w.day) : 0;
    c.pastDue = Math.max(0, raw);
    c.late = raw > GRACE ? raw : 0;
  }
  return w;
}

function addCredit(w, id, amount, opts = {}) {
  const c = w.cust[id];
  const kind = opts.kind || (c.channel === 'sms' ? 'sms' : 'credit');
  const wasZero = c.owes <= 0;
  c.owes += amount;
  // the customer's promise date is the earliest one still open
  if (opts.due && (wasZero || opts.due < c.due)) c.due = opts.due;
  c.history = [{ date: w.day, amount, kind, time: opts.time }, ...c.history];
  const e = { id, amount, time: opts.time, due: opts.due || c.due, kind: kind === 'sms' ? 'sms' : 'wa', key: id + (opts.time || '') + w.seq, src: opts.src };
  w.seq += 1;
  w.entries = [e, ...w.entries];
  return e;
}
function pay(w, id, amount, date, kind = 'paid', time) {
  const c = w.cust[id];
  c.owes = Math.max(0, c.owes - amount);
  c.history = [{ date, amount: -amount, kind, time }, ...c.history];
}
function announce(w, kind, amount, date) {
  w.seq += 1;
  if (kind === 'promise' && w.sbMode === 'off') { w.soundbox = null; return; }
  w.soundbox = { kind: kind === 'promise' && w.sbMode === 'amount' ? 'amount' : kind, amount, date, key: w.seq };
}
// edit history: every change, who made it, and whether the buyer confirmed
function logAdd(w, id, k, vars, extra) {
  const c = w.cust[id];
  c.log = [{ date: w.day, k, vars: vars || {}, ...(extra || {}) }, ...(c.log || [])];
}
// reminders: at most 2 a week per customer (weeks run Sunday to Saturday)
const weekStart = (iso) => addDays(iso, -new Date(iso + 'T12:00:00').getDay());
export const sentThisWeek = (c, day) => (c.sent || []).filter((d) => d >= weekStart(day) && d <= day).length;
export const nextWeek = (day) => addDays(weekStart(day), 7);
export const REMINDER_CAP = 2;
// can Ramesh send this customer a reminder right now? (the same checks as the 'remind' action)
export function canRemind(w, c) {
  if (c.stopped) return { ok: false, key: 'rem_stopped' };
  if (c.paused) return { ok: false, key: 'rem_off' };
  if (sentThisWeek(c, w.day) >= REMINDER_CAP) return { ok: false, key: 'rem_cap_btn', date: nextWeek(w.day) };
  return { ok: true };
}
function markPlanSent(w) {
  for (const c of Object.values(w.cust)) if (c.owes > 0 && !c.paused && planAct(w, c).act === 'remind') c.sent = [...(c.sent || []), w.day];
}
function toast(w, key, vars) {
  w.seq += 1;
  w.toast = { key, vars, id: w.seq };
}
// a settled bill always sends the buyer a receipt: WhatsApp (shown as a notification) or SMS
function receipt(w, id, amount, kind) {
  w.lastPaid = { id, amount, total: w.cust[id].owes, kind };
  w.seq += 1;
  if (w.cust[id].channel === 'wa') w.buyerNote = { id, kind, key: w.seq };
}
function saveRaju(w, date) {
  if (!w.rajuSaved) {
    const c = w.cust.raju;
    c.owes += RAJU_ENTRY.amount;
    c.due = date || RAJU_ENTRY.date;
    c.history = [{ date: DAY1, amount: RAJU_ENTRY.amount, kind: 'sms', time: RAJU_ENTRY.time }, ...c.history];
    const e = { id: 'raju', amount: RAJU_ENTRY.amount, time: RAJU_ENTRY.time, due: c.due, kind: 'sms', key: 'raju-1830' };
    // keep "Today" in time order
    w.entries = [...w.entries, e].sort((a, b) => (b.time || '').localeCompare(a.time || ''));
  }
  w.rajuSaved = true;
}
function unsaveRaju(w) {
  if (!w.rajuSaved) return;
  const c = w.cust.raju;
  c.owes -= RAJU_ENTRY.amount;
  c.history = c.history.filter((h) => !(h.date === DAY1 && h.time === RAJU_ENTRY.time));
  w.entries = w.entries.filter((e) => !(e.id === 'raju' && e.time === RAJU_ENTRY.time));
  w.rajuSaved = false;
}
function payIn(w, amount, time = '19:38') {
  const c = w.cust.sunita;
  pay(w, 'sunita', amount, w.day, 'paid', time);
  w.sunitaPaid = c.owes === 0;
  announce(w, 'paid', amount);
  receipt(w, 'sunita', amount, 'upi');
}
function undoPay(w) {
  const c = w.cust.sunita;
  const p = c.history.find((h) => h.kind === 'paid' && h.date === MONTH_END);
  if (p) { c.owes -= p.amount; c.history = c.history.filter((h) => h !== p); }
  w.sunitaPaid = false;
}

export const SECTIONS = ['sec_setup', 'sec_buyer', 'sec_shop', 'sec_ai', 'sec_default', 'sec_online'];

// Each step changes the world from the previous step's state.
export const STEPS = [
  // setup is a chat: step 1 plays language, mobile OTP, PAN, bank and shop; step 2 WhatsApp, plan and QR
  { sec: 0, apply: (w) => { w.day = SETUP_DAY; w.clock = '10:30'; w.onboarded = false; w.shop = 'onboard'; w.buyer = 'home'; w.obTurn = 0; w.obTarget = 5; w.auto = 'ob'; w.waMode = 'business'; } },
  { sec: 0, apply: (w) => { w.shop = 'onboard'; w.obTurn = 5; w.obTarget = 7; w.auto = 'ob'; w.waMode = 'business'; } },
  // 18 Jan, 7:30 pm at the counter. The day's earlier credit is already in the book.
  { sec: 1, apply: (w) => { w.day = DAY1; w.clock = '7:30'; w.onboarded = true; w.obTurn = 7; w.auto = null; w.shop = 'today'; w.buyer = 'home'; w.entries = toEntries(ENTRIES_18); } },
  { sec: 1, apply: (w) => { w.buyer = 'camera'; w.clock = '7:31'; } },
  { sec: 1, apply: (w) => { w.buyer = 'waPromise'; } },
  { sec: 2, apply: (w) => { addCredit(w, 'sunita', 280, { time: '19:31', due: '2027-01-31', src: 'soundbox' }); w.buyerDate = '2027-01-31'; w.buyer = 'waRecorded'; w.shop = 'today'; w.clock = '7:32'; announce(w, 'promise', 280, '2027-01-31'); } },
  // Looking back to 6:30 pm: Raju has a keypad phone, so Ramesh records his ₹60 for him.
  { sec: 2, apply: (w) => { unsaveRaju(w); w.flashback = '6:30'; w.buyerDevice = 'keypad'; w.buyer = 'inbox'; w.shop = 'addCredit'; w.auto = 'onBehalf'; w.soundbox = null; } },
  // 1 Feb, 9:15 am: month-end. Geeta paid her ₹210 on 30 Jan.
  { sec: 2, apply: (w) => {
    saveRaju(w); w.flashback = null; w.auto = null;
    pay(w, 'geeta', 210, '2027-01-30'); w.cust.geeta.due = '2027-02-05';
    w.day = MONTH_END; w.clock = '9:15'; w.buyerDevice = 'smart'; w.buyer = 'home'; w.shop = 'customers'; w.entries = [];
  } },
  { sec: 3, apply: (w) => { w.shop = 'plan'; } },
  { sec: 3, apply: (w) => { w.planApproved = true; markPlanSent(w); w.shop = 'plan'; toast(w, 'plan_approved', { n: 3 }); } },
  { sec: 3, apply: (w) => { w.reminders = 1; w.clock = '7:00'; w.buyer = 'waReminder'; w.shop = 'customer'; w.shopCust = 'sunita'; w.toast = null; } },
  { sec: 3, apply: (w) => { payIn(w, 1840); w.clock = '7:38'; w.buyer = 'upiDone'; w.shop = 'customer'; w.learned = true; } },
  // Ending B. The others the AI chose to wait for paid by themselves; Farida paid ₹1,000 when asked.
  { sec: 4, apply: (w) => {
    undoPay(w); w.learned = false; w.buyerNote = null; w.lastPaid = null;
    pay(w, 'raju', 450, '2027-02-02'); pay(w, 'mohan', 620, '2027-02-02'); pay(w, 'farida', 1000, '2027-02-03');
    pay(w, 'geeta', 1890, '2027-02-04'); pay(w, 'meena', 1410, '2027-02-05'); pay(w, 'anil', 680, '2027-02-06');
    w.cust.sunita.sent = [...w.cust.sunita.sent, '2027-02-03'];
    w.day = DAY_ALERT; w.clock = '9:10'; w.reminders = 2; w.buyer = 'waReminder2'; w.shop = 'alert'; w.soundbox = null;
  } },
  // 9 Feb, 6:45 pm: Sunita is back at the counter and asks for ₹250 more.
  { sec: 4, apply: (w) => {
    w.alertDone = true; w.day = DAY_ASK; w.clock = '6:45'; w.entries = [];
    for (const [id, amount, time, due] of [...ENTRIES_9].reverse()) addCredit(w, id, amount, { time, due });
    w.request = { id: 'sunita', amount: 250 }; w.buyer = 'waAskMore'; w.shop = 'approval'; announce(w, 'chime');
  } },
  { sec: 4, apply: (w) => { w.request = null; w.requestDone = 'part'; w.buyer = 'waAskMore'; w.limit = 500; w.shop = 'settings'; w.clock = '6:47'; w.soundbox = null; toast(w, 'limit_changed', { limit: 500 }); } },
  { sec: 5, apply: (w) => { w.buyer = 'waDist'; w.shop = 'checkout'; w.coLater = true; w.coDone = false; w.toast = null; } },
];

const clone = (w) => JSON.parse(JSON.stringify(w));

export function worldAt(stepIdx) {
  const w = baseWorld();
  for (let i = 0; i < stepIdx; i++) STEPS[i].apply(w);
  // the soundbox, toasts and notifications belong only to the step that makes them
  w.soundbox = null;
  w.toast = null;
  w.buyerNote = null;
  STEPS[stepIdx].apply(w);
  return refresh(w);
}

export function reducer(state, a) {
  if (a.type === 'set') return refresh(a.world);
  const w = clone(state);
  switch (a.type) {
    case 'buyer':
      if (a.device === 'keypad' && w.buyerDevice !== 'keypad') {
        // a keypad phone can't scan the QR or use WhatsApp: Ramesh records it for the customer
        w.lastSmart = w.buyer; // so switching back shows the same WhatsApp screen
        w.buyerDevice = 'keypad';
        if (w.rajuSaved) w.buyer = 'smsEntry';
        else { w.buyer = 'inbox'; w.shop = 'addCredit'; w.auto = 'onBehalf'; w.stamp = (w.stamp || 0) + 1; }
        break;
      }
      if (a.device === 'smart' && w.buyerDevice !== 'smart') {
        w.buyerDevice = 'smart'; w.buyer = a.screen || w.lastSmart || (w.buyerDate ? 'waRecorded' : 'home'); w.flashback = null; w.lastSmart = null;
        if (w.shop === 'addCredit' && !w.rajuSaved) w.shop = 'today';
        w.auto = null;
        break;
      }
      w.buyer = a.screen; if (a.device) w.buyerDevice = a.device; break;
    case 'shop': w.shop = a.screen; if (a.cust) w.shopCust = a.cust; w.auto = null; break;
    case 'pickDate': {
      if (!w.entries.find((e) => e.id === 'sunita' && e.src === 'soundbox')) addCredit(w, 'sunita', 280, { time: '19:31', due: a.date, src: 'soundbox' });
      w.buyerDate = a.date; w.cust.sunita.due = a.date; w.buyer = 'waRecorded'; w.shop = 'today';
      announce(w, 'promise', 280, a.date);
      break;
    }
    case 'pay': payIn(w, a.amount); w.buyer = 'upiDone'; w.learned = a.amount >= 1840; if (a.sms) w.buyer = 'smsPaid'; break;
    case 'payRaju': {
      const c = w.cust.raju; const amt = c.owes;
      pay(w, 'raju', amt, w.day);
      receipt(w, 'raju', amt, 'upi');
      w.buyer = 'smsPaid'; announce(w, 'paid', amt); break;
    }
    case 'upi': w.upiAmount = a.amount; w.buyer = 'upi'; break;
    case 'moreTime': w.buyer = 'waNewDate'; w.cust.sunita.due = addDays(w.cust.sunita.due, 7); logAdd(w, 'sunita', 'lg_moved_buyer', { name: 'sunita', date: w.cust.sunita.due }); break;
    case 'stop': {
      // the buyer replies STOP: every reminder to her ends, and Ramesh is told
      const c = w.cust.sunita;
      c.paused = true; c.stopped = true; w.buyer = 'waStop';
      logAdd(w, 'sunita', 'lg_stop', { name: 'sunita' });
      toast(w, 'stop_by', { name: 'sunita' }); break;
    }
    case 'approvePlan': {
      w.planApproved = true;
      markPlanSent(w);
      const n = Object.values(w.cust).filter((c) => planAct(w, c).act === 'remind').length;
      toast(w, 'plan_approved', { n }); break;
    }
    case 'planEdit': w.planEdits = { ...w.planEdits, [a.id]: { ...(w.planEdits[a.id] || {}), ...a.edit } }; w.planApproved = false; break;
    case 'remind': {
      const c = w.cust[a.id];
      if (c.paused) { toast(w, 'rem_off', { name: a.id }); break; }
      if (sentThisWeek(c, w.day) >= REMINDER_CAP) { toast(w, 'rem_cap', { name: a.id, date: nextWeek(w.day) }); break; }
      c.sent = [...(c.sent || []), w.day];
      toast(w, 'reminder_sent', { name: a.id }); w.reminders += a.id === 'sunita' ? 1 : 0;
      // Sunita's phone is on screen: her WhatsApp shows the reminder arrive
      if (a.id === 'sunita' && w.buyerDevice === 'smart') w.buyer = 'waReminder';
      break;
    }
    case 'pause': {
      w.alertActed = true; const c = w.cust[a.id];
      // after the buyer's STOP only the buyer can turn reminders back on
      if (c.stopped) { toast(w, 'rem_stopped', { name: a.id }); break; }
      c.paused = !c.paused;
      logAdd(w, a.id, c.paused ? 'lg_paused' : 'lg_resumed');
      toast(w, c.paused ? 'stopped_for' : 'resumed_for', { name: a.id }); break;
    }
    case 'call': w.alertActed = true; toast(w, 'calling', { name: a.id }); break;
    case 'moreDays': w.alertActed = true; {
      const c = w.cust[a.id]; c.due = addDays(w.day, 7); logAdd(w, a.id, 'lg_moved_shop', { date: c.due }); toast(w, 'more_days_done', { name: a.id, date: c.due }); break;
    }
    case 'cash': {
      // cash settles the whole tab, and the buyer gets a receipt
      const c = w.cust[a.id]; const amt = c.owes;
      if (amt <= 0) break;
      pay(w, a.id, amt, w.day, 'cash');
      if (a.id === 'sunita') { w.sunitaPaid = true; w.buyerDevice = 'smart'; }
      receipt(w, a.id, amt, 'cash');
      if (a.id === 'raju') { w.buyerDevice = 'keypad'; w.buyer = 'smsCash'; }
      toast(w, 'cash_receipt', { name: a.id });
      break;
    }
    case 'fixEntry': {
      // "Wrong amount?": Ramesh corrects an entry; the buyer is asked to confirm
      const e = w.entries.find((x) => x.key === a.key);
      if (!e) break;
      const c = w.cust[e.id]; const delta = a.amount - e.amount;
      c.owes = Math.max(0, c.owes + delta);
      const h = c.history.find((x) => x.date === w.day && x.amount === e.amount && x.time === e.time);
      if (h) h.amount = a.amount;
      w.fix = { key: e.key, id: e.id, from: e.amount, to: a.amount, status: 'pending' };
      logAdd(w, e.id, a.amount <= 0 ? 'lg_remove' : 'lg_fix', { from: e.amount, to: a.amount, name: e.id }, { fix: e.key, status: 'pending' });
      if (a.amount <= 0) { w.entries = w.entries.filter((x) => x.key !== e.key); c.history = c.history.filter((x) => x !== h); }
      else e.amount = a.amount;
      w.seq += 1;
      if (c.channel === 'wa') w.buyerNote = { id: e.id, kind: 'fix', key: w.seq };
      toast(w, a.amount <= 0 ? 'fix_removed' : 'fix_sent', { name: e.id, amount: a.amount });
      break;
    }
    case 'fixReply': if (w.fix) {
      w.fix.status = a.ok ? 'ok' : 'disputed';
      const l = (w.cust[w.fix.id].log || []).find((x) => x.fix === w.fix.key); if (l) l.status = w.fix.status;
      toast(w, a.ok ? 'fix_okd' : 'fix_badd', { name: w.fix.id });
    } break;
    case 'alert': w.alertActed = true; w.alertDone = true; toast(w, 'alert_done', { amount: '₹900' }); break;
    case 'request': w.alertActed = true; w.request = { id: 'sunita', amount: 250 }; w.shop = 'approval'; w.buyer = 'waAskMore'; w.requestDone = null; announce(w, 'chime'); break;
    case 'decide': w.decided = true; {
      const r = w.request || { id: 'sunita', amount: 250 };
      if (a.mode === 'yes') { addCredit(w, r.id, r.amount, { time: '18:46' }); w.requestDone = 'yes'; toast(w, 'appr_done_yes', { name: r.id }); }
      else if (a.mode === 'part') { w.requestDone = 'part'; toast(w, 'appr_done_part', { name: r.id, amount: '₹900' }); }
      else { w.requestDone = 'no'; toast(w, 'appr_done_no', { name: r.id }); }
      w.request = null; break;
    }
    case 'limit': w.limit = a.value; break;
    case 'autoSend': w.autoSend = a.value ?? !w.autoSend; break;
    case 'sbMode': w.sbMode = a.value; break;
    case 'sbTest': announce(w, 'test'); break;
    case 'note': toast(w, a.key, a.vars); break;
    case 'buyerLang': w.cust.sunita.lang = a.code; break;
    case 'ob': w.obTurn = a.step === 'wa' ? 5 : 0; w.obTarget = 0; w.auto = null; w.shop = 'onboard'; w.onboarded = false; break;
    case 'obNext': w.obTurn = Math.min(7, (w.obTurn || 0) + 1); break;
    case 'obDone': w.onboarded = true; w.shop = 'today'; w.auto = null; break;
    case 'saveRaju':
      saveRaju(w, a.date); w.flashback = w.flashback || null;
      w.auto = null; w.buyerDevice = 'keypad'; w.buyer = 'smsEntry'; break;
    case 'coPick': w.coLater = a.later; break;
    case 'coPay': w.coDone = true; w.buyer = 'waDist'; break;
    case 'openNote': w.buyer = a.kind === 'cash' ? 'waCash' : a.kind === 'fix' ? 'waFix' : 'waPaid'; w.buyerNote = null; break;
    case 'clearNote': if (w.buyerNote && w.buyerNote.key === a.key) w.buyerNote = null; break;
    case 'clearSoundbox': w.soundbox = null; break;
    case 'clearToast': if (w.toast && w.toast.id === a.id) w.toast = null; break;
    default: return state;
  }
  return refresh(w);
}

// ---------- the AI's plan ----------
// For each customer whose promise date has come, the AI picks an action, a time and a reason.
// Customers not due yet wait. Ramesh can change any line (planEdits); the plan uses his change.
const PROFILE = {
  farida: { act: 'remind', time: 'tm_11am', ask: 1000, why: 'pl_farida_r' },
  sunita: { act: 'remind', time: 'tm_7pm', why: 'pl_sunita_r' },
  raju: { act: 'remind', time: 'tm_6pm', why: 'pl_raju_r' },
  mohan: { act: 'wait', why: 'pl_mohan_r' },
  geeta: { act: 'wait', why: 'pl_geeta_r' },
};
export function planAct(w, c) {
  if (c.owes <= 0) return { act: 'none' };
  const edit = (w.planEdits || {})[c.id];
  if (c.due > w.day) return { act: 'wait', notDue: true, ...(edit || {}) };
  if (w.day >= DAY_ALERT && c.id === 'sunita') return { act: 'remind', time: 'tm_10am', ask: 900, why: 'pl_default_r', ...(edit || {}), edited: !!edit };
  const base = PROFILE[c.id] || { act: 'remind', time: 'tm_10am', why: 'pl_default_r' };
  return { ...base, ...(edit || {}), edited: !!edit };
}

// numbers the screens need, all worked out from the book and the story date
export function totals(w) {
  const list = Object.values(w.cust);
  const owing = list.filter((c) => c.owes > 0);
  const total = owing.reduce((s, c) => s + c.owes, 0);
  const overdue = owing.filter((c) => c.late > 0);
  const overdueSum = overdue.reduce((s, c) => s + c.owes, 0);
  const newToday = w.entries.reduce((s, e) => s + e.amount, 0);
  const buckets = { notdue: 0, b1: 0, b2: 0, b3: 0 };
  for (const c of owing) {
    if (!c.late) buckets.notdue += c.owes;
    else if (c.late <= 15) buckets.b1 += c.owes;
    else if (c.late <= 30) buckets.b2 += c.owes;
    else buckets.b3 += c.owes;
  }
  // paid back since 1 Jan (by UPI or cash), up to the story date
  const pays = list.flatMap((c) => c.history.filter((h) => h.amount < 0 && h.date >= '2027-01-01' && h.date <= w.day));
  const paidSince = pays.reduce((s, h) => s - h.amount, 0);
  const paidToday = pays.filter((h) => h.date === w.day).reduce((s, h) => s - h.amount, 0);
  const due7 = owing.filter((c) => c.due > w.day && daysBetween(w.day, c.due) <= 7).reduce((s, c) => s + c.owes, 0);
  return { list, owing, total, overdue, overdueSum, newToday, buckets, paidSince, paidCount: pays.length, paidToday, due7 };
}

// credit given and paid back per week, for the six weeks up to the story date
export function weeks(w, n = 6) {
  const out = [];
  for (let i = n - 1; i >= 0; i--) {
    const end = addDays(w.day, -7 * i); const start = addDays(end, -6);
    let given = 0; let back = 0;
    for (const c of Object.values(w.cust)) for (const h of c.history) {
      if (h.date >= start && h.date <= end) { if (h.amount > 0) given += h.amount; else back -= h.amount; }
    }
    out.push({ start, end, given, back });
  }
  return out;
}

// ---------- money likely to come in, day by day ----------
// Each customer's chance of paying comes from their track record; overdue tabs are less likely.
// Customers due in the next week are expected on their promise date; due or late ones on the day
// the AI reminds them (or the next day if it waits). Ask amounts (part payments) count instead of the tab.
const LIKELY = { rec_ontime: 0.95, rec_noremind: 0.9, rec_evening: 0.85, rec_salary: 0.85, rec_sms: 0.8, rec_new: 0.6, rec_late2: 0.6, rec_visits: 0.4 };
export function forecast(w, n = 7) {
  const days = Array.from({ length: n }, (_, i) => ({ date: addDays(w.day, i), amount: 0, people: 0 }));
  let due = 0;
  for (const c of Object.values(w.cust)) {
    if (c.owes <= 0) continue;
    let date; let amount = c.owes; let p = LIKELY[c.record] || 0.6;
    if (c.due > w.day) {
      if (daysBetween(w.day, c.due) >= n) continue;
      date = c.due;
    } else {
      const a = planAct(w, c);
      date = a.act === 'remind' ? w.day : addDays(w.day, 1);
      if (a.ask) amount = a.ask;
      if (c.late > 7) p = Math.min(p, 0.5);
    }
    if (c.paused) p *= 0.5;
    due += c.owes;
    const day = days.find((x) => x.date === date);
    if (day) { day.amount += Math.round((amount * p) / 10) * 10; day.people += 1; }
  }
  const likely = days.reduce((s, x) => s + x.amount, 0);
  return { days, likely, due };
}

