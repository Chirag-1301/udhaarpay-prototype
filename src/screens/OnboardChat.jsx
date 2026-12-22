import React, { useEffect, useRef, useState } from 'react';
import { Icon, Logo } from '../components/Frames.jsx';
import usePhases, { useScript } from '../components/usePhases.js';
import { LANGS, rupees, bcpOf } from '../i18n/index.js';
import { speak } from '../components/Soundbox.jsx';
import { QrArt } from './Buyer.jsx';

// Setup inside the Razorpay app, as a guided chat. It is a scripted form, not a chatbot:
// there is no text box, and each check (mobile, PAN, bank, WhatsApp, plan) arrives as a card
// in the chat when it is needed. In the story the cards fill themselves in; a tap does the same.

export const OB_TURNS = ['lang', 'phone', 'pan', 'bank', 'shop', 'wa', 'link', 'plan', 'qr'];
const STAGE = { lang: 1, phone: 1, pan: 1, bank: 1, shop: 1, wa: 2, link: 2, plan: 3, qr: 4 };
const PHONE = '+91 98450 12041';
const PAN = 'AKXPK4412R';
const PAN_NAME = 'RAMESH KUMAR';
// the story fills the cards in by itself; this slows the whole chat down so it is easy to follow
const SLOW = 1.4;
const slow = (times) => times.map((ms) => Math.round(ms * SLOW));

function Bot({ p, t, keys, vars }) {
  const text = keys.map((k) => t(k, vars)).join(' ');
  return (
    <div className="obc-msg">
      <span className="obc-av" aria-hidden="true"><Logo size={26} /></span>
      <div className="obc-bot">
        {keys.map((k) => <div key={k}>{t(k, vars)}</div>)}
        {p === 'lite' && <button className="obc-listen" onClick={() => speak(text, bcpOf(t.code))}><Icon name="speaker" size={18} />{t('lite_listen')}</button>}
      </div>
    </div>
  );
}
const Me = ({ children }) => <div className="obc-me">{children}</div>;
const Typing = () => <div className="obc-msg"><span className="obc-av" aria-hidden="true"><Logo size={26} /></span><div className="obc-bot"><span className="typing"><i /><i /><i /></span></div></div>;

function Done({ icon = 'check', title, value }) {
  return (
    <div className="obc-done">
      <span className="obc-ok"><Icon name={icon} size={14} color="#fff" width={3.2} /></span>
      <div className="grow"><b>{title}</b>{value && <div className="muted small">{value}</div>}</div>
    </div>
  );
}

function Card({ title, src, children }) {
  return (
    <div className="obc-card">
      {(title || src) && <div className="obc-card-head">{title && <b>{title}</b>}{src && <span className="muted small">{src}</span>}</div>}
      {children}
    </div>
  );
}

function Button({ children, onClick, press, kind = 'primary', disabled }) {
  return <button className={'obc-btn ' + kind + (press ? ' press' : '')} disabled={disabled} onClick={onClick}>{children}</button>;
}

// ---------- the cards ----------

function LangCard({ t, auto, onDone, setLang }) {
  const ph = useScript(slow([500, 900]), auto, onDone, 'lang');
  return (
    <div className="obc-langs">
      {LANGS.map((l) => (
        <button key={l.code} lang={l.code} className={'obc-lang' + (t.code === l.code ? ' on' : '') + (auto && ph === 1 && t.code === l.code ? ' press' : '')}
          onClick={() => { setLang(l.code); onDone(); }}>{l.label}</button>
      ))}
      <div className="muted small obc-note">{t('ob_lang_note')}</div>
    </div>
  );
}

function PhoneCard({ t, auto, onDone }) {
  const [go, setGo] = useState(false);
  const ph = useScript(slow([300, 380, 460, 540, 620, 700, 1150, 1350, 1900]), auto || go, onDone, 'phone');
  const code = '482916';
  return (
    <Card title={t('otp_title')} src={PHONE}>
      <div className="obc-otp">{[...code].map((c, i) => <span key={i} className={ph > i ? 'on' : ''}>{ph > i ? c : ''}</span>)}</div>
      {ph >= 1 && <div className="obc-hint"><Icon name="chat" size={14} />{t('otp_auto')}</div>}
      {ph >= 8 ? <div className="obc-good"><Icon name="check" size={16} width={3} color="#0F7A45" />{t('verified')}</div>
        : <Button press={ph === 7} onClick={() => setGo(true)}>{t('otp_btn')}</Button>}
    </Card>
  );
}

