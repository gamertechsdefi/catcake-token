'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/** How-to-Buy quest checklist, saved in the visitor's browser. */
interface QuestState {
  quests: number[];
  completeQuest: (i: number) => void;
}

export const useQuests = create<QuestState>()(
  persist(
    (set, get) => ({
      quests: [],
      completeQuest: (i) => !get().quests.includes(i) && set((s) => ({ quests: [...s.quests, i] })),
    }),
    { name: 'catcake-quests', skipHydration: true }
  )
);
