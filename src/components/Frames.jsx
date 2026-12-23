import React from 'react';

const P = {
  home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  users: 'M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.8c1.8.8 3 2.5 3.5 5.2',
  spark: 'M12 3l1.8 4.6L18.5 9l-4.7 1.4L12 15l-1.8-4.6L5.5 9l4.7-1.4zM18 15l.8 2.2L21 18l-2.2.8L18 21l-.8-2.2L15 18l2.2-.8z',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1',
  plus: 'M12 5v14M5 12h14',
  back: 'M15 6l-6 6 6 6',
  arrowBack: 'M20 12H5M11 6l-6 6 6 6',
  chev: 'M9 6l6 6-6 6',
  down: 'M6 9l6 6 6-6',
  check: 'M5 12l5 5 9-10',
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20a2 2 0 0 0 4 0',
  speaker: 'M11 5L6 9H3v6h3l5 4V5zM16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12',
  mute: 'M11 5L6 9H3v6h3l5 4V5zM22 9l-6 6M16 9l6 6',
  warn: 'M12 8v5M12 16.5v.5M10.3 3.9L2.6 17.5A2 2 0 0 0 4.3 20.5h15.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18',
  search: 'M11 17.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM16 16l4.5 4.5',
  camera: 'M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  chat: 'M4 20l1.5-4A8 8 0 1 1 8 18.5z',
  rupee: 'M7 5h10M7 9h10M13 5c3 0 3 8-3 8H7l7 7',
  mic: 'M9 3h6v11H9zM5 11a7 7 0 0 0 14 0M12 18v3',
  phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z',
  qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2',
  dots: 'M12 6v.01M12 12v.01M12 18v.01',
  card: 'M3 6h18v12H3zM3 10h18',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  play: 'M8 5l11 7-11 7z',
  send: 'M4 12L20 4l-5 16-3-6.5zM12 13.5L20 4',
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  book: 'M5 5a2 2 0 0 1 2-2h12v15H7a2 2 0 0 0-2 2zM5 20a2 2 0 0 0 2 1h12M9 7h6M9 10h6',
  bank: 'M3 9l9-5 9 5M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18',
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
};

export function Icon({ name, size = 22, color = 'currentColor', width = 2, fill = 'none', style }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={fill === 'none' ? color : 'none'}
      strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" style={style}>
      <path d={P[name]} fill={fill === 'none' ? 'none' : color} />
    </svg>
  );
}

export function Logo({ size = 40 }) {
  return (
    <svg role="img" aria-label="UdhaarPay logo" width={size} height={size} viewBox="0 0 40 40">
      <rect width="40" height="40" rx="11" fill="#3395FF" />
      <path d="M14 10l-3 13a6 6 0 0 0 6 7h3a7 7 0 0 0 7-5.5L30 10" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M22.5 9l-4.5 14" fill="none" stroke="#072654" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}

export function IPhone({ children, bg = '#F2F2F7' }) {
  return (
    <div className="frame iphone">
      <div className="screen" style={{ background: bg }}>
        <div className="island" />
        {children}
      </div>
    </div>
  );
}

export function AndroidPhone({ children, bg = '#FFF8F4' }) {
  return (
    <div className="frame android">
      <div className="screen" style={{ background: bg }}>
        <div className="punch" />
        {children}
        <div className="gesture" />
      </div>
    </div>
  );
}

export function LitePhone({ children }) {
  return (
    <div className="frame lite">
      <div className="screen">{children}</div>
    </div>
  );
}

export function KeypadPhone({ children, softLeft, softRight, onLeft, onRight, onKey }) {
  const keys = [['1', ''], ['2', 'abc'], ['3', 'def'], ['4', 'ghi'], ['5', 'jkl'], ['6', 'mno'], ['7', 'pqrs'], ['8', 'tuv'], ['9', 'wxyz'], ['*', ''], ['0', '+'], ['#', '']];
  return (
    <div className="frame keypad">
      <div className="earpiece" />
      <div className="lcd">
        <div className="lcd-body">{children}</div>
        <div className="lcd-soft">
          <button type="button" className="lcd-soft-btn" onClick={onLeft} disabled={!softLeft}>{softLeft}</button>
          <button type="button" className="lcd-soft-btn" onClick={onRight} disabled={!softRight}>{softRight}</button>
        </div>
      </div>
      <div className="navrow">
        <button className="softkey" aria-label={softLeft || 'Left soft key'} onClick={onLeft} />
        <button className="dpad" aria-label="OK" onClick={onLeft}><span /></button>
        <button className="softkey" aria-label={softRight || 'Right soft key'} onClick={onRight} />
      </div>
      <div className="keys">
        {keys.map(([k, s]) => (
          <button key={k} className="key" onClick={() => onKey && onKey(k)}>{k}<small>{s}</small></button>
        ))}
      </div>
    </div>
  );
}

export function Browser({ title, children }) {
  return (
    <div className="browser">
      <div className="browser-bar">
        <i style={{ background: '#F26D5B' }} /><i style={{ background: '#F4BF4F' }} /><i style={{ background: '#5CC26B' }} />
        <div className="browser-url">{title}</div>
      </div>
      <div className="browser-body">{children}</div>
    </div>
  );
}

export function Avatar({ letter, color = '#8B5E3C', size = 36, fg = '#fff' }) {
  return (
    <div className="avatar" style={{ width: size, height: size, borderRadius: size / 2, background: color, color: fg, fontSize: size * 0.42 }}>
      {letter}
    </div>
  );
}

export function Toast({ toast, t, style }) {
  if (!toast) return null;
  const vars = { ...(toast.vars || {}) };
  if (vars.name) vars.name = t.who(vars.name);
  if (typeof vars.limit === 'number') vars.limit = '₹' + vars.limit.toLocaleString('en-IN');
  if (typeof vars.amount === 'number') vars.amount = '₹' + vars.amount.toLocaleString('en-IN');
  if (vars.date && /^\d{4}-\d{2}-\d{2}$/.test(vars.date)) vars.date = t.date(vars.date);
  return <div className="toast" role="status" key={toast.id} style={style}>{t(toast.key, vars)}</div>;
}
