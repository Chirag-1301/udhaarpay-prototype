import React, { useLayoutEffect, useRef } from 'react';
import { Logo, Icon } from './Frames.jsx';

// A short scene between setup and the buyer flow.
// The camera pulls back from Ramesh's phone to show him at his counter, Sunita walks in and buys groceries,
// takes out her phone, and the camera pushes into it, landing exactly on the buyer phone on the page.
// Everything moves with transform and opacity only, through the Web Animations API, so it runs on the compositor.

const T = 6000; // ms
const VB = { w: 1600, h: 900 }; // scene drawing units
const R_PHONE = { x: 1164, y: 410, h: 117 }; // Ramesh's phone: centre and height, in drawing units
const S_PHONE = { x: 448, y: 387, h: 99 }; // Sunita's phone
const EASE = 'cubic-bezier(.65,0,.35,1)';
const OUT = 'cubic-bezier(.2,.75,.25,1)';
const POP = 'cubic-bezier(.3,1.5,.5,1)';

// keyframes written as [ms, props, easing-into-next]
function kf(list) {
  const out = list.map(([ms, props, easing]) => ({ ...props, offset: Math.min(1, Math.max(0, ms / T)), ...(easing ? { easing } : {}) }));
  if (out[0].offset > 0) out.unshift({ ...out[0], offset: 0, easing: 'linear' });
  if (out[out.length - 1].offset < 1) out.push({ ...out[out.length - 1], offset: 1 });
  return out;
}

const PACKS = ['#E4572E', '#F3A712', '#2E86AB', '#29A35A', '#A23B72', '#F6D55C', '#3A7CA5', '#E07A5F', '#81B29A', '#D7263D', '#3395FF', '#8B5E3C', '#F28C28', '#1F8A85', '#6C5B7B', '#C06C84'];

function Wall({ shop }) {
  return (
    <svg viewBox={`0 0 ${VB.w} ${VB.h}`} preserveAspectRatio="none">
      <defs>
        <linearGradient id="ho-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#24356A" /><stop offset=".55" stopColor="#E9875A" /><stop offset="1" stopColor="#F6C68B" />
        </linearGradient>
        <radialGradient id="ho-glow" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#FFE7A3" stopOpacity=".85" /><stop offset="1" stopColor="#FFE7A3" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="-1600" y="-900" width="4800" height="2700" fill="#E4EFEA" />
      <rect x="-1600" y="-900" width="2120" height="900" fill="#24356A" />
      <rect x="-1600" y="0" width="2120" height="780" fill="url(#ho-sky)" />
      <path d="M-1600 640 H0 h60 v-90 h70 v60 h50 v-120 h80 v100 h60 v-70 h90 v90 h110 v-40 v170 H-1600 Z" fill="#26304A" opacity=".85" />
      <rect x="500" y="-900" width="40" height="1680" fill="#C3D3CC" />
      <rect x="-1600" y="780" width="4800" height="1200" fill="#D8CCB2" />
      <rect x="640" y="36" width="440" height="72" rx="12" fill="#072654" />
      <text x="860" y="83" textAnchor="middle" fontSize="34" fontWeight="700" fill="#fff" fontFamily="Inter, sans-serif">{shop}</text>
      {[180, 310, 440].map((y, r) => (
        <g key={y}>
          {Array.from({ length: 16 }).map((_, i) => {
            const h = 58 + ((i * 37 + r * 23) % 44);
            const c = PACKS[(i * 5 + r * 3) % PACKS.length];
            return (
              <g key={i}>
                <rect x={634 + i * 60} y={y - h} width="46" height={h} rx="5" fill={c} />
                <rect x={640 + i * 60} y={y - h + 14} width="34" height="10" rx="2" fill="#fff" opacity=".75" />
              </g>
            );
          })}
          <rect x="620" y={y} width="980" height="16" rx="3" fill="#9A6B44" />
        </g>
      ))}
      <circle cx="1000" cy="84" r="190" fill="url(#ho-glow)" />
      <line x1="1000" y1="0" x2="1000" y2="70" stroke="#55585F" strokeWidth="4" />
      <circle cx="1000" cy="84" r="15" fill="#FFE9A8" />
    </svg>
  );
}

