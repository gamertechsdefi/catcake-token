'use client';

import { useEffect } from 'react';
import dynamic from 'next/dynamic';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { live, useCakeScroll } from '@/lib/cakeScroll';
import CakeLevels from './CakeLevels';
import { REVEAL_END, REVEAL_START } from './LevelSection';

gsap.registerPlugin(ScrollTrigger);

const CakeStage = dynamic(() => import('@/components/three/CakeStage'), { ssr: false });

/**
 * Scroll-driven cake build: measures each [data-cake-level] section on the page and turns
 * the scroll position as it comes into view into how far that cake level is unveiled.
 */
export default function CakeScroll() {
  useEffect(() => {
    const measure = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max <= 0) return;
      const vh = window.innerHeight;
      const toP = (px: number) => Math.min(1, Math.max(0, px / max));
      const ranges = Array.from(document.querySelectorAll('[data-cake-level]')).map((el) => {
        const top = el.getBoundingClientRect().top + window.scrollY;
        // same window as the section's text reveal, so tier and text unveil together
        return [toP(top - vh * REVEAL_START), toP(top - vh * REVEAL_END)] as [number, number];
      });
      const prev = useCakeScroll.getState().ranges;
      const same =
        prev.length === ranges.length &&
        prev.every((g, i) => Math.abs(g[0] - ranges[i][0]) < 0.002 && Math.abs(g[1] - ranges[i][1]) < 0.002);
      if (!same) useCakeScroll.getState().setRanges(ranges);
    };

    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        live.progress = self.progress;
      },
      onRefresh: (self) => {
        live.progress = self.progress;
        measure();
      },
    });
    measure();

    const onPointer = (e: PointerEvent) => {
      live.pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      live.pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });

    // fonts/images can shift layout after load
    const ro = new ResizeObserver(() => ScrollTrigger.refresh());
    ro.observe(document.body);

    return () => {
      st.kill();
      ro.disconnect();
      window.removeEventListener('pointermove', onPointer);
    };
  }, []);

  return (
    <>
      <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
        <CakeStage />
      </div>
      <CakeLevels />
    </>
  );
}
