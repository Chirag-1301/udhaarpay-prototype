import React from 'react';
import { Icon, Avatar, Toast } from '../components/Frames.jsx';
import { rupees, LANGS } from '../i18n/index.js';
import { totals } from '../world.js';
import { planItems, statusLine, owingSorted, historyLine, initial, LETTER_COLORS, Checkout } from './Shared.jsx';
import { QrArt } from './Buyer.jsx';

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
  const paidToday = Object.values(w.cust).reduce((s, c) => s + c.history.filter((h) => h.kind === 'paid' && h.date === w.day).reduce((a, h) => a - h.amount, 0), 0);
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
              <span className={'dot ' + (h.kind === 'paid' ? 'g' : '')} />
              <span className="grow">{historyLine(t, h)}</span>
              <span className={h.kind === 'paid' ? 'good' : ''}>{h.amount > 0 ? '+' : '−'}{rupees(Math.abs(h.amount))}</span>
            </div>
          ))}
          {c.history.length === 0 && <div className="empty">—</div>}
        </div>
      </div>
      <div className="foot">
        <Btn p={p} onClick={() => d({ type: 'remind', id: c.id })}>{t('send_reminder')}</Btn>
        <div className="btnrow">
          <Btn p={p} kind="tonal">{t('call')}</Btn>
          <Btn p={p} kind="outline" onClick={() => d({ type: 'cash', id: c.id })}>{t('record_cash')}</Btn>
        </div>
        <Btn p={p} kind="text danger" onClick={() => d({ type: 'pause', id: c.id })}>{c.paused ? t('resume_rem') : t('stop_rem')}</Btn>
      </div>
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

function AddCredit({ p, w, d, t }) {
  const r = w.cust.raju;
  return (
    <>
      <Top p={p} title={t('add_credit')} sub={t('add_for')} back={t('today')} onBack={() => d({ type: 'shop', screen: 'today' })} />
      <div className="scroll">
        <div className={p === 'ios' ? 'i-group' : 'a-group'}>
          <div className="set-item row"><span className="muted grow">{t('customer')}</span><b>{t.who('raju')} · SMS</b></div>
          <div className="set-item row"><span className="muted grow">{t('amount')}</span><b className="big-inline">₹150</b></div>
          <div className="set-item row"><span className="muted grow">{t('pay_by')}</span><b>{t.date(r.due)}</b></div>
        </div>
        {w.rajuSaved && <div className="okbar" style={{ marginTop: 14 }}><Icon name="check" size={18} color="#0F7A45" width={3} />{t('saved_sms', { name: t.who('raju') })}</div>}
      </div>
      <div className="foot">{!w.rajuSaved && <Btn p={p} onClick={() => d({ type: 'saveRaju' })}>{t('save_sms')}</Btn>}</div>
    </>
  );
}

