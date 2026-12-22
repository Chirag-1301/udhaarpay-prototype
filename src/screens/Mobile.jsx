import React, { useEffect, useState } from 'react';
import { Icon, Avatar, Toast } from '../components/Frames.jsx';
import DatePicker from '../components/DatePicker.jsx';
import usePhases from '../components/usePhases.js';
import { rupees, LANGS, bcpOf } from '../i18n/index.js';
import { totals } from '../world.js';
import { planItems, statusLine, owingSorted, historyLine, initial, LETTER_COLORS, Checkout } from './Shared.jsx';
import OnboardChat from './OnboardChat.jsx';

// One merchant app, drawn natively for iOS (p = 'ios') and Android Material (p = 'android').

function Top({ p, title, sub, back, onBack, action }) {
  if (p === 'ios') {
    return (
      <div className="i-top">
        {back && <button className="i-back" onClick={onBack}><Icon name="back" size={20} width={2.6} />{back}</button>}
        <div className="i-toprow">
          <div>{sub && <div className="i-sub">{sub}</div>}<h2 className="i-title">{title}</h2></div>
          {action}
        </div>
      </div>
    );
  }
  return (
    <div className="a-top">
      {back && <button className="a-iconbtn" aria-label={back} onClick={onBack}><Icon name="arrowBack" size={22} /></button>}
      <div className="a-titlewrap"><h2 className="a-title">{title}</h2>{sub && <div className="a-sub">{sub}</div>}</div>
      {action}
    </div>
  );
}

const Btn = ({ p, kind = 'primary', onClick, children, style }) => (
  <button className={(p === 'ios' ? 'i-btn ' : 'a-btn ') + kind} onClick={onClick} style={style}>{children}</button>
);

function Switch({ p, on, onClick, label }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} className={(p === 'ios' ? 'i-switch' : 'a-switch') + (on ? ' on' : '')} onClick={onClick}><span /></button>
  );
}

function Nav({ p, t, active, d }) {
  const tabs = [['today', p === 'ios' ? 'today' : 'home', 'home'], ['customers', 'customers', 'users'], ['plan', 'ai_plan', 'spark'], ['settings', 'settings', 'gear']];
  return (
    <nav className={p === 'ios' ? 'i-tabs' : 'a-nav'}>
      {tabs.map(([id, label, icon]) => (
        <button key={id} className={active === id ? 'on' : ''} onClick={() => d({ type: 'shop', screen: id })}>
          <span className="ic"><Icon name={icon} size={22} fill={active === id && p === 'ios' && icon === 'home' ? 'solid' : 'none'} /></span>
          {t(label)}
        </button>
      ))}
    </nav>
  );
}

function CustRow({ p, t, c, onClick, highlight, right, sub }) {
  return (
    <button className={(p === 'ios' ? 'i-row' : 'a-row') + (highlight ? ' hl' : '')} onClick={onClick}>
      <Avatar letter={initial(t, c.id)} color={LETTER_COLORS[c.id]} size={p === 'ios' ? 36 : 40} />
      <div className="grow">
        <div className="r-name">{t.who(c.id)}{c.tag !== 'SMS' ? ' · ' + c.tag : ' · SMS'}</div>
        <div className={'r-sub' + (c.late > 0 && c.owes > 0 ? ' bad' : '')}>{sub ?? statusLine(t, c)}</div>
      </div>
      <b className="r-amt">{right ?? rupees(c.owes)}</b>
    </button>
  );
}

