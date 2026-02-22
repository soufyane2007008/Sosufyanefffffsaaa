import { create } from 'zustand';

interface AppState {
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
  generatedCode: string;
  setGeneratedCode: (code: string) => void;
}

export const useStore = create<AppState>((set) => ({
  theme: 'dark',
  setTheme: (theme) => set({ theme }),
  generatedCode: '',
  setGeneratedCode: (code) => set({ generatedCode: code }),
}));
