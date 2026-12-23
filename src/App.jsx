import React, { useEffect, useReducer, useState, useCallback, useRef } from 'react';
import { Analytics } from '@vercel/analytics/react';
import Gallery from './components/Gallery.jsx';
import { LANGS, makeT } from './i18n/index.js';
import { STEPS, SECTIONS, worldAt, reducer } from './world.js';
import { Logo, Icon, IPhone, AndroidPhone, LitePhone, KeypadPhone, Browser } from './components/Frames.jsx';
import Soundbox from './components/Soundbox.jsx';
import { BuyerSmart, BuyerKeypad } from './screens/Buyer.jsx';
import MobileApp from './screens/Mobile.jsx';
import LiteApp from './screens/Lite.jsx';
import WebApp from './screens/Web.jsx';
import { ComingSoonSteps } from './screens/Shared.jsx';
import Tour, { TOUR } from './components/Tour.jsx';
import Handoff from './components/Handoff.jsx';

const tEn = makeT('en');

function LangSelect({ value, onChange, label, dark }) {
  return (
    <label className={'select' + (dark ? ' dark' : '')}>
      <Icon name="globe" size={16} />
      <span className="sr">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={label}>
        {LANGS.map((l) => <option key={l.code} value={l.code} lang={l.code}>{l.label}</option>)}
      </select>
    </label>
  );
}

