// The shop's book and the demo's state. Story steps build this state step by step,
// and every tap in the phones changes it through the reducer below.

export const CUSTOMERS = [
  { id: 'sunita', tag: 'B-204', owes: 1560, due: '2027-01-31', channel: 'wa', record: 'rec_evening', late: 0 },
  { id: 'vikram', tag: 'A-7', owes: 2100, due: '2027-01-19', channel: 'wa', record: 'days', late: 12 },
  { id: 'meena', tag: 'C-11', owes: 420, due: '2027-02-02', channel: 'wa', record: 'rec_late2', late: 0 },
  { id: 'raju', tag: 'SMS', owes: 0, due: '2027-02-05', channel: 'sms', record: 'rec_ontime', late: 0 },
  { id: 'farida', tag: 'D-3', owes: 960, due: '2027-02-10', channel: 'wa', record: 'rec_ontime', late: 0 },
  { id: 'arjun', tag: 'B-110', owes: 3200, due: '2027-02-07', channel: 'wa', record: 'rec_ontime', late: 0 },
  { id: 'lakshmi', tag: 'A-21', owes: 4870, due: '2027-02-15', channel: 'wa', record: 'rec_new', late: 0 },
  { id: 'imran', tag: 'C-4', owes: 520, due: '2026-12-20', channel: 'wa', record: 'days', late: 42 },
  { id: 'pooja', tag: 'D-9', owes: 590, due: '2027-01-13', channel: 'wa', record: 'days', late: 18 },
];

export const DAY1 = '2027-01-22';
export const MONTH_END = '2027-01-31';

export function baseWorld() {
  const cust = {};
  for (const c of CUSTOMERS) cust[c.id] = { ...c, history: [], paused: false };
  cust.sunita.history = [
    { date: '2027-01-14', amount: 940, kind: 'credit' },
    { date: '2027-01-03', amount: 620, kind: 'credit' },
    { date: '2026-12-31', amount: -2100, kind: 'paid' },
  ];
  return {
    day: DAY1,
    onboarded: true,
    obTurn: 0, // how far the setup chat has got (see OB_TURNS)
    obTarget: 0, // the story plays the chat up to this turn
    waMode: 'business',
    cust,
    entries: [],
    planApproved: false,
    autoSend: false,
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
    rajuSaved: false,
    coDone: false,
    coLater: false,
    soundbox: null,
    toast: null,
    seq: 0,
    buyerNote: null, // a notification on the buyer's phone (payment receipt)
    lastPaid: null, // the latest settlement: { id, amount, total, kind: 'upi' | 'cash' }
    auto: null, // a scripted demo the current screen should play ('onBehalf')
    stamp: 0, // changes whenever the story jumps, so scripted demos replay
  };
}

// helpers used by steps and the reducer
function addCredit(w, id, amount, date, kind) {
  const c = w.cust[id];
  c.owes += amount;
  c.history = [{ date, amount, kind }, ...c.history];
  w.entries = [{ id, amount, kind }, ...w.entries.filter((e) => e.id !== id)];
}
function announce(w, kind, amount, date) {
  w.seq += 1;
  w.soundbox = { kind, amount, date, key: w.seq };
}
function toast(w, key, vars) {
  w.seq += 1;
  w.toast = { key, vars, id: w.seq };
}

export const SECTIONS = ['sec_setup', 'sec_buyer', 'sec_shop', 'sec_ai', 'sec_default', 'sec_online'];

