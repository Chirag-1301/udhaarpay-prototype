import React from 'react';
import { rupees } from '../i18n/index.js';
import { totals } from '../world.js';
import { Icon } from '../components/Frames.jsx';

export const LETTER_COLORS = { sunita: '#8B5E3C', vikram: '#B3261E', meena: '#5B6B8C', raju: '#2F6B4F', farida: '#7A5AA6', arjun: '#1F6E8C', lakshmi: '#A65A2E', imran: '#6B4E9B', pooja: '#B0477A' };

export function initial(t, id) {
  return Array.from(t.who(id))[0];
}

export function planItems(w, t) {
  const c = w.cust;
  const items = [];
  if (c.sunita.owes > 0) items.push({ id: 'sunita', amount: c.sunita.owes, action: t('pl_sunita_a'), why: t('pl_sunita_r'), tone: 'blue' });
  if (c.vikram.owes > 0) items.push({ id: 'vikram', amount: c.vikram.owes, action: t('pl_vikram_a', { amount: rupees(1000) }), why: t('pl_vikram_r'), tone: 'red' });
  if (c.meena.owes > 0) items.push({ id: 'meena', amount: c.meena.owes, action: t('pl_meena_a'), why: t('pl_meena_r'), tone: 'blue' });
  if (c.raju.owes > 0) items.push({ id: 'raju', amount: c.raju.owes, action: t('pl_raju_a', { date: t.date(c.raju.due) }), why: t('pl_raju_r'), tone: 'grey' });
  const others = totals(w).owing.length - items.length;
  return { items, others };
}

export function statusLine(t, c) {
  if (c.owes <= 0) return t('paid_up');
  if (c.late > 0) return t('days_overdue', { n: c.late });
  return t('promised', { date: t.date(c.due) });
}

export function owingSorted(w) {
  return totals(w).owing.slice().sort((a, b) => (b.late - a.late) || (b.owes - a.owes));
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
