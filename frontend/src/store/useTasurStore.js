import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useTasurStore = create(persist((set) => ({
  activeLayer: 'risk',
  liveMode: true,
  selectedDistrict: 'Moufia',
  quizProgress: {},
  setActiveLayer: (activeLayer) => set({ activeLayer }),
  setSelectedDistrict: (selectedDistrict) => set({ selectedDistrict }),
  toggleLiveMode: () => set((state) => ({ liveMode: !state.liveMode })),
  saveQuizResult: (moduleId, result) => set((state) => {
    const previous = state.quizProgress[moduleId] || { attempts: 0, history: [] };
    return {
      quizProgress: {
        ...state.quizProgress,
        [moduleId]: {
          ...result,
          attempts: previous.attempts + 1,
          bestPercentage: Math.max(previous.bestPercentage || 0, result.percentage),
          completed: result.percentage >= 70,
          history: [...(previous.history || []), { ...result, completedAt: new Date().toISOString() }].slice(-8)
        }
      }
    };
  })
}), {
  name: 'tasur-v4-certification-progress'
}));
