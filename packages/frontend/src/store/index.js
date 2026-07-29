import { create } from 'zustand';

/**
 * Zustand store — combined slices for trials, filters, and UI state.
 */

const useStore = create((set, get) => ({
  // ─── Trials State ───────────────────────────────────
  trials: [],
  trialsTotal: 0,
  trialsPage: 1,
  trialsPageSize: 20,
  trialsLoading: false,
  trialsError: null,

  setTrials: (data) => set({
    trials: data.data || [],
    trialsTotal: data.total || 0,
    trialsPage: data.page || 1,
    trialsPageSize: data.pageSize || 20,
  }),
  setTrialsLoading: (loading) => set({ trialsLoading: loading }),
  setTrialsError: (error) => set({ trialsError: error }),

  // ─── Filters State ──────────────────────────────────
  filters: {
    q: '',
    status: '',
    phase: '',
    condition: '',
    sort: 'start_date',
    page: 1,
    pageSize: 20,
  },

  setFilter: (key, value) => set((state) => ({
    filters: { ...state.filters, [key]: value, page: key !== 'page' ? 1 : value },
  })),
  resetFilters: () => set({
    filters: { q: '', status: '', phase: '', condition: '', sort: 'start_date', page: 1, pageSize: 20 },
  }),

  // ─── UI State ───────────────────────────────────────
  sidebarOpen: true,
  modalOpen: null,

  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setModal: (modal) => set({ modalOpen: modal }),
  closeModal: () => set({ modalOpen: null }),
}));

export default useStore;