function Today({ p, w, d, t }) {
  const T = totals(w);
  const paidToday = Object.values(w.cust).reduce((s, c) => s + c.history.filter((h) => (h.kind === 'paid' || h.kind === 'cash') && h.date === w.day).reduce((a, h) => a - h.amount, 0), 0);
  return (
    <>
      <Top p={p} title={p === 'ios' ? t('today') : t('shop')} sub={p === 'ios' ? t('shop') : null}
        action={p === 'ios'
          ? <button className="i-round" aria-label={t('add_credit')} onClick={() => d({ type: 'shop', screen: 'addCredit' })}><Icon name="plus" size={18} width={3} /></button>
          : <div className="a-avatar">{Array.from(t('ramesh'))[0]}</div>} />
      <div className="scroll">
        <div className={p === 'ios' ? 'i-card' : 'a-hero'}>
          <div className="muted small">{t('owed_month')}</div>
          <div className="big-amt">{rupees(T.total)}</div>
          <div className="row-between">
            <span className="muted small">{t('n_customers', { n: T.owing.length })} · {t('n_overdue', { n: T.overdue.length })}</span>
            <button className="link" onClick={() => d({ type: 'shop', screen: 'plan' })}>{t('see_plan')} ›</button>
          </div>
        </div>
        {w.entries.length > 0 || T.newToday > 0 || paidToday > 0 ? (
          <div className="two-stats">
            <div><div className="muted small">{t('new_credit_today')}</div><b>{rupees(T.newToday)}</b></div>
            <div><div className="muted small">{t('paid_today')}</div><b className="good">{rupees(paidToday)}</b></div>
          </div>
        ) : null}
        <div className={p === 'ios' ? 'i-section' : 'a-section'}>{t('new_credit')}</div>
        <div className={p === 'ios' ? 'i-group' : 'a-group'}>
          {w.entries.length === 0 && <div className="empty">{t('no_entries')}</div>}
          {w.entries.map((e, i) => {
            const c = w.cust[e.id];
            return (
              <div key={e.id}>
                <CustRow p={p} t={t} c={c} highlight={i === 0} right={rupees(e.amount)}
                  sub={e.kind === 'sms' ? t('added_you') : t('promised', { date: t.date(c.due) }) + ' · ' + t('via_wa')}
                  onClick={() => d({ type: 'shop', screen: 'customer', cust: e.id })} />
                {i === 0 && e.kind !== 'sms' && <button className="link small wrong">{t('wrong_amount')}</button>}
              </div>
            );
          })}
        </div>
        {w.request && (
          <button className={(p === 'ios' ? 'i-card' : 'a-card') + ' alertcard'} onClick={() => d({ type: 'shop', screen: 'approval' })}>
            <span className="warnicon"><Icon name="warn" size={18} color="#B3261E" /></span>
            <span className="grow"><b>{t('credit_request', { name: t.who(w.request.id) })}</b><span className="muted small block">{t('over_limit', { owed: rupees(w.cust[w.request.id].owes), limit: rupees(w.limit) })}</span></span>
            <span className="link">{t('review')}</span>
          </button>
        )}
      </div>
      {p === 'android' && <button className="a-fab" onClick={() => d({ type: 'shop', screen: 'addCredit' })}><Icon name="plus" size={20} color="#fff" width={2.6} />{t('add_credit')}</button>}
    </>
  );
}

function Customers({ p, w, d, t }) {
  const [filter, setFilter] = React.useState('all');
  const list = owingSorted(w).filter((c) => filter === 'all' || c.late > 0);
  return (
    <>
      <Top p={p} title={t('customers')} sub={p === 'ios' ? t('shop') : null} />
      <div className={p === 'ios' ? 'i-filters' : 'a-chips'}>
        {['all', 'overdue'].map((f) => (
          <button key={f} className={filter === f ? 'on' : ''} onClick={() => setFilter(f)}>{t(f === 'all' ? 'f_all' : 'f_overdue')}</button>
        ))}
      </div>
      <div className="scroll">
        <div className={p === 'ios' ? 'i-group' : 'a-group'}>
          {list.map((c) => <CustRow key={c.id} p={p} t={t} c={c} onClick={() => d({ type: 'shop', screen: 'customer', cust: c.id })} />)}
        </div>
      </div>
    </>
  );
}

