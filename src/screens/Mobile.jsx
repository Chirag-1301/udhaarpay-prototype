import React, { useEffect, useState } from 'react';
import { Icon, Avatar, Toast } from '../components/Frames.jsx';
import DatePicker from '../components/DatePicker.jsx';
import usePhases from '../components/usePhases.js';
import { rupees, LANGS, bcpOf } from '../i18n/index.js';
import { totals, forecast, RAJU_ENTRY } from '../world.js';
import { planItems, statusLine, owingSorted, historyLine, initial, LETTER_COLORS, Checkout, EditLog, reminderLine } from './Shared.jsx';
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

const Btn = ({ p, kind = 'primary', onClick, children, style, tour }) => (
  <button className={(p === 'ios' ? 'i-btn ' : 'a-btn ') + kind} onClick={onClick} style={style} data-tour={tour}>{children}</button>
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

// clock time for an entry, e.g. '19:31' -> '7:31 pm'
export function clock12(hm) {
  if (!hm) return '';
  const [h, m] = hm.split(':').map(Number);
  return ((h % 12) || 12) + ':' + String(m).padStart(2, '0') + (h < 12 ? ' am' : ' pm');
}

// "Wrong amount?": Ramesh corrects today's entry; the buyer gets a WhatsApp to confirm.
function FixSheet({ p, w, d, t, entry, onClose }) {
  const [amt, setAmt] = useState(entry.amount);
  const name = t.who(entry.id);
  return (
    <div className="sheet-wrap" onClick={onClose}>
      <div className={p === 'ios' ? 'i-sheet' : 'a-sheet'} onClick={(e) => e.stopPropagation()} role="dialog" aria-label={t('fix_title')}>
        <div className="grab" />
        <h3>{t('fix_title')}</h3>
        <p className="muted small">{name} · {w.cust[entry.id].tag} · {t('via_wa')} · {clock12(entry.time)}</p>
        <div className="fix-amt">
          <button aria-label="−10" onClick={() => setAmt(Math.max(0, amt - 10))}>−</button>
          <b>{rupees(amt)}</b>
          <button aria-label="+10" onClick={() => setAmt(amt + 10)}>+</button>
        </div>
        <p className="muted small">{t('fix_note', { name })}</p>
        <Btn p={p} onClick={() => { d({ type: 'fixEntry', key: entry.key, amount: amt }); onClose(); }}>{t('fix_save', { name })}</Btn>
        <Btn p={p} kind="text danger" onClick={() => { d({ type: 'fixEntry', key: entry.key, amount: 0 }); onClose(); }}>{t('fix_remove')}</Btn>
        <Btn p={p} kind="text" onClick={onClose}>{t('dp_cancel')}</Btn>
      </div>
    </div>
  );
}

function Today({ p, w, d, t }) {
  const T = totals(w);
  const [fixing, setFixing] = useState(null);
  const shown = w.entries.slice(0, 5);
  const more = w.entries.length - shown.length;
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
        <div className={p === 'ios' ? 'i-section' : 'a-section'}>{t('credit_today')} · {rupees(T.newToday)} · {t('n_entries', { n: w.entries.length })}</div>
        <div className={p === 'ios' ? 'i-group' : 'a-group'}>
          {w.entries.length === 0 && <div className="empty">{t('no_entries')}</div>}
          {shown.map((e) => {
            const c = w.cust[e.id];
            const fixed = w.fix && w.fix.key === e.key ? w.fix : null;
            const sub = (e.src === 'soundbox' ? t('heard_sb') + ' · ' : '') + t('promised_at', { date: t.date(e.due), time: clock12(e.time) }) + (e.kind === 'sms' ? ' · SMS' : '');
            return (
              <div key={e.key} className={e.src === 'soundbox' ? 'entry-new' : ''}>
                <CustRow p={p} t={t} c={c} highlight={e.src === 'soundbox'} right={rupees(e.amount)} sub={sub}
                  onClick={() => d({ type: 'shop', screen: 'customer', cust: e.id })} />
                {e.src === 'soundbox' && !fixed && <button className="link small wrong" onClick={() => setFixing(e)}>{t('wrong_amount')}</button>}
                {fixed && <div className={'fix-status ' + fixed.status}>{fixed.status === 'ok' ? t('fix_okd', { name: t.who(e.id) }) : fixed.status === 'disputed' ? t('fix_badd', { name: t.who(e.id) }) : t('fix_wait', { name: t.who(e.id), from: rupees(fixed.from), to: rupees(fixed.to) })}</div>}
              </div>
            );
          })}
          {more > 0 && <div className="more-row muted small">{t('more_entries', { n: more })}</div>}
        </div>
        {T.paidToday > 0 && <div className="muted small" style={{ padding: '0 6px' }}>{t('paid_today')}: <b className="good">{rupees(T.paidToday)}</b></div>}
        {w.request && (
          <button className={(p === 'ios' ? 'i-card' : 'a-card') + ' alertcard'} onClick={() => d({ type: 'shop', screen: 'approval' })}>
            <span className="warnicon"><Icon name="warn" size={18} color="#B3261E" /></span>
            <span className="grow"><b>{t('credit_request', { name: t.who(w.request.id) })}</b><span className="muted small block">{t('over_limit', { owed: rupees(w.cust[w.request.id].owes), limit: rupees(w.limit) })}</span></span>
            <span className="link">{t('review')}</span>
          </button>
        )}
      </div>
      {p === 'android' && <button className="a-fab" onClick={() => d({ type: 'shop', screen: 'addCredit' })}><Icon name="plus" size={20} color="#fff" width={2.6} />{t('add_credit')}</button>}
      {fixing && <FixSheet p={p} w={w} d={d} t={t} entry={fixing} onClose={() => setFixing(null)} />}
    </>
  );
}

