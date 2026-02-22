import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UISettingsState {
  theme: 'light' | 'dark';
  language: 'en' | 'ar' | 'zh';
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;
  setLanguage: (lang: 'en' | 'ar' | 'zh') => void;
}

export const useUISettingsStore = create<UISettingsState>()(
  persist(
    (set) => ({
      theme: 'dark',
      language: 'en',
      setTheme: (theme) => set({ theme }),
      toggleTheme: () => set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
      setLanguage: (language) => set({ language }),
    }),
    {
      name: 'ui-settings',
    }
  )
);
