import React, { useEffect, useRef, useState } from 'react';

// One entry per story step: which parts stay sharp, what to point at, and how the step ends.
// targets: the first one on screen gets the ring (a whole group when the reviewer may choose any option).
// click steps end when the ringed control is clicked; choice steps (done) end when the world shows a choice was made.
// soft = what they did already shows the next step, so only the story card moves on; hard = load the next step.
export const TOUR = [
  { focus: ['shop'], targets: ['ob-connect'], hint: 'tour1', advance: 'hard', wait: 26000 },
  { focus: ['shop'], targets: ['ob-start'], hint: 'tour2', advance: 'hard', wait: 16000 },
  { focus: ['buyer'], targets: ['camera'], hint: 'tour3', advance: 'soft' },
  { focus: ['buyer'], targets: ['open-wa'], hint: 'tour4', advance: 'soft' },
  { focus: ['buyer'], targets: ['date-choices'], hint: 'tour5', wait: 9000, done: (w) => w.buyer === 'waRecorded', then: () => 'soft' },
  { focus: ['buyer', 'shop'], targets: ['next'], hint: 'tour6', hold: 4000 },
  { focus: ['buyer', 'shop'], targets: ['next'], hint: 'tour7', hold: 5400 },
  { focus: ['shop'], targets: ['see-plan'], hint: 'tour8', advance: 'soft' },
  { focus: ['shop'], targets: ['plan-choices', 'approve-plan'], hint: 'tour9', done: (w) => w.planApproved, then: () => 'soft' },
  { focus: ['shop'], targets: ['next'], hint: 'tour10' },
  { focus: ['buyer'], targets: ['upi-pay', 'reminder-choices'], hint: 'tour11', hintFor: { 'upi-pay': 'tour11b' },
    done: (w) => w.buyer === 'upiDone' || w.buyer === 'waNewDate' || w.buyer === 'waStop', then: (w) => (w.buyer === 'upiDone' ? 'soft' : 'next'), hintNext: 'tour11c' },
  { focus: ['buyer', 'shop'], targets: ['next'], hint: 'tour12' },
  { focus: ['buyer', 'shop'], targets: ['alert-choices', 'alert-ask'], hint: 'tour13', done: (w) => w.alertActed, then: () => 'hard' },
  { focus: ['buyer', 'shop'], targets: ['appr-choices', 'appr-part'], hint: 'tour14', done: (w) => w.decided, then: () => 'hard' },
  { focus: ['shop'], targets: ['next'], hint: 'tour15' },
  { focus: ['mid', 'shop'], targets: ['next'], hint: 'tour16b' },
];

const ANCHOR = { buyer: '.col.buyer .device-wrap', shop: '.col.shop .device-wrap, .webcol .browser', mid: '.story' };
const TIP_W = 270;

function shown(el) {
  const r = el.getBoundingClientRect();
  return r.width > 2 && r.height > 2;
}
function findTarget(id) {
  for (const el of document.querySelectorAll('[data-tour="' + id + '"]')) if (!el.disabled && shown(el)) return el;
  return null;
}

