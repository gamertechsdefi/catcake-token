'use client';

import gsap from 'gsap';
import confetti from 'canvas-confetti';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Floating "+1 🍰" text that rises and fades from a screen position. */
export function floatText(x: number, y: number, text: string, color = '#facc15') {
  if (typeof document === 'undefined') return;
  const el = document.createElement('div');
  el.textContent = text;
  el.className = 'fx-float-text';
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  el.style.color = color;
  document.body.appendChild(el);
  gsap.fromTo(
    el,
    { y: 0, scale: 0.6, opacity: 1 },
    {
      y: -80,
      x: gsap.utils.random(-30, 30),
      scale: 1.2,
      opacity: 0,
      duration: 0.9,
      ease: 'power2.out',
      onComplete: () => el.remove(),
    }
  );
}

const CAKE_COLORS = ['#facc15', '#f59e0b', '#b45309', '#fde68a', '#ffffff', '#f472b6'];

export function confettiBurst(x?: number, y?: number) {
  if (prefersReducedMotion()) return;
  confetti({
    particleCount: 90,
    spread: 75,
    startVelocity: 40,
    colors: CAKE_COLORS,
    origin:
      x !== undefined && y !== undefined
        ? { x: x / window.innerWidth, y: y / window.innerHeight }
        : { x: 0.5, y: 0.6 },
    zIndex: 9999,
  });
}
