import { create } from "zustand";
import { getMe, logoutUser } from "../api/auth";

interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setAuth: (token: string, user: User) => void;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: localStorage.getItem("vi_token"),
  isAuthenticated: false,
  isLoading: true,

  setAuth: (token, user) => {
    localStorage.setItem("vi_token", token);
    set({ token, user, isAuthenticated: true });
  },

  logout: async () => {
    try {
      await logoutUser();
    } catch (_) {
      // ignore logout errors
    }
    localStorage.removeItem("vi_token");
    set({ token: null, user: null, isAuthenticated: false });
  },

  checkAuth: async () => {
    const token = localStorage.getItem("vi_token");
    if (!token) {
      set({ isLoading: false, isAuthenticated: false });
      return;
    }
    try {
      const data = await getMe();
      set({ user: data.user, isAuthenticated: true, isLoading: false });
    } catch {
      localStorage.removeItem("vi_token");
      set({ token: null, user: null, isAuthenticated: false, isLoading: false });
    }
  },
}));