export default function App() {
  const [siteLang, setSiteLang] = useState('en');
  const [shopLang, setShopLang] = useState('en');
  const [buyerLang, setBuyerLang] = useState('en');
  const [device, setDevice] = useState('ios');
  const [buyerOs, setBuyerOs] = useState('ios');
  const [explore, setExplore] = useState(false);
  const [gallery, setGallery] = useState(false); // "All features": every deck part, each with Show me
  const [galSel, setGalSel] = useState(null);
  const [sound, setSound] = useState(true);
  const [step, setStep] = useState(0);
  const [tour, setTour] = useState(true); // guided tips: highlight what to click, blur the rest
  const [handoff, setHandoff] = useState(false);
  const [tourWait, setTourWait] = useState(false); // the tour is waiting for something to finish playing // scene that moves the story from Ramesh's phone to Sunita's
  const prevStep = useRef(0);
  const [w, d] = useReducer(reducer, null, () => worldAt(0));

  const ts = makeT(siteLang);
  const t = makeT(shopLang);
  const tb = makeT(buyerLang);
  // Sunita's reminders go in the language picked for her phone
  useEffect(() => { if (w.cust.sunita.lang !== buyerLang) d({ type: 'buyerLang', code: buyerLang }); }, [buyerLang, w.cust.sunita.lang]);

  const goStep = useCallback((i) => {
    const n = Math.max(0, Math.min(STEPS.length - 1, i));
    setStep(n);
    d({ type: 'set', world: { ...worldAt(n), stamp: Date.now() } });
  }, []);

  // the tour's click already showed the next screen (soft), or the next step needs its prepared state (hard)
  const tourAdvance = useCallback((kind) => {
    if (kind === 'hard') goStep(step + 1);
    else setStep((s) => Math.min(STEPS.length - 1, s + 1));
  }, [goStep, step]);

  // changing the site language also changes the apps, so a reviewer only needs one switch
  const changeSite = (code) => { setSiteLang(code); setShopLang(code); setBuyerLang(code); };

  // Show me: rebuild the story's world at that part's moment, on the device it needs
  const openGallery = () => { setGallery(true); setExplore(false); setGalSel(null); };
  const showPart = (p) => {
    setGalSel(p.id); setExplore(false); setGallery(true);
    setDevice((cur) => p.dev || (cur === 'web' || cur === 'lite' ? 'ios' : cur));
    if (p.lang) changeSite(siteLang === p.lang ? 'ta' : p.lang);
    const w2 = { ...worldAt(p.step), stamp: Date.now() };
    if (p.prep) p.prep(w2);
    setStep(p.step);
    d({ type: 'set', world: w2 });
  };

  useEffect(() => {
    const onKey = (e) => {
      const tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'select' || tag === 'textarea' || explore || gallery) return;
      if (tour && tourWait) return; // don't let the arrow keys skip past something still playing
      if (e.key === 'ArrowRight') goStep(step + 1);
      if (e.key === 'ArrowLeft') goStep(step - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step, explore, gallery, goStep, tour, tourWait]);

  useEffect(() => {
    if (!w.toast) return;
    const id = w.toast.id; const tm = setTimeout(() => d({ type: 'clearToast', id }), 3200);
    return () => clearTimeout(tm);
  }, [w.toast]);

  // entering the buyer flow from setup: show the counter scene so it's clear why the story moves to Sunita's phone
  useEffect(() => {
    if (prevStep.current < 2 && step === 2 && !explore && !gallery) setHandoff(true);
    if (step !== 2) setHandoff(false);
    prevStep.current = step;
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { document.documentElement.lang = siteLang; }, [siteLang]);
  // load voices early so the soundbox can speak on the first announcement
  useEffect(() => { try { window.speechSynthesis && window.speechSynthesis.getVoices(); } catch { /* no speech */ } }, []);

  const S = STEPS[step];
  const sec = S.sec;
  const firstOf = (s) => STEPS.findIndex((x) => x.sec === s);
  const isWeb = device === 'web';
  const last = step === STEPS.length - 1;
  const touring = tour && !explore && !gallery && !handoff;

  // buyer device
  const smart = w.buyerDevice === 'smart';
  const buyerName = w.buyer === 'waDist' ? ts('ramesh_wa') : ts('buyer_label', { name: makeT(siteLang).who(smart ? 'sunita' : 'raju') });
  const kp = !smart ? BuyerKeypad({ w, d, t: tb }) : null;
  const buyerCol = (
    <section className="col buyer" aria-label={buyerName}>
      <div className="col-label">{buyerName}</div>
      <div className="controls">
        <label className="select wide-sel">
          <span className="sr">Buyer phone</span>
          <select aria-label="Buyer phone" value={smart ? buyerOs : 'keypad'} onChange={(e) => {
            const v = e.target.value;
            if (v === 'keypad') { d({ type: 'buyer', device: 'keypad' }); return; }
            setBuyerOs(v);
            if (!smart) d({ type: 'buyer', device: 'smart', screen: 'home' });
          }}>
            <optgroup label={ts('dev_smart') + ' · WhatsApp'}>
              <option value="ios">{ts('dev_ios')} · WhatsApp</option>
              <option value="android">{ts('dev_android')} · WhatsApp</option>
            </optgroup>
            <optgroup label={ts('dev_keypad') + ' · SMS'}>
              <option value="keypad">{ts('dev_keypad')} · SMS</option>
            </optgroup>
          </select>
        </label>
        <LangSelect value={buyerLang} onChange={setBuyerLang} label={ts('msg_lang')} />
      </div>
      <div className="device-wrap" lang={buyerLang}>
        {smart ? (
          buyerOs === 'android'
            ? <AndroidPhone bg="#EFE7DD"><BuyerSmart w={w} d={d} t={tb} os="android" /></AndroidPhone>
            : <IPhone bg="#EFE7DD"><BuyerSmart w={w} d={d} t={tb} os="ios" /></IPhone>
        ) : (
          <KeypadPhone softLeft={kp.left} softRight={kp.right} onLeft={kp.onLeft} onRight={kp.onRight}>{kp.body}</KeypadPhone>
        )}
      </div>
    </section>
  );

  const setShopLangFromApp = (code) => setShopLang(code);
  const shopDevice = device === 'ios' ? (
    <IPhone><MobileApp p="ios" w={w} d={d} t={t} setLang={setShopLangFromApp} /></IPhone>
  ) : device === 'android' ? (
    <AndroidPhone><MobileApp p="android" w={w} d={d} t={t} setLang={setShopLangFromApp} /></AndroidPhone>
  ) : device === 'lite' ? (
    <LitePhone><LiteApp w={w} d={d} t={t} setLang={setShopLangFromApp} /></LitePhone>
  ) : null;

  const shopControls = (
    <div className="controls">
      <label className="select">
        <span className="sr">Shopkeeper device</span>
        <select value={device} onChange={(e) => setDevice(e.target.value)} aria-label="Shopkeeper device">
          <option value="ios">{ts('dev_ios')}</option>
          <option value="android">{ts('dev_android')}</option>
          <option value="lite">{ts('dev_lite')}</option>
          <option value="web">{ts('dev_web')}</option>
        </select>
      </label>
      <LangSelect value={shopLang} onChange={setShopLang} label={ts('app_lang')} />
    </div>
  );

  const storyCard = (
    <div className={'story' + (isWeb ? ' compact' : '')} lang={siteLang}>
      <div className="story-sec">{ts('step_of', { section: ts(SECTIONS[sec]), n: step + 1, total: STEPS.length })}</div>
      <h1>{ts('st' + (step + 1) + '_t')}</h1>
      <p>{ts('st' + (step + 1) + '_b')}</p>
      {!smart && step !== 6 && <p className="kp-note"><Icon name="phone" size={15} />{ts('kp_note')}</p>}
      <div className="progress"><div style={{ width: ((step + 1) / STEPS.length) * 100 + '%' }} /></div>
      <div className="story-btns">
        <button className="btn-ghost" onClick={() => goStep(step - 1)} disabled={step === 0}>← {ts('back')}</button>
        {last && <button className="btn-ghost" onClick={() => goStep(0)}>{ts('restart')}</button>}
        <button className="btn-navy" data-tour="next" onClick={() => (last ? openGallery() : goStep(step + 1))}>{last ? ts('gal_see') + ' →' : ts('next') + ' →'}</button>
      </div>
      <button className="tips-link" onClick={() => setTour(!tour)}>{tour ? ts('tour_hide') : ts('tour_show')}</button>
    </div>
  );

  const jump = (side, screen, extra = {}) => d(side === 'b' ? { type: 'buyer', screen, ...extra } : { type: 'shop', screen, ...extra });
  const explorePanel = (
    <div className="story explore" lang={siteLang}>
      <h1>{ts('explore_title')}</h1>
      <p>{ts('explore_body')}</p>
      <div className="ex-title">{ts('explore_buyer')}</div>
      <div className="ex-grid">
        <button onClick={() => jump('b', 'home', { device: 'smart' })}>{ts('home')}</button>
        <button onClick={() => jump('b', 'camera', { device: 'smart' })}>{ts('home_camera')}</button>
        <button onClick={() => jump('b', 'waPromise', { device: 'smart' })}>WhatsApp</button>
        <button onClick={() => jump('b', 'waReminder', { device: 'smart' })}>{ts('st11_t').split(':').pop().trim()}</button>
        <button onClick={() => d({ type: 'upi', amount: w.cust.sunita.owes || 280 })}>UPI</button>
        <button onClick={() => jump('b', 'smsEntry', { device: 'keypad' })}>SMS</button>
      </div>
      <div className="ex-title">{ts('explore_shop')}</div>
      <div className="ex-grid">
        <button onClick={() => d({ type: 'ob', step: 'lang' })}>{ts('sec_setup')}</button>
        <button onClick={() => jump('s', 'today')}>{ts('today')}</button>
        <button onClick={() => jump('s', 'customers')}>{ts('customers')}</button>
        <button onClick={() => jump('s', 'plan')}>{ts('ai_plan')}</button>
        <button onClick={() => jump('s', 'alert')}>{ts('alert_suggest')}</button>
        <button onClick={() => d({ type: 'request' })}>{ts('appr_title')}</button>
        <button onClick={() => jump('s', 'settings')}>{ts('settings')}</button>
        <button onClick={() => jump('s', 'addCredit')}>{ts('add_credit')}</button>
        <button onClick={() => jump('s', 'checkout')}>{ts('coming_soon')}</button>
      </div>
      <div className="story-btns">
        <button className="btn-ghost" onClick={() => goStep(step)}>{ts('reset')}</button>
        <button className="btn-navy" onClick={() => setExplore(false)}>{ts('back_story')}</button>
      </div>
    </div>
  );

  const galleryPanel = <div lang={siteLang} className="gal-wrap"><Gallery ts={ts} sel={galSel} onShow={showPart} onBack={() => setGallery(false)} compact={isWeb} /></div>;

  return (
    <div className={'app' + (touring ? ' tour ' + TOUR[step].focus.map((f) => 'tf-' + f).join(' ') + (tourWait ? ' tour-wait' : '') : '')}>
      <header lang={siteLang}>
        <div className="top"><div className="top-row">
        <div className="brand">
          <Logo size={40} />
          <div><div className="brand-name">Udhaar<span>Pay</span></div><div className="brand-sub">{ts('brand_sub')}</div></div>
        </div>

        <div className="top-right">
          <button className={'pill toggle' + (explore ? ' on' : '')} aria-pressed={explore} onClick={() => { setGallery(false); setExplore(!explore); }}><span className="knob" />{ts('explore')}</button>
          <button className="pill icon" aria-label={sound ? ts('sound_on') : ts('sound_off')} title={sound ? ts('sound_on') : ts('sound_off')} onClick={() => setSound(!sound)}><Icon name={sound ? 'speaker' : 'mute'} size={18} /></button>
          <LangSelect value={siteLang} onChange={changeSite} label={ts('site_lang')} dark />
        </div>
        </div></div>
        <nav className="sections" aria-label="Story sections">
          {SECTIONS.map((k, i) => (
            <button key={k} className={'pill' + (i === sec && !explore && !gallery ? ' on' : '')} onClick={() => { setExplore(false); setGallery(false); goStep(firstOf(i)); }}>{i + 1} · {ts(k)}</button>
          ))}
          <button className={'pill gal' + (gallery ? ' on' : '')} onClick={openGallery}><Icon name="spark" size={14} />{ts('gal_title')}</button>
        </nav>
      </header>

      {!isWeb ? (
        <main className="stage">
          {buyerCol}
          <section className="col mid">
            {gallery ? galleryPanel : explore ? explorePanel : storyCard}
            <Soundbox sb={w.soundbox} t={t} tEn={tEn} sound={sound} />
            {!explore && !gallery && step === STEPS.length - 1 && (
              <div className="cs-card" lang={siteLang}><div className="co-badge">{ts('coming_soon')}</div><h2>{ts('co_title')}</h2><p>{ts('co_sub')}</p><ComingSoonSteps t={ts} /></div>
            )}
            {!explore && !gallery && <div className="hint" lang={siteLang}>{ts('hint')}</div>}
          </section>
          <section className="col shop" aria-label={ts('shop_label')}>
            <div className="col-label">{ts('shop_label')}</div>
            {shopControls}
            <div className="device-wrap">{shopDevice}</div>
          </section>
        </main>
      ) : gallery ? (
        // web with All features open: dashboard left, the feature list right, the buyer's phone below
        <main className="stage web gal">
          <section className="col webcol" aria-label={ts('shop_label')}>
            <Browser title={'Razorpay ' + t('host_dash') + ' · UdhaarPay'}>
              <WebApp w={w} d={d} t={t} setLang={setShopLangFromApp} />
            </Browser>
            <Soundbox sb={w.soundbox} t={t} tEn={tEn} sound={sound} floating />
          </section>
          <section className="col galside">
            <div className="col-label">{ts('shop_label')}</div>
            {shopControls}
            <div lang={siteLang} className="gal-wrap"><Gallery ts={ts} sel={galSel} onShow={showPart} onBack={() => setGallery(false)} /></div>
          </section>
          <div className="buyer-below">{buyerCol}</div>
        </main>
      ) : (
        <main className="stage web">
          {buyerCol}
          <section className="col webcol" aria-label={ts('shop_label')}>
            <div className="webbar">
              {gallery ? galleryPanel : explore ? explorePanel : storyCard}
              <div className="webbar-side"><div className="col-label">{ts('shop_label')}</div>{shopControls}</div>
            </div>
            <Browser title={'Razorpay ' + t('host_dash') + ' · UdhaarPay'}>
              <WebApp w={w} d={d} t={t} setLang={setShopLangFromApp} />
            </Browser>
            <Soundbox sb={w.soundbox} t={t} tEn={tEn} sound={sound} floating />
          </section>
        </main>
      )}
      {touring && <Tour step={step} cfg={TOUR[step]} w={w} ts={ts} onAdvance={tourAdvance} onHide={() => setTour(false)} onWait={setTourWait} />}
      {handoff && <Handoff ts={ts} onDone={() => setHandoff(false)} />}
      <Analytics />
    </div>
  );
}
