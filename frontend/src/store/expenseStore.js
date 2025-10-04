import { create } from 'zustand';
import api from '../services/api';

const useExpenseStore = create((set, get) => ({
  expenses: [],
  analytics: null,
  pendingApprovals: [],
  isLoading: false,
  error: null,

  // Fetch expenses with filters
  fetchExpenses: async (filters = {}) => {
    set({ isLoading: true, error: null });
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });
      
      const response = await api.get(`/expenses/?${params.toString()}`);
      set({ expenses: response.data.results || response.data, isLoading: false });
      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to fetch expenses';
      set({ error: errorMessage, isLoading: false });
      return { success: false, error: errorMessage };
    }
  },

  // Create new expense
  createExpense: async (expenseData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post('/expenses/', expenseData);
      set(state => ({ 
        expenses: [response.data, ...state.expenses],
        isLoading: false 
      }));
      return { success: true, data: response.data };
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to create expense';
      set({ error: errorMessage, isLoading: false });
      return { success: false, error: errorMessage };
    }
  },

  // Update expense
  updateExpense: async (id, expenseData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.put(`/expenses/${id}/`, expenseData);
      set(state => ({
        expenses: state.expenses.map(expense => 
          expense.id === id ? response.data : expense
        ),
        isLoading: false
      }));
      return { success: true, data: response.data };
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to update expense';
      set({ error: errorMessage, isLoading: false });
      return { success: false, error: errorMessage };
    }
  },

  // Submit expense for approval
  submitExpense: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await api.post(`/expenses/${id}/submit/`);
      set(state => ({
        expenses: state.expenses.map(expense => 
          expense.id === id ? { ...expense, status: 'SUBMITTED' } : expense
        ),
        isLoading: false
      }));
      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to submit expense';
      set({ error: errorMessage, isLoading: false });
      return { success: false, error: errorMessage };
    }
  },

  // Approve expense
  approveExpense: async (id, action, comments = '') => {
    set({ isLoading: true, error: null });
    try {
      await api.post(`/expenses/${id}/approve/`, { action, comments });
      set(state => ({
        expenses: state.expenses.map(expense => 
          expense.id === id ? { 
            ...expense, 
            status: action === 'approve' ? 'APPROVED' : 'REJECTED' 
          } : expense
        ),
        isLoading: false
      }));
      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to process approval';
      set({ error: errorMessage, isLoading: false });
      return { success: false, error: errorMessage };
    }
  },

  // Fetch analytics
  fetchAnalytics: async (filters = {}) => {
    set({ isLoading: true, error: null });
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });
      
      const response = await api.get(`/expenses/analytics/?${params.toString()}`);
      set({ analytics: response.data, isLoading: false });
      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to fetch analytics';
      set({ error: errorMessage, isLoading: false });
      return { success: false, error: errorMessage };
    }
  },

  // Fetch pending approvals
  fetchPendingApprovals: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/expenses/pending_approvals/');
      set({ pendingApprovals: response.data, isLoading: false });
      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to fetch pending approvals';
      set({ error: errorMessage, isLoading: false });
      return { success: false, error: errorMessage };
    }
  },

  // OCR processing
  processOCR: async (file) => {
    set({ isLoading: true, error: null });
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await api.post('/expenses/ocr/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      set({ isLoading: false });
      return { success: true, data: response.data };
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'OCR processing failed';
      set({ error: errorMessage, isLoading: false });
      return { success: false, error: errorMessage };
    }
  },

  // Currency conversion
  convertCurrency: async (from, to, amount) => {
    try {
      const response = await api.get(`/expenses/currency/convert/?from=${from}&to=${to}&amount=${amount}`);
      return { success: true, data: response.data };
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Currency conversion failed';
      return { success: false, error: errorMessage };
    }
  },

  clearError: () => set({ error: null }),
}));

export default useExpenseStore;
