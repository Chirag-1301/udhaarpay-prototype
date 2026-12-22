import { useEffect, useState } from 'react';

const reduced = () => {
  try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; }
};

// Plays a short scripted animation. `times` are the moments (ms) at which phase 1, 2, 3… begin.
// Returns the current phase; when `enabled` is false (or the viewer prefers less motion)
// it jumps straight to the last phase. Changing `key` replays the script.
export default function usePhases(times, key, enabled = true) {
  const end = times.length;
  const [phase, setPhase] = useState(enabled && !reduced() ? 0 : end);
  useEffect(() => {
    if (!enabled || reduced()) { setPhase(end); return undefined; }
    setPhase(0);
    const ids = times.map((ms, i) => setTimeout(() => setPhase(i + 1), ms));
    return () => ids.forEach(clearTimeout);
  }, [key, enabled]); // eslint-disable-line react-hooks/exhaustive-deps
  return phase;
}

// Plays `times` once `running` turns true (starting from phase 0), then calls onEnd.
// While not running it stays at phase 0, so a card can wait for a tap.
export function useScript(times, running, onEnd, key) {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    if (!running) { setPhase(0); return undefined; }
    if (reduced()) { setPhase(times.length); if (onEnd) onEnd(); return undefined; }
    setPhase(0);
    const ids = times.map((ms, i) => setTimeout(() => {
      setPhase(i + 1);
      if (i === times.length - 1 && onEnd) onEnd();
    }, ms));
    return () => ids.forEach(clearTimeout);
  }, [running, key]); // eslint-disable-line react-hooks/exhaustive-deps
  return phase;
}
