import { create } from 'zustand';
import type { ViewMode } from '@specagent/shared';

interface ViewState {
  currentView: ViewMode;
  setView: (view: ViewMode) => void;
}

export const useViewStore = create<ViewState>((set) => ({
  currentView: 'constraints',
  setView: (view) => set({ currentView: view })
}));
