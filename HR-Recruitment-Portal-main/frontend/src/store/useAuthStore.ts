import { create } from 'zustand';
import { jwtDecode } from 'jwt-decode';

interface DecodedToken {
  sub: string;      // email
  role: 'HR' | 'Candidate';
  user_id: number;
  exp: number;
}

export interface AuthUser {
  email: string;
  role: 'HR' | 'Candidate';
  id: number;
}

interface AuthState {
  token: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (token: string) => void;
  logout: () => void;
  initialize: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,
  isAuthenticated: false,

  login: (token: string) => {
    try {
      const decoded = jwtDecode<DecodedToken>(token);
      
      if (decoded.exp * 1000 < Date.now()) {
        console.error("Token is already expired");
        return;
      }

      const user: AuthUser = {
        email: decoded.sub,
        role: decoded.role,
        id: decoded.user_id,
      };

      localStorage.setItem('token', token);
      set({ token, user, isAuthenticated: true });
    } catch (error) {
      console.error("Failed to decode token", error);
      localStorage.removeItem('token');
      set({ token: null, user: null, isAuthenticated: false });
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    set({ token: null, user: null, isAuthenticated: false });
  },

  initialize: () => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const decoded = jwtDecode<DecodedToken>(token);
        if (decoded.exp * 1000 > Date.now()) {
          const user: AuthUser = {
            email: decoded.sub,
            role: decoded.role,
            id: decoded.user_id,
          };
          set({ token, user, isAuthenticated: true });
        } else {
          // Token expired, clear storage
          localStorage.removeItem('token');
          set({ token: null, user: null, isAuthenticated: false });
        }
      } catch (error) {
        localStorage.removeItem('token');
        set({ token: null, user: null, isAuthenticated: false });
      }
    }
  }
}));
export default useAuthStore;
