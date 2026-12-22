import React, { useState } from 'react';
import { Icon, Avatar, Logo } from '../components/Frames.jsx';
import { rupees } from '../i18n/index.js';

function Bubble({ out, children, time, ticks }) {
  return (
    <div className={'bubble ' + (out ? 'out' : 'in')}>
      {children}
      {(time || ticks) && <div className="btime">{time}{ticks && <span className={ticks === 'blue' ? 'tick blue' : 'tick'}> ✓✓</span>}</div>}
    </div>
  );
}

const first = (str) => Array.from(str)[0];

function WaShell({ t, title, sub, initials, children, color = '#8B5E3C' }) {
  return (
    <div className="wa">
      <div className="wa-head">
        <Icon name="back" size={18} color="#fff" width={2.5} />
        <Avatar letter={initials || first(title)} color={color} size={34} />
        <div><div className="wa-name">{title}</div><div className="wa-sub">{sub}</div></div>
      </div>
      <div className="wa-body">{children}</div>
      <div className="wa-input"><div className="wa-field">{t('wa_type')}</div><div className="wa-mic"><Icon name="mic" size={18} color="#fff" /></div></div>
    </div>
  );
}

const Chip = ({ children }) => <div className="wa-chip">{children}</div>;

export function BuyerSmart({ w, d, t }) {
  const s = w.cust.sunita;
  const shop = t('shop');
  const due = t.date(s.due);
  const owes = rupees(s.owes);
  const name = t.who('sunita');
  const promiseMsgs = (
    <>
      <Bubble out time="7:42 pm" ticks="blue">{t('wa_add', { shop, amount: '₹280' })}</Bubble>
      <Bubble>
        {t('wa_when', { amount: '₹280' })}
        <div className="wa-btns">
          {['2027-01-31', '2027-02-07'].map((iso) => (
            <button key={iso} className={'wa-btn' + (w.buyerDate === iso ? ' on' : '')} onClick={() => d({ type: 'pickDate', date: iso })}>{t.date(iso)}</button>
          ))}
          <button className="wa-btn" onClick={() => d({ type: 'pickDate', date: '2027-02-15' })}>{t('wa_other_date')}</button>
        </div>
      </Bubble>
    </>
  );
  const reminder = (
    <>
      <Chip>{t.date('2027-01-31')} · 7:00 pm</Chip>
      <Bubble>
        {t('wa_remind', { name, amount: rupees(w.sunitaPaid ? 1840 : Math.max(s.owes, 1840)), shop, date: t.date('2027-01-31') })}
        <div className="wa-btns">
          <button className="wa-btn solid" onClick={() => d({ type: 'upi', amount: s.owes || 1840 })}>{t('wa_pay', { amount: rupees(s.owes || 1840) })}</button>
          <button className="wa-btn" onClick={() => d({ type: 'upi', amount: 900, part: true })}>{t('wa_pay_part')}</button>
          <button className="wa-btn" onClick={() => d({ type: 'moreTime' })}>{t('wa_more_time')}</button>
        </div>
      </Bubble>
    </>
  );

  switch (w.buyer) {
    case 'home':
      return (
        <div className="phone-home">
          <div className="ph-time">7:40</div>
          <div className="ph-date">{t.dateLong(w.day)}</div>
          <div className="ph-hint">{t('home_hint')}</div>
          <div className="ph-dock">
            <button className="ph-app" onClick={() => d({ type: 'buyer', screen: 'camera' })}><span style={{ background: '#3A3F4A' }}><Icon name="camera" color="#fff" /></span>{t('home_camera')}</button>
            <button className="ph-app" onClick={() => d({ type: 'buyer', screen: w.reminders ? 'waReminder' : 'waPromise' })}><span style={{ background: '#1FA855' }}><Icon name="chat" color="#fff" /></span>{t('home_wa')}</button>
            <button className="ph-app" onClick={() => d({ type: 'upi', amount: s.owes || 280 })}><span style={{ background: '#3395FF' }}><Icon name="rupee" color="#fff" /></span>{t('home_upi')}</button>
          </div>
        </div>
      );
    case 'camera':
      return (
        <div className="camera">
          <div className="cam-title">{t('cam_title')}</div>
          <div className="cam-view">
            <div className="standee">
              <div className="standee-top"><Logo size={22} /> UdhaarPay</div>
              <QrArt />
              <div className="standee-shop">{shop}</div>
            </div>
            <div className="cam-corners" />
          </div>
          <div className="cam-sheet">
            <div className="cam-brown">{t('cam_brown')}</div>
            <button className="btn-wa" onClick={() => d({ type: 'buyer', screen: 'waPromise' })}>{t('cam_open')}</button>
          </div>
        </div>
      );
    case 'waPromise':
    case 'waRecorded':
      return (
        <WaShell t={t} title={shop} sub={t('wa_biz')}>
          {promiseMsgs}
          {w.buyer === 'waRecorded' && (
            <>
              <Bubble out time="7:43 pm" ticks="blue">{t.date(w.buyerDate || '2027-01-31')}</Bubble>
              <Bubble><b>{t('wa_recorded', { amount: '₹280', date: t.date(w.buyerDate || '2027-01-31'), total: rupees(s.owes) })}</b></Bubble>
            </>
          )}
        </WaShell>
      );
    case 'waReminder':
      return <WaShell t={t} title={shop} sub={t('wa_biz')}>{reminder}</WaShell>;
    case 'waNewDate':
      return (
        <WaShell t={t} title={shop} sub={t('wa_biz')}>
          {reminder}
          <Bubble out time="7:05 pm" ticks="blue">{t('wa_more_time')}</Bubble>
          <Bubble>{t('wa_new_date', { date: t.date(s.due) })}</Bubble>
        </WaShell>
      );
    case 'waPaid':
      return (
        <WaShell t={t} title={shop} sub={t('wa_biz')}>
          {reminder}
          <Bubble><b>{t('wa_paid', { amount: rupees(1840), shop, total: owes })}</b></Bubble>
        </WaShell>
      );
    case 'waReminder2':
      return (
        <WaShell t={t} title={shop} sub={t('wa_biz')}>
          <Chip>{t.date('2027-01-31')} · 7:00 pm</Chip>
          <Bubble>{t('wa_remind', { name, amount: owes, shop, date: t.date('2027-01-31') })}<div className="btime">{t('wa_seen')}</div></Bubble>
          <Chip>{t.date('2027-02-02')} · 7:00 pm</Chip>
          <Bubble>{t('wa_remind2', { amount: owes, shop })}<div className="btime">{t('wa_seen')}</div></Bubble>
        </WaShell>
      );
    case 'waAskMore':
      return (
        <WaShell t={t} title={shop} sub={t('wa_biz')}>
          <Chip>{t.date('2027-02-03')} · 11:20 am</Chip>
          <Bubble out time="11:20 am" ticks="blue">{t('wa_add', { shop, amount: '₹350' })}</Bubble>
          <Bubble>{t('wa_wait_ok')}</Bubble>
          {w.requestDone === 'no' && <Bubble>{t('wa_declined')}</Bubble>}
          {(w.requestDone === 'yes' || w.requestDone === 'part') && <Bubble><b>{t('wa_approved', { amount: w.requestDone === 'yes' ? '₹350' : '₹200', total: owes })}</b></Bubble>}
        </WaShell>
      );
    case 'waDist':
      return (
        <WaShell t={t} title={t('dist')} sub={t('wa_biz')} color="#1F6E5E">
          <Chip>{t.date('2027-02-01')} · 10:15 am</Chip>
          <Bubble>{t('wa_dist', { dist: t('dist') })}</Bubble>
        </WaShell>
      );
    case 'upi':
    case 'upiDone':
      return <Upi w={w} d={d} t={t} />;
    default:
      return null;
  }
}

