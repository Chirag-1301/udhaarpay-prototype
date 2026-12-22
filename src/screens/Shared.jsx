import React from 'react';
import { rupees } from '../i18n/index.js';
import { totals, planAct } from '../world.js';
import { Icon } from '../components/Frames.jsx';

export const LETTER_COLORS = { sunita: '#8B5E3C', mohan: '#1F6E8C', meena: '#5B6B8C', raju: '#2F6B4F', farida: '#7A5AA6', geeta: '#B0477A', suresh: '#A65A2E', imran: '#6B4E9B', anil: '#B3261E' };

export function initial(t, id) {
  return Array.from(t.who(id))[0];
}

// The AI's plan for the story date. Cards are the customers whose promise date has come;
// the rest wait. Ramesh's edits (w.planEdits) replace the AI's choice for that customer.
const ORDER = ['farida', 'sunita', 'raju', 'mohan', 'geeta'];
export function planLine(w, t, c) {
  const a = planAct(w, c);
  if (a.act === 'none') return null;
  let action; let tone;
  if (a.act === 'remind') {
    const time = t(a.time || 'tm_10am');
    if (c.channel === 'sms') action = t('pl_sms_at', { time });
    else if (a.ask) action = t('pl_remind_ask', { time, amount: rupees(a.ask) });
    else action = t('pl_remind_at', { time });
    tone = a.ask ? 'amber' : 'blue';
  } else {
    action = a.notDue ? t('pl_wait_until', { date: t.date(c.due) }) : t('pl_dont');
    tone = 'grey';
  }
  const why = a.notDue ? t('pl_notdue_r', { date: t.date(c.due) }) : t(a.why || 'pl_default_r', { n: c.pastDue });
  return { id: c.id, amount: c.owes, act: a.act, time: a.time, ask: a.ask, action, why, tone, edited: !!a.edited, notDue: !!a.notDue };
}

export function planItems(w, t) {
  const owing = totals(w).owing;
  const lines = owing.map((c) => planLine(w, t, c)).filter(Boolean);
  const rank = (id) => { const i = ORDER.indexOf(id); return i < 0 ? 99 : i; };
  const items = lines.filter((l) => !l.notDue).sort((a, b) => (a.act === b.act ? rank(a.id) - rank(b.id) : a.act === 'remind' ? -1 : 1));
  const remind = lines.filter((l) => l.act === 'remind').length;
  return { items, others: lines.length - items.length, remind, wait: lines.length - remind, all: Object.fromEntries(lines.map((l) => [l.id, l])) };
}

export function statusLine(t, c) {
  if (c.owes <= 0) return t('paid_up');
  if (c.late > 0) return t('days_overdue', { n: c.late });
  return t('promised', { date: t.date(c.due) });
}

export function owingSorted(w) {
  // late first, then those whose promise date has just come, then the rest by amount
  return totals(w).owing.slice().sort((a, b) => (b.late - a.late) || ((b.pastDue > 0) - (a.pastDue > 0)) || (b.owes - a.owes));
}

export function historyLine(t, h) {
  const what = h.kind === 'paid' ? t('h_paid') : h.kind === 'cash' ? t('h_cash') : h.kind === 'sms' ? t('h_credit_sms') : t('h_credit');
  return t.date(h.date) + ' · ' + what;
}

// The distributor's checkout, shown in a phone browser or the web frame (coming soon).
export function Checkout({ w, d, t, compact }) {
  const items = [[t('co_i1'), 4400], [t('co_i2'), 4200], [t('co_i3'), 3800]];
  const later = w.coLater;
  return (
    <div className={'co' + (compact ? ' compact' : '')}>
      <div className="co-badge">{t('coming_soon')}</div>
      <div className="co-head">
        <div className="co-logo">SD</div>
        <div><div className="co-dist">{t('dist')}</div><div className="muted small">{t('co_order', { shop: t('shop') })}</div></div>
      </div>
      <div className="co-items">
        {items.map(([n, a]) => <div key={n} className="co-item"><span>{n}</span><b>{rupees(a)}</b></div>)}
        <div className="co-item total"><span>{t('co_total')}</span><b>{rupees(12400)}</b></div>
      </div>
      <div className="co-how">{t('co_how')}</div>
      <div className="co-opts">
        <button className={'co-opt' + (!later ? ' on' : '')} onClick={() => d({ type: 'coPick', later: false })}>
          <b>{t('co_now')}</b><span>{t('co_now_d')}</span>
        </button>
        <button className={'co-opt brown' + (later ? ' on' : '')} onClick={() => d({ type: 'coPick', later: true })}>
          <b>{t('co_later')}</b><span>{t('co_later_d', { dist: t('dist') })}</span>
        </button>
      </div>
      {w.coDone ? (
        <div className="co-done"><Icon name="check" color="#0F7A45" width={3} />{t('co_done')}</div>
      ) : (
        <button className={'co-btn' + (later ? ' brown' : '')} onClick={() => d({ type: 'coPay' })}>{later ? t('co_btn_later') : t('co_btn_now')}</button>
      )}
    </div>
  );
}

export function ComingSoonSteps({ t }) {
  return (
    <div className="cs-steps">
      {[1, 2, 3].map((i) => (
        <div key={i} className="cs-step">
          <div className="cs-n">{i}</div>
          <div><b>{t('co_s' + i + '_t')}</b><div>{t('co_s' + i)}</div></div>
        </div>
      ))}
    </div>
  );
}
