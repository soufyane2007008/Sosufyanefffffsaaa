import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AdminState {
  isAdminAuthenticated: boolean;
  setAdminAuthenticated: (val: boolean) => void;
}

export const useAdminStore = create<AdminState>()(
  persist(
    (set) => ({
      isAdminAuthenticated: false,
      setAdminAuthenticated: (val) => set({ isAdminAuthenticated: val }),
    }),
    { name: 'admin-auth' }
  )
);
