import React, { useEffect, useState } from 'react';
import { Icon, Avatar, Toast } from '../components/Frames.jsx';
import { HostTop } from '../components/Host.jsx';
import usePhases from '../components/usePhases.js';
import OnboardChat from './OnboardChat.jsx';
import { rupees, LANGS, bcpOf } from '../i18n/index.js';
import { totals, RAJU_ENTRY, canRemind } from '../world.js';
import { planItems, owingSorted, initial, LETTER_COLORS, Checkout } from './Shared.jsx';
import { speak } from '../components/Soundbox.jsx';

// Lite: big buttons, one task per screen, no animation, read-aloud everywhere.

function Big({ color, icon, children, onClick }) {
  return (
    <button className="l-big" style={{ background: color }} onClick={onClick}>
      <span className="l-ico"><Icon name={icon} size={30} color="#fff" width={2.4} /></span>{children}
    </button>
  );
}
const BackBtn = ({ t, onClick }) => <button className="l-back" onClick={onClick}>‹ {t('back')}</button>;
const Listen = ({ t, text }) => (
  <button className="l-listen" onClick={() => speak(text, bcpOf(t.code))}><Icon name="speaker" size={24} />{t('lite_listen')}</button>
);

// Ramesh records credit for Raju, who has a keypad phone. Big date buttons instead of a calendar.
const LITE_TIMES = [550, 800, 1050, 1750, 2450, 2700];
const LITE_DATES = ['2027-01-31', '2027-02-05', '2027-02-15'];

function LiteAdd({ w, d, t, go }) {
  const auto = w.auto === 'onBehalf' && !w.rajuSaved;
  const ph = usePhases(LITE_TIMES, 'lite:' + (w.stamp || 0), auto);
  const [date, setDate] = useState(null);
  useEffect(() => {
    if (auto && ph === LITE_TIMES.length) d({ type: 'saveRaju', date: RAJU_ENTRY.date });
  }, [auto, ph]); // eslint-disable-line react-hooks/exhaustive-deps
  const full = String(RAJU_ENTRY.amount);
  const amount = auto ? full.slice(0, Math.min(full.length, ph)) : full;
  const chosen = w.rajuSaved ? w.cust.raju.due : auto ? (ph >= 4 ? RAJU_ENTRY.date : null) : date;
  return (
    <>
      <BackBtn t={t} onClick={() => go('today')} />
      <h2 className="l-h">{t('lite_for_whom')}</h2>
      <div className="l-pick"><Avatar letter={initial(t, 'raju')} color={LETTER_COLORS.raju} size={46} /><b>{t.who('raju')}</b><span className="l-pick-sub">{t('dev_keypad')}</span></div>
      <h2 className="l-h">{t('lite_how_much')}</h2>
      <div className="l-entry">₹{amount}{auto && ph < 2 && <span className="caret" />}</div>
      <h2 className="l-h">{t('lite_by_when')}</h2>
      <div className="l-dates">
        {LITE_DATES.map((iso) => (
          <button key={iso} className={'l-date' + (chosen === iso ? ' on' : '')} disabled={w.rajuSaved} onClick={() => setDate(iso)}>{t.date(iso)}</button>
        ))}
      </div>
      {w.rajuSaved ? <div className="l-done"><Icon name="check" size={28} color="#0F7A45" width={3} />{t('saved_sms', { name: t.who('raju') })}</div>
        : <button className={'l-yes' + (auto && ph === 5 ? ' press' : '')} onClick={() => d({ type: 'saveRaju', date: chosen || RAJU_ENTRY.date })}><Icon name="check" size={30} color="#fff" width={3} />{t('lite_save')}</button>}
      <Listen t={t} text={t('add_sms_note', { name: t.who('raju') })} />
    </>
  );
}