function Onboard({ p, w, d, t, setLang }) {
  const step = w.obStep;
  const sec = p === 'ios' ? 'i-section' : 'a-section';
  if (step === 'lang') {
    return (
      <>
        <div className="ob-pad"><div className="muted small">{t('ob_step', { n: 1 })}</div><h2 className={p === 'ios' ? 'i-title' : 'a-hl'}>{t('ob_lang_t')}</h2><div className="muted small">{t('ob_lang_s')}</div></div>
        <div className="scroll">
          <div className={p === 'ios' ? 'i-group' : 'a-group'}>
            {LANGS.slice(1).concat(LANGS[0]).map((l) => (
              <button key={l.code} className="set-item row lang" lang={l.code} onClick={() => setLang(l.code)}>
                <b className="grow" style={{ textAlign: 'left' }}>{l.label}</b>
                {t.code === l.code && <Icon name="check" size={18} width={3} color={p === 'ios' ? '#2F5BEA' : '#8B5E3C'} />}
              </button>
            ))}
          </div>
          <div className="muted small" style={{ margin: '12px 6px' }}>{t('ob_lang_note')}</div>
        </div>
        <div className="foot"><Btn p={p} onClick={() => d({ type: 'ob', step: 'wa' })}>{t('continue')}</Btn></div>
      </>
    );
  }
  if (step === 'wa') {
    return (
      <>
        <div className="ob-pad"><div className="muted small">{t('ob_step', { n: 2 })}</div><h2 className={p === 'ios' ? 'i-title sm' : 'a-hl'}>{t('ob_wa_t')}</h2><div className="muted small">{t('ob_wa_s')}</div></div>
        <div className="scroll">
          <button className={'wa-choice' + (w.waMode === 'business' ? ' on' : '')} onClick={() => d({ type: 'ob', step: 'conn', mode: 'business' })}>
            <div className="row"><span className="wab">B</span><b className="grow">{t('wa_business')}</b><span className="tag good">{t('free')}</span></div>
            <div className="muted small">{t('ob_biz_d')}</div>
          </button>
          <button className={'wa-choice' + (w.waMode === 'regular' ? ' on' : '')} onClick={() => d({ type: 'ob', step: 'reg', mode: 'regular' })}>
            <div className="row"><span className="wab reg"><Icon name="chat" size={16} color="#fff" /></span><b className="grow">{t('wa_regular')}</b><span className="tag blue">{t('per_month')}</span></div>
            <div className="muted small">{t('ob_reg_d')}</div>
          </button>
          <div className="muted small" style={{ margin: '4px 4px 0' }}>{t('ob_check')}</div>
          <div className="tipbox"><b>{t('tip')}</b> {t('ob_tip')}</div>
        </div>
      </>
    );
  }
  if (step === 'conn') {
    return (
      <>
        <div className="ob-pad"><div className="muted small">{t('wa_business')} · {t('free')}</div><h2 className={p === 'ios' ? 'i-title sm' : 'a-hl'}>{t('ob_conn_t')}</h2></div>
        <div className="scroll">
          <div className={p === 'ios' ? 'i-card row' : 'a-outline row'}><span className="wab">B</span><div className="grow"><b>{t('shop')}</b><div className="muted small">+91 98••• ••210</div></div></div>
          <div className={p === 'ios' ? 'i-group' : 'a-group'}>
            {[1, 2, 3].map((i) => <div key={i} className="set-item row"><span className="num">{i}</span><span className="grow">{t('ob_conn_' + i)}</span></div>)}
          </div>
          <div className="muted small" style={{ margin: '10px 4px' }}>{t('ob_conn_13')}</div>
        </div>
        <div className="foot">
          <div className="okbar"><span className="grow">{t('wa_reminders')}</span>{t('free')}</div>
          <Btn p={p} onClick={() => d({ type: 'ob', step: 'plan', mode: 'business' })}>{t('ob_conn_btn')}</Btn>
          <Btn p={p} kind="text" onClick={() => d({ type: 'ob', step: 'wa' })}>{t('back')}</Btn>
        </div>
      </>
    );
  }
  if (step === 'reg') {
    return (
      <>
        <div className="ob-pad"><div className="muted small">{t('wa_regular')} · {t('per_month')}</div><h2 className={p === 'ios' ? 'i-title sm' : 'a-hl'}>{t('ob_reg_t')}</h2><div className="muted small">{t('ob_reg_s')}</div></div>
        <div className="scroll">
          <div className="wa-preview">
            <div className="wa-preview-head"><span className="wab sm">U</span><div><b>UdhaarPay</b><div className="small">{t('ob_reg_for', { shop: t('shop') })}</div></div></div>
            <div className="bubble in">{t('wa_remind', { name: t.who('sunita'), amount: rupees(1840), shop: t('shop'), date: t.date('2027-01-31') })}</div>
          </div>
          <div className={p === 'ios' ? 'i-card' : 'a-outline'}>
            <div className="row-between"><b className="big-amt">₹49</b><span className="tag amber">{t('first_month_free')}</span></div>
            <div className="muted small">{t('ob_reg_cost')}</div>
          </div>
        </div>
        <div className="foot">
          <Btn p={p} onClick={() => d({ type: 'ob', step: 'plan', mode: 'regular' })}>{t('ob_reg_btn')}</Btn>
          <Btn p={p} kind="tonal" onClick={() => d({ type: 'ob', step: 'conn', mode: 'business' })}>{t('ob_switch_biz')}</Btn>
        </div>
      </>
    );
  }
  if (step === 'plan') {
    const reg = w.waMode === 'regular';
    const rows = [['pl_book', 'pl_book_s'], ['pl_sb', 'pl_sb_s'], ['pl_sms', 'pl_sms_s']];
    return (
      <>
        <div className="ob-pad"><div className="muted small">{t('ob_step', { n: 3 })}</div><h2 className={p === 'ios' ? 'i-title' : 'a-hl'}>{t('ob_plan_t')}</h2></div>
        <div className="scroll">
          <div className={p === 'ios' ? 'i-group' : 'a-group'}>
            {rows.map(([a, b]) => <div key={a} className="set-item row"><div className="grow"><div>{t(a)}</div><div className="muted small">{t(b)}</div></div><b className="good">{t('included')}</b></div>)}
            <div className="set-item row hl"><div className="grow"><div>{t('wa_reminders')}</div><div className="muted small">{reg ? t('pl_wa_reg') : t('pl_wa_biz')}</div></div><b className={reg ? '' : 'good'}>{reg ? t('per_month') : t('free')}</b></div>
          </div>
          {reg && <div className="muted small" style={{ margin: '10px 4px' }}>{t('pl_biz_note')}</div>}
          <div className="totalbar"><div><div className="small">{t('today_lbl')}</div><b>₹0</b></div>{reg && <div style={{ textAlign: 'right' }}><div className="small">{t('from_date', { date: t.date('2027-02-22') })}</div><b>{t('per_month')}</b></div>}</div>
        </div>
        <div className="foot">
          <Btn p={p} onClick={() => d({ type: 'ob', step: 'qr' })}>{reg ? t('setup_autopay') : t('continue')}</Btn>
          <div className="muted small center">{t('change_any')}</div>
        </div>
      </>
    );
  }
  // qr
  return (
    <>
      <div className="ob-pad"><div className="muted small">{t('ob_step', { n: 4 })}</div><h2 className={p === 'ios' ? 'i-title sm' : 'a-hl'}>{t('ob_qr_t')}</h2><div className="muted small">{t('ob_qr_s')}</div></div>
      <div className="scroll">
        <div className="qr-card"><QrArt size={140} /><div>{t('shop')}</div></div>
        <div className={sec}>{t('set_rules')}</div>
        <div className={p === 'ios' ? 'i-group' : 'a-group'}>
          <div className="set-item"><div>{t('set_limit')}</div><div className="slider-row"><input type="range" min="0" max="3000" step="100" value={w.limit} aria-label={t('set_limit')} onChange={(e) => d({ type: 'limit', value: Number(e.target.value) })} /><b>{rupees(w.limit)}</b></div></div>
        </div>
      </div>
      <div className="foot"><Btn p={p} onClick={() => d({ type: 'obDone' })}>{t('ob_start')}</Btn></div>
    </>
  );
}

export default function MobileApp({ p, w, d, t, setLang }) {
  const s = w.shop;
  if (s === 'onboard') return <div className={'app-' + p} lang={t.code}><Onboard p={p} w={w} d={d} t={t} setLang={setLang} /></div>;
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
