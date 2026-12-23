import React, { useEffect, useRef, useState } from 'react';
import { Icon, Avatar, Toast } from '../components/Frames.jsx';
import { WebHostItems } from '../components/Host.jsx';
import usePhases from '../components/usePhases.js';
import OnboardChat from './OnboardChat.jsx';
import { rupees, LANGS } from '../i18n/index.js';
import { totals, weeks, forecast, RAJU_ENTRY, canRemind } from '../world.js';
import { planItems, statusLine, owingSorted, historyLine, initial, LETTER_COLORS, Checkout, EditLog, reminderLine } from './Shared.jsx';

function nextStep(w, t, c) {
  if (c.owes <= 0) return t('w_nothing');
  const l = planItems(w, t).all[c.id];
  return l ? l.action : t('w_wait');
}
const REC_CLASS = { rec_late2: 'warn', rec_visits: 'warn', rec_new: 'neutral' };
function recordChip(t, c) {
  if (c.late > 0) return <span className="wchip bad">{t('days_overdue', { n: c.late })}</span>;
  return <span className={'wchip ' + (REC_CLASS[c.record] || 'good')}>{t(c.record)}</span>;
}

function CustomerTable({ w, d, t, rows }) {
  return (
    <table className="wt">
      <thead><tr>
        <th scope="col" style={{ width: '24%' }}>{t('th_customer')}</th>
        <th scope="col" style={{ width: '12%', textAlign: 'right' }}>{t('th_owes')}</th>
        <th scope="col" style={{ width: '14%' }}>{t('th_promised')}</th>
        <th scope="col" style={{ width: '20%' }}>{t('th_record')}</th>
        <th scope="col" style={{ width: '30%' }}>{t('th_next')}</th>
      </tr></thead>
      <tbody>
        {rows.map((c) => (
          <tr key={c.id} onClick={() => d({ type: 'shop', screen: 'customer', cust: c.id })} className={w.shopCust === c.id && w.shop === 'customer' ? 'sel' : ''}>
            <th scope="row"><button className="wlink">{t.who(c.id)} · {c.tag}</button></th>
            <td style={{ textAlign: 'right' }}><b>{rupees(c.owes)}</b></td>
            <td>{t.date(c.due)}</td>
            <td>{recordChip(t, c)}</td>
            <td>{nextStep(w, t, c)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// Record credit for a customer without a smartphone. The date field is the browser's own date picker.
const WEB_TIMES = [550, 800, 1050, 1750, 2450, 2700];

function WebAdd({ w, d, t }) {
  const r = w.cust.raju;
  const auto = w.auto === 'onBehalf' && !w.rajuSaved;
  const ph = usePhases(WEB_TIMES, 'web:' + (w.stamp || 0), auto);
  const [date, setDate] = useState(RAJU_ENTRY.date);
  const dateRef = useRef(null);
  useEffect(() => {
    if (auto && ph === WEB_TIMES.length) d({ type: 'saveRaju', date: RAJU_ENTRY.date });
  }, [auto, ph]); // eslint-disable-line react-hooks/exhaustive-deps
  const full = String(RAJU_ENTRY.amount);
  const amount = auto ? full.slice(0, Math.min(full.length, ph)) : full;
  const dateVal = w.rajuSaved ? r.due : auto ? (ph >= 4 ? RAJU_ENTRY.date : '') : date;
  return (
    <div className="wpanel wadd">
      <div className="wadd-head"><Icon name="plus" size={18} /><b>{t('w_add')}</b><span className="muted small">{t('add_for')}</span></div>
      <div className="wadd-row">
        <label><span>{t('customer')}</span>
          <select value="raju" disabled><option value="raju">{t.who('raju')} · {t('dev_keypad')}</option></select>
        </label>
        <label><span>{t('amount')}</span>
          <input readOnly value={'₹' + amount} className={auto && ph < 2 ? 'focus' : ''} />
        </label>
        <label><span>{t('pay_by')}</span>
          <span className={'wdate' + (auto && ph === 4 ? ' focus' : '') + (w.rajuSaved || auto ? ' off' : '')}>
            <button type="button" disabled={w.rajuSaved || auto} onClick={() => { try { dateRef.current.showPicker(); } catch { dateRef.current.focus(); } }}>
              {dateVal ? t.dateYear(dateVal) : t('choose_date')}<Icon name="calendar" size={16} />
            </button>
            <input ref={dateRef} type="date" tabIndex={-1} aria-hidden="true" min={w.day} max="2027-03-31" value={dateVal} onChange={(e) => setDate(e.target.value)} />
          </span>
        </label>
        {w.rajuSaved
          ? <span className="good small wadd-ok"><Icon name="check" size={16} color="#0F7A45" width={3} />{t('saved_sms', { name: t.who('raju') })}</span>
          : <button className={'wbtn' + (auto && ph === 5 ? ' press' : '')} onClick={() => d({ type: 'saveRaju', date: dateVal || RAJU_ENTRY.date })}>{t('save_sms')}</button>}
      </div>
      <div className="muted small">{t('add_sms_note', { name: t.who('raju') })}</div>
    </div>
  );
}

function Overview({ w, d, t }) {
  const T = totals(w);
  const max = Math.max(...Object.values(T.buckets), 1);
  const W = weeks(w);
  const wmax = Math.max(1, ...W.map((k) => Math.max(k.given, k.back)));
  const bucket = (key, label, color) => (
    <div className="wbucket"><div className="row-between"><span>{label}</span><b>{rupees(T.buckets[key])}</b></div>
      <div className="wbar"><div style={{ width: (T.buckets[key] / max) * 100 + '%', background: color }} /></div></div>
  );
  return (
    <>
      {w.shop === 'alert' && (
        <div className="wbanner bad"><Icon name="warn" size={20} color="#B3261E" />
          <div className="grow"><b>{t('needs_attention')}: {t.who('sunita')} · {w.cust.sunita.tag}</b> · {t('alert_late', { amount: rupees(w.cust.sunita.owes), n: w.cust.sunita.pastDue })}<div className="small">{t('alert_body')} <b>{t('alert_suggest')}:</b> {t('alert_sugg_v', { amount: rupees(900) })}</div>
            {w.alertDone && <div className="small" style={{ marginTop: 4 }}>{t('alert_rule', { name: t.who('sunita'), limit: rupees(w.limit) })}</div>}</div>
          <div className="btnrow wrap" data-tour="alert-choices">
            <button className="wbtn ghost" onClick={() => d({ type: 'call', id: 'sunita' })}>{t('alert_call')}</button>
            {w.alertDone ? <span className="good small">{t('alert_done', { amount: rupees(900) })}</span> : <button className="wbtn" data-tour="alert-ask" onClick={() => d({ type: 'alert' })}>{t('alert_ask_btn', { amount: rupees(900) })}</button>}
            <button className="wbtn ghost" onClick={() => d({ type: 'moreDays', id: 'sunita' })}>{t('alert_more')}</button>
            <button className="wbtn ghost bad" onClick={() => d({ type: 'pause', id: 'sunita' })}>{t('alert_stop')}</button>
          </div>
        </div>
      )}
      {w.shop === 'addCredit' && <WebAdd w={w} d={d} t={t} />}
      <div className="wkpis">
        <div className="wkpi"><div className="muted small">{t('w_owed')}</div><b>{rupees(T.total)}</b><div className="muted small">{t('n_customers', { n: T.owing.length })}</div></div>
        <div className="wkpi"><div className="muted small">{t('w_overdue')}</div><b className="bad">{rupees(T.overdueSum)}</b><div className="muted small">{t('n_customers', { n: T.overdue.length })}</div></div>
        <div className="wkpi"><div className="muted small">{t('w_collected')}</div><b className="good">{rupees(T.paidSince)}</b><div className="muted small">{t('w_n_payments', { n: T.paidCount })}</div></div>
        <div className="wkpi"><div className="muted small">{t('w_due7')}</div><b>{rupees(T.due7)}</b><div className="muted small">{t('as_of', { date: t.date(w.day) })}</div></div>
      </div>
      <div className="wrow">
        <div className="wpanel grow3">
          <div className="row-between"><h3>{t('w_chart')}</h3><span className="small muted"><i className="lg brown" /> {t('w_given')} <i className="lg navy" /> {t('w_coll')}</span></div>
          <div className="wchart" role="img" aria-label={t('w_chart')}>
            {W.map((k) => <div key={k.end} className="wweek" title={t.date(k.start) + '–' + t.date(k.end) + ': ' + rupees(k.given) + ' / ' + rupees(k.back)}><div style={{ height: Math.round((k.given / wmax) * 104) }} className="brown" /><div style={{ height: Math.round((k.back / wmax) * 104) }} className="navy" /></div>)}
          </div>
          <div className="row-between small muted"><span>{t.date(W[0].start)}</span><span>{t('w_weeks')}</span><span>{t.date(W[W.length - 1].end)}</span></div>
        </div>
        <div className="wpanel grow2">
          <h3>{t('w_late_t')}</h3>
          {bucket('notdue', t('w_notdue'), '#072654')}
          {bucket('b1', t('w_1_15'), '#C9A27E')}
          {bucket('b2', t('w_16_30'), '#B86B2E')}
          {bucket('b3', t('w_30'), '#B3261E')}
        </div>
      </div>
      <Forecast w={w} t={t} />
      <div className="wpanel flush">
        <div className="row-between pad"><h3>{t('w_table_t')}</h3>
          {w.planApproved ? <span className="good small">{t('plan_approved', { n: planItems(w, t).remind })}</span> : <button className="wlink strong" data-tour="see-plan" onClick={() => d({ type: 'shop', screen: 'plan' })}>{t('see_todays_plan')} →</button>}
        </div>
        <CustomerTable w={w} d={d} t={t} rows={owingSorted(w)} />
      </div>
    </>
  );
}

// Settlement forecast: money likely to come in each day this week, from each customer's track record.
function Forecast({ w, t }) {
  const F = forecast(w);
  const max = Math.max(1, ...F.days.map((x) => x.amount));
  return (
    <div className="wpanel">
      <div className="row-between"><h3>{t('fc_title')}</h3><span className="small"><b>{t('fc_total', { amount: rupees(F.likely), due: rupees(F.due) })}</b></span></div>
      <div className="wfc" role="img" aria-label={t('fc_title')}>
        {F.days.map((x) => (
          <div key={x.date} className="wfc-day">
            <span className="small">{x.amount ? rupees(x.amount) : '—'}</span>
            <div className="wfc-bar"><div style={{ height: Math.round((x.amount / max) * 56) }} /></div>
            <span className="small muted">{t.date(x.date)}</span>
          </div>
        ))}
      </div>
      <div className="small muted">{t('fc_note')}</div>
    </div>
  );
}

const TIMES = ['tm_10am', 'tm_11am', 'tm_6pm', 'tm_7pm'];
function Plan({ w, d, t }) {
  const { items, others, remind, wait } = planItems(w, t);
  const [editing, setEditing] = useState(false);
  return (
    <div className="wpanel">
      <div className="row-between"><h3>{t('ai_plan')} · {t('plan_sub', { date: t.date(w.day), n: items.length })} · {t('pc_remind', { n: remind })} · {t('pc_wait', { n: wait })}</h3>
        <div className="btnrow" data-tour="plan-choices">
          {editing ? <button className="wbtn" onClick={() => setEditing(false)}>{t('edit_done')}</button> : <>
            {!w.planApproved && <button className="wbtn ghost" onClick={() => setEditing(true)}>{t('edit')}</button>}
            {w.planApproved ? <span className="good small">{t('plan_approved', { n: remind })}</span> : <button className="wbtn" data-tour="approve-plan" onClick={() => d({ type: 'approvePlan' })}>{t('approve_plan')}</button>}
          </>}
        </div></div>
      <div className="wplan">
        {items.length === 0 && <div className="small muted">{t('plan_none')}</div>}
        {items.map((it) => (
          <div key={it.id} className="wplan-item">
            <Avatar letter={initial(t, it.id)} color={LETTER_COLORS[it.id]} size={38} />
            <div className="grow"><div className="row-between"><b>{t.who(it.id)}</b><b>{rupees(it.amount)}</b></div>
              <div className={'plan-act ' + it.tone}>{it.action}</div><div className="small muted">{t('why')} {it.why}</div>
              {it.edited && <div className="edited-tag">{t('edited_you')}</div>}
              {editing && (
                <div className="plan-edit">
                  <div className="i-seg" role="group" aria-label={t.who(it.id)}>
                    <button className={it.act === 'remind' ? 'on' : ''} onClick={() => d({ type: 'planEdit', id: it.id, edit: { act: 'remind', time: it.time || 'tm_10am' } })}>{t('act_remind')}</button>
                    <button className={it.act === 'wait' ? 'on' : ''} onClick={() => d({ type: 'planEdit', id: it.id, edit: { act: 'wait' } })}>{t('act_wait')}</button>
                  </div>
                  {it.act === 'remind' && <div className="time-chips">{TIMES.map((tm) => <button key={tm} className={it.time === tm ? 'on' : ''} onClick={() => d({ type: 'planEdit', id: it.id, edit: { act: 'remind', time: tm } })}>{t(tm)}</button>)}</div>}
                </div>
              )}</div>
          </div>
        ))}
      </div>
      {others > 0 && <div className="small muted">{t('others_nothing', { n: others })}</div>}
      {editing && <div className="small muted">{t('edit_note')}</div>}
    </div>
  );
}

function CustomerPage({ w, d, t }) {
  const c = w.cust[w.shopCust] || w.cust.sunita;
  return (
    <div className="wrow">
      <div className="wpanel flush wide"><CustomerTable w={w} d={d} t={t} rows={owingSorted(w)} /></div>
      <div className="wpanel side">
        <div className="row"><Avatar letter={initial(t, c.id)} color={LETTER_COLORS[c.id]} size={44} /><div><h3 style={{ margin: 0 }}>{t.who(c.id)} · {c.tag}</h3><div className="small muted">{statusLine(t, c)}</div></div></div>
        <div className="muted small" style={{ marginTop: 12 }}>{t('owes_you')}</div><div className="big-amt">{rupees(c.owes)}</div>
        <div className="small rem-line">{reminderLine(t, w, c)}</div>
        {w.learned && c.id === 'sunita' && <div className="learned"><Icon name="spark" size={16} color="#0F7A45" />{t('learned')}</div>}
        <div className="small muted" style={{ marginTop: 10 }}>{t('history')}</div>
        {c.history.slice(0, 4).map((h, i) => <div key={i} className="hist"><span className={'dot ' + (h.amount < 0 ? 'g' : '')} /><span className="grow">{historyLine(t, h, c.id)}</span><span>{h.amount > 0 ? '+' : '−'}{rupees(Math.abs(h.amount))}</span></div>)}
        <div className="small muted" style={{ marginTop: 10 }}>{t('lg_title')}</div>
        <EditLog t={t} c={c} n={3} />
        {c.owes <= 0 ? <div className="good small" style={{ marginTop: 12 }}>✓ {t('paid_up')}</div> : <div className="btnrow wrap" style={{ marginTop: 12 }}>
          {!c.stopped && (() => { const r = canRemind(w, c); return r.ok
            ? <button className="wbtn" onClick={() => d({ type: 'remind', id: c.id })}>{t('send_reminder')}</button>
            : <button className="wbtn blocked" disabled>{t(r.key, { name: t.who(c.id), date: r.date ? t.date(r.date) : '' })}</button>; })()}
          <button className="wbtn ghost" onClick={() => d({ type: 'call', id: c.id })}>{t('call')}</button>
          <button className="wbtn ghost" onClick={() => d({ type: 'cash', id: c.id })}>{t('record_cash')}</button>
          {!c.stopped && <button className="wbtn ghost bad" onClick={() => d({ type: 'pause', id: c.id })}>{c.paused ? t('resume_rem') : t('stop_rem')}</button>}
        </div>}
      </div>
    </div>
  );
}

function Rules({ w, d, t }) {
  return (
    <div className="wrow">
      <div className="wpanel grow3">
        <h3>{t('set_rules')}</h3>
        <div className="wset"><div>{t('set_limit')}</div><div className="slider-row"><input type="range" min="0" max="3000" step="100" value={w.limit} aria-label={t('set_limit')} onChange={(e) => d({ type: 'limit', value: Number(e.target.value) })} /><b>{rupees(w.limit)}</b></div></div>
        <div className="wset"><div>{t('set_reminders')}</div><div className="i-seg mt">
          <button className={!w.autoSend ? 'on' : ''} onClick={() => d({ type: 'autoSend', value: false })}>{t('set_ask_first')}</button>
          <button className={w.autoSend ? 'on' : ''} onClick={() => d({ type: 'autoSend', value: true })}>{t('set_send_auto')}</button></div></div>
        <div className="wset"><div>{t('set_sb_says')}</div><div className="i-seg mt">
          {[['full', 'sb_full'], ['amount', 'sb_amount'], ['off', 'sb_off']].map(([v, k]) => <button key={v} className={w.sbMode === v ? 'on' : ''} onClick={() => d({ type: 'sbMode', value: v })}>{t(k)}</button>)}</div></div>
        <div className="wset row"><div className="grow">{t('set_new_limit')}</div><b>{rupees(3000)}</b></div>
        <div className="wset row"><div className="grow"><div>{t('set_hours')}</div><div className="small muted">{t('set_hours_v')}</div></div></div>
      </div>
      <div className="wpanel grow2">
        <h3>{t('set_plan')}</h3>
        <div className="small">{t('set_plan_biz')}</div>
        <button className="wlink strong" style={{ marginTop: 8 }} onClick={() => d({ type: 'ob', step: 'wa' })}>{t('ob_wa_t')} →</button>
        <h3 style={{ marginTop: 18 }}>{t('set_sb')}</h3>
        <div className="small">{t('set_sb_dev')} · <button className="wlink" onClick={() => d({ type: 'sbTest' })}>{t('sb_test_btn')}</button></div>
        <h3 style={{ marginTop: 18 }}>{t('set_qr')}</h3>
        <div className="small"><button className="wlink" onClick={() => d({ type: 'note', key: 'stk_saved' })}>{t('stk_dl')}</button></div>
        <h3 style={{ marginTop: 18 }}>{t('set_cust_msgs')}</h3>
        <div className="small">{t('set_cust_msgs_v')}</div>
      </div>
    </div>
  );
}


export default function WebApp({ w, d, t, setLang }) {
  const s = w.shop;
  const page = s === 'onboard' ? 'onboard' : s === 'checkout' ? 'checkout' : s === 'plan' ? 'plan' : s === 'settings' ? 'settings' : s === 'customer' ? 'customer' : s === 'customers' ? 'customers' : 'today';
  const nav = [['today', 'w_overview', 'chart'], ['customers', 'customers', 'users'], ['plan', 'ai_plan', 'spark'], ['settings', 'w_rules', 'gear']];
  let body;
  if (page === 'onboard') body = <div className="web-chat"><OnboardChat p="web" w={w} d={d} t={t} setLang={setLang} /></div>;
  else if (page === 'checkout') body = <div className="wco"><Checkout w={w} d={d} t={t} /></div>;
  else if (page === 'plan') body = <Plan w={w} d={d} t={t} />;
  else if (page === 'settings') body = <Rules w={w} d={d} t={t} />;
  else if (page === 'customer' || page === 'customers') body = <CustomerPage w={w} d={d} t={t} />;
  else body = <Overview w={w} d={d} t={t} />;
  return (
    <div className="webapp" lang={t.code}>
      {page !== 'checkout' && (
        <nav className="wside" aria-label="Dashboard">
          <div className="wbrand">Razorpay <span>{t('host_dash')}</span></div>
          <div className="wshop">{t('shop')}</div>
          <WebHostItems t={t} d={d} />
          <div className="wgroup"><Icon name="book" size={18} />UdhaarPay</div>
          {nav.map(([id, label, icon]) => (
            <button key={id} className={'wsub' + ((page === id || (id === 'customers' && page === 'customer')) ? ' on' : '')} onClick={() => d({ type: 'shop', screen: id })}><Icon name={icon} size={16} />{t(label)}</button>
          ))}
        </nav>
      )}
      <div className="wmain">{body}</div>
      {w.request && s === 'approval' && (
        <div className="wmodal-wrap"><div className="wmodal" role="dialog" aria-label={t('appr_title')}>
          <h3>{t('appr_title')}</h3>
          <p>{t('appr_body', { name: t.who(w.request.id) + ' (' + w.cust[w.request.id].tag + ')', amount: rupees(w.request.amount) })}</p>
          <p className="bad">{t('appr_over', { owed: rupees(w.cust[w.request.id].owes), n: w.cust[w.request.id].pastDue, limit: rupees(w.limit) })}</p>
          <div className="btnrow" data-tour="appr-choices">
            <button className="wbtn ghost" onClick={() => d({ type: 'decide', mode: 'yes' })}>{t('appr_yes')}</button>
            <button className="wbtn" data-tour="appr-part" onClick={() => d({ type: 'decide', mode: 'part' })}>{t('appr_part')}</button>
            <button className="wbtn ghost" onClick={() => d({ type: 'decide', mode: 'no' })}>{t('appr_no')}</button>
          </div>
        </div></div>
      )}
      <Toast toast={w.toast} t={t} style={{ position: 'absolute', bottom: 18, left: '50%', transform: 'translateX(-50%)' }} />
    </div>
  );
}
