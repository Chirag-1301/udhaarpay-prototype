import React, { useEffect, useState } from 'react';
import { Icon, Avatar, Logo } from '../components/Frames.jsx';
import DatePicker from '../components/DatePicker.jsx';
import usePhases from '../components/usePhases.js';
import { rupees, bcpOf } from '../i18n/index.js';
import { DAY1, MONTH_END, RAJU_ENTRY } from '../world.js';

function Bubble({ out, children, time, ticks, pop }) {
  return (
    <div className={'bubble ' + (out ? 'out' : 'in') + (pop ? ' pop' : '')}>
      {children}
      {(time || ticks) && <div className="btime">{time}{ticks && <span className={ticks === 'blue' ? 'tick blue' : 'tick'}> ✓✓</span>}</div>}
    </div>
  );
}

const first = (str) => Array.from(str)[0];

// WhatsApp chat, drawn as it looks on iOS (light header) or Android (green header).
// `draft` is text sitting in the message box; `sendPress` shows the send button being tapped.
function WaShell({ t, os = 'ios', title, sub, initials, children, color = '#8B5E3C', draft, caret, sendPress, overlay }) {
  const typing = draft != null;
  return (
    <div className={'wa ' + os}>
      <div className="wa-head">
        <Icon name="back" size={os === 'ios' ? 22 : 18} color={os === 'ios' ? '#007AFF' : '#fff'} width={2.5} />
        <Avatar letter={initials || first(title)} color={color} size={34} />
        <div><div className="wa-name">{title}</div><div className={'wa-sub' + (sub === t('wa_typing') ? ' typing-sub' : '')}>{sub}</div></div>
      </div>
      <div className="wa-body">{children}</div>
      <div className="wa-input">
        {os === 'ios' && <span className="wa-plus" aria-hidden="true">+</span>}
        <div className={'wa-field' + (typing ? ' has' : '')}>{typing ? <>{draft}{caret && <span className="caret" />}</> : t('wa_type')}</div>
        <div className={'wa-mic' + (sendPress ? ' press' : '')}><Icon name={typing ? 'send' : 'mic'} size={18} color="#fff" /></div>
      </div>
      {overlay}
    </div>
  );
}

// She types 280 into the ready message, sends it, the shop's number "types", then the dates arrive.
const PROMISE_TIMES = [650, 900, 1150, 1650, 1850, 2300, 3200];
// The shop's reply offers month-end, this week (Sunday 24 Jan) or any other date.
const PRESETS = ['2027-01-31', '2027-01-24'];

function PromiseChat({ w, d, t, os }) {
  const s = w.cust.sunita;
  const shop = t('shop');
  const recorded = w.buyer === 'waRecorded';
  const ph = usePhases(PROMISE_TIMES, w.buyer + ':' + (w.stamp || 0), !recorded);
  const [picker, setPicker] = useState(null);
  const composing = ph < 5;
  const draft = composing ? t('wa_add', { shop, amount: '₹' + '280'.slice(0, Math.min(3, ph)) }) : null;
  const custom = w.buyerDate && !PRESETS.includes(w.buyerDate);
  const overlay = picker && (
    <DatePicker os={os} bcp={bcpOf(t.code)} t={t} value={picker} today={w.day} min={w.day} max="2027-03-31"
      accent={os === 'ios' ? '#007AFF' : '#008069'} onChange={setPicker}
      onCancel={() => setPicker(null)} onDone={() => { d({ type: 'pickDate', date: picker }); setPicker(null); }} />
  );
  const dateLabel = (iso) => (iso === PRESETS[0] ? t('wa_month_end', { date: t.date(iso) }) : iso === PRESETS[1] ? t('wa_this_week') : t.date(iso));
  return (
    <WaShell t={t} os={os} title={shop} sub={ph === 6 ? t('wa_typing') : t('wa_biz')} draft={draft} caret={ph < 4} sendPress={ph === 4} overlay={overlay}>
      <Chip>{t.date('2027-01-14')}</Chip>
      <div className="bubble in faded">{t('wa_recorded', { amount: rupees(160), shop, date: t.date('2027-01-31'), total: rupees(1560) })}<div className="btime">6:12 pm</div></div>
      <Chip>{t('today')}</Chip>
      {ph >= 5 && <Bubble out time="7:31 pm" ticks={ph >= 6 ? 'blue' : 'grey'} pop={!recorded}>{t('wa_add', { shop, amount: '₹280' })}</Bubble>}
      {ph === 6 && <div className="bubble in pop" aria-label={t('wa_typing')}><span className="typing"><i /><i /><i /></span></div>}
      {ph >= 7 && (
        <Bubble pop={!recorded}>
          <b>{t('wa_when')}</b>
          <div className="wa-btns" data-tour="date-choices">
            {PRESETS.map((iso) => (
              <button key={iso} className={'wa-btn' + (w.buyerDate === iso ? ' on' : '')} onClick={() => d({ type: 'pickDate', date: iso })}>{dateLabel(iso)}</button>
            ))}
            <button className={'wa-btn' + (custom ? ' on' : '')} onClick={() => setPicker(custom ? w.buyerDate : '2027-02-07')}>
              <Icon name="calendar" size={15} style={{ verticalAlign: '-2px', marginRight: 6 }} />{t('wa_other_date')}
            </button>
          </div>
        </Bubble>
      )}
      {recorded && (
        <>
          <Bubble out time="7:31 pm" ticks="blue">{dateLabel(w.buyerDate || PRESETS[0])}</Bubble>
          <Bubble pop><b>{t('wa_recorded', { amount: '₹280', shop, date: t.date(w.buyerDate || PRESETS[0]), total: rupees(s.owes - (w.fix && w.fix.id === 'sunita' ? w.fix.to - w.fix.from : 0)) })}</b></Bubble>
        </>
      )}
    </WaShell>
  );
}