function Ramesh() {
  return (
    <svg viewBox={`0 0 ${VB.w} ${VB.h}`} preserveAspectRatio="none">
      <g transform="translate(-60 0)">
        <path d="M1128 610 Q1128 362 1240 340 Q1352 362 1352 610 Z" fill="#3E6FB0" />
        <rect x="1222" y="298" width="36" height="52" fill="#A86B43" />
        <circle cx="1180" cy="258" r="12" fill="#AE6E47" /><circle cx="1300" cy="258" r="12" fill="#AE6E47" />
        <circle cx="1240" cy="252" r="60" fill="#B9784E" />
        <path d="M1180 245 Q1182 184 1240 181 Q1300 184 1302 245 Q1290 209 1240 207 Q1192 209 1180 245 Z" fill="#2B1D16" />
        <circle cx="1218" cy="255" r="6" fill="#2B1D16" /><circle cx="1262" cy="255" r="6" fill="#2B1D16" />
        <path d="M1213 281 Q1240 271 1267 281 Q1252 292 1240 286 Q1228 292 1213 281 Z" fill="#2B1D16" />
        <path d="M1227 297 Q1240 305 1253 297" stroke="#7A3E2A" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M1213 346 L1240 382 L1267 346" stroke="#fff" strokeWidth="6" fill="none" strokeLinejoin="round" />
        <path d="M1318 382 Q1322 470 1300 486 Q1270 496 1234 470" stroke="#3E6FB0" strokeWidth="40" fill="none" strokeLinecap="round" />
        <circle cx="1228" cy="466" r="20" fill="#B9784E" />
      </g>
    </svg>
  );
}

function Counter() {
  return (
    <svg viewBox={`0 0 ${VB.w} ${VB.h}`} preserveAspectRatio="none">
      <rect x="605" y="572" width="2600" height="262" fill="#A8714A" />
      {[640, 900, 1160, 1420].map((x) => <rect key={x} x={x} y="600" width="220" height="200" rx="8" fill="none" stroke="#C38D63" strokeWidth="4" />)}
      <rect x="590" y="548" width="2600" height="28" rx="6" fill="#7A4B2C" />
    </svg>
  );
}

function QrAndSoundbox() {
  const mods = [[0, 3], [1, 4], [2, 3], [3, 0], [3, 2], [4, 1], [4, 4], [2, 1], [1, 2], [3, 4], [4, 3]];
  return (
    <svg viewBox={`0 0 ${VB.w} ${VB.h}`} preserveAspectRatio="none">
      <rect x="930" y="404" width="100" height="146" rx="10" fill="#8B5E3C" />
      <text x="980" y="428" textAnchor="middle" fontSize="15" fontWeight="700" fill="#fff" fontFamily="Inter, sans-serif">UdhaarPay</text>
      <rect x="944" y="438" width="72" height="72" rx="4" fill="#fff" />
      {[[948, 442], [994, 442], [948, 488]].map(([x, y]) => <g key={x + '-' + y}><rect x={x} y={y} width="18" height="18" fill="#1B1F27" /><rect x={x + 4} y={y + 4} width="10" height="10" fill="#fff" /><rect x={x + 7} y={y + 7} width="4" height="4" fill="#1B1F27" /></g>)}
      {mods.map(([c, r]) => <rect key={c + '-' + r} x={970 + c * 8} y={466 + r * 8} width="6" height="6" fill="#1B1F27" />)}
      <text x="980" y="536" textAnchor="middle" fontSize="13" fill="#F6E7D6" fontFamily="Inter, sans-serif">add to tab</text>
      <rect x="1050" y="490" width="90" height="60" rx="14" fill="#1B1F27" />
      {Array.from({ length: 12 }).map((_, i) => <circle key={i} cx={1068 + (i % 6) * 11} cy={520 + Math.floor(i / 6) * 11} r="2.6" fill="#4A505C" />)}
      <rect x="1062" y="500" width="26" height="6" rx="3" fill="#3395FF" />
    </svg>
  );
}

const ITEMS = [
  { id: 'rice', ox: 687, el: <g><path d="M648 548 Q640 470 660 455 L715 455 Q735 470 727 548 Z" fill="#F4EBDD" stroke="#D8C9AE" strokeWidth="3" /><rect x="660" y="495" width="55" height="26" rx="3" fill="#E4572E" /><path d="M668 456 Q687 444 706 456" stroke="#B89F7A" strokeWidth="4" fill="none" /></g> },
  { id: 'oil', ox: 772, el: <g><rect x="762" y="438" width="20" height="20" rx="3" fill="#2E7D32" /><rect x="752" y="455" width="40" height="93" rx="10" fill="#F3C623" /><rect x="752" y="490" width="40" height="26" fill="#fff" /></g> },
  { id: 'biscuits', ox: 848, el: <g><rect x="808" y="500" width="80" height="48" rx="6" fill="#D7263D" /><rect x="808" y="515" width="80" height="12" fill="#F6D55C" /></g> },
];