function Customers({ p, w, d, t }) {
  const T = totals(w);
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
        <div className={p === 'ios' ? 'i-card' : 'a-hero'}>
          <div className="muted small">{t('due_month')}</div>
          <div className="big-amt">{rupees(T.total)}</div>
          <div className="muted small">{t('from_n', { n: T.owing.length, paid: rupees(T.paidSince) })}</div>
          <div className="small fc-line"><Icon name="spark" size={14} />{t('fc_week', { amount: rupees(forecast(w).likely) })}</div>
        </div>
        <div className={p === 'ios' ? 'i-group' : 'a-group'}>
          {list.map((c) => <CustRow key={c.id} p={p} t={t} c={c} onClick={() => d({ type: 'shop', screen: 'customer', cust: c.id })} />)}
        </div>
      </div>
      {!w.planApproved && T.owing.some((c) => c.due <= w.day) && <div className="foot"><Btn p={p} tour="see-plan" onClick={() => d({ type: 'shop', screen: 'plan' })}>{t('see_todays_plan')}</Btn></div>}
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
          <div className="small rem-line">{reminderLine(t, w, c)}</div>
        </div>
        {w.learned && c.id === 'sunita' && <div className="learned"><Icon name="spark" size={16} color="#0F7A45" />{t('learned')}</div>}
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
        <div className={p === 'ios' ? 'i-section' : 'a-section'}>{t('lg_title')}</div>
        <div className={p === 'ios' ? 'i-group' : 'a-group'}><EditLog t={t} c={c} /></div>
      </div>
      {c.owes > 0 ? (
        <div className="foot">
          {!c.stopped && <Btn p={p} onClick={() => d({ type: 'remind', id: c.id })}>{t('send_reminder')}</Btn>}
          <div className="btnrow">
            <Btn p={p} kind="tonal" onClick={() => d({ type: 'call', id: c.id })}>{t('call')}</Btn>
            <Btn p={p} kind="outline" onClick={() => d({ type: 'cash', id: c.id })}>{t('record_cash')}</Btn>
          </div>
          {!c.stopped && <Btn p={p} kind="text danger" onClick={() => d({ type: 'pause', id: c.id })}>{c.paused ? t('resume_rem') : t('stop_rem')}</Btn>}
        </div>
      ) : (
        <div className="foot"><div className="okbar"><Icon name="check" size={18} color="#0F7A45" width={3} />{t('paid_up')}</div></div>
      )}
    </>
  );
}

