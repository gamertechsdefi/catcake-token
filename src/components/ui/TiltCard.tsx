'use client';

import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP);

/** A card that tilts in 3D toward the pointer with a glossy highlight. */
export default function TiltCard({
  children,
  className = '',
  max = 14,
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  max?: number;
  onClick?: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const shine = useRef<HTMLDivElement>(null);

  const { contextSafe } = useGSAP({ scope: ref });

  const onMove = contextSafe((e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(ref.current, { rotateY: px * max, rotateX: -py * max, scale: 1.04, duration: 0.4, ease: 'power3.out' });
    gsap.to(shine.current, {
      opacity: 1,
      background: `radial-gradient(circle at ${(px + 0.5) * 100}% ${(py + 0.5) * 100}%, rgba(255,255,255,0.35), transparent 55%)`,
      duration: 0.3,
    });
  });

  const onLeave = contextSafe(() => {
    gsap.to(ref.current, { rotateY: 0, rotateX: 0, scale: 1, duration: 0.7, ease: 'elastic.out(1, 0.5)' });
    gsap.to(shine.current, { opacity: 0, duration: 0.4 });
  });

  return (
    <div className="[perspective:900px]">
      <div
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        onClick={onClick}
        className={`relative h-full [transform-style:preserve-3d] ${className}`}
      >
        {children}
        <div ref={shine} className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0" />
      </div>
    </div>
  );
}