// Each step changes the world from the previous step's state.
export const STEPS = [
  // setup is a chat: step 1 plays language, mobile OTP, PAN, bank and shop; step 2 WhatsApp, plan and QR
  { sec: 0, apply: (w) => { w.onboarded = false; w.shop = 'onboard'; w.buyer = 'home'; w.obTurn = 0; w.obTarget = 5; w.auto = 'ob'; w.waMode = 'business'; } },
  { sec: 0, apply: (w) => { w.shop = 'onboard'; w.obTurn = 5; w.obTarget = 8; w.auto = 'ob'; w.waMode = 'business'; } },
  { sec: 1, apply: (w) => { w.onboarded = true; w.waMode = 'business'; w.shop = 'today'; w.buyer = 'home'; w.auto = null; w.obTurn = 8; } },
  { sec: 1, apply: (w) => { w.buyer = 'camera'; } },
  { sec: 1, apply: (w) => { w.buyer = 'waPromise'; } },
  { sec: 2, apply: (w) => { addCredit(w, 'sunita', 280, DAY1, 'credit'); w.buyerDate = '2027-01-31'; w.buyer = 'waRecorded'; w.shop = 'today'; announce(w, 'promise', 280, '2027-01-31'); } },
  // Raju has a keypad phone: Ramesh records the credit for him; the screen plays it and then saves.
  { sec: 2, apply: (w) => { w.buyerDevice = 'keypad'; w.buyer = w.rajuSaved ? 'smsEntry' : 'inbox'; w.shop = 'addCredit'; w.auto = 'onBehalf'; w.soundbox = null; } },
  { sec: 2, apply: (w) => { saveRaju(w, '2027-02-05', DAY1); w.auto = null; w.day = MONTH_END; w.buyerDevice = 'smart'; w.buyer = 'home'; w.shop = 'customers'; w.entries = []; } },
  { sec: 3, apply: (w) => { w.shop = 'plan'; } },
  { sec: 3, apply: (w) => { w.planApproved = true; w.shop = 'plan'; toast(w, 'plan_approved'); } },
  { sec: 3, apply: (w) => { w.reminders = 1; w.buyer = 'waReminder'; w.shop = 'customer'; w.shopCust = 'sunita'; w.toast = null; } },
  { sec: 3, apply: (w) => { payIn(w, 1840); w.buyer = 'upiDone'; w.shop = 'customer'; w.learned = true; } },
  { sec: 4, apply: (w) => { undoPay(w); w.reminders = 2; w.buyer = 'waReminder2'; w.shop = 'alert'; w.soundbox = null; w.learned = false; } },
  { sec: 4, apply: (w) => { w.request = { id: 'sunita', amount: 350 }; w.buyer = 'waAskMore'; w.shop = 'approval'; announce(w, 'chime'); } },
  { sec: 4, apply: (w) => { w.request = null; w.requestDone = 'no'; w.buyer = 'waAskMore'; w.limit = 500; w.shop = 'settings'; w.soundbox = null; toast(w, 'limit_changed', { limit: 500 }); } },
  { sec: 5, apply: (w) => { w.buyer = 'waDist'; w.shop = 'checkout'; w.coLater = true; w.coDone = false; w.toast = null; } },
];

function saveRaju(w, date, day) {
  if (!w.rajuSaved) addCredit(w, 'raju', 150, day, 'sms');
  if (date) w.cust.raju.due = date;
  w.rajuSaved = true;
}

// a settled bill always sends the buyer a receipt: WhatsApp (shown as a notification) or SMS
function receipt(w, id, amount, kind) {
  w.lastPaid = { id, amount, total: w.cust[id].owes, kind };
  w.seq += 1;
  if (w.cust[id].channel === 'wa') w.buyerNote = { id, kind, key: w.seq };
}

function payIn(w, amount) {
  const c = w.cust.sunita;
  c.owes = Math.max(0, c.owes - amount);
  c.history = [{ date: w.day, amount: -amount, kind: 'paid' }, ...c.history];
  w.sunitaPaid = c.owes === 0;
  announce(w, 'paid', amount);
  receipt(w, 'sunita', amount, 'upi');
}
function undoPay(w) {
  const c = w.cust.sunita;
  const p = c.history.find((h) => h.kind === 'paid' && h.date === w.day);
  if (p) { c.owes -= p.amount; c.history = c.history.filter((h) => h !== p); }
  w.sunitaPaid = false;
}

const clone = (w) => JSON.parse(JSON.stringify(w));

export function worldAt(stepIdx) {
  const w = baseWorld();
  for (let i = 0; i < stepIdx; i++) STEPS[i].apply(w);
  // the soundbox and toasts belong only to the step that makes them
  w.soundbox = null;
  w.toast = null;
  w.buyerNote = null;
  STEPS[stepIdx].apply(w);
  return w;
}