// The AI's plan. "Edit" lets Ramesh change any line: remind or wait, and the time.
const TIMES = ['tm_10am', 'tm_11am', 'tm_6pm', 'tm_7pm'];
function Plan({ p, w, d, t }) {
  const { items, others, remind, wait } = planItems(w, t);
  const [editing, setEditing] = useState(false);
  const seg = p === 'ios' ? 'i-seg' : 'a-seg';
  return (
    <>
      <Top p={p} title={t('ai_plan')} sub={t('plan_sub', { date: t.date(w.day), n: items.length })} />
      <div className="plan-counts"><span className="pc blue">{t('pc_remind', { n: remind })}</span><span className="pc grey">{t('pc_wait', { n: wait })}</span></div>
      <div className="scroll">
        {items.length === 0 && <div className="empty">{t('plan_none')}</div>}
        {items.map((it) => (
          <div key={it.id} className={(p === 'ios' ? 'i-card' : 'a-card') + ' plan' + (editing ? ' editing' : '')}>
            <button className="plan-head" onClick={() => !editing && d({ type: 'shop', screen: 'customer', cust: it.id })}>
              <div className="row-between"><b>{t.who(it.id)}</b><b>{rupees(it.amount)}</b></div>
              <div className={'plan-act ' + it.tone}>{it.action}</div>
              <div className="muted small">{t('why')} {it.why}</div>
              {it.edited && <div className="edited-tag">{t('edited_you')}</div>}
            </button>
            {editing && (
              <div className="plan-edit">
                <div className={seg} role="group" aria-label={t.who(it.id)}>
                  <button className={it.act === 'remind' ? 'on' : ''} onClick={() => d({ type: 'planEdit', id: it.id, edit: { act: 'remind', time: it.time || 'tm_10am' } })}>{t('act_remind')}</button>
                  <button className={it.act === 'wait' ? 'on' : ''} onClick={() => d({ type: 'planEdit', id: it.id, edit: { act: 'wait' } })}>{t('act_wait')}</button>
                </div>
                {it.act === 'remind' && (
                  <div className="time-chips">
                    {TIMES.map((tm) => <button key={tm} className={it.time === tm ? 'on' : ''} onClick={() => d({ type: 'planEdit', id: it.id, edit: { act: 'remind', time: tm } })}>{t(tm)}</button>)}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
        {others > 0 && <div className="muted small center">{t('others_nothing', { n: others })}</div>}
        {editing && <div className="muted small center">{t('edit_note')}</div>}
      </div>
      <div className="foot">
        {editing ? (
          <Btn p={p} onClick={() => setEditing(false)}>{t('edit_done')}</Btn>
        ) : w.planApproved ? (
          <div className="okbar"><Icon name="check" size={18} color="#0F7A45" width={3} />{t('plan_approved', { n: remind })}</div>
        ) : (
          <>
            <div className="tgrp" data-tour="plan-choices">
              <Btn p={p} tour="approve-plan" onClick={() => d({ type: 'approvePlan' })}>{t('approve_plan')}</Btn>
              <div className="btnrow"><Btn p={p} kind="tonal" onClick={() => setEditing(true)}>{t('edit')}</Btn><Btn p={p} kind="tonal" onClick={() => d({ type: 'shop', screen: 'today' })}>{t('skip_today')}</Btn></div>
            </div>
          </>
        )}
        {!editing && <div className="muted small center">{w.autoSend ? t('set_auto_on') : t('autosend_off')}</div>}
      </div>
    </>
  );
}

// Ending B: Sunita hasn't paid. The AI suggests a next step; Ramesh picks.
function Alert({ p, w, d, t }) {
  const c = w.cust.sunita;
  return (
    <>
      <Top p={p} title={t('needs_attention')} back={t('today')} onBack={() => d({ type: 'shop', screen: 'today' })} />
      <div className="scroll">
        <div className={(p === 'ios' ? 'i-card' : 'a-outline') + ' warnbox col'}>
          <b>{t.who('sunita')} · {c.tag}</b>
          <div className="amber-t">{t('alert_late', { amount: rupees(c.owes), n: c.pastDue })}</div>
          <div className="muted small">{t('alert_body')}</div>
          <div className="suggest"><b>{t('alert_suggest')}:</b> {t('alert_sugg_v', { amount: rupees(900) })}</div>
        </div>
        {w.alertDone && <div className="rulebar">{t('alert_rule', { name: t.who('sunita'), limit: rupees(w.limit) })}</div>}
      </div>
      <div className="foot" data-tour="alert-choices">
        <div className="btnrow">
          <Btn p={p} kind="tonal" onClick={() => d({ type: 'call', id: 'sunita' })}>{t('alert_call')}</Btn>
          {w.alertDone ? <div className="okbar grow"><Icon name="check" size={16} color="#0F7A45" width={3} />{t('alert_done', { amount: rupees(900) })}</div>
            : <Btn p={p} tour="alert-ask" onClick={() => d({ type: 'alert' })}>{t('alert_ask_btn', { amount: rupees(900) })}</Btn>}
        </div>
        <div className="btnrow">
          <Btn p={p} kind="tonal" onClick={() => d({ type: 'moreDays', id: 'sunita' })}>{t('alert_more')}</Btn>
          <Btn p={p} kind="tonal" onClick={() => d({ type: 'pause', id: 'sunita' })}>{c.paused ? t('resume_rem') : t('alert_stop')}</Btn>
        </div>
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
            <p>{t('appr_body', { name: t.who(r.id) + ' (' + w.cust[r.id].tag + ')', amount: rupees(r.amount) })}</p>
            <p className="bad">{t('appr_over', { owed: rupees(w.cust[r.id].owes), n: w.cust[r.id].pastDue, limit: rupees(w.limit) })}</p>
            <div className="tgrp" data-tour="appr-choices">
              <Btn p={p} kind="tonal" onClick={() => d({ type: 'decide', mode: 'yes' })}>{t('appr_yes')}</Btn>
              <Btn p={p} tour="appr-part" onClick={() => d({ type: 'decide', mode: 'part' })}>{t('appr_part')}</Btn>
              <Btn p={p} kind="text" onClick={() => d({ type: 'decide', mode: 'no' })}>{t('appr_no')}</Btn>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function Settings({ p, w, d, t }) {
  const sec = p === 'ios' ? 'i-section' : 'a-section';
  const grp = p === 'ios' ? 'i-group' : 'a-group';
  const seg = p === 'ios' ? 'i-seg' : 'a-seg';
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
          <div className="set-item">
            <div>{t('set_reminders')}</div>
            <div className={seg + ' mt'}>
              <button className={!w.autoSend ? 'on' : ''} onClick={() => d({ type: 'autoSend', value: false })}>{t('set_ask_first')}</button>
              <button className={w.autoSend ? 'on' : ''} onClick={() => d({ type: 'autoSend', value: true })}>{t('set_send_auto')}</button>
            </div>
          </div>
          <div className="set-item">
            <div>{t('set_sb_says')}</div>
            <div className={seg + ' mt'}>
              {[['full', 'sb_full'], ['amount', 'sb_amount'], ['off', 'sb_off']].map(([v, k]) => <button key={v} className={w.sbMode === v ? 'on' : ''} onClick={() => d({ type: 'sbMode', value: v })}>{t(k)}</button>)}
            </div>
          </div>
          <div className="set-item row"><div className="grow"><div>{t('set_new_limit')}</div></div><b>{rupees(3000)}</b></div>
          <div className="set-item row"><div className="grow"><div>{t('set_hours')}</div><div className="muted small">{t('set_hours_v')}</div></div></div>
        </div>
        <div className={sec}>{t('set_lang')}</div>
        <div className={grp}>
          <div className="set-item row"><div className="grow"><div>{t('app_lang')}</div><div className="muted small">{(LANGS.find((l) => l.code === t.code) || LANGS[0]).label}</div></div><Icon name="chev" size={18} /></div>
          <div className="set-item row"><div className="grow"><div>{t('set_cust_msgs')}</div><div className="muted small">{t('set_cust_msgs_v')}</div></div><Icon name="chev" size={18} /></div>
        </div>
        <div className={sec}>{t('set_plan')}</div>
        <div className={grp}>
          <div className="set-item row"><div className="grow"><div>{t('set_sb')}</div><div className="muted small">{t('set_sb_dev')}</div></div><button className="link small" onClick={() => d({ type: 'sbTest' })}>{t('sb_test_btn')}</button></div>
          <div className="set-item row"><div className="grow"><div>{t('set_qr')}</div><div className="muted small">{t('set_qr_v')}</div></div><button className="link small" onClick={() => d({ type: 'note', key: 'stk_saved' })}>{t('stk_dl')}</button></div>
          <button className="set-item row" onClick={() => d({ type: 'ob', step: 'wa' })}><div className="grow" style={{ textAlign: 'left' }}><div>{t('set_plan')}</div><div className="muted small">{t('set_plan_biz')}</div></div><Icon name="chev" size={18} /></button>
        </div>
      </div>
    </>
  );
}

// Raju has a keypad phone, so Ramesh records the credit for him. In the story this plays by itself:
// Ramesh types 150, picks 5 Feb in the phone's own date picker, and saves; Raju gets an SMS.
const ON_BEHALF_TIMES = [550, 800, 1300, 1900, 2700, 3400, 3650, 4200, 4450];
const RAJU_DATE = RAJU_ENTRY.date;
const RAJU_AMT = String(RAJU_ENTRY.amount);

function AddCredit({ p, w, d, t }) {
  const r = w.cust.raju;
  const auto = w.auto === 'onBehalf' && !w.rajuSaved;
  const ph = usePhases(ON_BEHALF_TIMES, 'mob:' + (w.stamp || 0), auto);
  const [pick, setPick] = useState(null);
  const [date, setDate] = useState(null);
  useEffect(() => {
    if (auto && ph === ON_BEHALF_TIMES.length) d({ type: 'saveRaju', date: RAJU_DATE });
  }, [auto, ph]); // eslint-disable-line react-hooks/exhaustive-deps

  let amount = RAJU_AMT; let shown = w.rajuSaved ? r.due : date; let pickerVal = pick;
  if (auto) {
    amount = RAJU_AMT.slice(0, Math.min(RAJU_AMT.length, ph));
    pickerVal = ph >= 4 && ph < 7 ? (ph >= 5 ? RAJU_DATE : w.day) : null;
    shown = ph >= 7 ? RAJU_DATE : null;
  }
  const grp = p === 'ios' ? 'i-group' : 'a-group';
  return (
    <>
      <Top p={p} title={t('add_credit')} sub={w.flashback ? t('earlier_at', { time: w.flashback + ' pm' }) + ' · ' + t('add_for') : t('add_for')} back={t('today')} onBack={() => d({ type: 'shop', screen: 'today' })} />
      <div className="scroll">
        <div className={grp}>
          <div className="set-item row"><span className="muted grow">{t('customer')}</span><b>{t.who('raju')} · {t('dev_keypad')}</b></div>
          <div className={'set-item row' + (auto && ph < 2 ? ' focus' : '')}><span className="muted grow">{t('amount')}</span><b className="big-inline">₹{amount}{auto && ph < 2 && <span className="caret" />}</b></div>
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
