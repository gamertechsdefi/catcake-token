'use client';

import { create } from 'zustand';

/**
 * Cake levels, bottom tier first. Each level IS a page section: it's named after it, and its
 * tier's sponge / frosting / cream colours dress that section's slice.
 */
export const LEVELS = [
  { id: 'about', name: 'About', emoji: '🍫', color: '#6b2f14', frost: '#3b1708', cream: '#f8ebdf', ink: '#5a230d' },
  { id: 'tokenomics', name: 'Tokenomics', emoji: '🍯', color: '#e0a040', frost: '#d88c1c', cream: '#fff4d6', ink: '#92400e' },
  { id: 'howtobuy', name: 'How to Buy', emoji: '🍓', color: '#f472b6', frost: '#db2777', cream: '#fff0f6', ink: '#9d174d' },
  { id: 'faq', name: 'FAQ', emoji: '✨', color: '#fcd34d', frost: '#eab308', cream: '#fffdf3', ink: '#854d0e' },
  { id: 'community', name: 'Community', emoji: '🍒', color: '#dc2626', frost: '#991b1b', cream: '#fff1f1', ink: '#991b1b' },
] as const;

/**
 * Per-frame values written by DOM listeners and read inside the WebGL loop / HUD ticker.
 * Plain mutable object on purpose: no React re-renders at 60fps.
 */
export const live = {
  /** Page scroll progress 0..1 */
  progress: 0,
  /** Pointer position -1..1, for gentle camera parallax */
  pointerX: 0,
  pointerY: 0,
  /**
   * Where each cake level currently is on screen (px), written by the 3D scene every frame:
   * centre point and half-width. Sections emerge from, and stay tied to, their tier.
   */
  tierScreen: [] as ({ x: number; y: number; rx: number } | undefined)[],
};

interface CakeScrollState {
  /** Scroll-progress range [start, end] over which each level is unveiled. */
  ranges: [number, number][];
  setRanges: (r: [number, number][]) => void;
}

export const useCakeScroll = create<CakeScrollState>()((set) => ({
  ranges: [],
  setRanges: (ranges) => set({ ranges }),
}));

/** How far level `i` is unveiled (0..1) at scroll progress `p`. */
export function levelProgress(i: number, p: number, ranges: [number, number][]) {
  const r = ranges[i];
  if (!r) return 0;
  return Math.min(1, Math.max(0, (p - r[0]) / Math.max(1e-4, r[1] - r[0])));
}