function Upi({ w, d, t }) {
  const [pin, setPin] = useState(0);
  const amount = w.upiAmount;
  const done = w.buyer === 'upiDone';
  const choices = [500, 900, w.cust.sunita.owes || 1840];
  return (
    <div className="upi">
      <div className="upi-head"><b>{t('upi_title')}</b><span>{t('upi_any')}</span></div>
      <div className="upi-body">
        <div className="muted">{t('upi_paying')}</div>
        <div className="upi-payee"><Avatar letter={first(t('shop'))} size={44} /><div><b>{t('shop')}</b><div className="muted small">{t('upi_tab', { name: t.who('sunita') + ' · B-204' })}</div></div></div>
        <div className="upi-amt">{rupees(amount)}</div>
        {!done && (
          <>
            <div className="muted small">{t('upi_pick')}</div>
            <div className="upi-chips">
              {choices.map((c) => <button key={c} className={'chip' + (c === amount ? ' on' : '')} onClick={() => d({ type: 'upi', amount: c })}>{rupees(c)}</button>)}
            </div>
            <div className="muted small" style={{ marginTop: 14 }}>{t('upi_pin')}</div>
            <div className="pin-dots">{[0, 1, 2, 3].map((i) => <span key={i} className={i < pin ? 'on' : ''} />)}</div>
          </>
        )}
        {done && <div className="upi-done"><Icon name="check" color="#0F7A45" width={3} />{t('upi_done', { total: rupees(w.cust.sunita.owes) })}</div>}
      </div>
      <div className="upi-foot">
        {!done ? (
          <button className="btn-navy" onClick={() => { setPin(4); setTimeout(() => d({ type: 'pay', amount }), 350); }}>{t('upi_pay', { amount: rupees(amount) })}</button>
        ) : (
          <button className="btn-navy" onClick={() => d({ type: 'buyer', screen: 'waPaid' })}>{t('upi_back')}</button>
        )}
      </div>
    </div>
  );
}

