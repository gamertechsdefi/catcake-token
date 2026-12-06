'use client';

import { useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { CakeSlice, ChevronsDown } from 'lucide-react';
import CopyButton from '@/components/CopyButton';
import { floatText } from '@/lib/fx';

gsap.registerPlugin(useGSAP);

const TITLE = 'CATCAKE TOKEN';
const MEOWS = ['meow!', 'nom nom', 'mrrp?', 'MORE CAKE', 'purrr', 'wagmi'];

export default function Hero({ ca }: { ca: string }) {
  const root = useRef<HTMLElement>(null);
  const meme = useRef<HTMLDivElement>(null);
  const tilt = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap
          .timeline({ defaults: { ease: 'back.out(2)' } })
          .from(meme.current, { y: 120, scale: 0.6, rotate: -8, opacity: 0, duration: 1 })
          .from('.hero-letter', { y: 80, rotateX: -90, opacity: 0, stagger: 0.04, duration: 0.6 }, '-=0.5')
          .from('.hero-cta', { y: 30, opacity: 0, stagger: 0.1, duration: 0.5 }, '-=0.3');

        // idle bob
        gsap.to(meme.current, { y: -14, duration: 2.2, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1 });
        // letters wiggle on loop
        gsap.to('.hero-letter', {
          y: -6,
          duration: 0.4,
          ease: 'sine.inOut',
          stagger: { each: 0.06, repeat: -1, yoyo: true, repeatDelay: 2 },
          delay: 2,
        });

        // 3D tilt toward the pointer
        gsap.set(tilt.current, { rotationX: 0, rotationY: 0 });
        const rx = gsap.quickTo(tilt.current, 'rotationX', { duration: 0.5, ease: 'power3' });
        const ry = gsap.quickTo(tilt.current, 'rotationY', { duration: 0.5, ease: 'power3' });
        const onMove = (e: PointerEvent) => {
          rx(((e.clientY / window.innerHeight) - 0.5) * -18);
          ry(((e.clientX / window.innerWidth) - 0.5) * 24);
        };
        window.addEventListener('pointermove', onMove);
        return () => window.removeEventListener('pointermove', onMove);
      });
    },
    { scope: root }
  );

  const onMemeClick = (e: React.MouseEvent) => {
    floatText(e.clientX, e.clientY, MEOWS[Math.floor(Math.random() * MEOWS.length)], '#fde68a');
    gsap.fromTo(meme.current, { scaleX: 1.12, scaleY: 0.88 }, { scaleX: 1, scaleY: 1, duration: 0.6, ease: 'elastic.out(1.2, 0.3)' });
  };

  return (
    <section ref={root} id="hero" className="relative flex min-h-[calc(100svh-74px)] flex-col items-center justify-center overflow-hidden px-6 py-10">
      {/* glow */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[60vmin] w-[60vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-500/25 blur-[100px]" />

      <div className="pointer-events-none relative z-10 flex flex-col items-center [perspective:1000px]">
        <div ref={tilt} className="[transform-style:preserve-3d]">
        <div ref={meme} className="pointer-events-auto cursor-pointer" onClick={onMemeClick}>
          <Image
            src="/images/meme-landing.png"
            alt="CatCake cowboy cat sitting on a cake"
            width={2238}
            height={2732}
            priority
            className="h-[42svh] w-auto select-none drop-shadow-[0_25px_35px_rgba(245,158,11,0.35)] md:h-[50svh]"
            draggable={false}
          />
        </div>
        </div>

        <h1 className="mt-6 text-center text-6xl font-bold text-yellow-400 drop-shadow-[0_6px_0_#78350f] md:text-8xl [perspective:600px]" aria-label={TITLE}>
          {TITLE.split('').map((ch, i) => (
            <span key={i} aria-hidden className="hero-letter inline-block">
              {ch === ' ' ? ' ' : ch}
            </span>
          ))}
        </h1>

        <div className="pointer-events-auto mt-5 flex flex-col items-center gap-3">
          <div className="hero-cta">
            <CopyButton address={ca} />
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <a
              href={`https://pancakeswap.finance/swap?chain=bsc&outputCurrency=${ca}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hero-cta btn-3d btn-lg btn-shine"
            >
              BUY $CCT
            </a>
            <a href="#about" className="hero-cta btn-3d btn-lg btn-amber">
              <CakeSlice className="h-5 w-5" /> UNVEIL THE CAKE
            </a>
          </div>
          <p className="hero-cta flex items-center gap-1 text-sm text-yellow-100/70">
            <ChevronsDown className="h-4 w-4 animate-bounce" /> Scroll to build the cake, every layer unlocks a section
          </p>
        </div>
      </div>
    </section>
  );
}
