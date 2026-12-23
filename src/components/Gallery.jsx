import React from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './Frames.jsx';

// "All features": the deck's ten features in slide 6's ranked order (RICE, then MoSCoW).
// The four Musts are built: each part has a Show me button that rebuilds the story's world at the
// right moment and switches the shopkeeper device where needed (web for the dashboard, Lite for Lite mode).
// The six later features are listed with their MoSCoW tag; supplier pay later is the roadmap's "coming soon".
//
//   step: the story step whose world to open   dev: 'web' | 'lite' (else a phone)
//   prep: changes to that world before it is shown   hint: what to tap next, if anything
export const GROUPS = [
  { key: 'g_book', tag: 'must', parts: [
    { id: 'onb', step: 0 },
    { id: 'today', step: 5 },
    { id: 'book', step: 7, hint: { b: 'f_overdue' } },
    { id: 'behalf', step: 6 },
    { id: 'hist', step: 10, hint: { b: 'lg_title' } },
    { id: 'dash', step: 7, dev: 'web', prep: (w) => { w.shop = 'today'; } },
    { id: 'appr', step: 13 },
    { id: 'start', step: 14, hint: { s: 'settings', r: 'set_rules' } },
    { id: 'lite', step: 7, dev: 'lite' },
    { id: 'lang', step: 10, lang: 'hi', hint: {} },
  ] },
  { key: 'g_autocollect', tag: 'must', parts: [
    { id: 'upi', step: 11 },
    { id: 'part', step: 10, hint: { b: 'wa_pay_part', c: 'wa_more_time' } },
    { id: 'cash', step: 10, hint: { b: 'record_cash' } },
    { id: 'fc', step: 7, dev: 'web', prep: (w) => { w.shop = 'today'; }, hint: { b: 'fc_title' } },
  ] },
  { key: 'g_selfentry', tag: 'must', parts: [
    { id: 'qr', step: 2, prep: (w) => { w.day = '2026-07-15'; w.clock = '10:32'; w.shop = 'onboard'; w.onboarded = false; w.obTurn = 7; w.obTarget = 0; w.auto = null; w.buyer = 'camera'; } },
    { id: 'wab', step: 2, prep: (w) => { w.day = '2026-07-15'; w.clock = '10:30'; w.shop = 'onboard'; w.onboarded = false; w.obTurn = 5; w.obTarget = 0; w.auto = null; }, hint: { b: 'ob_conn_btn' } },
    { id: 'entry', step: 4 },
    { id: 'sb', step: 5, hint: { s: 'settings', b: 'sb_test_btn' } },
    { id: 'fix', step: 5, hint: { b: 'wrong_amount' } },
    { id: 'stop', step: 10, hint: { b: 'wa_stop_hint' } },
  ] },
  { key: 'g_planner', tag: 'must', parts: [
    { id: 'plan', step: 8 },
    { id: 'edit', step: 8, hint: { b: 'edit', c: 'approve_plan' } },
    { id: 'rem', step: 10, hint: {} },
    { id: 'auto', step: 9, prep: (w) => { w.shop = 'settings'; w.toast = null; }, hint: { s: 'set_reminders', b: 'set_send_auto' } },
    { id: 'alert', step: 12 },
    { id: 'pause', step: 10, hint: { b: 'stop_rem' } },
  ] },
  { key: 'g_later', parts: [{ id: 'co', step: 15 }] },
];

// slide 6's other six features, in its order: [feature, MoSCoW tag]
export const RANKED = [
  ['g_insights', 'should'], ['g_export', 'should'], ['g_family', 'should'],
  ['g_guard', 'could'], ['g_smart', 'wont'], ['g_voice', 'wont'],
];

// hints quote the app's own button names, so they match in every language
const hintVars = (ts, h) => ({ n: ts.who('sunita'), ...Object.fromEntries(Object.entries(h).map(([k, v]) => [k, ts(v)])) });

