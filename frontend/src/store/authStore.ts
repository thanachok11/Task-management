import { create } from 'zustand';
import Cookies from 'js-cookie';

interface User {
  id: string;
  name: string;
  email: string;
  roleSystem: string;
  avatarUrl: string | null;
}

interface AuthState {
  user: User | null;
  token: string | null;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: Cookies.get('accessToken') || null,
  setAuth: (user, token) => {
    Cookies.set('accessToken', token, { expires: 1 }); // 1 day expiration
    set({ user, token });
  },
  logout: () => {
    Cookies.remove('accessToken');
    set({ user: null, token: null });
  }
}));
