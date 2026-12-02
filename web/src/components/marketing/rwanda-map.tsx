'use client';

import { useReducedMotion } from 'motion/react';
import { useTheme } from 'next-themes';
import { useEffect, useRef, useState } from 'react';

/** Rwanda's outline (lon, lat), simplified from Natural Earth admin-0. */
const OUTLINE: Array<[number, number]> = [
  [30.419, -1.135],
  [30.597, -1.341],
  [30.816, -1.699],
  [30.796, -1.99],
  [30.758, -2.287],
  [30.47, -2.414],
  [30.2, -2.355],
  [29.938, -2.348],
  [29.78, -2.62],
  [29.632, -2.918],
  [29.33, -2.86],
  [29.025, -2.839],
  [29.07, -2.56],
  [29.117, -2.292],
  [29.255, -2.215],
  [29.27, -1.92],
  [29.292, -1.62],
  [29.44, -1.47],
  [29.579, -1.341],
  [29.822, -1.443],
  [30.1, -1.29],
  [30.419, -1.135],
];

const CITIES = [
  { name: 'Kigali', lon: 30.06, lat: -1.95, hub: true },
  { name: 'Musanze', lon: 29.63, lat: -1.5 },
  { name: 'Rubavu', lon: 29.37, lat: -1.71 },
  { name: 'Huye', lon: 29.74, lat: -2.58 },
  { name: 'Rusizi', lon: 29.17, lat: -2.46 },
  { name: 'Nyagatare', lon: 30.33, lat: -1.32 },
  { name: 'Rwamagana', lon: 30.43, lat: -1.95 },
  { name: 'Muhanga', lon: 29.75, lat: -2.08 },
  { name: 'Karongi', lon: 29.4, lat: -2.06 },
  { name: 'Kirehe', lon: 30.64, lat: -2.24 },
];

const LON0 = 28.98;
const LON1 = 30.86;
const LAT0 = -1.09;
const LAT1 = -2.96;

