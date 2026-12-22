import React, { useEffect, useState } from 'react';

// The phone's own date picker, drawn the way each OS draws it:
// iOS: an inline calendar in a bottom sheet with Cancel / Done.
// Android: a Material date dialog with a headline date and Cancel / OK.
// Month and weekday names come from the phone's language (Intl), digits stay Latin.

const pad = (n) => String(n).padStart(2, '0');
const toIso = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;
const parts = (iso) => { const [y, m, d] = iso.split('-').map(Number); return { y, m: m - 1, d }; };
const utc = (y, m, d = 1) => new Date(Date.UTC(y, m, d, 12));

function fmt(bcp, opts, date) {
  try { return new Intl.DateTimeFormat(bcp, { numberingSystem: 'latn', timeZone: 'UTC', ...opts }).format(date); }
  catch { return new Intl.DateTimeFormat('en-IN', { timeZone: 'UTC', ...opts }).format(date); }
}

export default function DatePicker({ os, bcp, t, value, today, min, max, accent, onChange, onDone, onCancel, press }) {
  const v = parts(value);
  const [view, setView] = useState({ y: v.y, m: v.m });
  // follow the value when a scripted demo changes it
  useEffect(() => { setView({ y: v.y, m: v.m }); }, [value]); // eslint-disable-line react-hooks/exhaustive-deps

  const first = utc(view.y, view.m).getUTCDay();
  const days = new Date(Date.UTC(view.y, view.m + 1, 0)).getUTCDate();
  const cells = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  const monthKey = view.y * 12 + view.m;
  const minP = parts(min); const maxP = parts(max);
  const canPrev = monthKey > minP.y * 12 + minP.m;
  const canNext = monthKey < maxP.y * 12 + maxP.m;
  const step = (n) => { const k = monthKey + n; setView({ y: Math.floor(k / 12), m: k % 12 }); };
  // 3 Jan 2027 is a Sunday
  const week = Array.from({ length: 7 }, (_, i) => fmt(bcp, { weekday: os === 'ios' ? 'short' : 'narrow' }, utc(2027, 0, 3 + i)));
  const title = fmt(bcp, { month: 'long', year: 'numeric' }, utc(view.y, view.m));

  const grid = (
    <div className="dp-grid" role="grid">
      {week.map((wd, i) => <div key={'w' + i} className="dp-wd">{wd}</div>)}
      {cells.map((n, i) => {
        if (!n) return <div key={'b' + i} />;
        const iso = toIso(view.y, view.m, n);
        const off = iso < min || iso > max;
        const cls = 'dp-day' + (iso === value ? ' sel' : '') + (iso === today ? ' today' : '') + (off ? ' off' : '');
        return (
          <button key={iso} className={cls} disabled={off} aria-pressed={iso === value} onClick={() => onChange(iso)}>{n}</button>
        );
      })}
    </div>
  );
  const arrows = (
    <span className="dp-arrows">
      <button aria-label="Previous month" disabled={!canPrev} onClick={() => step(-1)}>‹</button>
      <button aria-label="Next month" disabled={!canNext} onClick={() => step(1)}>›</button>
    </span>
  );

  if (os === 'ios') {
    return (
      <div className={'dp-scrim ios'} style={{ '--acc': accent }} onClick={onCancel}>
        <div className="dp-sheet" role="dialog" aria-label={t('dp_select')} onClick={(e) => e.stopPropagation()}>
          <div className="dp-bar">
            <button onClick={onCancel}>{t('dp_cancel')}</button>
            <span>{t('dp_select')}</span>
            <button className={'strong' + (press ? ' press' : '')} onClick={onDone}>{t('dp_done')}</button>
          </div>
          <div className="dp-month"><b>{title} <span className="dp-chev">›</span></b>{arrows}</div>
          {grid}
        </div>
      </div>
    );
  }
  return (
    <div className="dp-scrim android" style={{ '--acc': accent }} onClick={onCancel}>
      <div className="dp-dialog" role="dialog" aria-label={t('dp_select')} onClick={(e) => e.stopPropagation()}>
        <div className="dp-sup">{t('dp_select')}</div>
        <div className="dp-head">{fmt(bcp, { weekday: 'short', day: 'numeric', month: 'short' }, utc(v.y, v.m, v.d))}<span className="dp-pen" aria-hidden="true">✎</span></div>
        <div className="dp-rule" />
        <div className="dp-month"><b>{title} <span className="dp-chev">▾</span></b>{arrows}</div>
        {grid}
        <div className="dp-actions">
          <button onClick={onCancel}>{t('dp_cancel')}</button>
          <button className={press ? 'press' : ''} onClick={onDone}>{t('dp_ok')}</button>
        </div>
      </div>
    </div>
  );
}
