'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { LEVELS, levelProgress, live, useCakeScroll } from '@/lib/cakeScroll';

/** Desktop: a tiered-cake meter whose layers fill as they're unveiled. Mobile: a segmented bar. */
export default function CakeLevels() {
  const fills = useRef<(HTMLDivElement | null)[]>([]);
  const mobileFills = useRef<(HTMLDivElement | null)[]>([]);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const tick = () => {
      const ranges = useCakeScroll.getState().ranges;
      let done = 0;
      LEVELS.forEach((_, i) => {
        const r = levelProgress(i, live.progress, ranges);
        if (r >= 1) done++;
        const f = fills.current[i];
        if (f) f.style.transform = `scaleY(${r})`;
        const m = mobileFills.current[i];
        if (m) m.style.transform = `scaleX(${r})`;
      });
      if (label.current) label.current.textContent = `${done}/${LEVELS.length}`;
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, []);

  // widest tier at the bottom, like the cake
  const widths = [56, 48, 40, 32, 22];

  return (
    <>
      <nav aria-label="Cake layers" className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col-reverse items-center gap-1.5 md:flex">
        <div className="mt-1 h-2 w-16 rounded-full border-2 border-yellow-300/60 bg-black/50" />
        {LEVELS.map((lvl, i) => (
          <a
            key={lvl.id}
            href={`#${lvl.id}`}
            aria-label={`Layer ${i + 1}: ${lvl.name}`}
            className="group relative block"
            style={{ width: widths[i] }}
          >
            <div className={`relative h-6 overflow-hidden border-2 border-yellow-300/70 bg-black/50 ${i === LEVELS.length - 1 ? 'rounded-full' : 'rounded-md'}`}>
              <div
                ref={(el) => {
                  fills.current[i] = el;
                }}
                className="absolute inset-0 origin-bottom"
                style={{ background: lvl.color, transform: 'scaleY(0)' }}
              />
              <span className="relative grid h-full place-items-center text-xs">{lvl.emoji}</span>
            </div>
            <span className="pointer-events-none absolute right-full top-1/2 mr-3 -translate-y-1/2 whitespace-nowrap rounded-lg bg-black/80 px-2 py-0.5 text-xs font-bold text-yellow-200 opacity-0 transition-opacity group-hover:opacity-100">
              {lvl.emoji} {lvl.name}
            </span>
          </a>
        ))}
        <span ref={label} className="mb-1 font-[family-name:var(--font-chewy)] text-sm text-yellow-300">
          0/{LEVELS.length}
        </span>
      </nav>

      {/* mobile */}
      <div className="fixed inset-x-0 top-[74px] z-40 flex h-2 gap-0.5 bg-black/60 md:hidden">
        {LEVELS.map((lvl, i) => (
          <div key={lvl.id} className="relative flex-1 overflow-hidden">
            <div
              ref={(el) => {
                mobileFills.current[i] = el;
              }}
              className="absolute inset-0 origin-left"
              style={{ background: lvl.color, transform: 'scaleX(0)' }}
            />
          </div>
        ))}
      </div>
    </>
  );
}
