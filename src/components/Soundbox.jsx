import React, { useEffect, useRef, useState } from 'react';
import { Icon } from './Frames.jsx';
import { rupees, bcpOf } from '../i18n/index.js';

let audioCtx;
function tones(kind) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const notes = kind === 'paid' ? [[1318.5, 0, 0.16], [1760, 0.16, 0.5]] : kind === 'chime' ? [[1046.5, 0, 1.1]] : [[659.3, 0, 0.22], [880, 0.22, 0.55]];
    const now = audioCtx.currentTime + 0.02;
    for (const [f, start, dur] of notes) {
      const o = audioCtx.createOscillator(); const g = audioCtx.createGain();
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, now + start);
      g.gain.exponentialRampToValueAtTime(kind === 'chime' ? 0.12 : 0.22, now + start + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);
      o.connect(g).connect(audioCtx.destination); o.start(now + start); o.stop(now + start + dur + 0.05);
    }
  } catch { /* no audio available */ }
}

// Speaks text with a voice for the language if the browser has one; otherwise stays quiet
// rather than reading Indian-language text with an English voice.
export function speak(text, bcp, fallbackText) {
  try {
    const synth = window.speechSynthesis; if (!synth) return;
    const voices = synth.getVoices();
    const base = bcp.split('-')[0];
    let voice = voices.find((v) => v.lang === bcp) || voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(base));
    let say = text;
    if (!voice && base !== 'en' && fallbackText) { say = fallbackText; voice = voices.find((v) => v.lang === 'en-IN') || voices.find((v) => v.lang && v.lang.startsWith('en')); }
    else if (!voice && base !== 'en') return;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(say);
    if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = bcp;
    u.rate = 1.0;
    synth.speak(u);
  } catch { /* speech not available */ }
}

export function soundboxText(sb, t) {
  if (!sb) return '';
  if (sb.kind === 'promise') return t('sb_promise', { amount: rupees(sb.amount), date: t.dateLong(sb.date) });
  if (sb.kind === 'paid') return t('sb_paid', { amount: rupees(sb.amount) });
  if (sb.kind === 'amount') return t('sb_amount_only', { amount: rupees(sb.amount) });
  if (sb.kind === 'test') return t('sb_test');
  return t('sb_chime_text');
}

export default function Soundbox({ sb, t, tEn, sound, floating }) {
  const [shown, setShown] = useState(null);
  const timer = useRef();
  useEffect(() => {
    if (!sb) { setShown(null); return; }
    setShown(sb);
    if (sound) {
      tones(sb.kind);
      if (sb.kind !== 'chime') setTimeout(() => speak(soundboxText(sb, t), bcpOf(t.code), soundboxText(sb, tEn)), 650);
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setShown(null), 9000);
    return () => clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sb && sb.key]);

  if (!shown) return null;
  const label = shown.kind === 'paid' ? t('sb_pay_tone') : shown.kind === 'chime' ? t('sb_chime') : t('sb_credit_tone');
  const display = shown.kind === 'chime' ? '•' : shown.kind === 'test' ? '✓' : rupees(shown.amount) + (shown.kind === 'paid' ? ' ✓' : shown.kind === 'amount' ? '' : ' · ' + t.date(shown.date));
  return (
    <div className={'soundbox' + (floating ? ' floating' : '')} role="status" aria-live="polite" lang={t.code}>
      <div className="sb-device" aria-hidden="true">
        <div className="sb-lcd">{display}</div>
        <div className="sb-grille" />
      </div>
      <div className="sb-text">
        <div className="sb-label"><Icon name="speaker" size={16} color="#7CC0FF" />{t('sb_title')} · {label}</div>
        <div className="sb-say">{shown.kind === 'chime' ? soundboxText(shown, t) : '“' + soundboxText(shown, t) + '”'}</div>
        <div className="sb-note">{t('sb_note')}</div>
      </div>
    </div>
  );
}
