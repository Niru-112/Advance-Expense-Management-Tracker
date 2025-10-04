import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../services/api';

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: false,
      error: null,

      login: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
          const response = await api.post('/auth/login/', { email, password });
          const { user, tokens } = response.data;
          
          set({ 
            user, 
            token: tokens.access, 
            isLoading: false,
            error: null 
          });
          
          // Set default authorization header
          api.defaults.headers.common['Authorization'] = `Bearer ${tokens.access}`;
          
          return { success: true };
        } catch (error) {
          const errorMessage = error.response?.data?.error || 'Login failed';
          set({ error: errorMessage, isLoading: false });
          return { success: false, error: errorMessage };
        }
      },

      signup: async (userData) => {
        set({ isLoading: true, error: null });
        try {
          const response = await api.post('/auth/signup/', userData);
          const { user, tokens } = response.data;
          
          set({ 
            user, 
            token: tokens.access, 
            isLoading: false,
            error: null 
          });
          
          // Set default authorization header
          api.defaults.headers.common['Authorization'] = `Bearer ${tokens.access}`;
          
          return { success: true };
        } catch (error) {
          const errorMessage = error.response?.data?.error || 'Signup failed';
          set({ error: errorMessage, isLoading: false });
          return { success: false, error: errorMessage };
        }
      },

      logout: () => {
        set({ user: null, token: null, error: null });
        delete api.defaults.headers.common['Authorization'];
      },

      refreshToken: async () => {
        const { token } = get();
        if (!token) return false;

        try {
          const response = await api.post('/auth/token/refresh/', { refresh: token });
          const { access } = response.data;
          
          set({ token: access });
          api.defaults.headers.common['Authorization'] = `Bearer ${access}`;
          
          return true;
        } catch (error) {
          get().logout();
          return false;
        }
      },

      updateUser: (userData) => {
        set({ user: { ...get().user, ...userData } });
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ 
        user: state.user, 
        token: state.token 
      }),
    }
  )
);

export default useAuthStore;