function Customer({ p, w, d, t }) {
  const c = w.cust[w.shopCust] || w.cust.sunita;
  return (
    <>
      <Top p={p} title={t.who(c.id) + ' · ' + c.tag} back={t('customers')} onBack={() => d({ type: 'shop', screen: 'customers' })} />
      <div className="scroll">
        <div className={p === 'ios' ? 'i-card' : 'a-outline'}>
          <div className="muted small">{t('owes_you')}</div>
          <div className="big-amt">{rupees(c.owes)}</div>
          <div className="muted small">{statusLine(t, c)}</div>
        </div>
        {w.learned && c.id === 'sunita' && <div className="learned"><Icon name="spark" size={16} color="#0F7A45" />{t('learned', { name: t.who('sunita') })}</div>}
        <div className={p === 'ios' ? 'i-section' : 'a-section'}>{t('history')}</div>
        <div className={p === 'ios' ? 'i-group' : 'a-group'}>
          {c.history.slice(0, 5).map((h, i) => (
            <div key={i} className="hist">
              <span className={'dot ' + (h.amount < 0 ? 'g' : '')} />
              <span className="grow">{historyLine(t, h)}</span>
              <span className={h.amount < 0 ? 'good' : ''}>{h.amount > 0 ? '+' : '−'}{rupees(Math.abs(h.amount))}</span>
            </div>
          ))}
          {c.history.length === 0 && <div className="empty">—</div>}
        </div>
      </div>
      {c.owes > 0 ? (
        <div className="foot">
          <Btn p={p} onClick={() => d({ type: 'remind', id: c.id })}>{t('send_reminder')}</Btn>
          <div className="btnrow">
            <Btn p={p} kind="tonal">{t('call')}</Btn>
            <Btn p={p} kind="outline" onClick={() => d({ type: 'cash', id: c.id })}>{t('record_cash')}</Btn>
          </div>
          <Btn p={p} kind="text danger" onClick={() => d({ type: 'pause', id: c.id })}>{c.paused ? t('resume_rem') : t('stop_rem')}</Btn>
        </div>
      ) : (
        <div className="foot"><div className="okbar"><Icon name="check" size={18} color="#0F7A45" width={3} />{t('paid_up')}</div></div>
      )}
    </>
  );
}

function Plan({ p, w, d, t }) {
  const { items, others } = planItems(w, t);
  return (
    <>
      <Top p={p} title={t('ai_plan')} sub={t('plan_sub', { date: t.date(w.day), n: items.length })} />
      <div className="scroll">
        {items.map((it) => (
          <button key={it.id} className={(p === 'ios' ? 'i-card' : 'a-card') + ' plan'} onClick={() => d({ type: 'shop', screen: 'customer', cust: it.id })}>
            <div className="row-between"><b>{t.who(it.id)}</b><b>{rupees(it.amount)}</b></div>
            <div className={'plan-act ' + it.tone}>{it.action}</div>
            <div className="muted small">{t('why')} {it.why}</div>
          </button>
        ))}
        {others > 0 && <div className="muted small center">{t('others_nothing', { n: others })}</div>}
      </div>
      <div className="foot">
        {w.planApproved ? (
          <div className="okbar"><Icon name="check" size={18} color="#0F7A45" width={3} />{t('plan_approved')}</div>
        ) : (
          <>
            <Btn p={p} onClick={() => d({ type: 'approvePlan' })}>{t('approve_plan')}</Btn>
            <div className="btnrow"><Btn p={p} kind="tonal">{t('edit')}</Btn><Btn p={p} kind="tonal">{t('skip_today')}</Btn></div>
          </>
        )}
        <div className="muted small center">{w.autoSend ? t('set_auto_on') : t('autosend_off')}</div>
      </div>
    </>
  );
}

function Alert({ p, w, d, t }) {
  const c = w.cust.sunita;
  return (
    <>
      <Top p={p} title={t('alert_title', { name: t.who('sunita') })} back={t('today')} onBack={() => d({ type: 'shop', screen: 'today' })} />
      <div className="scroll">
        <div className={(p === 'ios' ? 'i-card' : 'a-outline') + ' warnbox'}>
          <Icon name="warn" size={20} color="#B3261E" />
          <div>{t('alert_body', { amount: rupees(c.owes) })}</div>
        </div>
        <div className={p === 'ios' ? 'i-section' : 'a-section'}>{t('alert_suggest')}</div>
        <div className={p === 'ios' ? 'i-card' : 'a-card'}>
          <div className="plan-act red">{t('alert_ask', { amount: rupees(900) })}</div>
          <div className="muted small">{t('why')} {t('alert_why')}</div>
        </div>
      </div>
      <div className="foot">
        {w.alertDone ? <div className="okbar"><Icon name="check" size={18} color="#0F7A45" width={3} />{t('alert_done', { amount: rupees(900) })}</div>
          : <Btn p={p} onClick={() => d({ type: 'alert' })}>{t('alert_send')}</Btn>}
        <div className="btnrow"><Btn p={p} kind="tonal">{t('alert_call')}</Btn><Btn p={p} kind="tonal">{t('alert_wait')}</Btn></div>
        {!w.request && <Btn p={p} kind="text" onClick={() => d({ type: 'request' })}>{t('st14_t')} →</Btn>}
      </div>
    </>
  );
}