function PanCard({ t, auto, onDone }) {
  const [go, setGo] = useState(false);
  const typing = Array.from({ length: PAN.length }, (_, i) => 350 + i * 70);
  const ph = useScript(slow([...typing, 1450, 1650, 2450, 3200]), auto || go, onDone, 'pan');
  const n = PAN.length;
  const shown = PAN.slice(0, Math.min(n, ph));
  return (
    <Card title={t('pan_title')} src={t('pan_src')}>
      <div className={'obc-field' + (ph > 0 && ph < n ? ' focus' : '')}><span className="muted small">PAN</span><b className="mono">{shown || <span className="muted">ABCDE1234F</span>}{ph > 0 && ph < n && <span className="caret" />}</b></div>
      {ph >= n + 3 ? (
        <div className="obc-result"><span className="muted small">{t('pan_name')}</span><b>{PAN_NAME}</b><span className="obc-good"><Icon name="check" size={16} width={3} color="#0F7A45" />{t('verified')}</span></div>
      ) : ph >= n + 2 ? (
        <div className="obc-checking"><span className="spin" />{t('checking')}</div>
      ) : (
        <Button press={ph === n + 1} onClick={() => setGo(true)}>{t('pan_btn')}</Button>
      )}
    </Card>
  );
}

function BankCard({ t, auto, onDone }) {
  const [go, setGo] = useState(false);
  const ph = useScript(slow([500, 700, 1600, 2300]), auto || go, onDone, 'bank');
  return (
    <Card title={t('bank_title')}>
      <div className="obc-bank"><span className="obc-bank-ic"><Icon name="card" size={18} /></span><div className="grow"><b>{t('bank_acct')}</b><div className="muted small">IFSC UDHR0004412</div></div></div>
      {ph >= 3 ? <div className="obc-good"><Icon name="check" size={16} width={3} color="#0F7A45" />{t('bank_ok', { name: PAN_NAME })}</div>
        : ph >= 2 ? <div className="obc-checking"><span className="spin" />{t('checking')}</div>
          : <Button press={ph === 1} onClick={() => setGo(true)}>{t('bank_btn')}</Button>}
    </Card>
  );
}

function ShopCard({ t, auto, onDone }) {
  const [go, setGo] = useState(false);
  const ph = useScript(slow([700, 900]), auto || go, onDone, 'shop');
  return (
    <Card>
      <div className="obc-shop"><b>{t('shop')}</b><div className="muted small">{t('shop_cat')}</div><div className="muted small">{t('set_sb_dev')}</div></div>
      <Button press={ph === 1} onClick={() => setGo(true)}>{t('shop_yes')}</Button>
    </Card>
  );
}

function WaCard({ t, w, auto, onDone }) {
  const ph = useScript(slow([700, 1100]), auto, () => onDone({ mode: 'business' }), 'wa');
  return (
    <div className="obc-choices">
      <button className={'wa-choice' + (auto && ph >= 1 ? ' on press' : '')} onClick={() => onDone({ mode: 'business' })}>
        <div className="row"><span className="wab">B</span><b className="grow">{t('wa_business')}</b><span className="tag good">{t('free')}</span></div>
        <div className="muted small">{t('ob_biz_d')}</div>
      </button>
      <button className="wa-choice" onClick={() => onDone({ mode: 'regular' })}>
        <div className="row"><span className="wab reg"><Icon name="chat" size={16} color="#fff" /></span><b className="grow">{t('wa_regular')}</b><span className="tag blue">{t('per_month')}</span></div>
        <div className="muted small">{t('ob_reg_d')}</div>
      </button>
      <div className="muted small obc-note">{t('ob_check')}</div>
    </div>
  );
}