function Sunita() {
  return (
    <svg viewBox={`0 0 ${VB.w} ${VB.h}`} preserveAspectRatio="none">
      <g transform="translate(40 0)">
        <path d="M368 424 Q350 470 348 540" stroke="#1F8A85" strokeWidth="26" fill="none" strokeLinecap="round" />
        <rect x="316" y="532" width="64" height="74" rx="10" fill="#E9C46A" /><path d="M330 534 Q348 506 366 534" stroke="#C99B3C" strokeWidth="5" fill="none" />
        <path d="M340 782 Q350 470 410 400 Q470 470 480 782 Z" fill="#1F8A85" />
        <path d="M372 430 Q420 520 470 470 L478 500 Q420 560 366 470 Z" fill="#F28C28" />
        <ellipse cx="385" cy="786" rx="22" ry="8" fill="#4A3428" /><ellipse cx="440" cy="786" rx="22" ry="8" fill="#4A3428" />
        <rect x="396" y="334" width="28" height="42" fill="#8D5A3B" />
        <circle cx="410" cy="300" r="48" fill="#9B6342" />
        <path d="M362 300 Q360 244 410 241 Q462 244 458 300 Q452 267 410 265 Q368 267 362 300 Z" fill="#1E1410" />
        <circle cx="448" cy="262" r="20" fill="#1E1410" />
        <circle cx="410" cy="282" r="4" fill="#C0392B" />
        <circle cx="393" cy="303" r="5" fill="#1E1410" /><circle cx="427" cy="303" r="5" fill="#1E1410" />
        <path d="M398 322 Q410 330 422 322" stroke="#6B3423" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M452 420 Q478 468 462 474 Q440 476 414 444" stroke="#1F8A85" strokeWidth="28" fill="none" strokeLinecap="round" />
        <circle cx="410" cy="440" r="16" fill="#9B6342" />
      </g>
    </svg>
  );
}

function PhoneActor({ kind, rect, children, actorRef }) {
  const style = rect ? { left: rect.left, top: rect.top, width: rect.width, height: rect.height, borderRadius: kind === 'web' ? 10 : rect.width * 0.15 } : { display: 'none' };
  return <div ref={actorRef} className={'ho-actor ' + kind} style={style}>{children}</div>;
}