function inside(lon: number, lat: number) {
  let hit = false;
  for (let i = 0, j = OUTLINE.length - 1; i < OUTLINE.length; j = i++) {
    const [xi, yi] = OUTLINE[i];
    const [xj, yj] = OUTLINE[j];
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

export function RwandaMap({ label, className }: { label: string; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const { resolvedTheme } = useTheme();
  const reduce = useReducedMotion();
  const [hubPos, setHubPos] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const css = getComputedStyle(wrap);
    const dotColor = css.getPropertyValue('--line-strong').trim() || '#d4d4d4';
    const dark = css.colorScheme.includes('dark');

    let size = 0;
    let dpr = 1;
    let dots: Array<{ x: number; y: number }> = [];
    let cities: Array<{ x: number; y: number; hub?: boolean }> = [];
    let raf = 0;
    let visible = true;
    const start = performance.now();

    const project = (lon: number, lat: number) => ({
      x: ((lon - LON0) / (LON1 - LON0)) * size,
      y: ((lat - LAT0) / (LAT1 - LAT0)) * size,
    });

    const layout = () => {
      size = wrap.clientWidth;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = size * dpr;
      canvas.height = size * dpr;
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;
      const step = Math.max(7, size / 58);
      dots = [];
      for (let y = step / 2; y < size; y += step) {
        for (let x = step / 2; x < size; x += step) {
          const lon = LON0 + (x / size) * (LON1 - LON0);
          const lat = LAT0 + (y / size) * (LAT1 - LAT0);
          if (inside(lon, lat)) dots.push({ x, y });
        }
      }
      cities = CITIES.map((c) => ({ ...project(c.lon, c.lat), hub: c.hub }));
      const hub = cities.find((c) => c.hub)!;
      setHubPos({ x: (hub.x / size) * 100, y: (hub.y / size) * 100 });
    };

    const draw = (now: number) => {
      const t = (now - start) / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);
      const hub = cities.find((c) => c.hub)!;
      const r = Math.max(1.2, size / 300);

      // dot matrix, warming up near each city
      for (const d of dots) {
        let heat = 0;
        for (const c of cities) {
          const dist = Math.hypot(d.x - c.x, d.y - c.y);
          const reach = c.hub ? size * 0.13 : size * 0.045;
          if (dist < reach) heat = Math.max(heat, 1 - dist / reach);
        }
        if (heat > 0.02) {
          ctx.fillStyle = `rgba(244, 68, 46, ${0.12 + heat * heat * (dark ? 0.8 : 0.7)})`;
        } else {
          ctx.fillStyle = dotColor;
        }
        ctx.beginPath();
        ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // arcs: gear travelling from each town to the hub
      cities.forEach((c, i) => {
        if (c.hub) return;
        const period = 4.2;
        const phase = ((t + i * 0.73) % period) / period;
        const mx = (c.x + hub.x) / 2;
        const my = (c.y + hub.y) / 2 - Math.hypot(hub.x - c.x, hub.y - c.y) * 0.35;
        const head = Math.min(1, phase * 1.6);
        const tail = Math.max(0, head - 0.35);
        if (phase < 0.75) {
          ctx.beginPath();
          for (let s = 0; s <= 24; s++) {
            const u = tail + ((head - tail) * s) / 24;
            const x = (1 - u) ** 2 * c.x + 2 * (1 - u) * u * mx + u ** 2 * hub.x;
            const y = (1 - u) ** 2 * c.y + 2 * (1 - u) * u * my + u ** 2 * hub.y;
            if (s === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          const grad = ctx.createLinearGradient(c.x, c.y, hub.x, hub.y);
          grad.addColorStop(0, dark ? 'rgba(255,255,255,0.05)' : 'rgba(23,23,23,0.04)');
          grad.addColorStop(1, dark ? 'rgba(255,255,255,0.85)' : 'rgba(23,23,23,0.55)');
          ctx.strokeStyle = grad;
          ctx.lineWidth = Math.max(1, size / 380);
          ctx.lineCap = 'round';
          ctx.stroke();
          const hx = (1 - head) ** 2 * c.x + 2 * (1 - head) * head * mx + head ** 2 * hub.x;
          const hy = (1 - head) ** 2 * c.y + 2 * (1 - head) * head * my + head ** 2 * hub.y;
          ctx.fillStyle = dark ? '#ffffff' : '#171717';
          ctx.beginPath();
          ctx.arc(hx, hy, r * 1.3, 0, Math.PI * 2);
          ctx.fill();
        }
        // town pin
        ctx.fillStyle = dark ? 'rgba(255,255,255,0.9)' : 'rgba(23,23,23,0.75)';
        ctx.beginPath();
        ctx.arc(c.x, c.y, r * 1.6, 0, Math.PI * 2);
        ctx.fill();
      });

      // hub pulse
      const pulse = (t % 2.2) / 2.2;
      ctx.strokeStyle = `rgba(244, 68, 46, ${0.6 * (1 - pulse)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(hub.x, hub.y, r * 3 + pulse * size * 0.06, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#F4442E';
      ctx.beginPath();
      ctx.arc(hub.x, hub.y, r * 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(hub.x, hub.y, r * 1.1, 0, Math.PI * 2);
      ctx.fill();

      if (!reduce && visible) raf = requestAnimationFrame(draw);
    };

    layout();
    raf = requestAnimationFrame(draw);

    const ro = new ResizeObserver(() => {
      layout();
      if (reduce) draw(performance.now());
    });
    ro.observe(wrap);
    const io = new IntersectionObserver(([entry]) => {
      const was = visible;
      visible = entry.isIntersecting;
      if (visible && !was && !reduce) raf = requestAnimationFrame(draw);
    });
    io.observe(wrap);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [resolvedTheme, reduce]);

  return (
    <div ref={wrapRef} className={className} style={{ position: 'relative', aspectRatio: '1 / 1' }}>
      <canvas ref={canvasRef} aria-label={label} role="img" />
      {hubPos && (
        <span
          className="pointer-events-none absolute flex items-center gap-1.5 whitespace-nowrap rounded-full border border-line bg-surface/80 px-2.5 py-1 text-[10.5px] text-muted backdrop-blur"
          style={{ left: `calc(${hubPos.x}% + 16px)`, top: `calc(${hubPos.y}% + 10px)` }}
        >
          <span className="size-1.5 rounded-full bg-accent" /> Kigali, Rwanda
        </span>
      )}
    </div>
  );
}
