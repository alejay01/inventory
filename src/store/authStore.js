import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useAuthStore = create(
  persist(
    (set) => ({
      user: null, // null if not logged in
      login: (username, role) => set({ user: { username, role } }),
      logout: () => set({ user: null }),
    }),
    {
      name: 'boudin-auth-storage',
    }
  )
);

export default useAuthStore;
