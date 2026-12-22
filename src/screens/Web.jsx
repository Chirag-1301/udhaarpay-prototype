import React from 'react';
import { Icon, Avatar, Toast } from '../components/Frames.jsx';
import { rupees, LANGS } from '../i18n/index.js';
import { totals } from '../world.js';
import { planItems, statusLine, owingSorted, historyLine, initial, LETTER_COLORS, Checkout } from './Shared.jsx';

const WEEKS = [[62, 48], [70, 55], [58, 66], [76, 60], [66, 74], [72, 80], [64, 88], [80, 104]];

function nextStep(w, t, c) {
  if (c.owes <= 0) return t('w_nothing');
  const { items } = planItems(w, t);
  const it = items.find((i) => i.id === c.id);
  if (it) return it.action;
  if (c.late > 30) return t('w_call');
  if (c.late > 0) return t('alert_ask', { amount: rupees(Math.round(c.owes / 2 / 10) * 10) });
  return t('w_wait');
}
function recordChip(t, c) {
  if (c.record === 'days') return <span className="wchip bad">{t('days_overdue', { n: c.late })}</span>;
  const cls = c.record === 'rec_late2' ? 'warn' : c.record === 'rec_new' ? 'neutral' : 'good';
  return <span className={'wchip ' + cls}>{t(c.record)}</span>;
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

function Overview({ w, d, t }) {
  const T = totals(w);
  const max = Math.max(...Object.values(T.buckets), 1);
  const bucket = (key, label, color) => (
    <div className="wbucket"><div className="row-between"><span>{label}</span><b>{rupees(T.buckets[key])}</b></div>
      <div className="wbar"><div style={{ width: (T.buckets[key] / max) * 100 + '%', background: color }} /></div></div>
  );
  return (
    <>
      {w.shop === 'alert' && (
        <div className="wbanner bad"><Icon name="warn" size={20} color="#B3261E" />
          <div className="grow"><b>{t('alert_title', { name: t.who('sunita') })}</b> · {t('alert_body', { amount: rupees(w.cust.sunita.owes) })}<div className="small">{t('alert_suggest')}: {t('alert_ask', { amount: rupees(900) })}. {t('why')} {t('alert_why')}</div></div>
          {w.alertDone ? <span className="good small">{t('alert_done', { amount: rupees(900) })}</span> : <button className="wbtn" onClick={() => d({ type: 'alert' })}>{t('alert_send')}</button>}
        </div>
      )}
      {w.shop === 'addCredit' && (
        <div className="wbanner"><Icon name="plus" size={20} />
          <div className="grow"><b>{t('w_add')}</b> · {t.who('raju')} · ₹150 · {t('pay_by')} {t.date(w.cust.raju.due)}</div>
          {w.rajuSaved ? <span className="good small">{t('saved_sms', { name: t.who('raju') })}</span> : <button className="wbtn" onClick={() => d({ type: 'saveRaju' })}>{t('save_sms')}</button>}
        </div>
      )}
      <div className="wkpis">
        <div className="wkpi"><div className="muted small">{t('w_owed')}</div><b>{rupees(T.total)}</b><div className="muted small">{t('n_customers', { n: T.owing.length })}</div></div>
        <div className="wkpi"><div className="muted small">{t('w_overdue')}</div><b className="bad">{rupees(T.overdueSum)}</b><div className="muted small">{t('n_customers', { n: T.overdue.length })}</div></div>
        <div className="wkpi"><div className="muted small">{t('w_collected')}</div><b>₹22,480</b><div className="good small">{t('w_more_dec')}</div></div>
        <div className="wkpi"><div className="muted small">{t('w_kept')}</div><b>78%</b><div className="muted small">{t('w_of_due')}</div></div>
      </div>
      <div className="wrow">
        <div className="wpanel grow3">
          <div className="row-between"><h3>{t('w_chart')}</h3><span className="small muted"><i className="lg brown" /> {t('w_given')} <i className="lg navy" /> {t('w_coll')}</span></div>
          <div className="wchart" role="img" aria-label={t('w_chart')}>
            {WEEKS.map(([g, c], i) => <div key={i} className="wweek"><div style={{ height: g }} className="brown" /><div style={{ height: c }} className="navy" /></div>)}
          </div>
          <div className="row-between small muted"><span>{t.date('2026-12-09')}</span><span>{t('w_rem_start')}</span><span>{t.date('2027-01-27')}</span></div>
        </div>
        <div className="wpanel grow2">
          <h3>{t('w_late_t')}</h3>
          {bucket('notdue', t('w_notdue'), '#072654')}
          {bucket('b1', t('w_1_15'), '#C9A27E')}
          {bucket('b2', t('w_16_30'), '#B86B2E')}
          {bucket('b3', t('w_30'), '#B3261E')}
          <div className="small muted" style={{ marginTop: 8 }}>{t('w_after')}</div>
        </div>
      </div>
      <div className="wpanel flush">
        <div className="row-between pad"><h3>{t('w_table_t')}</h3>
          {w.planApproved ? <span className="good small">{t('plan_approved')}</span> : <button className="wlink strong" onClick={() => d({ type: 'approvePlan' })}>{t('w_approve_all', { n: planItems(w, t).items.length })} →</button>}
        </div>
        <CustomerTable w={w} d={d} t={t} rows={owingSorted(w).slice(0, 6)} />
      </div>
    </>
  );
}

function Plan({ w, d, t }) {
  const { items, others } = planItems(w, t);
  return (
    <div className="wpanel">
      <div className="row-between"><h3>{t('ai_plan')} · {t('plan_sub', { date: t.date(w.day), n: items.length })}</h3>
        {w.planApproved ? <span className="good small">{t('plan_approved')}</span> : <button className="wbtn" onClick={() => d({ type: 'approvePlan' })}>{t('approve_plan')}</button>}</div>
      <div className="wplan">
        {items.map((it) => (
          <div key={it.id} className="wplan-item">
            <Avatar letter={initial(t, it.id)} color={LETTER_COLORS[it.id]} size={38} />
            <div className="grow"><div className="row-between"><b>{t.who(it.id)}</b><b>{rupees(it.amount)}</b></div>
              <div className={'plan-act ' + it.tone}>{it.action}</div><div className="small muted">{t('why')} {it.why}</div></div>
          </div>
        ))}
      </div>
      {others > 0 && <div className="small muted">{t('others_nothing', { n: others })}</div>}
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
        {w.learned && c.id === 'sunita' && <div className="learned"><Icon name="spark" size={16} color="#0F7A45" />{t('learned', { name: t.who('sunita') })}</div>}
        <div className="small muted" style={{ marginTop: 10 }}>{t('history')}</div>
        {c.history.slice(0, 4).map((h, i) => <div key={i} className="hist"><span className={'dot ' + (h.kind === 'paid' ? 'g' : '')} /><span className="grow">{historyLine(t, h)}</span><span>{h.amount > 0 ? '+' : '−'}{rupees(Math.abs(h.amount))}</span></div>)}
        <div className="btnrow wrap" style={{ marginTop: 12 }}>
          <button className="wbtn" onClick={() => d({ type: 'remind', id: c.id })}>{t('send_reminder')}</button>
          <button className="wbtn ghost" onClick={() => d({ type: 'cash', id: c.id })}>{t('record_cash')}</button>
          <button className="wbtn ghost bad" onClick={() => d({ type: 'pause', id: c.id })}>{c.paused ? t('resume_rem') : t('stop_rem')}</button>
        </div>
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
        <div className="wset row"><div className="grow"><div>{t('set_auto')}</div><div className="small muted">{w.autoSend ? t('set_auto_on') : t('set_auto_off')}</div></div><button role="switch" aria-checked={w.autoSend} aria-label={t('set_auto')} className={'i-switch' + (w.autoSend ? ' on' : '')} onClick={() => d({ type: 'autoSend' })}><span /></button></div>
        <div className="wset row"><div className="grow"><div>{t('set_hours')}</div><div className="small muted">{t('set_hours_v')}</div></div></div>
      </div>
      <div className="wpanel grow2">
        <h3>{t('set_plan')}</h3>
        <div className="small">{w.waMode === 'regular' ? t('set_plan_reg') : t('set_plan_biz')}</div>
        <button className="wlink strong" style={{ marginTop: 8 }} onClick={() => d({ type: 'ob', step: 'wa' })}>{t('ob_wa_t')} →</button>
        <h3 style={{ marginTop: 18 }}>{t('set_sb')}</h3>
        <div className="small">{t('set_sb_announce')} · {t('set_sb_dev')}</div>
        <h3 style={{ marginTop: 18 }}>{t('set_cust_msgs')}</h3>
        <div className="small">{t('set_cust_msgs_v')}</div>
      </div>
    </div>
  );
}

function Onboard({ w, d, t, setLang }) {
  const s = w.obStep;
  const reg = w.waMode === 'regular';
  return (
    <div className="wpanel wob">
      <div className="small muted">{t('w_onboard')}</div>
      {s === 'lang' && (<>
        <h3>{t('ob_lang_t')}</h3><div className="small muted">{t('ob_lang_note')}</div>
        <div className="wlangs">{LANGS.map((l) => <button key={l.code} lang={l.code} className={'wlang' + (t.code === l.code ? ' on' : '')} onClick={() => setLang(l.code)}>{l.label}</button>)}</div>
        <button className="wbtn" onClick={() => d({ type: 'ob', step: 'wa' })}>{t('continue')}</button>
      </>)}
      {(s === 'wa' || s === 'conn' || s === 'reg') && (<>
        <h3>{t('ob_wa_t')}</h3><div className="small muted">{t('ob_wa_s')}</div>
        <div className="wrow">
          <button className={'wa-choice' + (s === 'conn' ? ' on' : '')} onClick={() => d({ type: 'ob', step: 'conn', mode: 'business' })}>
            <div className="row"><span className="wab">B</span><b className="grow">{t('wa_business')}</b><span className="tag good">{t('free')}</span></div>
            <div className="muted small">{t('ob_biz_d')}</div>
          </button>
          <button className={'wa-choice' + (s === 'reg' ? ' on' : '')} onClick={() => d({ type: 'ob', step: 'reg', mode: 'regular' })}>
            <div className="row"><span className="wab reg"><Icon name="chat" size={16} color="#fff" /></span><b className="grow">{t('wa_regular')}</b><span className="tag blue">{t('per_month')}</span></div>
            <div className="muted small">{t('ob_reg_d')}</div>
          </button>
        </div>
        {s === 'conn' && <div className="wsteps">{[1, 2, 3].map((i) => <div key={i}><span className="num">{i}</span>{t('ob_conn_' + i)}</div>)}<div className="small muted">{t('ob_conn_13')}</div><button className="wbtn" onClick={() => d({ type: 'ob', step: 'plan', mode: 'business' })}>{t('ob_conn_btn')}</button></div>}
        {s === 'reg' && <div className="wsteps"><div>{t('ob_reg_s')}</div><div><b>₹49</b> · {t('first_month_free')} · {t('ob_reg_cost')}</div><button className="wbtn" onClick={() => d({ type: 'ob', step: 'plan', mode: 'regular' })}>{t('ob_reg_btn')}</button></div>}
        {s === 'wa' && <div className="tipbox"><b>{t('tip')}</b> {t('ob_tip')}</div>}
      </>)}
      {(s === 'plan' || s === 'qr') && (<>
        <h3>{t('ob_plan_t')}</h3>
        <table className="wt"><tbody>
          {[['pl_book', 'included'], ['pl_sb', 'included'], ['pl_sms', 'included']].map(([a]) => <tr key={a}><th scope="row">{t(a)}</th><td className="good" style={{ textAlign: 'right' }}>{t('included')}</td></tr>)}
          <tr><th scope="row">{t('wa_reminders')} · {reg ? t('pl_wa_reg') : t('pl_wa_biz')}</th><td style={{ textAlign: 'right' }}><b>{reg ? t('per_month') : t('free')}</b></td></tr>
        </tbody></table>
        {reg && <div className="small muted">{t('pl_biz_note')}</div>}
        <button className="wbtn" onClick={() => d({ type: 'obDone' })}>{reg ? t('setup_autopay') : t('ob_start')}</button>
      </>)}
    </div>
  );
}

export default function WebApp({ w, d, t, setLang }) {
  const s = w.shop;
  const page = s === 'onboard' ? 'onboard' : s === 'checkout' ? 'checkout' : s === 'plan' ? 'plan' : s === 'settings' ? 'settings' : s === 'customer' ? 'customer' : s === 'customers' ? 'customers' : 'today';
  const nav = [['today', 'w_overview', 'chart'], ['customers', 'customers', 'users'], ['plan', 'ai_plan', 'spark'], ['settings', 'w_rules', 'gear']];
  let body;
  if (page === 'onboard') body = <Onboard w={w} d={d} t={t} setLang={setLang} />;
  else if (page === 'checkout') body = <div className="wco"><Checkout w={w} d={d} t={t} /></div>;
  else if (page === 'plan') body = <Plan w={w} d={d} t={t} />;
  else if (page === 'settings') body = <Rules w={w} d={d} t={t} />;
  else if (page === 'customer' || page === 'customers') body = <CustomerPage w={w} d={d} t={t} />;
  else body = <Overview w={w} d={d} t={t} />;
  return (
    <div className="webapp" lang={t.code}>
      {page !== 'checkout' && (
        <nav className="wside" aria-label="Dashboard">
          <div className="wshop">{t('shop')}</div>
          {nav.map(([id, label, icon]) => (
            <button key={id} className={(page === id || (id === 'customers' && page === 'customer')) ? 'on' : ''} onClick={() => d({ type: 'shop', screen: id })}><Icon name={icon} size={18} />{t(label)}</button>
          ))}
        </nav>
      )}
      <div className="wmain">{body}</div>
      {w.request && s === 'approval' && (
        <div className="wmodal-wrap"><div className="wmodal" role="dialog" aria-label={t('appr_title')}>
          <h3>{t('appr_title')}</h3>
          <p>{t('appr_body', { name: t.who(w.request.id), amount: rupees(w.request.amount) })}</p>
          <p className="bad">{t('appr_over', { owed: rupees(w.cust[w.request.id].owes), limit: rupees(w.limit) })}</p>
          <div className="btnrow">
            <button className="wbtn" onClick={() => d({ type: 'decide', mode: 'yes' })}>{t('appr_yes', { amount: rupees(w.request.amount) })}</button>
            <button className="wbtn ghost" onClick={() => d({ type: 'decide', mode: 'part' })}>{t('appr_part', { part: rupees(200) })}</button>
            <button className="wbtn ghost" onClick={() => d({ type: 'decide', mode: 'no' })}>{t('appr_no')}</button>
          </div>
        </div></div>
      )}
      <Toast toast={w.toast} t={t} style={{ position: 'absolute', bottom: 18, left: '50%', transform: 'translateX(-50%)' }} />
    </div>
  );
}
