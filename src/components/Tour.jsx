import React, { useEffect, useRef, useState } from 'react';

// One entry per story step: which parts stay sharp, what to click, and what happens after the click.
// soft = the click already shows the next step, so only the story card moves on;
// hard = jump to the next step's prepared state.
export const TOUR = [
  { focus: ['shop'], targets: ['ob-connect'], hint: 'tour1', advance: 'hard', wait: 26000 },
  { focus: ['shop'], targets: ['ob-start'], hint: 'tour2', advance: 'hard', wait: 16000 },
  { focus: ['buyer'], targets: ['camera'], hint: 'tour3', advance: 'soft' },
  { focus: ['buyer'], targets: ['open-wa'], hint: 'tour4', advance: 'soft' },
  { focus: ['buyer'], targets: ['pick-date'], hint: 'tour5', advance: 'soft', wait: 9000 },
  { focus: ['buyer', 'shop'], targets: ['next'], hint: 'tour6' },
  { focus: ['buyer', 'shop'], targets: ['next'], hint: 'tour7' },
  { focus: ['shop'], targets: ['see-plan'], hint: 'tour8', advance: 'soft' },
  { focus: ['shop'], targets: ['approve-plan'], hint: 'tour9', advance: 'soft' },
  { focus: ['shop'], targets: ['next'], hint: 'tour10' },
  { focus: ['buyer'], targets: ['pay-full', 'upi-pay'], hint: 'tour11', hint2: 'tour11b', advance: 'soft' },
  { focus: ['buyer', 'shop'], targets: ['next'], hint: 'tour12' },
  { focus: ['buyer', 'shop'], targets: ['alert-ask'], hint: 'tour13', advance: 'hard' },
  { focus: ['buyer', 'shop'], targets: ['appr-part'], hint: 'tour14', advance: 'hard' },
  { focus: ['shop'], targets: ['next'], hint: 'tour15' },
  { focus: ['mid', 'shop'], targets: ['next'], hint: 'tour16' },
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

export default function Tour({ step, cfg, ts, onAdvance, onHide }) {
  const [idx, setIdx] = useState(0);
  const [box, setBox] = useState(null);
  const started = useRef(Date.now());
  const scrolledTo = useRef(null);
  const busy = useRef(false);

  useEffect(() => { setIdx(0); started.current = Date.now(); busy.current = false; scrolledTo.current = null; }, [step]);
  const want = cfg.targets[Math.min(idx, cfg.targets.length - 1)];

  // follow the target as screens animate, scroll or resize
  useEffect(() => {
    let timer; let last = '';
    const tick = () => {
      let id = want; let el = findTarget(id);
      if (!el && id !== 'next' && Date.now() - started.current > (cfg.wait || 2500)) { id = 'next'; el = findTarget('next'); }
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
  }, [want, step, cfg]);

  // a click on the highlighted control moves the tour on
  const boxId = box && box.id;
  useEffect(() => {
    const onClick = (e) => {
      if (!boxId || boxId === 'next' || busy.current) return;
      if (!e.target.closest || !e.target.closest('[data-tour="' + boxId + '"]')) return;
      if (idx < cfg.targets.length - 1) { setIdx(idx + 1); started.current = Date.now(); return; }
      busy.current = true;
      setTimeout(() => onAdvance(cfg.advance || 'soft'), 750);
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [boxId, idx, cfg, onAdvance]);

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
  const hint = idx > 0 && cfg.hint2 ? cfg.hint2 : cfg.hint;
  return (
    <>
      {box.id && <div className="tour-ring" style={{ left: box.x - 6, top: box.y - 6, width: box.w + 12, height: box.h + 12 }} aria-hidden="true" />}
      <div className={'tour-tip ' + side} style={{ left, top, width: TIP_W }} role="status" aria-live="polite">
        <div className="tt-lab">{ts('tour_label')} · {step + 1}/{TOUR.length}</div>
        <div className="tt-text">{ts(hint)}</div>
        <button className="tt-hide" onClick={onHide}>{ts('tour_hide')}</button>
      </div>
    </>
  );
}
