import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { INITIAL_TRANSACTIONS } from '../data/mockData';

const useStore = create(
  persist(
    (set, get) => ({
      // ── Data ──────────────────────────────────────────────
      transactions: INITIAL_TRANSACTIONS,

      // ── Role ──────────────────────────────────────────────
      role: 'viewer', // 'viewer' | 'admin'
      setRole: (role) => set({ role }),

      // ── Theme ─────────────────────────────────────────────
      theme: 'dark', // 'dark' | 'light'
      toggleTheme: () => set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),

      // ── Navigation ────────────────────────────────────────
      activePage: 'dashboard', // 'dashboard' | 'transactions' | 'insights'
      setActivePage: (page) => set({ activePage: page }),

      // ── Filters ───────────────────────────────────────────
      filters: { search: '', type: '', category: '', sortBy: 'date-desc' },
      setFilter: (key, value) =>
        set((s) => ({ filters: { ...s.filters, [key]: value } })),
      clearFilters: () =>
        set({ filters: { search: '', type: '', category: '', sortBy: 'date-desc' } }),

      // ── Pagination ────────────────────────────────────────
      currentPage: 1,
      pageSize: 10,
      setCurrentPage: (p) => set({ currentPage: p }),

      // ── Sidebar ───────────────────────────────────────────
      sidebarOpen: false,
      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
      closeSidebar: () => set({ sidebarOpen: false }),

      // ── CRUD ─────────────────────────────────────────────
      addTransaction: (tx) =>
        set((s) => ({
          transactions: [
            { ...tx, id: Math.max(0, ...s.transactions.map((t) => t.id)) + 1 },
            ...s.transactions,
          ],
        })),

      updateTransaction: (id, updates) =>
        set((s) => ({
          transactions: s.transactions.map((t) =>
            t.id === id ? { ...t, ...updates } : t
          ),
        })),

      deleteTransaction: (id) =>
        set((s) => ({
          transactions: s.transactions.filter((t) => t.id !== id),
        })),

      // ── Computed helpers (derived from state) ────────────
      getFilteredTransactions: () => {
        const { transactions, filters } = get();
        let result = [...transactions];

        if (filters.search) {
          const q = filters.search.toLowerCase();
          result = result.filter(
            (t) =>
              t.description.toLowerCase().includes(q) ||
              t.category.toLowerCase().includes(q)
          );
        }
        if (filters.type) result = result.filter((t) => t.type === filters.type);
        if (filters.category) result = result.filter((t) => t.category === filters.category);

        result.sort((a, b) => {
          switch (filters.sortBy) {
            case 'date-asc':    return new Date(a.date) - new Date(b.date);
            case 'amount-desc': return b.amount - a.amount;
            case 'amount-asc':  return a.amount - b.amount;
            default:            return new Date(b.date) - new Date(a.date);
          }
        });

        return result;
      },

      getSummary: () => {
        const { transactions } = get();
        const income  = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
        const expense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
        return { income, expense, balance: income - expense, savingsRate: income > 0 ? Math.round(((income - expense) / income) * 100) : 0 };
      },

      getMonthlyData: () => {
        const { transactions } = get();
        const map = {};
        transactions.forEach(t => {
          const key = t.date.slice(0, 7);
          if (!map[key]) map[key] = { income: 0, expense: 0 };
          map[key][t.type] += t.amount;
        });
        return Object.keys(map).sort().map(k => ({
          month: k,
          label: new Date(k + '-01').toLocaleDateString('en-IN', { month: 'short', year: '2-digit' }),
          income: map[k].income,
          expense: map[k].expense,
          net: map[k].income - map[k].expense,
        }));
      },

      getCategorySpend: () => {
        const { transactions } = get();
        const map = {};
        transactions.filter(t => t.type === 'expense').forEach(t => {
          map[t.category] = (map[t.category] || 0) + t.amount;
        });
        return Object.entries(map).sort((a, b) => b[1] - a[1]);
      },
    }),
    {
      name: 'finio-storage',
      partialize: (s) => ({
        transactions: s.transactions,
        role: s.role,
        theme: s.theme,
      }),
    }
  )
);

export default useStore;
