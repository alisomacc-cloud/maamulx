import { create } from 'zustand';
import { UserProfile, UserRole } from '../types/auth';
import { hasPermission } from '../utils/permissions';

interface AuthState {
  user: UserProfile | null;
  isAuthenticated: boolean;
  login: (user: UserProfile) => void;
  logout: () => void;
  can: (permission: any) => boolean;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  login: (user) => set({ user, isAuthenticated: true }),
  logout: () => set({ user: null, isAuthenticated: false }),
  can: (permission) => {
    const { user } = get();
    if (!user) return false;
    return hasPermission(user.role, permission);
  },
}));