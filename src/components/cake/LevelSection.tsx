'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { LEVELS, live, levelProgress, useCakeScroll } from '@/lib/cakeScroll';

/**
 * Scroll window in which a level is unveiled, as fractions of the viewport height
 * (section top at 80% → 30%). CakeScroll uses the same numbers so the tier and its section stay in step.
 */
export const REVEAL_START = 0.8;
export const REVEAL_END = 0.3;

/** Part of the level's reveal window during which the slice comes out (the tier lands first). */
const EMERGE_FROM = 0.35;
const EMERGE_LEN = 0.6;
const easeOut = gsap.parseEase('power3.out');
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

type Meta = (typeof LEVELS)[number];

/** Frosting poured over the top of the slice, in the tier's frosting colour. */
function FrostingDrip({ color }: { color: string }) {
  return (
    <svg aria-hidden viewBox="0 0 400 40" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 top-0 h-8 w-full">
      <path
        fill={color}
        stroke="rgba(0,0,0,0.25)"
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
        d="M0 0H400V10C392 10 390 24 383 24S374 10 362 10 350 34 340 34 330 10 318 10 306 20 296 20 286 10 272 10 262 38 250 38 240 10 226 10 214 22 204 22 194 10 180 10 170 30 158 30 148 10 134 10 124 18 114 18 104 10 90 10 80 34 68 34 58 10 44 10 34 22 24 22 12 10 0 10Z"
      />
    </svg>
  );
}

/** The cut face of the layer: sponge with cream filling, on the side of the slice facing the cake. */
function Sponge({ meta, side }: { meta: Meta; side: 'left' | 'right' }) {
  return (
    <div
      aria-hidden
      className={`w-4 shrink-0 md:w-5 ${side === 'left' ? 'border-r-[3px]' : 'border-l-[3px]'} border-[#2a0e06]`}
      style={{
        background: `repeating-linear-gradient(180deg, ${meta.color} 0 30px, ${meta.cream} 30px 36px)`,
        boxShadow: 'inset 0 0 12px rgba(0,0,0,0.25)',
      }}
    />
  );
}

/**
 * A page section that IS a cake level. The cake is the page's spine (centre on desktop);
 * each section is a slice of its tier, alternating sides. As the tier lands, the slice comes
 * out of it, and a ribbon of that layer keeps it tied to the cake while you read.
 */