function ConnCard({ t, auto, onDone }) {
  const [go, setGo] = useState(false);
  const ph = useScript(slow([700, 900, 1900, 2500]), auto || go, onDone, 'conn');
  return (
    <Card title={t('ob_conn_t')} src={PHONE}>
      <ol className="obc-steps">{[1, 2, 3].map((i) => <li key={i}>{t('ob_conn_' + i)}</li>)}</ol>
      <div className="muted small">{t('ob_conn_13')}</div>
      {ph >= 3 ? <div className="obc-good"><Icon name="check" size={16} width={3} color="#0F7A45" />{t('conn_done')}</div>
        : ph >= 2 ? <div className="obc-checking"><span className="spin" />{t('conn_wait')}</div>
          : <Button press={ph === 1} onClick={() => setGo(true)}>{t('ob_conn_btn')}</Button>}
    </Card>
  );
}

function RegCard({ t, d, onDone }) {
  return (
    <Card title={t('ob_reg_t')}>
      <div className="wa-preview">
        <div className="wa-preview-head"><span className="wab sm">U</span><div><b>UdhaarPay</b><div className="small">{t('ob_reg_for', { shop: t('shop') })}</div></div></div>
        <div className="bubble in">{t('wa_remind', { name: t.who('sunita'), amount: rupees(1840), shop: t('shop'), date: t.date('2027-01-31') })}</div>
      </div>
      <div className="row-between"><b className="big-amt">₹49</b><span className="tag amber">{t('first_month_free')}</span></div>
      <div className="muted small">{t('ob_reg_cost')}</div>
      <Button onClick={() => onDone()}>{t('ob_reg_btn')}</Button>
      <Button kind="tonal" onClick={() => d({ type: 'obMode', mode: 'business' })}>{t('ob_switch_biz')}</Button>
    </Card>
  );
}

function PlanCard({ t, w, auto, onDone }) {
  const [go, setGo] = useState(false);
  const reg = w.waMode === 'regular';
  const ph = useScript(slow([900, 1100, 1700]), auto || go, onDone, 'plan');
  const rows = [['pl_book', 'pl_book_s'], ['pl_sb', 'pl_sb_s'], ['pl_sms', 'pl_sms_s']];
  return (
    <Card title={t('ob_plan_t')}>
      <div className="obc-rows">
        {rows.map(([a, b]) => <div key={a} className="obc-row"><div className="grow"><div>{t(a)}</div><div className="muted small">{t(b)}</div></div><b className="good">{t('included')}</b></div>)}
        <div className="obc-row hl"><div className="grow"><div>{t('wa_reminders')}</div><div className="muted small">{reg ? t('pl_wa_reg') : t('pl_wa_biz')}</div></div><b className={reg ? '' : 'good'}>{reg ? t('per_month') : t('free')}</b></div>
      </div>
      {reg && <div className="muted small">{t('pl_biz_note')}</div>}
      <div className="totalbar"><div><div className="small">{t('today_lbl')}</div><b>₹0</b></div>{reg && <div style={{ textAlign: 'right' }}><div className="small">{t('from_date', { date: t.date('2027-02-22') })}</div><b>{t('per_month')}</b></div>}</div>
      {ph >= 2 && reg ? <div className="obc-good"><Icon name="check" size={16} width={3} color="#0F7A45" />{t('autopay_done')}</div>
        : <Button press={ph === 1} onClick={() => setGo(true)}>{reg ? t('setup_autopay') : t('plan_ok')}</Button>}
      <div className="muted small center">{t('change_any')}</div>
    </Card>
  );
}

function QrCard({ t, w, d }) {
  return (
    <Card title={t('ob_qr_t')}>
      <div className="qr-card"><QrArt size={124} /><div>{t('shop')}</div></div>
      <div className="obc-limit">
        <div className="small">{t('set_limit')}</div>
        <div className="slider-row"><input type="range" min="0" max="3000" step="100" value={w.limit} aria-label={t('set_limit')} onChange={(e) => d({ type: 'limit', value: Number(e.target.value) })} /><b>{rupees(w.limit)}</b></div>
      </div>
      <Button onClick={() => d({ type: 'obDone' })}>{t('ob_start')}</Button>
    </Card>
  );
}

// ---------- one turn of the conversation ----------

