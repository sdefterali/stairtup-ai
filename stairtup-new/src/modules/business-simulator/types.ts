/**
 * Business Simulator Module Types
 * Financial modeling, revenue tracking, expense management, runway calculation
 */

// ===========================
// Financial Metrics
// ===========================

export interface FinancialMetrics {
  mrr: number // Monthly Recurring Revenue
  arr: number // Annual Recurring Revenue (MRR × 12)
  burnRate: number // Monthly cash outflow (expenses - revenue)
  runway: number // Months until zero cash
  cashBalance: number // Current available cash
  cac: number // Customer Acquisition Cost
  ltv: number // Lifetime Value
  ltvCacRatio: number // LTV ÷ CAC
  grossMargin: number // (Revenue - COGS) ÷ Revenue (%)
  customerCount: number // Active customers
  churnRate: number // Monthly churn %
}

// ===========================
// Revenue Model
// ===========================

export type RevenueType = 'subscription' | 'transaction' | 'one-time' | 'advertising' | 'licensing'

export interface RevenueStream {
  id: string
  name: string
  type: RevenueType
  description?: string

  // Subscription-specific
  monthlyPrice?: number
  annualPrice?: number
  subscribers?: number

  // Transaction-specific
  transactionVolume?: number
  takeRate?: number // Commission %
  avgTransactionValue?: number

  // One-time-specific
  unitPrice?: number
  unitsSoldPerMonth?: number

  // Advertising-specific
  impressions?: number
  cpm?: number // Cost per thousand impressions
  fillRate?: number // %

  // Common fields
  monthlyRevenue: number // Calculated
  growthRate: number // Monthly % growth
  startDate: string
  notes?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

// ===========================
// Expenses
// ===========================

export type ExpenseCategory =
  | 'salaries'
  | 'rent'
  | 'software'
  | 'marketing'
  | 'infrastructure'
  | 'legal'
  | 'insurance'
  | 'equipment'
  | 'travel'
  | 'other'

export type ExpenseFrequency = 'monthly' | 'quarterly' | 'annually' | 'one-time'

export interface Expense {
  id: string
  name: string
  category: ExpenseCategory
  amount: number
  frequency: ExpenseFrequency
  isFixed: boolean // Fixed vs variable cost
  monthlyAmount: number // Normalized to monthly
  budget?: number // Optional monthly budget
  startDate: string
  endDate?: string // For time-limited expenses
  notes?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

// ===========================
// Scenarios
// ===========================

export type ScenarioType = 'best' | 'worst' | 'realistic' | 'custom'

export interface MonthlyProjection {
  month: number // 1-12 (or more)
  monthLabel: string // "Jan 2026"
  date: string // ISO date

  // Revenue
  mrr: number
  revenue: number // Total revenue (recurring + one-time)

  // Expenses
  fixedCosts: number
  variableCosts: number
  totalExpenses: number

  // Metrics
  burnRate: number
  cashBalance: number
  runway: number
  customerCount: number

  // Unit economics
  cac: number
  ltv: number
  ltvCacRatio: number
}

export interface Scenario {
  id: string
  name: string
  type: ScenarioType
  description?: string

  // Growth assumptions
  revenueGrowthRate: number // Monthly %
  expenseGrowthRate: number // Monthly %
  churnRate: number // Monthly %

  // Customer acquisition
  newCustomersPerMonth: number
  cac: number
  ltv: number

  // Projections (12+ months)
  projections: MonthlyProjection[]

  // Results
  finalMRR: number
  finalBurnRate: number
  finalRunway: number
  breakEvenMonth?: number // Month when profitable (if any)

  createdAt: string
  updatedAt: string
  notes?: string
}

// ===========================
// Settings
// ===========================

export interface BusinessSimulatorSettings {
  currency: string // 'USD', 'EUR', 'GBP', 'TRY'
  fiscalYearStart: string // ISO date
  targetRunway: number // Months (e.g., 18)
  targetLtvCacRatio: number // e.g., 3
  defaultGrowthRate: number // Monthly % (e.g., 10)
  defaultChurnRate: number // Monthly % (e.g., 5)
}

// ===========================
// Business Simulator Data
// ===========================

export interface BusinessSimulatorData {
  metrics: FinancialMetrics
  revenueStreams: Record<string, RevenueStream>
  expenses: Record<string, Expense>
  scenarios: Record<string, Scenario>
  settings: BusinessSimulatorSettings
  monthlySnapshots: MonthlyProjection[] // Historical data
}

// ===========================
// AI Function Types
// ===========================

export interface ForecastRequest {
  currentMRR: number
  currentCustomers: number
  growthRate: number
  churnRate: number
  months: number // Forecast period (1-24)
  revenueStreams: RevenueStream[]
}

export interface ForecastResult {
  projections: Array<{
    month: number
    mrr: number
    customers: number
    revenue: number
  }>
  insights: string[]
  risks: string[]
  opportunities: string[]
}

export interface ExpenseOptimizationRequest {
  expenses: Expense[]
  currentBurnRate: number
  targetReduction: number // % to reduce (e.g., 20)
  priorities: ExpenseCategory[] // Must-keep categories
}

export interface ExpenseOptimizationRecommendation {
  category: ExpenseCategory
  currentAmount: number
  recommendedAmount: number
  savings: number
  savingsPercent: number
  rationale: string
  difficulty: 'easy' | 'medium' | 'hard'
}

export interface ExpenseOptimizationResult {
  recommendations: ExpenseOptimizationRecommendation[]
  totalSavings: number
  newBurnRate: number
  riskAssessment: string
}

export interface FundraisingRequest {
  currentCash: number
  monthlyBurnRate: number
  currentRunway: number // Months
  upcomingMilestones: Array<{
    name: string
    targetDate: string
    cost: number
  }>
  stage: 'pre-seed' | 'seed' | 'series-a' | 'series-b'
}

export interface FundraisingRecommendation {
  shouldRaise: boolean
  recommendedAmount: number
  timing: string // "In 3 months" or "Immediately"
  rationale: string
  targetRunway: number // Months post-raise
  useOfFunds: Array<{
    category: string
    amount: number
    percentage: number
    rationale: string
  }>
  milestones: string[] // What to achieve before next raise
  risks: string[]
}

export interface UnitEconomicsRequest {
  cac: number
  ltv: number
  grossMargin: number
  paybackPeriod: number // Months
  churnRate: number
  industry: string
}

export interface UnitEconomicsAnalysis {
  health: 'excellent' | 'good' | 'fair' | 'poor'
  ltvCacRatio: number
  ltvCacAssessment: string
  grossMarginAssessment: string
  paybackAssessment: string
  churnAssessment: string
  benchmarks: {
    industryAvgLtvCac: number
    industryAvgGrossMargin: number
    industryAvgChurn: number
  }
  improvements: Array<{
    metric: string
    currentValue: number
    targetValue: number
    actions: string[]
    impact: string
  }>
}

export interface ScenarioRequest {
  type: ScenarioType // 'best' | 'worst' | 'realistic'
  baseMetrics: FinancialMetrics
  revenueStreams: RevenueStream[]
  expenses: Expense[]
  months: number // Projection period
}

export interface ScenarioGeneration {
  assumptions: {
    revenueGrowthRate: number
    expenseGrowthRate: number
    churnRate: number
    newCustomersPerMonth: number
    reasoning: string
  }
  projections: MonthlyProjection[]
  summary: {
    finalMRR: number
    finalRunway: number
    breakEvenMonth?: number
    totalRevenue: number
    totalExpenses: number
  }
  keyInsights: string[]
  actionItems: string[]
}
