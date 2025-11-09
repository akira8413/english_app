import { create } from 'zustand';
import { Word, StudyStats } from '@/types';

interface AppState {
  // 学習状態
  currentWords: Word[];
  currentIndex: number;
  stats: StudyStats | null;

  // アクション
  setCurrentWords: (words: Word[]) => void;
  setCurrentIndex: (index: number) => void;
  nextWord: () => void;
  previousWord: () => void;
  setStats: (stats: StudyStats) => void;
  reset: () => void;
}

export const useStore = create<AppState>((set) => ({
  // 初期状態
  currentWords: [],
  currentIndex: 0,
  stats: null,

  // アクション
  setCurrentWords: (words) => set({ currentWords: words, currentIndex: 0 }),

  setCurrentIndex: (index) => set({ currentIndex: index }),

  nextWord: () =>
    set((state) => ({
      currentIndex:
        state.currentIndex < state.currentWords.length - 1
          ? state.currentIndex + 1
          : state.currentIndex,
    })),

  previousWord: () =>
    set((state) => ({
      currentIndex: state.currentIndex > 0 ? state.currentIndex - 1 : 0,
    })),

  setStats: (stats) => set({ stats }),

  reset: () =>
    set({
      currentWords: [],
      currentIndex: 0,
      stats: null,
    }),
}));