const Chip = ({ children }) => <div className="wa-chip">{children}</div>;

// The buyer's smartphone: the current screen, plus a notification banner when a receipt arrives.
export function BuyerSmart({ w, d, t, os = 'ios' }) {
  return (
    <>
      <BuyerScreen w={w} d={d} t={t} os={os} />
      <ReceiptBanner w={w} d={d} t={t} os={os} />
    </>
  );
}

// "Bill paid" receipt from the shop on WhatsApp, shown as the phone's own notification.
function ReceiptBanner({ w, d, t, os }) {
  const n = w.buyerNote;
  const key = n ? n.key : null;
  useEffect(() => {
    if (!key) return undefined;
    const id = setTimeout(() => d({ type: 'clearNote', key }), 7000);
    return () => clearTimeout(id);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!n || n.id !== 'sunita') return null;
  const lp = w.lastPaid || { amount: 0, total: 0 };
  const f = w.fix;
  const body = n.kind === 'fix' && f
    ? (f.to > 0 ? t('fix_wa', { shop: t('shop'), from: rupees(f.from), to: rupees(f.to), total: rupees(w.cust[f.id].owes) }) : t('fix_removed_wa', { shop: t('shop'), from: rupees(f.from), total: rupees(w.cust[f.id].owes) }))
    : t(n.kind === 'cash' ? 'wa_cash' : 'wa_paid', { amount: rupees(lp.amount), shop: t('shop'), total: rupees(lp.total) });
  return (
    <button key={n.key} className={'notif ' + os} onClick={() => d({ type: 'openNote', kind: n.kind })}>
      <span className="notif-ic"><Icon name="chat" size={16} color="#fff" width={2.4} /></span>
      <span className="notif-txt">
        <span className="notif-top"><span>WhatsApp</span><span>{t('notif_now')}</span></span>
        <b>{t('shop')}</b>
        <span className="notif-body">{body}</span>
      </span>
    </button>
  );
}

function BuyerScreen({ w, d, t, os = 'ios' }) {
  const s = w.cust.sunita;
  const shop = t('shop');
  const due = t.date(s.due);
  const owes = rupees(s.owes);
  const name = t.who('sunita');
  const reminder = (
    <>
      <Chip>{t.date(MONTH_END)} · 7:00 pm</Chip>
      <Bubble>
        {t('wa_remind', { name, amount: rupees(w.sunitaPaid ? 1840 : Math.max(s.owes, 1840)), shop, date: t.date('2027-01-31') })}
        <div className="wa-btns" data-tour="reminder-choices">
          <button className="wa-btn solid" onClick={() => d({ type: 'upi', amount: s.owes || 1840 })}>{t('wa_pay', { amount: rupees(s.owes || 1840) })}</button>
          <button className="wa-btn" onClick={() => d({ type: 'upi', amount: 900, part: true })}>{t('wa_pay_part')}</button>
          <button className="wa-btn" onClick={() => d({ type: 'moreTime' })}>{t('wa_more_time')}</button>
        </div>
        <button className="wa-foot" onClick={() => d({ type: 'stop' })}>{t('wa_stop_hint')}</button>
      </Bubble>
    </>
  );

  switch (w.buyer) {
    case 'home':
      return (
        <div className="phone-home">
          <div className="ph-time">{w.clock || '7:30'}</div>
          <div className="ph-date">{t.dateLong(w.day)}</div>
          <div className="ph-hint">{t('home_hint')}</div>
          <div className="ph-dock">
            <button className="ph-app" data-tour="camera" onClick={() => d({ type: 'buyer', screen: 'camera' })}><span style={{ background: '#3A3F4A' }}><Icon name="camera" color="#fff" /></span>{t('home_camera')}</button>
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
              <div className="standee-stk">{t('stk_cam')}</div>
            </div>
            <div className="cam-corners" />
          </div>
          <div className="cam-sheet">
            <div className="cam-brown">{t('cam_brown')}</div>
            <button className="btn-wa" data-tour="open-wa" onClick={() => d({ type: 'buyer', screen: 'waPromise' })}>{t('cam_open')}</button>
          </div>
        </div>
      );
    case 'waPromise':
    case 'waRecorded':
      return <PromiseChat w={w} d={d} t={t} os={os} />;
    case 'waReminder':
      return <WaShell t={t} os={os} title={shop} sub={t('wa_biz')}>{reminder}</WaShell>;
    case 'waNewDate':
      return (
        <WaShell t={t} os={os} title={shop} sub={t('wa_biz')}>
          {reminder}
          <Bubble out time="7:05 pm" ticks="blue">{t('wa_more_time')}</Bubble>
          <Bubble>{t('wa_new_date', { date: t.date(s.due) })}</Bubble>
        </WaShell>
      );
    case 'waPaid': {
      const lp = w.lastPaid && w.lastPaid.id === 'sunita' && w.lastPaid.kind === 'upi' ? w.lastPaid : { amount: 1840, total: s.owes };
      return (
        <WaShell t={t} os={os} title={shop} sub={t('wa_biz')}>
          {reminder}
          <Bubble pop><b>{t('wa_paid', { amount: rupees(lp.amount), shop, total: rupees(lp.total) })}</b></Bubble>
        </WaShell>
      );
    }
    case 'waCash': {
      const lp = w.lastPaid && w.lastPaid.id === 'sunita' ? w.lastPaid : { amount: 0, total: s.owes };
      return (
        <WaShell t={t} os={os} title={shop} sub={t('wa_biz')}>
          <Chip>{t.date(w.day)}</Chip>
          <Bubble pop><b>{t('wa_cash', { amount: rupees(lp.amount), shop, total: rupees(lp.total) })}</b></Bubble>
        </WaShell>
      );
    }
    case 'waReminder2':
      return (
        <WaShell t={t} os={os} title={shop} sub={t('wa_biz')}>
          <Chip>{t.date(MONTH_END)} · 7:00 pm</Chip>
          <Bubble>{t('wa_remind', { name, amount: owes, shop, date: t.date('2027-01-31') })}<div className="btime">{t('wa_seen')}</div></Bubble>
          <Chip>{t.date('2027-02-03')} · 7:00 pm</Chip>
          <Bubble>{t('wa_remind2', { amount: owes, shop })}
            <div className="wa-btns">
              <button className="wa-btn solid" onClick={() => d({ type: 'upi', amount: s.owes || 1840 })}>{t('wa_pay', { amount: owes })}</button>
              <button className="wa-btn" onClick={() => d({ type: 'upi', amount: 900, part: true })}>{t('wa_pay_part')}</button>
            </div>
            <button className="wa-foot" onClick={() => d({ type: 'stop' })}>{t('wa_stop_hint')}</button>
            <div className="btime">{t('wa_seen')}</div></Bubble>
        </WaShell>
      );
    case 'waStop':
      return (
        <WaShell t={t} os={os} title={shop} sub={t('wa_biz')}>
          {w.reminders > 1 ? <Chip>{t.date('2027-02-03')} · 7:00 pm</Chip> : reminder}
          <Bubble out time={w.reminders > 1 ? '9:12 am' : '7:04 pm'} ticks="blue">STOP</Bubble>
          <Bubble pop>{t('wa_stopped', { shop, total: owes })}</Bubble>
        </WaShell>
      );
    case 'waAskMore':
      return (
        <WaShell t={t} os={os} title={shop} sub={t('wa_biz')}>
          <Chip>{t.date('2027-02-09')} · 6:45 pm</Chip>
          <Bubble out time="6:45 pm" ticks="blue">{t('wa_add', { shop, amount: '₹250' })}</Bubble>
          <Bubble>{t('wa_wait_ok')}</Bubble>
          {w.requestDone === 'no' && <Bubble pop>{t('wa_declined')}</Bubble>}
          {w.requestDone === 'yes' && <Bubble pop><b>{t('wa_approved', { amount: '₹250', total: owes })}</b></Bubble>}
          {w.requestDone === 'part' && (
            <Bubble pop>
              <b>{t('wa_part_first', { amount: '₹250', part: rupees(900), total: owes })}</b>
              <div className="wa-btns"><button className="wa-btn solid" onClick={() => d({ type: 'upi', amount: 900, part: true })}>{t('wa_pay', { amount: rupees(900) })}</button></div>
            </Bubble>
          )}
        </WaShell>
      );
    case 'waFix': {
      const f = w.fix;
      if (!f) return <WaShell t={t} os={os} title={shop} sub={t('wa_biz')} />;
      return (
        <WaShell t={t} os={os} title={shop} sub={t('wa_biz')}>
          <Chip>{t.date(w.day)}</Chip>
          <Bubble pop>
            {f.to > 0 ? t('fix_wa', { shop, from: rupees(f.from), to: rupees(f.to), total: owes }) : t('fix_removed_wa', { shop, from: rupees(f.from), total: owes })}
            {f.status === 'pending' ? (
              <div className="wa-btns">
                <button className="wa-btn solid" onClick={() => d({ type: 'fixReply', ok: true })}>{t('fix_ok')}</button>
                <button className="wa-btn" onClick={() => d({ type: 'fixReply', ok: false })}>{t('fix_bad')}</button>
              </div>
            ) : null}
          </Bubble>
          {f.status !== 'pending' && <Bubble out ticks="blue">{f.status === 'ok' ? t('fix_ok') : t('fix_bad')}</Bubble>}
        </WaShell>
      );
    }
    case 'waDist':
      return (
        <WaShell t={t} os={os} title={t('dist')} sub={t('wa_biz')} color="#1F6E5E">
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
          <button className="btn-navy" data-tour="upi-pay" onClick={() => { setPin(4); setTimeout(() => d({ type: 'pay', amount }), 350); }}>{t('upi_pay', { amount: rupees(amount) })}</button>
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
  // the newest credit Ramesh recorded for Raju, and its time
  const lastSms = r.history.find((h) => h.kind === 'sms');
  const clock12 = (hm) => { if (!hm) return ''; const [h, m] = hm.split(':').map(Number); return ((h % 12) || 12) + ':' + String(m).padStart(2, '0') + (h < 12 ? ' am' : ' pm'); };
  let body; let left = ''; let right = t('sms_back'); let onLeft; let onRight;
  if (w.buyer === 'ussd') {
    body = (
      <>
        <div className="lcd-head"><span>UPI · *99#</span></div>
        <div className="lcd-text mono">{t('ussd_menu')}{'\n…\n'}{t('ussd_confirm', { amount: rupees(r.owes), shop })}{'\n'}{t('ussd_pin')}</div>
      </>
    );
    left = t('ussd_send'); right = t('ussd_cancel');
    onLeft = () => d({ type: 'payRaju' }); onRight = () => d({ type: 'buyer', screen: 'smsEntry' });
  } else if (w.buyer === 'smsPaid' || w.buyer === 'smsCash') {
    // the receipt after a UPI (*99#) or cash settlement
    const lp = w.lastPaid && w.lastPaid.id === 'raju' ? w.lastPaid : { amount: 450, total: r.owes };
    const cash = w.buyer === 'smsCash';
    body = (
      <>
        <div className="lcd-head"><span>{t('sms_inbox')} · UDHRPY</span><span>{t.date(w.day)}</span></div>
        <div className="lcd-text flash" key={w.buyer}>{t(cash ? 'sms_cash' : 'sms_paid', { shop, amount: rupees(lp.amount), total: rupees(lp.total) })}</div>
      </>
    );
    right = t('sms_back'); onRight = () => d({ type: 'buyer', screen: 'smsEntry' });
  } else if (r.owes > 0 || w.rajuSaved) {
    body = (
      <>
        <div className="lcd-head"><span>{t('sms_inbox')} · UDHRPY</span><span>{lastSms ? t.date(lastSms.date) + ' ' + clock12(lastSms.time) : ''}</span></div>
        <div className="lcd-text flash" key="sms-entry">{t('sms_entry', { shop, amount: rupees(lastSms ? lastSms.amount : RAJU_ENTRY.amount), date: t.date(r.due), total: rupees(r.owes) })}</div>
      </>
    );
    left = r.owes > 0 ? t('sms_pay') : ''; onLeft = () => r.owes > 0 && d({ type: 'buyer', screen: 'ussd' });
  } else {
    body = (<><div className="lcd-head"><span>{t('sms_inbox')}</span><span>10:00</span></div><div className="lcd-text muted">—</div></>);
  }
  return { body, left, right, onLeft, onRight };
}