export function reducer(state, a) {
  if (a.type === 'set') return a.world;
  const w = clone(state);
  switch (a.type) {
    case 'buyer':
      if (a.device === 'keypad' && w.buyerDevice !== 'keypad') {
        // a keypad phone can't scan the QR or use WhatsApp: Ramesh records it for the customer
        w.buyerDevice = 'keypad';
        if (w.rajuSaved) w.buyer = 'smsEntry';
        else { w.buyer = 'inbox'; w.shop = 'addCredit'; w.auto = 'onBehalf'; w.stamp = (w.stamp || 0) + 1; }
        break;
      }
      if (a.device === 'smart' && w.buyerDevice !== 'smart') {
        w.buyerDevice = 'smart'; w.buyer = a.screen || 'home';
        if (w.shop === 'addCredit' && !w.rajuSaved) w.shop = 'today';
        w.auto = null;
        break;
      }
      w.buyer = a.screen; if (a.device) w.buyerDevice = a.device; break;
    case 'shop': w.shop = a.screen; if (a.cust) w.shopCust = a.cust; w.auto = null; break;
    case 'pickDate': {
      if (!w.entries.find((e) => e.id === 'sunita')) addCredit(w, 'sunita', 280, w.day, 'credit');
      w.buyerDate = a.date; w.cust.sunita.due = a.date; w.buyer = 'waRecorded'; w.shop = 'today';
      announce(w, 'promise', 280, a.date);
      break;
    }
    case 'pay': payIn(w, a.amount); w.buyer = 'upiDone'; w.learned = a.amount >= 1840; if (a.sms) w.buyer = 'smsPaid'; break;
    case 'payRaju': {
      const c = w.cust.raju; const amt = c.owes; c.owes = 0;
      c.history = [{ date: w.day, amount: -amt, kind: 'paid' }, ...c.history];
      receipt(w, 'raju', amt, 'upi');
      w.buyer = 'smsPaid'; announce(w, 'paid', amt); break;
    }
    case 'upi': w.upiAmount = a.amount; w.buyer = 'upi'; break;
    case 'moreTime': w.buyer = 'waNewDate'; w.cust.sunita.due = '2027-02-07'; break;
    case 'approvePlan': w.planApproved = true; toast(w, 'plan_approved'); break;
    case 'remind': toast(w, 'reminder_sent', { name: a.id }); w.reminders += a.id === 'sunita' ? 1 : 0; break;
    case 'pause': w.cust[a.id].paused = !w.cust[a.id].paused; break;
    case 'cash': {
      // cash settles the whole tab, and the buyer gets a receipt
      const c = w.cust[a.id]; const amt = c.owes;
      if (amt <= 0) break;
      c.owes = 0;
      c.history = [{ date: w.day, amount: -amt, kind: 'cash' }, ...c.history];
      if (a.id === 'sunita') { w.sunitaPaid = true; w.buyerDevice = 'smart'; }
      receipt(w, a.id, amt, 'cash');
      if (a.id === 'raju') { w.buyerDevice = 'keypad'; w.buyer = 'smsCash'; }
      toast(w, 'cash_receipt', { name: a.id });
      break;
    }
    case 'openNote': w.buyer = a.kind === 'cash' ? 'waCash' : 'waPaid'; w.buyerNote = null; break;
    case 'clearNote': if (w.buyerNote && w.buyerNote.key === a.key) w.buyerNote = null; break;
    case 'saveRaju':
      saveRaju(w, a.date, w.day);
      w.auto = null; w.buyerDevice = 'keypad'; w.buyer = 'smsEntry'; toast(w, 'saved_sms', { name: 'raju' }); break;
    case 'alert': w.alertDone = true; toast(w, 'alert_done', { amount: '₹900' }); break;
    case 'request': w.request = { id: 'sunita', amount: 350 }; w.shop = 'approval'; w.buyer = 'waAskMore'; w.requestDone = null; announce(w, 'chime'); break;
    case 'decide': {
      const r = w.request || { id: 'sunita', amount: 350 };
      if (a.mode === 'yes' || a.mode === 'part') {
        const amt = a.mode === 'yes' ? r.amount : 200;
        addCredit(w, r.id, amt, w.day, 'credit'); w.requestDone = a.mode; toast(w, 'appr_done_yes', { name: r.id });
      } else { w.requestDone = 'no'; toast(w, 'appr_done_no', { name: r.id }); }
      w.request = null; break;
    }
    case 'limit': w.limit = a.value; break;
    case 'autoSend': w.autoSend = !w.autoSend; break;
    case 'ob': w.obTurn = a.step === 'wa' ? 5 : 0; w.obTarget = 0; w.auto = null; w.shop = 'onboard'; w.onboarded = false; if (a.mode) w.waMode = a.mode; break;
    case 'obNext': w.obTurn = Math.min(8, (w.obTurn || 0) + 1); if (a.mode) w.waMode = a.mode; break;
    case 'obMode': w.waMode = a.mode; break;
    case 'obDone': w.onboarded = true; w.shop = 'today'; w.auto = null; break;
    case 'coPick': w.coLater = a.later; break;
    case 'coPay': w.coDone = true; w.buyer = 'waDist'; break;
    case 'clearSoundbox': w.soundbox = null; break;
    case 'clearToast': if (w.toast && w.toast.id === a.id) w.toast = null; break;
    default: return state;
  }
  return w;
}

// numbers the screens need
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
  return { list, owing, total, overdue, overdueSum, newToday, buckets };
}
