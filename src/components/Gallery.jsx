import React from 'react';
import { Icon } from './Frames.jsx';

// "All features": every part the deck lists, grouped by the deck's six features.
// Built parts have a Show me button: it rebuilds the story's world at the right moment
// and switches the shopkeeper device where needed (web for the dashboard, Lite for Lite mode).
// Parts not built yet are tagged with their MoSCoW category from the deck's prioritisation slide.
//
//   step: the story step whose world to open   dev: 'web' | 'lite' (else a phone)
//   prep: changes to that world before it is shown   hint: what to tap next, if anything
export const GROUPS = [
  { key: 'g_setup', parts: [
    { id: 'onb', step: 0 },
    { id: 'wab', step: 2, prep: (w) => { w.day = '2027-01-15'; w.clock = '10:30'; w.shop = 'onboard'; w.onboarded = false; w.obTurn = 5; w.obTarget = 0; w.auto = null; }, hint: { b: 'ob_conn_btn' } },
    { id: 'qr', step: 2, prep: (w) => { w.day = '2027-01-15'; w.clock = '10:32'; w.shop = 'onboard'; w.onboarded = false; w.obTurn = 7; w.obTarget = 0; w.auto = null; w.buyer = 'camera'; } },
  ], later: [['notebook', 'wont']] },
  { key: 'g_record', parts: [
    { id: 'entry', step: 4 },
    { id: 'sb', step: 5, hint: { s: 'settings', b: 'sb_test_btn' } },
    { id: 'fix', step: 5, hint: { b: 'wrong_amount' } },
    { id: 'behalf', step: 6 },
  ], later: [['household', 'should'], ['dup', 'could'], ['voice', 'wont']] },
  { key: 'g_collect', parts: [
    { id: 'plan', step: 8 },
    { id: 'edit', step: 8, hint: { b: 'edit', c: 'approve_plan' } },
    { id: 'rem', step: 10, hint: {} },
    { id: 'auto', step: 9, prep: (w) => { w.shop = 'settings'; w.toast = null; }, hint: { s: 'set_reminders', b: 'set_send_auto' } },
    { id: 'alert', step: 12 },
    { id: 'part', step: 10, hint: { b: 'wa_pay_part', c: 'wa_more_time' } },
    { id: 'upi', step: 11 },
    { id: 'cash', step: 10, hint: { b: 'record_cash' } },
  ], later: [['statement', 'should']] },
  { key: 'g_limits', parts: [
    { id: 'appr', step: 13 },
    { id: 'start', step: 14, hint: { s: 'settings', r: 'set_rules' } },
    { id: 'pause', step: 10, hint: { b: 'stop_rem' } },
  ], later: [['nudges', 'wont']] },
  { key: 'g_analytics', parts: [
    { id: 'today', step: 5 },
    { id: 'book', step: 7, hint: { b: 'f_overdue' } },
    { id: 'dash', step: 7, dev: 'web', prep: (w) => { w.shop = 'today'; } },
    { id: 'fc', step: 7, dev: 'web', prep: (w) => { w.shop = 'today'; }, hint: { b: 'fc_title' } },
  ], later: [['search', 'should'], ['summary', 'should'], ['reports', 'could']] },
  { key: 'g_trust', parts: [
    { id: 'stop', step: 10, hint: { b: 'wa_stop_hint' } },
    { id: 'hist', step: 10, hint: { b: 'lg_title' } },
    { id: 'lite', step: 7, dev: 'lite' },
    { id: 'lang', step: 10, lang: 'hi', hint: {} },
  ], later: [['staff', 'should'], ['export', 'should'], ['help', 'could'], ['offline', 'wont']] },
  { key: 'g_later', parts: [{ id: 'co', step: 15 }], later: [] },
];

// hints quote the app's own button names, so they match in every language
const hintVars = (ts, h) => ({ n: ts.who('sunita'), ...Object.fromEntries(Object.entries(h).map(([k, v]) => [k, ts(v)])) });

export default function Gallery({ ts, sel, onShow, onBack, compact }) {
  const cur = GROUPS.flatMap((g) => g.parts).find((p) => p.id === sel);
  return (
    <div className={'story gallery' + (compact ? ' compact' : '')}>
      <h1>{ts('gal_title')}</h1>
      <p>{ts('gal_body')}</p>
      {cur && (
        <div className="gal-now" role="status">
          <b>{ts('gp_' + cur.id)}</b>
          <span>{cur.hint ? ts('gh_' + cur.id, hintVars(ts, cur.hint)) : ts('gal_shown')}</span>
        </div>
      )}
      <div className="gal-groups">
        {GROUPS.map((g) => (
          <div key={g.key} className="gal-group">
            <div className="ex-title">{ts(g.key)}</div>
            <div className="gal-grid">
              {g.parts.map((p) => (
                <button key={p.id} className={'gal-btn' + (sel === p.id ? ' on' : '')} onClick={() => onShow(p)}>
                  <Icon name="play" size={12} />{ts('gp_' + p.id)}
                </button>
              ))}
              {g.later.map(([id, tag]) => (
                <span key={id} className={'gal-later ' + tag}>{ts('gp_' + id)}<i>{ts('gt_' + tag)}</i></span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="story-btns">
        <button className="btn-navy" onClick={onBack}>{ts('back_story')}</button>
      </div>
    </div>
  );
}