export default function Tour({ step, cfg, w, ts, onAdvance, onHide, onWait }) {
  const [box, setBox] = useState(null);
  const [moving, setMoving] = useState(false); // a choice or click was made and the next step is loading
  const [toNext, setToNext] = useState(false); // a choice was made that the story doesn't follow: point at Next
  const started = useRef(Date.now());
  const scrolledTo = useRef(null);
  const busy = useRef(false);

  useEffect(() => { started.current = Date.now(); busy.current = false; scrolledTo.current = null; setToNext(false); setMoving(false); }, [step]);
  const wanted = toNext ? ['next'] : cfg.targets;

  // choice steps: any option counts; move on once the world shows the choice
  const choiceMade = !!(cfg.done && cfg.done(w));
  useEffect(() => {
    if (!choiceMade || busy.current || toNext) return;
    const how = cfg.then ? cfg.then(w) : 'soft';
    if (how === 'next') { setToNext(true); return; }
    busy.current = true; setMoving(true);
    const tm = setTimeout(() => onAdvance(how), 1100);
    return () => clearTimeout(tm);
  }, [choiceMade]); // eslint-disable-line react-hooks/exhaustive-deps

  // follow the target as screens animate, scroll or resize
  useEffect(() => {
    let timer; let last = '';
    const tick = () => {
      let id = null; let el = null;
      const held = cfg.hold && !toNext && Date.now() - started.current < cfg.hold; // something is still playing out
      if (!held) for (const cand of wanted) { const e = findTarget(cand); if (e) { id = cand; el = e; break; } }
      if (!el && !held && Date.now() - started.current > (cfg.wait || 2500)) { id = 'next'; el = findTarget('next'); }
      let next = null;
      if (el) {
        if (scrolledTo.current !== el) {
          scrolledTo.current = el;
          const r0 = el.getBoundingClientRect();
          if (r0.top < 80 || r0.bottom > window.innerHeight - 20) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
        }
        const r = el.getBoundingClientRect();
        next = { id, x: r.left, y: r.top, w: r.width, h: r.height };
      } else {
        const a = document.querySelector(ANCHOR[cfg.focus[0]]);
        if (a) { const r = a.getBoundingClientRect(); next = { id: null, x: r.left, y: r.top, w: r.width, h: r.height }; }
      }
      const key = next ? [next.id, Math.round(next.x), Math.round(next.y), Math.round(next.w), Math.round(next.h)].join() : '';
      if (key !== last) { last = key; setBox(next); }
      timer = setTimeout(tick, 120);
    };
    tick();
    return () => clearTimeout(timer);
  }, [wanted.join(), step, cfg]); // eslint-disable-line react-hooks/exhaustive-deps

  // click steps: a click on the ringed control moves the tour on
  const boxId = box && box.id;
  useEffect(() => {
    if (cfg.done) return undefined;
    const onClick = (e) => {
      if (!boxId || boxId === 'next' || busy.current) return;
      if (!e.target.closest || !e.target.closest('[data-tour="' + boxId + '"]')) return;
      busy.current = true; setMoving(true);
      setTimeout(() => onAdvance(cfg.advance || 'soft'), 750);
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [boxId, cfg, onAdvance]);

  // while something plays out (or the next step loads), the app dims its buttons so a stray click can't break the flow
  const waiting = !box || !box.id || moving;
  useEffect(() => { onWait && onWait(waiting); }, [waiting]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { onWait && onWait(false); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (!box) return null;
  const vw = window.innerWidth; const vh = window.innerHeight;
  let left; let top; let side;
  if (box.id) {
    if (box.x + box.w + 20 + TIP_W < vw) { side = 'right'; left = box.x + box.w + 20; top = box.y + box.h / 2 - 44; }
    else if (box.x - 20 - TIP_W > 0) { side = 'left'; left = box.x - 20 - TIP_W; top = box.y + box.h / 2 - 44; }
    else { side = 'below'; left = Math.min(vw - TIP_W - 12, Math.max(12, box.x + box.w / 2 - TIP_W / 2)); top = box.y + box.h + 16; }
  } else {
    // nothing to click yet: sit over the (blurred) controls above the device, so the screen being watched stays visible
    side = 'none'; left = Math.min(vw - TIP_W - 12, Math.max(12, box.x + box.w / 2 - TIP_W / 2)); top = box.y - 104;
  }
  top = Math.min(vh - 150, Math.max(12, top));
  const ring = { left: box.x - 6, top: box.y - 6, width: box.w + 12, height: box.h + 12 };
  const hint = toNext ? cfg.hintNext : (cfg.hintFor && cfg.hintFor[box.id]) || cfg.hint;
  return (
    <>
      {box.id && !moving && <div className="tour-dim" style={ring} aria-hidden="true" />}
      {box.id && !moving && <div className="tour-ring" style={ring} aria-hidden="true"><i /><i /><i /></div>}
      <div className={'tour-tip ' + side + (waiting ? ' waiting' : '')} style={{ left, top, width: TIP_W }} role="status" aria-live="polite">
        <div className="tt-lab">{waiting ? <>{ts('tour_watch')}<span className="tt-dots"><i /><i /><i /></span></> : ts('tour_label')} · {step + 1}/{TOUR.length}</div>
        <div className="tt-text">{ts(hint)}</div>
        <button className="tt-hide" onClick={onHide}>{ts('tour_hide')}</button>
      </div>
    </>
  );
}