function Turn({ id, p, w, d, t, active, showCard, auto, setLang }) {
  const next = (extra) => d({ type: 'obNext', ...(extra || {}) });
  const reg = w.waMode === 'regular';
  const lang = LANGS.find((l) => l.code === t.code) || LANGS[0];
  const bot = {
    lang: ['ob_c_hello', 'ob_lang_t'], phone: ['ob_c_phone'], pan: ['ob_c_pan'], bank: ['ob_c_bank'], shop: ['ob_c_shop'],
    wa: ['ob_wa_t', 'ob_wa_s'], link: reg ? ['ob_reg_s'] : ['ob_c_conn'], plan: ['ob_c_plan'], qr: ['ob_c_qr'],
  }[id];
  let card = null; let reply = null;
  if (id === 'lang') { card = active && <LangCard t={t} auto={auto} onDone={next} setLang={setLang} />; reply = !active && <Me>{lang.label}</Me>; }
  if (id === 'phone') card = active ? <PhoneCard t={t} auto={auto} onDone={next} /> : <Done title={t('otp_done')} value={PHONE} />;
  if (id === 'pan') card = active ? <PanCard t={t} auto={auto} onDone={next} /> : <Done title={t('pan_done')} value={PAN_NAME + ' · ' + PAN.slice(0, 2) + '••••' + PAN.slice(-4)} />;
  if (id === 'bank') card = active ? <BankCard t={t} auto={auto} onDone={next} /> : <Done title={t('bank_done')} value={t('bank_acct')} />;
  if (id === 'shop') { card = active && <ShopCard t={t} auto={auto} onDone={next} />; reply = !active && <Me>{t('shop_yes')}</Me>; }
  if (id === 'wa') { card = active && <WaCard t={t} w={w} auto={auto} onDone={next} />; reply = !active && <Me>{reg ? t('wa_regular') : t('wa_business')}</Me>; }
  if (id === 'link') {
    if (reg) card = active ? <RegCard t={t} d={d} onDone={next} /> : <Done title={t('wa_regular')} value={t('per_month') + ' · ' + t('first_month_free')} />;
    else card = active ? <ConnCard t={t} auto={auto} onDone={next} /> : <Done title={t('conn_done')} value={PHONE} />;
  }
  if (id === 'plan') card = active ? <PlanCard t={t} w={w} auto={auto} onDone={next} /> : <Done title={reg ? t('autopay_done') : t('set_plan_biz')} value={reg ? t('set_plan_reg') : null} />;
  if (id === 'qr') card = <QrCard t={t} w={w} d={d} />;
  return (
    <div className="obc-turn">
      <Bot p={p} t={t} keys={bot} />
      {showCard && card}
      {reply}
    </div>
  );
}

export default function OnboardChat({ p, w, d, t, setLang }) {
  const turn = Math.max(0, Math.min(w.obTurn || 0, OB_TURNS.length - 1));
  const auto = w.auto === 'ob' && turn < (w.obTarget || 0);
  // each new turn arrives after a short "typing" pause, then its card
  const ph = usePhases(p === 'lite' ? [1, 2] : slow([550, 850]), 'ob:' + turn + ':' + (w.stamp || 0), true);
  const body = useRef(null);
  useEffect(() => {
    const el = body.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  });
  const stage = STAGE[OB_TURNS[turn]];
  return (
    <div className={'obc obc-' + p} lang={t.code}>
      <div className="obc-head">
        <Logo size={30} />
        <div className="grow"><b>{t('ob_chat_title')}</b><div className="muted small">{t('ob_chat_sub', { n: stage })}</div></div>
      </div>
      <div className="obc-progress"><div style={{ width: (stage / 4) * 100 + '%' }} /></div>
      <div className="obc-body" ref={body}>
        {OB_TURNS.slice(0, turn + 1).map((id, i) => {
          const active = i === turn;
          if (active && ph === 0) return <Typing key={id + '-typing'} />;
          return <Turn key={id} id={id} p={p} w={w} d={d} t={t} active={active} showCard={!active || ph >= 2} auto={active && auto && ph >= 2} setLang={setLang} />;
        })}
      </div>
      <div className="obc-foot"><Icon name="dots" size={16} />{t('ob_tap_hint')}</div>
    </div>
  );
}