export default function Handoff({ ts, onDone }) {
  const root = useRef(null); const stage = useRef(null); const scene = useRef(null); const cam = useRef(null);
  const actA = useRef(null); const actB = useRef(null);
  const walk = useRef(null); const bob = useRef(null); const qr = useRef(null); const price = useRef(null);
  const items = useRef([]); const caps = useRef([]); const labR = useRef(null); const labS = useRef(null); const when = useRef(null);
  const rects = useRef({ a: null, b: null, web: false });
  const finished = useRef(false);

  const from = document.querySelector('.col.shop .frame') || document.querySelector('.webcol .browser');
  const to = document.querySelector('.col.buyer .frame');
  rects.current = { a: from ? from.getBoundingClientRect() : null, b: to ? to.getBoundingClientRect() : null, web: !!(from && from.classList.contains('browser')) };

  useLayoutEffect(() => {
    const anims = [];
    const finish = () => { if (finished.current) return; finished.current = true; anims.forEach((a) => a.cancel()); onDone(); };
    const run = (el, list) => { if (el) anims.push(el.animate(kf(list), { duration: T, fill: 'both' })); };
    const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const st = stage.current.getBoundingClientRect();
    const k = st.width / VB.w;
    const toScreen = (p) => ({ x: st.left + p.x * k, y: st.top + p.y * k, h: p.h * k });
    const zoomAt = (p, s) => `translate(${p.x * k * (1 - s)}px, ${p.y * k * (1 - s)}px) scale(${s})`;
    const fly = (r, p, rot, extra = 1) => {
      const q = toScreen(p); const s = (q.h / r.height) * extra;
      return `translate(${q.x - (r.left + r.width / 2)}px, ${q.y - (r.top + r.height / 2)}px) rotate(${rot}deg) scale(${s})`;
    };
    const { a, b } = rects.current;

    // give the browser a few frames to paint the scene layers before anything moves
    let raf2; let raf3;
    const raf1 = setTimeout(() => { raf2 = requestAnimationFrame(() => { raf3 = requestAnimationFrame(() => {
      // scene in, hold, out
      run(scene.current, [[0, { opacity: 0.01 }, OUT], [450, { opacity: 1 }], [4900, { opacity: 1 }, EASE], [5500, { opacity: 0 }]]);
      run(when.current, [[900, { opacity: 0, transform: 'translateY(-8px)' }, OUT], [1350, { opacity: 1, transform: 'none' }], [4800, { opacity: 1, transform: 'none' }], [5200, { opacity: 0, transform: 'none' }]]);
      [[300, 2150], [2350, 3850], [4000, 5500]].forEach(([inn, out], i) => run(caps.current[i], [[inn, { opacity: 0, transform: 'translate(-50%, 10px)' }, OUT], [inn + 350, { opacity: 1, transform: 'translate(-50%, 0)' }], [out, { opacity: 1, transform: 'translate(-50%, 0)' }, EASE], [out + 300, { opacity: 0, transform: 'translate(-50%, -6px)' }]]));
      run(labR.current, [[650, { opacity: 0, transform: 'translate(-50%, 8px)' }, OUT], [1050, { opacity: 1, transform: 'translate(-50%, 0)' }], [4800, { opacity: 1, transform: 'translate(-50%, 0)' }], [5100, { opacity: 0, transform: 'translate(-50%, 0)' }]]);
      run(labS.current, [[2250, { opacity: 0, transform: 'translate(-50%, 8px)' }, OUT], [2650, { opacity: 1, transform: 'translate(-50%, 0)' }], [4600, { opacity: 1, transform: 'translate(-50%, 0)' }], [4900, { opacity: 0, transform: 'translate(-50%, 0)' }]]);
      if (still) {
        run(actA.current, [[0, { opacity: 1 }], [400, { opacity: 0 }]]);
        run(actB.current, [[5200, { opacity: 0 }], [5600, { opacity: 1 }], [5750, { opacity: 1 }], [6000, { opacity: 0 }]]);
      } else {
        // camera: pull back from Ramesh's phone, hold, then push into Sunita's
        run(cam.current, [[0, { transform: zoomAt(R_PHONE, 1.1) }, EASE], [1250, { transform: zoomAt(R_PHONE, 1) }], [4700, { transform: zoomAt(S_PHONE, 1) }, EASE], [5550, { transform: zoomAt(S_PHONE, 1.25) }]]);
        if (a && rects.current.web) run(actA.current, [[0, { opacity: 1, transform: 'none' }, EASE], [650, { opacity: 0, transform: 'scale(.94)' }]]);
        else if (a) { const inHand = fly(a, R_PHONE, -6); run(actA.current, [[0, { transform: 'none', opacity: 1 }, EASE], [1150, { transform: inHand, opacity: 1 }], [4900, { transform: inHand, opacity: 1 }, EASE], [5400, { transform: inHand, opacity: 0 }]]); }
        run(walk.current, [[0, { transform: `translateX(${-0.42 * st.width}px)` }], [1150, { transform: `translateX(${-0.42 * st.width}px)` }, OUT], [2350, { transform: 'none' }]]);
        run(bob.current, [[1150, { transform: 'none' }, 'ease-in-out'], [1450, { transform: `translateY(${-10 * k}px)` }, 'ease-in-out'], [1750, { transform: 'none' }, 'ease-in-out'], [2050, { transform: `translateY(${-10 * k}px)` }, 'ease-in-out'], [2350, { transform: 'none' }]]);
        items.current.forEach((el, i) => { const t0 = 2550 + i * 230; run(el, [[t0, { opacity: 0, transform: `translateY(${-150 * k}px)` }, 'cubic-bezier(.5,0,.75,0)'], [t0 + 320, { opacity: 1, transform: `translateY(${6 * k}px) scaleY(.94)` }, OUT], [t0 + 470, { opacity: 1, transform: 'none' }]]); });
        run(price.current, [[3300, { opacity: 0, transform: 'translate(-50%, -50%) scale(.4)' }, POP], [3700, { opacity: 1, transform: 'translate(-50%, -50%) scale(1)' }], [4700, { opacity: 1, transform: 'translate(-50%, -50%) scale(1)' }], [5000, { opacity: 0, transform: 'translate(-50%, -50%) scale(1)' }]]);
        run(qr.current, [[4050, { transform: 'none' }, 'ease-in-out'], [4300, { transform: 'scale(1.14)' }, 'ease-in-out'], [4550, { transform: 'none' }, 'ease-in-out'], [4800, { transform: 'scale(1.14)' }, 'ease-in-out'], [5050, { transform: 'none' }]]);
        if (b) run(actB.current, [[4150, { opacity: 0, transform: fly(b, S_PHONE, 16, 0.55) }, POP], [4550, { opacity: 1, transform: fly(b, S_PHONE, -4) }], [4750, { opacity: 1, transform: fly(b, S_PHONE, -4) }, EASE], [5650, { opacity: 1, transform: 'none' }], [5750, { opacity: 1, transform: 'none' }, 'linear'], [6000, { opacity: 0, transform: 'none' }]]);
      }
      if (anims[0]) anims[0].finished.then(finish).catch(() => {});
      else finish();
    }); }); }, 140);
    root.current.finish = finish;
    return () => { clearTimeout(raf1); cancelAnimationFrame(raf2); cancelAnimationFrame(raf3); anims.forEach((x) => x.cancel()); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const pct = (x, y) => ({ left: (x / VB.w) * 100 + '%', top: (y / VB.h) * 100 + '%' });
  const origin = (x, y) => ({ transformOrigin: (x / VB.w) * 100 + '% ' + (y / VB.h) * 100 + '%' });
  const { a, b, web } = rects.current;
  // fit the part of the scene that matters (Sunita to Ramesh) into the window, and fill the rest of the window
  const vw = window.innerWidth; const vh = window.innerHeight;
  const k = Math.max(vw / VB.w, Math.min(vh / VB.h, vw / 1080));
  const stageStyle = { width: VB.w * k, height: VB.h * k, left: vw / 2 - 840 * k, top: vh / 2 - (VB.h / 2) * k };
  return (
    <div className="ho" ref={root} role="dialog" aria-label={ts('ho_cap1')}>
      <div className="ho-scene" ref={scene}>
        <div className="ho-stage" ref={stage} style={stageStyle}>
          <div className="ho-cam" ref={cam}>
            <div className="ho-layer"><Wall shop={ts('shop')} /></div>
            <div className="ho-layer"><Ramesh /></div>
            <div className="ho-layer"><Counter /></div>
            <div className="ho-layer moves" ref={qr} style={origin(980, 478)}><QrAndSoundbox /></div>
            {ITEMS.map((it, i) => (
              <div key={it.id} className="ho-layer moves" ref={(el) => { items.current[i] = el; }} style={origin(it.ox, 548)}>
                <svg viewBox={`0 0 ${VB.w} ${VB.h}`} preserveAspectRatio="none">{it.el}</svg>
              </div>
            ))}
            <div className="ho-layer moves" ref={walk}><div className="ho-layer moves" ref={bob}><Sunita /></div></div>
            <div className="ho-price" ref={price} style={pct(770, 395)}>₹280</div>
            <div className="ho-label" ref={labR} style={pct(1180, 150)}>{ts('ho_ramesh')}</div>
            <div className="ho-label sunita" ref={labS} style={pct(450, 205)}>{ts('ho_sunita')}</div>
          </div>
        </div>
        <div className="ho-when" ref={when}><Icon name="calendar" size={16} />{ts('ho_time')}</div>
        {[web ? 'ho_cap1w' : 'ho_cap1', 'ho_cap2', 'ho_cap3'].map((key, i) => <div key={key} className="ho-cap" ref={(el) => { caps.current[i] = el; }}>{ts(key)}</div>)}
      </div>
      <PhoneActor kind={web ? 'web' : 'phone'} rect={a} actorRef={actA}>
        <div className="ho-screen light"><Logo size={64} /><b>UdhaarPay</b><span className="ho-ok"><Icon name="check" size={16} color="#0F7A45" width={3} />{ts('conn_done')}</span></div>
      </PhoneActor>
      <PhoneActor kind="phone" rect={b} actorRef={actB}>
        <div className="ho-screen home"><div className="ho-time">7:30</div><div className="ho-date">{ts.dateLong('2027-01-18')}</div><div className="ho-dock"><i style={{ background: '#3A3F4A' }} /><i style={{ background: '#1FA855' }} /><i style={{ background: '#3395FF' }} /></div></div>
      </PhoneActor>
      <button className="ho-skip" onClick={() => root.current && root.current.finish && root.current.finish()}>{ts('ho_skip')}</button>
    </div>
  );
}