function Approval({ p, w, d, t }) {
  const r = w.request;
  return (
    <>
      <Today p={p} w={w} d={d} t={t} />
      {r && (
        <div className="sheet-wrap">
          <div className={p === 'ios' ? 'i-sheet' : 'a-sheet'}>
            <div className="grab" />
            <h3>{t('appr_title')}</h3>
            <p>{t('appr_body', { name: t.who(r.id), amount: rupees(r.amount) })}</p>
            <p className="bad">{t('appr_over', { owed: rupees(w.cust[r.id].owes), limit: rupees(w.limit) })}</p>
            <Btn p={p} onClick={() => d({ type: 'decide', mode: 'yes' })}>{t('appr_yes', { amount: rupees(r.amount) })}</Btn>
            <Btn p={p} kind="tonal" onClick={() => d({ type: 'decide', mode: 'part' })}>{t('appr_part', { part: rupees(200) })}</Btn>
            <Btn p={p} kind="text" onClick={() => d({ type: 'decide', mode: 'no' })}>{t('appr_no')}</Btn>
          </div>
        </div>
      )}
    </>
  );
}

function Settings({ p, w, d, t }) {
  const sec = p === 'ios' ? 'i-section' : 'a-section';
  const grp = p === 'ios' ? 'i-group' : 'a-group';
  return (
    <>
      <Top p={p} title={t('settings')} sub={p === 'ios' ? t('shop') : null} />
      <div className="scroll">
        <div className={sec}>{t('set_rules')}</div>
        <div className={grp}>
          <div className="set-item">
            <div>{t('set_limit')}</div>
            <div className="slider-row">
              <input type="range" min="0" max="3000" step="100" value={w.limit} aria-label={t('set_limit')}
                onChange={(e) => d({ type: 'limit', value: Number(e.target.value) })} />
              <b>{rupees(w.limit)}</b>
            </div>
          </div>
          <div className="set-item row"><div className="grow"><div>{t('set_auto')}</div><div className="muted small">{w.autoSend ? t('set_auto_on') : t('set_auto_off')}</div></div><Switch p={p} on={w.autoSend} label={t('set_auto')} onClick={() => d({ type: 'autoSend' })} /></div>
          <div className="set-item row"><div className="grow"><div>{t('set_hours')}</div><div className="muted small">{t('set_hours_v')}</div></div><Icon name="chev" size={18} /></div>
        </div>
        <div className={sec}>{t('set_lang')}</div>
        <div className={grp}>
          <div className="set-item row"><div className="grow"><div>{t('app_lang')}</div><div className="muted small">{(LANGS.find((l) => l.code === t.code) || LANGS[0]).label}</div></div><Icon name="chev" size={18} /></div>
          <div className="set-item row"><div className="grow"><div>{t('set_cust_msgs')}</div><div className="muted small">{t('set_cust_msgs_v')}</div></div><Icon name="chev" size={18} /></div>
        </div>
        <div className={sec}>{t('set_sb')} · {t('set_plan')}</div>
        <div className={grp}>
          <div className="set-item row"><div className="grow"><div>{t('set_sb_announce')}</div><div className="muted small">{t('set_sb_dev')}</div></div><Switch p={p} on label={t('set_sb_announce')} /></div>
          <button className="set-item row" onClick={() => d({ type: 'ob', step: 'wa' })}><div className="grow" style={{ textAlign: 'left' }}><div>{t('set_plan')}</div><div className="muted small">{w.waMode === 'regular' ? t('set_plan_reg') : t('set_plan_biz')}</div></div><Icon name="chev" size={18} /></button>
        </div>
      </div>
    </>
  );
}

// Raju has a keypad phone, so Ramesh records the credit for him. In the story this plays by itself:
// Ramesh types 150, picks 5 Feb in the phone's own date picker, and saves; Raju gets an SMS.
const ON_BEHALF_TIMES = [550, 800, 1050, 1650, 2450, 3150, 3400, 3950, 4200];
const RAJU_DATE = '2027-02-05';

