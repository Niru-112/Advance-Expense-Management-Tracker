import { create } from 'zustand';
import api from '../services/api';

const useUserStore = create((set, get) => ({
  users: [],
  subordinates: [],
  countries: [],
  isLoading: false,
  error: null,

  // Fetch users
  fetchUsers: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/users/');
      set({ users: response.data, isLoading: false });
      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to fetch users';
      set({ error: errorMessage, isLoading: false });
      return { success: false, error: errorMessage };
    }
  },

  // Fetch subordinates
  fetchSubordinates: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/users/subordinates/');
      set({ subordinates: response.data, isLoading: false });
      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to fetch subordinates';
      set({ error: errorMessage, isLoading: false });
      return { success: false, error: errorMessage };
    }
  },

  // Create user
  createUser: async (userData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post('/users/', userData);
      set(state => ({ 
        users: [...state.users, response.data],
        isLoading: false 
      }));
      return { success: true, data: response.data };
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to create user';
      set({ error: errorMessage, isLoading: false });
      return { success: false, error: errorMessage };
    }
  },

  // Update user
  updateUser: async (id, userData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.put(`/users/${id}/`, userData);
      set(state => ({
        users: state.users.map(user => 
          user.id === id ? response.data : user
        ),
        isLoading: false
      }));
      return { success: true, data: response.data };
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to update user';
      set({ error: errorMessage, isLoading: false });
      return { success: false, error: errorMessage };
    }
  },

  // Assign role
  assignRole: async (id, role) => {
    set({ isLoading: true, error: null });
    try {
      await api.patch(`/users/${id}/assign-role/`, { role });
      set(state => ({
        users: state.users.map(user => 
          user.id === id ? { ...user, role } : user
        ),
        isLoading: false
      }));
      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to assign role';
      set({ error: errorMessage, isLoading: false });
      return { success: false, error: errorMessage };
    }
  },

  // Assign manager
  assignManager: async (id, managerId) => {
    set({ isLoading: true, error: null });
    try {
      await api.patch(`/users/${id}/assign-manager/`, { manager_id: managerId });
      set(state => ({
        users: state.users.map(user => 
          user.id === id ? { ...user, manager: managerId } : user
        ),
        isLoading: false
      }));
      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to assign manager';
      set({ error: errorMessage, isLoading: false });
      return { success: false, error: errorMessage };
    }
  },

  // Fetch countries
  fetchCountries: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/companies/countries/');
      set({ countries: response.data, isLoading: false });
      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to fetch countries';
      set({ error: errorMessage, isLoading: false });
      return { success: false, error: errorMessage };
    }
  },

  clearError: () => set({ error: null }),
}));

export default useUserStore;