export default function LevelSection({
  id,
  level,
  children,
}: {
  id: string;
  level: number;
  children: React.ReactNode;
}) {
  const meta = LEVELS[level - 1];
  // slices sit on alternate sides of the cake; the sponge faces the cake
  const side: 'left' | 'right' = level % 2 === 1 ? 'left' : 'right';
  const cakeSide = side === 'left' ? 'right' : 'left';

  const anchor = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const slice = useRef<HTMLDivElement>(null);
  const ribbon = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const a = anchor.current;
    const el = panel.current;
    const sl = slice.current;
    const rb = ribbon.current;
    if (!a || !el || !sl || !rb) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const paths = Array.from(rb.querySelectorAll<SVGPathElement>('path'));
    const dot = rb.querySelector('circle');

    let settled = false;
    const tick = () => {
      const desktop = window.innerWidth >= 768;
      const r = levelProgress(level - 1, live.progress, useCakeScroll.getState().ranges);
      const e = clamp01((r - EMERGE_FROM) / EMERGE_LEN);
      const t = live.tierScreen[level - 1];

      // --- the slice comes out of its tier ---
      if (reduce || !t || e >= 1) {
        if (!settled) {
          el.style.transform = el.style.opacity = el.style.visibility = '';
          settled = true;
        }
      } else if (e <= 0) {
        el.style.visibility = 'hidden';
        settled = false;
      } else {
        const k = easeOut(e);
        const ox = desktop ? (side === 'left' ? t.x - t.rx : t.x + t.rx) : t.x;
        const rect = a.getBoundingClientRect();
        const dx = (ox - (rect.left + rect.width / 2)) * (1 - k);
        const dy = (t.y - (rect.top + rect.height / 2)) * (1 - k);
        const tilt = (1 - k) * (side === 'left' ? -8 : 8);
        el.style.visibility = '';
        el.style.opacity = String(Math.min(1, e * 3));
        el.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${0.05 + 0.95 * k}) rotate(${tilt}deg)`;
        settled = false;
      }

      // --- the layer ribbon from tier to slice (desktop) ---
      if (!desktop || !t || (e <= 0 && !reduce)) {
        rb.style.opacity = '0';
        return;
      }
      const pr = sl.getBoundingClientRect();
      const tx = side === 'left' ? t.x - t.rx * 0.9 : t.x + t.rx * 0.9;
      const px = side === 'left' ? pr.right - 4 : pr.left + 4;
      // attach level with the tier while the slice spans it, so the layer runs straight in
      const py = Math.min(Math.max(t.y, pr.top + 50), pr.bottom - 40);
      const bend = Math.abs(py - t.y);
      const vis = clamp01(1 - (bend - 50) / 160) * Math.min(1, (reduce ? 1 : e) * 2);
      rb.style.opacity = vis.toFixed(3);
      if (vis <= 0) return;
      const mx = (tx + px) / 2;
      const d = `M${tx.toFixed(1)},${t.y.toFixed(1)} C${mx.toFixed(1)},${t.y.toFixed(1)} ${mx.toFixed(1)},${py.toFixed(1)} ${px.toFixed(1)},${py.toFixed(1)}`;
      for (const p of paths) p.setAttribute('d', d);
      if (dot) {
        dot.setAttribute('cx', tx.toFixed(1));
        dot.setAttribute('cy', (t.y - 9).toFixed(1));
      }
    };

    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      el.style.transform = el.style.opacity = el.style.visibility = '';
    };
  }, [level, side]);

  return (
    <section id={id} data-cake-level className="relative scroll-mt-24 px-4 pb-[25vh] pt-[40vh] md:pb-32 md:pt-16 lg:px-24">
      {/* layer ribbon: the tier's sponge, cream filling and frosting running out into the slice */}
      <svg ref={ribbon} aria-hidden className="pointer-events-none fixed inset-0 hidden h-full w-full md:block" style={{ opacity: 0 }}>
        <path fill="none" stroke="rgba(0,0,0,0.45)" strokeWidth="30" strokeLinecap="round" transform="translate(0 8)" />
        <path fill="none" stroke={meta.color} strokeWidth="24" strokeLinecap="round" />
        <path fill="none" stroke={meta.cream} strokeWidth="4" strokeLinecap="round" strokeOpacity="0.9" />
        <path fill="none" stroke={meta.frost} strokeWidth="8" strokeLinecap="round" transform="translate(0 -10)" />
        <circle r="7" fill={meta.frost} stroke="rgba(0,0,0,0.35)" strokeWidth="2" />
      </svg>

      <div className="mx-auto max-w-7xl">
        {/* anchor stays untransformed so we always know where the slice finally rests */}
        <div ref={anchor} className={`md:w-[47%] lg:w-[37%] ${side === 'right' ? 'md:ml-auto' : ''}`}>
          <div ref={panel} className="relative will-change-transform">
            <header className={`mb-5 flex items-end gap-3 ${side === 'right' ? 'md:flex-row-reverse md:text-right' : ''}`}>
              <span
                className="font-[family-name:var(--font-chewy)] text-7xl leading-[0.8] text-transparent md:text-8xl"
                style={{ WebkitTextStroke: `2px ${meta.color === '#6b2f14' ? '#facc15' : meta.color}` }}
              >
                {String(level).padStart(2, '0')}
              </span>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-yellow-300/70">
                  Layer {level} of {LEVELS.length}
                </p>
                <h2 className="font-[family-name:var(--font-chewy)] text-4xl leading-none text-yellow-300 drop-shadow-[0_3px_0_rgba(0,0,0,0.6)] md:text-5xl">
                  {meta.emoji} {meta.name}
                </h2>
              </div>
            </header>

            <div
              ref={slice}
              className="relative flex overflow-hidden rounded-[1.75rem] border-[3px] border-b-[10px] border-[#2a0e06] shadow-[0_25px_60px_rgba(0,0,0,0.55)]"
              style={{ background: meta.cream, color: meta.ink }}
            >
              {cakeSide === 'left' && <Sponge meta={meta} side="left" />}
              <div className="@container relative min-w-0 flex-1 px-5 pb-8 pt-12 md:px-8">
                <FrostingDrip color={meta.frost} />
                {children}
              </div>
              {cakeSide === 'right' && <Sponge meta={meta} side="right" />}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