export function QrArt({ size = 132 }) {
  // a decorative QR-like pattern (not a scannable code)
  const n = 21; const cells = [];
  let seed = 7;
  const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const finder = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
    if (finder) {
      const fx = x > 13 ? x - 14 : x; const fy = y > 13 ? y - 14 : y;
      const on = fx === 0 || fy === 0 || fx === 6 || fy === 6 || (fx > 1 && fx < 5 && fy > 1 && fy < 5);
      if (on) cells.push([x, y]);
    } else if (rnd() > 0.52) cells.push([x, y]);
  }
  const c = size / n;
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ background: '#fff', borderRadius: 6 }}>
      {cells.map(([x, y]) => <rect key={x + '-' + y} x={x * c} y={y * c} width={c + 0.3} height={c + 0.3} fill="#3B2412" />)}
    </svg>
  );
}

export function BuyerKeypad({ w, d, t }) {
  const r = w.cust.raju;
  const shop = t('shop');
  let body; let left = ''; let right = t('sms_back'); let onLeft; let onRight;
  if (w.buyer === 'ussd') {
    body = (
      <>
        <div className="lcd-head"><span>UPI · *99#</span></div>
        <div className="lcd-text mono">{t('ussd_menu')}{'\n…\n'}{t('ussd_confirm', { amount: rupees(150), shop })}{'\n'}{t('ussd_pin')}</div>
      </>
    );
    left = t('ussd_send'); right = t('ussd_cancel');
    onLeft = () => d({ type: 'payRaju' }); onRight = () => d({ type: 'buyer', screen: 'smsEntry' });
  } else if (w.buyer === 'smsPaid') {
    body = (
      <>
        <div className="lcd-head"><span>{t('sms_inbox')} · UDHRPY</span><span>10:12</span></div>
        <div className="lcd-text">{t('sms_paid', { shop, amount: rupees(150), total: rupees(r.owes) })}</div>
      </>
    );
    right = t('sms_back'); onRight = () => d({ type: 'buyer', screen: 'smsEntry' });
  } else if (r.owes > 0 || w.rajuSaved) {
    body = (
      <>
        <div className="lcd-head"><span>{t('sms_inbox')} · UDHRPY</span><span>10:05</span></div>
        <div className="lcd-text">{t('sms_entry', { shop, amount: rupees(150), date: t.date(r.due), total: rupees(Math.max(r.owes, 150)) })}</div>
      </>
    );
    left = r.owes > 0 ? t('sms_pay') : ''; onLeft = () => r.owes > 0 && d({ type: 'buyer', screen: 'ussd' });
  } else {
    body = (<><div className="lcd-head"><span>{t('sms_inbox')}</span><span>10:00</span></div><div className="lcd-text muted">—</div></>);
  }
  return { body, left, right, onLeft, onRight };
}