// ⓘ: hover over it (or focus it with the keyboard) to see a one-line description (gi_<key>).
// The tooltip is drawn in a portal with fixed position, so the scrolling feature list can't clip it.
function Info({ k, label, ts, onTip }) {
  const show = (e) => onTip({ k, el: e.currentTarget, r: e.currentTarget.getBoundingClientRect() });
  const hide = () => onTip(null);
  return (
    <span className="gal-i" tabIndex={0} role="img" aria-label={ts('gal_about', { x: label }) + ': ' + ts('gi_' + k)}
      onMouseEnter={show} onMouseLeave={hide} onFocus={show} onBlur={hide}>i</span>
  );
}

const TIP_W = 280;
function Tip({ tip, ts }) {
  if (!tip) return null;
  const { k, r } = tip;
  const vw = window.innerWidth; const vh = window.innerHeight;
  const centre = Math.max(TIP_W / 2 + 8, Math.min(vw - TIP_W / 2 - 8, r.left + r.width / 2));
  const below = r.bottom + 90 < vh;
  const style = below ? { left: centre, top: r.bottom + 6 } : { left: centre, bottom: vh - r.top + 6 };
  return createPortal(<div className="gal-tip" role="tooltip" style={style}>{ts('gi_' + k)}</div>, document.body);
}

function Group({ g, ts, sel, onShow, onTip }) {
  return (
    <div className="gal-group">
      <div className="ex-title">
        {ts(g.key)}{g.tag && <i className="gal-tag">{ts('gt_' + g.tag)}</i>}
        {g.tag && <Info k={g.key} label={ts(g.key)} ts={ts} onTip={onTip} />}
      </div>
      <div className="gal-grid">
        {g.parts.map((p) => (
          <span key={p.id} className={'gal-item' + (sel === p.id ? ' on' : '')}>
            <button className={'gal-btn' + (sel === p.id ? ' on' : '')} onClick={() => onShow(p)}>
              <Icon name="play" size={12} />{ts('gp_' + p.id)}
            </button>
            <Info k={p.id} label={ts('gp_' + p.id)} ts={ts} onTip={onTip} />
          </span>
        ))}
      </div>
    </div>
  );
}

export default function Gallery({ ts, sel, onShow, onBack, compact }) {
  const cur = GROUPS.flatMap((g) => g.parts).find((p) => p.id === sel);
  const [tip, setTip] = React.useState(null);
  // the tooltip has a fixed position, so it follows its icon when the list or page scrolls
  const tipEl = tip && tip.el;
  React.useEffect(() => {
    if (!tipEl) return undefined;
    const follow = () => setTip((t) => (t && t.el === tipEl ? { ...t, r: tipEl.getBoundingClientRect() } : t));
    window.addEventListener('scroll', follow, true);
    return () => window.removeEventListener('scroll', follow, true);
  }, [tipEl]);
  return (
    <div className={'story gallery' + (compact ? ' compact' : '')}>
      <h1>{ts('gal_title')}</h1>
      <p>{ts('gal_body')} {ts('gal_tip')}</p>
      {cur && (
        <div className="gal-now" role="status">
          <b>{ts('gp_' + cur.id)}</b>
          <span>{cur.hint ? ts('gh_' + cur.id, hintVars(ts, cur.hint)) : ts('gal_shown')}</span>
        </div>
      )}
      <div className="gal-groups">
        {GROUPS.filter((g) => g.tag).map((g) => <Group key={g.key} g={g} ts={ts} sel={sel} onShow={onShow} onTip={setTip} />)}
        <div className="gal-group">
          <div className="ex-title">{ts('g_ranked')}</div>
          <div className="gal-grid">
            {RANKED.map(([key, tag]) => (
              <span key={key} className={'gal-later ' + tag}>{ts(key)}<i>{ts('gt_' + tag)}</i>
                <Info k={key} label={ts(key)} ts={ts} onTip={setTip} /></span>
            ))}
          </div>
        </div>
        {GROUPS.filter((g) => !g.tag).map((g) => <Group key={g.key} g={g} ts={ts} sel={sel} onShow={onShow} onTip={setTip} />)}
      </div>
      <div className="story-btns">
        <button className="btn-navy" onClick={onBack}>{ts('back_story')}</button>
      </div>
      <Tip tip={tip} ts={ts} />
    </div>
  );
}
