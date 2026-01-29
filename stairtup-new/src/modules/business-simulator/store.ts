import { create } from 'zustand'
import type {
  BusinessSimulatorData,
  FinancialMetrics,
  RevenueStream,
  Expense,
  Scenario,
  MonthlyProjection,
  BusinessSimulatorSettings,
} from './types'

interface BusinessSimulatorState extends BusinessSimulatorData {
  // Metrics
  updateMetrics: (metrics: Partial<FinancialMetrics>) => void
  recalculateMetrics: () => void

  // Revenue Streams CRUD
  addRevenueStream: (stream: RevenueStream) => void
  updateRevenueStream: (id: string, updates: Partial<RevenueStream>) => void
  deleteRevenueStream: (id: string) => void

  // Expenses CRUD
  addExpense: (expense: Expense) => void
  updateExpense: (id: string, updates: Partial<Expense>) => void
  deleteExpense: (id: string) => void

  // Scenarios CRUD
  addScenario: (scenario: Scenario) => void
  updateScenario: (id: string, updates: Partial<Scenario>) => void
  deleteScenario: (id: string) => void

  // Snapshots
  addSnapshot: (snapshot: MonthlyProjection) => void

  // Settings
  updateSettings: (updates: Partial<BusinessSimulatorSettings>) => void

  // Bulk operations
  setAllData: (data: BusinessSimulatorData) => void
  reset: () => void
}

const DEFAULT_METRICS: FinancialMetrics = {
  mrr: 0,
  arr: 0,
  burnRate: 0,
  runway: 0,
  cashBalance: 0,
  cac: 0,
  ltv: 0,
  ltvCacRatio: 0,
  grossMargin: 0,
  customerCount: 0,
  churnRate: 0,
}

const DEFAULT_SETTINGS: BusinessSimulatorSettings = {
  currency: 'USD',
  fiscalYearStart: new Date().toISOString().split('T')[0],
  targetRunway: 18,
  targetLtvCacRatio: 3,
  defaultGrowthRate: 10,
  defaultChurnRate: 5,
}

export const useBusinessSimulatorStore = create<BusinessSimulatorState>((set, get) => ({
  // Initial state
  metrics: DEFAULT_METRICS,
  revenueStreams: {},
  expenses: {},
  scenarios: {},
  settings: DEFAULT_SETTINGS,
  monthlySnapshots: [],

  // Metrics
  updateMetrics: (updates) =>
    set((state) => ({
      metrics: { ...state.metrics, ...updates },
    })),

  recalculateMetrics: () => {
    const state = get()
    const revenueStreams = Object.values(state.revenueStreams).filter((s) => s.isActive)
    const expenses = Object.values(state.expenses).filter((e) => e.isActive)

    // Calculate MRR
    const mrr = revenueStreams.reduce((sum, stream) => sum + stream.monthlyRevenue, 0)

    // Calculate total monthly expenses
    const totalExpenses = expenses.reduce((sum, expense) => sum + expense.monthlyAmount, 0)

    // Calculate burn rate (negative = cash outflow)
    const burnRate = totalExpenses - mrr

    // Calculate runway
    const runway = burnRate > 0 ? state.metrics.cashBalance / burnRate : Infinity

    // Calculate LTV:CAC ratio
    const ltvCacRatio = state.metrics.cac > 0 ? state.metrics.ltv / state.metrics.cac : 0

    set((state) => ({
      metrics: {
        ...state.metrics,
        mrr,
        arr: mrr * 12,
        burnRate,
        runway: isFinite(runway) ? runway : 999,
        ltvCacRatio,
      },
    }))
  },

  // Revenue Streams
  addRevenueStream: (stream) => {
    set((state) => ({
      revenueStreams: { ...state.revenueStreams, [stream.id]: stream },
    }))
    get().recalculateMetrics()
  },

  updateRevenueStream: (id, updates) => {
    set((state) => ({
      revenueStreams: {
        ...state.revenueStreams,
        [id]: { ...state.revenueStreams[id], ...updates, updatedAt: new Date().toISOString() },
      },
    }))
    get().recalculateMetrics()
  },

  deleteRevenueStream: (id) => {
    set((state) => {
      const { [id]: _, ...rest } = state.revenueStreams
      return { revenueStreams: rest }
    })
    get().recalculateMetrics()
  },

  // Expenses
  addExpense: (expense) => {
    set((state) => ({
      expenses: { ...state.expenses, [expense.id]: expense },
    }))
    get().recalculateMetrics()
  },

  updateExpense: (id, updates) => {
    set((state) => ({
      expenses: {
        ...state.expenses,
        [id]: { ...state.expenses[id], ...updates, updatedAt: new Date().toISOString() },
      },
    }))
    get().recalculateMetrics()
  },

  deleteExpense: (id) => {
    set((state) => {
      const { [id]: _, ...rest } = state.expenses
      return { expenses: rest }
    })
    get().recalculateMetrics()
  },

  // Scenarios
  addScenario: (scenario) =>
    set((state) => ({
      scenarios: { ...state.scenarios, [scenario.id]: scenario },
    })),

  updateScenario: (id, updates) =>
    set((state) => ({
      scenarios: {
        ...state.scenarios,
        [id]: { ...state.scenarios[id], ...updates, updatedAt: new Date().toISOString() },
      },
    })),

  deleteScenario: (id) =>
    set((state) => {
      const { [id]: _, ...rest } = state.scenarios
      return { scenarios: rest }
    }),

  // Snapshots
  addSnapshot: (snapshot) =>
    set((state) => ({
      monthlySnapshots: [...state.monthlySnapshots, snapshot],
    })),

  // Settings
  updateSettings: (updates) =>
    set((state) => ({
      settings: { ...state.settings, ...updates },
    })),

  // Bulk operations
  setAllData: (data) => set(data),

  reset: () =>
    set({
      metrics: DEFAULT_METRICS,
      revenueStreams: {},
      expenses: {},
      scenarios: {},
      settings: DEFAULT_SETTINGS,
      monthlySnapshots: [],
    }),
}))