export default function LiteApp({ w, d, t, setLang }) {
  const [confirm, setConfirm] = useState(null);
  const [sent, setSent] = useState({});
  const T = totals(w);
  const go = (screen, cust) => { setConfirm(null); d({ type: 'shop', screen, cust }); };
  let view;

  if (w.shop === 'onboard') return <OnboardChat p="lite" w={w} d={d} t={t} setLang={setLang} />;

  if (confirm) {
    const c = w.cust[confirm];
    view = (
      <>
        <BackBtn t={t} onClick={() => setConfirm(null)} />
        <div className="l-center">
          <Avatar letter={initial(t, c.id)} color={LETTER_COLORS[c.id]} size={84} />
          <div className="l-q">{t('lite_confirm', { name: t.who(c.id), amount: rupees(c.owes) })}</div>
          <div className="l-sub">{t('lite_via')}</div>
        </div>
        {canRemind(w, c).ok
          ? <button className="l-yes" onClick={() => { d({ type: 'remind', id: c.id }); setSent({ ...sent, [c.id]: true }); setConfirm(null); }}><Icon name="check" size={32} color="#fff" width={3} />{t('lite_yes')}</button>
          : <div className="l-blocked">{(() => { const r = canRemind(w, c); return t(r.key, { name: t.who(c.id), date: r.date ? t.date(r.date) : '' }); })()}</div>}
        <button className="l-no" onClick={() => setConfirm(null)}>{t('lite_no')}</button>
      </>
    );
  } else switch (w.shop) {
    case 'customers':
    case 'customer':
      view = (
        <>
          <BackBtn t={t} onClick={() => go('today')} />
          <h2 className="l-h">{t('lite_who')}</h2>
          <div className="l-list">
            {owingSorted(w).map((c) => (
              <div key={c.id} className={'l-row' + (c.late ? ' late' : '')}>
                <Avatar letter={initial(t, c.id)} color={LETTER_COLORS[c.id]} size={50} />
                <div className="grow">
                  <div className="l-name">{t.who(c.id)}</div>
                  <div className="l-money">{rupees(c.owes)}</div>
                  <div className={c.late ? 'l-late' : 'l-sub'}>{c.late ? t('lite_late', { n: c.late }) : t('lite_by', { date: t.date(c.due) })}</div>
                </div>
                <button className="l-remind" onClick={() => setConfirm(c.id)}>{sent[c.id] ? t('lite_sent') : t('lite_remind_btn')}</button>
              </div>
            ))}
          </div>
          <Listen t={t} text={t('lite_who')} />
        </>
      );
      break;
    case 'plan': {
      const { items } = planItems(w, t);
      const now = items.filter((i) => i.tone !== 'grey');
      view = (
        <>
          <BackBtn t={t} onClick={() => go('today')} />
          <h2 className="l-h">{t('lite_plan', { n: now.length })}</h2>
          <div className="l-list">
            {now.map((i) => <div key={i.id} className="l-row"><Avatar letter={initial(t, i.id)} color={LETTER_COLORS[i.id]} size={46} /><div className="grow"><div className="l-name">{t.who(i.id)} · {rupees(i.amount)}</div><div className="l-sub">{i.action}</div></div></div>)}
          </div>
          {w.planApproved ? <div className="l-done"><Icon name="check" size={28} color="#0F7A45" width={3} />{t('lite_sent')}</div>
            : <button className="l-yes" data-tour="approve-plan" onClick={() => d({ type: 'approvePlan' })}><Icon name="check" size={30} color="#fff" width={3} />{t('lite_yes')}</button>}
        </>
      );
      break;
    }
    case 'alert':
      view = (
        <>
          <BackBtn t={t} onClick={() => go('today')} />
          <div className="l-center">
            <span className="l-warn"><Icon name="warn" size={40} color="#B3261E" /></span>
            <div className="l-q">{t.who('sunita')} · {t('alert_late', { amount: rupees(w.cust.sunita.owes), n: w.cust.sunita.pastDue })}</div>
            <div className="l-sub">{t('alert_body')}</div>
            <div className="l-q sm">{t('alert_ask_btn', { amount: rupees(900) })}?</div>
          </div>
          {w.alertDone ? <div className="l-done"><Icon name="check" size={28} color="#0F7A45" width={3} />{t('lite_sent')}</div>
            : <button className="l-yes" data-tour="alert-ask" onClick={() => d({ type: 'alert' })}><Icon name="check" size={30} color="#fff" width={3} />{t('lite_yes')}</button>}
          <button className="l-no" onClick={() => go('today')}>{t('lite_no')}</button>
        </>
      );
      break;
    case 'approval':
      if (w.request) {
        const r = w.request;
        view = (
          <>
            <div className="l-center">
              <Avatar letter={initial(t, r.id)} color={LETTER_COLORS[r.id]} size={84} />
              <div className="l-q">{t('lite_request', { name: t.who(r.id), amount: rupees(r.amount) })}</div>
              <div className="l-late">{t('appr_over', { owed: rupees(w.cust[r.id].owes), n: w.cust[r.id].pastDue, limit: rupees(w.limit) })}</div>
            </div>
            <div className="tgrp lite" data-tour="appr-choices">
              <button className="l-yes" data-tour="appr-part" onClick={() => d({ type: 'decide', mode: 'part' })}><Icon name="check" size={30} color="#fff" width={3} />{t('lite_part', { amount: rupees(900) })}</button>
              <button className="l-no" onClick={() => d({ type: 'decide', mode: 'yes' })}>{t('lite_allow')}</button>
              <button className="l-no" onClick={() => d({ type: 'decide', mode: 'no' })}>{t('lite_deny')}</button>
            </div>
          </>
        );
        break;
      }
    // falls through when there is no request
    case 'settings':
      if (w.shop === 'settings') {
        view = (
          <>
            <BackBtn t={t} onClick={() => go('today')} />
            <h2 className="l-h">{t('lite_limit')}</h2>
            <div className="l-limits">
              {[500, 1000, 2000].map((v) => <button key={v} className={'l-limit' + (w.limit === v ? ' on' : '')} onClick={() => d({ type: 'limit', value: v })}>{rupees(v)}</button>)}
            </div>
            <Listen t={t} text={t('lite_limit') + ' ' + rupees(w.limit)} />
          </>
        );
        break;
      }
    // falls through
    case 'addCredit':
      if (w.shop === 'addCredit') { view = <LiteAdd w={w} d={d} t={t} go={go} />; break; }
    // falls through
    case 'checkout':
      if (w.shop === 'checkout') { view = <div className="web-in-phone"><Checkout w={w} d={d} t={t} compact /></div>; break; }
    // falls through
    default:
      view = (
        <>
          <h2 className="l-hello">{t('lite_hello')}</h2>
          <div className="l-total"><div>{t('lite_total')}</div><b>{rupees(T.total)}</b></div>
          {w.request && (
            <button className="l-alert" onClick={() => go('approval')}><Icon name="warn" size={26} color="#B3261E" />{t('lite_request', { name: t.who(w.request.id), amount: rupees(w.request.amount) })}</button>
          )}
          <Big color="#8B5E3C" icon="plus" onClick={() => go('addCredit')}>{t('lite_add')}</Big>
          <Big color="#072654" icon="users" onClick={() => go('customers')}>{t('lite_who')}</Big>
          <Big color="#146C43" icon="bell" onClick={() => go('plan')}>{t('lite_remind')}</Big>
          <Listen t={t} text={t('lite_total') + ' ' + rupees(T.total)} />
        </>
      );
  }
  return (
    <div className="app-lite" lang={t.code}>
      <HostTop p="lite" />
      {view}
      <Toast toast={w.toast} t={t} />
    </div>
  );
}