function AddCredit({ p, w, d, t }) {
  const r = w.cust.raju;
  const auto = w.auto === 'onBehalf' && !w.rajuSaved;
  const ph = usePhases(ON_BEHALF_TIMES, 'mob:' + (w.stamp || 0), auto);
  const [pick, setPick] = useState(null);
  const [date, setDate] = useState(null);
  useEffect(() => {
    if (auto && ph === ON_BEHALF_TIMES.length) d({ type: 'saveRaju', date: RAJU_DATE });
  }, [auto, ph]); // eslint-disable-line react-hooks/exhaustive-deps

  let amount = '150'; let shown = w.rajuSaved ? r.due : date; let pickerVal = pick;
  if (auto) {
    amount = '150'.slice(0, Math.min(3, ph));
    pickerVal = ph >= 4 && ph < 7 ? (ph >= 5 ? RAJU_DATE : w.day) : null;
    shown = ph >= 7 ? RAJU_DATE : null;
  }
  const grp = p === 'ios' ? 'i-group' : 'a-group';
  return (
    <>
      <Top p={p} title={t('add_credit')} sub={t('add_for')} back={t('today')} onBack={() => d({ type: 'shop', screen: 'today' })} />
      <div className="scroll">
        <div className={grp}>
          <div className="set-item row"><span className="muted grow">{t('customer')}</span><b>{t.who('raju')} · {t('dev_keypad')}</b></div>
          <div className={'set-item row' + (auto && ph < 3 ? ' focus' : '')}><span className="muted grow">{t('amount')}</span><b className="big-inline">₹{amount}{auto && ph < 3 && <span className="caret" />}</b></div>
          <button className={'set-item row' + (auto && ph === 3 ? ' tap' : '')} disabled={w.rajuSaved} onClick={() => setPick(shown || RAJU_DATE)}>
            <span className="muted grow" style={{ textAlign: 'left' }}>{t('pay_by')}</span>
            <b className={shown ? '' : 'acc'}>{shown ? t.date(shown) : t('choose_date')}</b>
            <Icon name="calendar" size={18} />
          </button>
        </div>
        <div className="muted small note">{t('add_sms_note', { name: t.who('raju') })}</div>
        {w.rajuSaved && <div className="okbar"><Icon name="check" size={18} color="#0F7A45" width={3} />{t('saved_sms', { name: t.who('raju') })}</div>}
      </div>
      <div className="foot">
        {!w.rajuSaved && <Btn p={p} kind={'primary' + (auto && ph === 8 ? ' press' : '')} onClick={() => d({ type: 'saveRaju', date: shown || RAJU_DATE })}>{t('save_sms')}</Btn>}
      </div>
      {pickerVal && (
        <DatePicker os={p} bcp={bcpOf(t.code)} t={t} value={pickerVal} today={w.day} min={w.day} max="2027-03-31"
          accent={p === 'ios' ? '#2F5BEA' : '#8B5E3C'} press={auto && ph === 6}
          onChange={(v) => { if (!auto) setPick(v); }}
          onCancel={() => { if (!auto) setPick(null); }}
          onDone={() => { if (!auto) { setDate(pick); setPick(null); } }} />
      )}
    </>
  );
}

export default function MobileApp({ p, w, d, t, setLang }) {
  const s = w.shop;
  if (s === 'onboard') return <div className={'app-' + p} lang={t.code}><OnboardChat p={p} w={w} d={d} t={t} setLang={setLang} /></div>;
  if (s === 'checkout') return <div className={'app-' + p + ' web-in-phone'} lang={t.code}><Checkout w={w} d={d} t={t} compact /></div>;
  const active = { today: 'today', addCredit: 'today', approval: 'today', alert: 'today', customers: 'customers', customer: 'customers', plan: 'plan', settings: 'settings' }[s] || 'today';
  const Screen = { today: Today, customers: Customers, customer: Customer, plan: Plan, alert: Alert, approval: Approval, settings: Settings, addCredit: AddCredit }[s] || Today;
  return (
    <div className={'app-' + p} lang={t.code}>
      <div className="app-main"><Screen p={p} w={w} d={d} t={t} /></div>
      <Toast toast={w.toast} t={t} />
      <Nav p={p} t={t} active={active} d={d} />
    </div>
  );
}
