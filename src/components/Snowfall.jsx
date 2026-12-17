import React, { useEffect, useRef, useSyncExternalStore } from 'react';
import { storageGet, storageSet } from '../utils/storage';

/**
 * Seasonal snowfall (December–January). A fixed canvas that never takes clicks.
 * Off for visitors with "reduce motion", and the header button turns it off (remembered).
 */
const KEY = 'handnotes_snow';
const listeners = new Set();

export const snowSeason = () => {
  const m = new Date().getMonth();
  return m === 11 || m === 0;
};

function readEnabled() {
  if (!snowSeason()) return false;
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
  return storageGet(KEY) !== 'off';
}

let enabled = readEnabled();

export function setSnow(on) {
  enabled = on;
  storageSet(KEY, on ? 'on' : 'off');
  listeners.forEach((l) => l());
}

export function useSnow() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => enabled,
    () => false
  );
}

export default function Snowfall() {
  const on = useSnow();
  const ref = useRef(null);

  useEffect(() => {
    if (!on) return;
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    let w = 0;
    let h = 0;
    let flakes = [];
    let raf = 0;
    let last = performance.now();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const make = (anywhere) => ({
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : -10,
      r: 1 + Math.random() * 2.6,
      vy: 18 + Math.random() * 34, // px per second
      sway: 10 + Math.random() * 22,
      phase: Math.random() * Math.PI * 2,
      speed: 0.4 + Math.random() * 0.8,
      a: 0.45 + Math.random() * 0.5,
    });

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(110, (w * h) / 16000));
      flakes = Array.from({ length: count }, () => make(true));
    };

    // Light theme: white flakes with a soft blue rim so they read on white paper
    const isDark = () => document.documentElement.getAttribute('data-theme') === 'dark';

    const frame = (t) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      ctx.clearRect(0, 0, w, h);
      const dark = isDark();
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(110,140,195,0.35)';
      for (const f of flakes) {
        f.y += f.vy * dt;
        f.phase += f.speed * dt;
        const x = f.x + Math.sin(f.phase) * f.sway;
        if (f.y > h + 10) Object.assign(f, make(false));
        ctx.beginPath();
        ctx.fillStyle = `rgba(255,255,255,${dark ? f.a : 0.95})`;
        ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
        if (!dark) ctx.stroke();
      }
      raf = requestAnimationFrame(frame);
    };

    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    resize();
    raf = requestAnimationFrame(frame);
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [on]);

  if (!on) return null;
  return <canvas ref={ref} className="snowfall" aria-hidden="true" />;
}
