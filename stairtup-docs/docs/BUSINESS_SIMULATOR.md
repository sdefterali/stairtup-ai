# Business Simulator Module

**Phase:** Phase 2 (FINANCE Section)
**Priority:** High
**Estimated Effort:** 25 hours
**Status:** In Development
**Dependencies:** Idea Forge (core profile data)

---

## Overview

The Business Simulator is a comprehensive financial modeling and planning tool that helps founders understand their startup's financial health, project runway, plan scenarios, and make data-driven decisions. It transforms complex financial concepts into actionable insights through AI-powered analysis and intuitive visualizations.

**Core Philosophy:**
- **Accessible Financial Modeling:** No spreadsheet expertise required
- **AI-Powered Insights:** Get intelligent recommendations based on your numbers
- **Scenario Planning:** Model different futures (best case, worst case, realistic)
- **Actionable Metrics:** Focus on what matters (runway, burn rate, CAC, LTV)
- **Education First:** Learn financial concepts while building your model

---

## Module Structure

```
src/modules/business-simulator/
├── types.ts                        # TypeScript interfaces
├── store.ts                        # Zustand state management
├── api.ts                          # Firestore + AI functions
├── BusinessSimulatorPage.tsx       # Main layout with tabs
├── dashboard/
│   └── DashboardPage.tsx          # Overview with key metrics
├── revenue/
│   └── RevenueModelPage.tsx       # Revenue streams & pricing
├── expenses/
│   └── ExpenseTrackerPage.tsx     # Cost tracking & budgeting
├── runway/
│   └── RunwayCalculatorPage.tsx   # Cash runway projections
├── scenarios/
│   └── ScenariosPlanningPage.tsx  # Best/worst/realistic cases
└── analytics/
    └── BreakEvenPage.tsx          # Unit economics & break-even
```

---

## Features

### 1. Financial Dashboard
**Purpose:** High-level overview of startup financial health

**Key Metrics:**
- **MRR (Monthly Recurring Revenue):** Current and growth trend
- **Burn Rate:** Monthly cash outflow (expenses - revenue)
- **Runway:** Months until cash runs out at current burn rate
- **Cash Balance:** Current available cash
- **CAC (Customer Acquisition Cost):** Marketing spend / new customers
- **LTV (Lifetime Value):** Average revenue per customer
- **LTV:CAC Ratio:** Health indicator (target: 3:1 or higher)
- **Gross Margin:** (Revenue - COGS) / Revenue

**Visualizations:**
- Revenue vs Expenses trend chart (12 months)
- Burn rate chart with runway projection
- Cash balance waterfall
- Unit economics cards (CAC, LTV, ratio)

**Quick Actions:**
- Add revenue stream
- Add expense
- Update cash balance
- Run scenario
- Get AI insights

---

### 2. Revenue Model
**Purpose:** Define and track revenue streams

**Revenue Stream Types:**
1. **Subscription (SaaS):**
   - Monthly/annual pricing tiers
   - Number of subscribers per tier
   - Churn rate
   - MRR/ARR calculation

2. **Transaction/Marketplace:**
   - Transaction volume
   - Take rate (commission %)
   - Average transaction value

3. **One-time Sales:**
   - Product/service price
   - Units sold per month
   - Growth rate

4. **Advertising:**
   - Impressions/clicks
   - CPM/CPC rates
   - Fill rate

5. **Licensing/Royalties:**
   - License fees
   - Royalty percentage
   - Volume-based tiers

**Pricing Strategy:**
- Tier builder (Free, Basic, Pro, Enterprise)
- Price per tier
- Features per tier
- Conversion assumptions

**Customer Acquisition:**
- Monthly new customers
- Acquisition channels
- Cost per channel
- Conversion rates

**AI Feature:**
- Revenue projection based on growth assumptions
- Pricing optimization recommendations
- Churn reduction strategies

---

### 3. Expense Tracker
**Purpose:** Track and categorize all business expenses

**Expense Categories:**

**Fixed Costs (recurring monthly):**
- Salaries & wages
- Rent/office
- Software subscriptions
- Insurance
- Legal/accounting
- Utilities

**Variable Costs (scale with usage):**
- Marketing & advertising
- Cloud infrastructure (AWS, GCP)
- Payment processing fees
- Customer support
- Shipping/logistics

**One-time Costs:**
- Equipment purchases
- Legal fees (incorporation, patents)
- Product development
- Marketing campaigns

**Budget Management:**
- Set monthly budgets per category
- Track actual vs budget
- Variance alerts (over-budget warnings)
- Spending trends

**AI Feature:**
- Expense optimization suggestions
- Benchmark against similar startups
- Identify wasteful spending

---

### 4. Runway Calculator
**Purpose:** Calculate how long cash will last

**Inputs:**
- Current cash balance
- Monthly revenue (recurring + one-time)
- Monthly expenses (fixed + variable)
- Revenue growth rate (%)
- Expense growth rate (%)

**Calculations:**
- **Burn Rate:** Expenses - Revenue
- **Runway (months):** Cash Balance / Burn Rate
- **Zero Cash Date:** Projected date when cash runs out

**Fundraising Scenarios:**
- Add hypothetical funding round
- Adjust runway with new capital
- Target runway (e.g., 18 months post-raise)

**Runway Extension Strategies:**
- Reduce expenses by X%
- Increase revenue by Y%
- Combination scenarios

**Visualizations:**
- Cash balance projection chart (12-24 months)
- Runway timeline with milestones
- Fundraising impact overlay

**AI Feature:**
- Fundraising timing recommendations
- Optimal raise amount based on milestones
- Runway risk assessment

---

### 5. Scenario Planning
**Purpose:** Model different future outcomes

**Scenario Types:**

1. **Best Case Scenario:**
   - Revenue grows 30% faster than planned
   - Expenses grow 20% slower
   - Higher customer retention
   - Better conversion rates

2. **Worst Case Scenario:**
   - Revenue grows 50% slower
   - Expenses grow 30% faster
   - Higher churn rate
   - Lower conversion rates

3. **Realistic/Base Case:**
   - Expected revenue growth
   - Planned expenses
   - Conservative assumptions

**Scenario Builder:**
- Adjust revenue growth rate slider
- Adjust expense growth rate slider
- Adjust churn rate
- Adjust CAC/LTV
- See real-time impact on runway

**Comparison View:**
- Side-by-side scenario comparison
- Key metrics table (MRR, burn, runway)
- Visual charts comparing scenarios
- Sensitivity analysis (which variable has biggest impact)

**AI Feature:**
- Generate realistic scenario parameters
- Risk assessment for each scenario
- Mitigation strategies for worst case

---

### 6. Break-Even Analysis
**Purpose:** Understand unit economics and profitability

**Unit Economics:**
- **CAC (Customer Acquisition Cost):**
  - Marketing spend ÷ New customers
  - Channel-specific CAC
  - Payback period (months to recover CAC)

- **LTV (Lifetime Value):**
  - ARPU (Average Revenue Per User) × Customer lifetime
  - Lifetime = 1 ÷ Churn rate
  - Gross margin adjusted LTV

- **LTV:CAC Ratio:**
  - Target: 3:1 or higher
  - Color-coded health indicator
  - Trend over time

**Break-Even Point:**
- **Units to break even:** Fixed Costs ÷ Contribution Margin per Unit
- **Revenue to break even:** Break-even units × Price
- **Months to break even:** Based on current growth rate

**Contribution Margin:**
- Revenue per unit
- Variable cost per unit
- Contribution margin = Revenue - Variable Costs
- Contribution margin % = CM ÷ Revenue

**Profitability Timeline:**
- Chart showing path to profitability
- Monthly P&L projection (12-24 months)
- Cumulative profit/loss

**AI Feature:**
- Unit economics optimization
- CAC reduction strategies
- LTV improvement recommendations
- Break-even acceleration tips

---

## Data Model

### FinancialMetrics
```typescript
interface FinancialMetrics {
  mrr: number                    // Monthly Recurring Revenue
  arr: number                    // Annual Recurring Revenue (MRR × 12)
  burnRate: number               // Monthly cash outflow (expenses - revenue)
  runway: number                 // Months until zero cash
  cashBalance: number            // Current available cash
  cac: number                    // Customer Acquisition Cost
  ltv: number                    // Lifetime Value
  ltvCacRatio: number            // LTV ÷ CAC
  grossMargin: number            // (Revenue - COGS) ÷ Revenue
  customerCount: number          // Active customers
  churnRate: number              // Monthly churn %
}
```

### RevenueStream
```typescript
type RevenueType = 'subscription' | 'transaction' | 'one-time' | 'advertising' | 'licensing'

interface RevenueStream {
  id: string
  name: string
  type: RevenueType

  // Subscription-specific
  monthlyPrice?: number
  annualPrice?: number
  subscribers?: number

  // Transaction-specific
  transactionVolume?: number
  takeRate?: number              // Commission %
  avgTransactionValue?: number

  // One-time-specific
  unitPrice?: number
  unitsSoldPerMonth?: number

  // Common
  monthlyRevenue: number         // Calculated
  growthRate: number             // Monthly % growth
  startDate: string
  notes?: string
  isActive: boolean
}
```

### Expense
```typescript
type ExpenseCategory =
  | 'salaries' | 'rent' | 'software' | 'marketing'
  | 'infrastructure' | 'legal' | 'insurance' | 'other'

type ExpenseFrequency = 'monthly' | 'quarterly' | 'annually' | 'one-time'

interface Expense {
  id: string
  name: string
  category: ExpenseCategory
  amount: number
  frequency: ExpenseFrequency
  isFixed: boolean               // Fixed vs variable
  monthlyAmount: number          // Normalized to monthly
  budget?: number                // Optional monthly budget
  startDate: string
  endDate?: string               // For time-limited expenses
  notes?: string
  isActive: boolean
}
```

### Scenario
```typescript
type ScenarioType = 'best' | 'worst' | 'realistic' | 'custom'

interface Scenario {
  id: string
  name: string
  type: ScenarioType

  // Growth assumptions
  revenueGrowthRate: number      // Monthly %
  expenseGrowthRate: number      // Monthly %
  churnRate: number              // Monthly %

  // Customer acquisition
  newCustomersPerMonth: number
  cac: number
  ltv: number

  // Projections (12 months)
  projections: MonthlyProjection[]

  // Results
  finalMRR: number
  finalBurnRate: number
  finalRunway: number
  breakEvenMonth?: number        // Month when profitable (if any)

  createdAt: string
  notes?: string
}
```

### MonthlyProjection
```typescript
interface MonthlyProjection {
  month: number                  // 1-12 (or more)
  monthLabel: string             // "Jan 2026"

  // Revenue
  mrr: number
  revenue: number                // Total revenue (recurring + one-time)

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
```

### BusinessSimulatorData
```typescript
interface BusinessSimulatorData {
  metrics: FinancialMetrics
  revenueStreams: Record<string, RevenueStream>
  expenses: Record<string, Expense>
  scenarios: Record<string, Scenario>

  // Settings
  settings: {
    currency: string             // 'USD', 'EUR', 'GBP'
    fiscalYearStart: string      // ISO date
    targetRunway: number         // Months (e.g., 18)
    targetLtvCacRatio: number    // e.g., 3
  }

  // Historical data
  monthlySnapshots: MonthlyProjection[]
}
```

---

## AI Functions

### 1. Forecast Revenue
**Function:** `forecastRevenue(projectId, request)`

**Input:**
```typescript
interface ForecastRequest {
  currentMRR: number
  currentCustomers: number
  growthRate: number
  churnRate: number
  months: number                 // Forecast period (1-24)
  revenueStreams: RevenueStream[]
}
```

**Output:**
```typescript
interface ForecastResult {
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
```

**Prompt Template:**
```
You are a financial analyst forecasting SaaS revenue.

Current Metrics:
- MRR: ${currentMRR}
- Customers: ${currentCustomers}
- Growth rate: ${growthRate}% monthly
- Churn rate: ${churnRate}% monthly

Revenue Streams: [list]

Generate a ${months}-month revenue forecast with:
1. Monthly projections (MRR, customer count, total revenue)
2. Key insights (trends, inflection points)
3. Risks (churn impact, growth sustainability)
4. Opportunities (expansion revenue, upsells)

Return JSON only.
```

---

### 2. Optimize Expenses
**Function:** `optimizeExpenses(projectId, request)`

**Input:**
```typescript
interface ExpenseOptimizationRequest {
  expenses: Expense[]
  currentBurnRate: number
  targetReduction: number        // % to reduce (e.g., 20)
  priorities: string[]           // Must-keep categories
}
```

**Output:**
```typescript
interface ExpenseOptimizationResult {
  recommendations: Array<{
    category: ExpenseCategory
    currentAmount: number
    recommendedAmount: number
    savings: number
    savingsPercent: number
    rationale: string
    difficulty: 'easy' | 'medium' | 'hard'
  }>
  totalSavings: number
  newBurnRate: number
  riskAssessment: string
}
```

**Prompt Template:**
```
You are a startup CFO analyzing expenses.

Current Expenses:
[expense list with categories and amounts]

Current burn rate: ${burnRate}
Target reduction: ${targetReduction}%
Must-keep categories: ${priorities}

Recommend specific expense cuts to achieve target reduction.
For each recommendation provide:
- Category
- Current vs recommended amount
- Savings amount and %
- Rationale (why this cut makes sense)
- Difficulty (easy/medium/hard to implement)

Prioritize low-difficulty, high-impact cuts.
Return JSON only.
```

---

### 3. Recommend Fundraising
**Function:** `recommendFundraising(projectId, request)`

**Input:**
```typescript
interface FundraisingRequest {
  currentCash: number
  monthlyBurnRate: number
  currentRunway: number          // Months
  upcomingMilestones: Array<{
    name: string
    targetDate: string
    cost: number
  }>
  stage: 'pre-seed' | 'seed' | 'series-a' | 'series-b'
}
```

**Output:**
```typescript
interface FundraisingRecommendation {
  shouldRaise: boolean
  recommendedAmount: number
  timing: string                 // "In 3 months" or "Immediately"
  rationale: string
  targetRunway: number           // Months post-raise
  useOfFunds: Array<{
    category: string
    amount: number
    percentage: number
    rationale: string
  }>
  milestones: string[]           // What to achieve before next raise
  risks: string[]
}
```

**Prompt Template:**
```
You are a venture capital advisor.

Current Financial State:
- Cash: ${cash}
- Monthly burn: ${burn}
- Runway: ${runway} months

Upcoming Milestones:
[list milestones with dates and costs]

Stage: ${stage}

Provide fundraising recommendation:
1. Should the startup raise now? (yes/no with rationale)
2. If yes, how much? (based on 18-24 month runway + milestones)
3. When to start fundraising? (timing guidance)
4. Use of funds breakdown (categories, amounts, rationale)
5. Milestones to hit before next raise
6. Key risks to address

Return JSON only.
```

---

### 4. Analyze Unit Economics
**Function:** `analyzeUnitEconomics(projectId, request)`

**Input:**
```typescript
interface UnitEconomicsRequest {
  cac: number
  ltv: number
  grossMargin: number
  paybackPeriod: number          // Months
  churnRate: number
  industry: string
}
```

**Output:**
```typescript
interface UnitEconomicsAnalysis {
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
```

**Prompt Template:**
```
You are a SaaS metrics expert.

Current Unit Economics:
- CAC: $${cac}
- LTV: $${ltv}
- LTV:CAC Ratio: ${ratio}
- Gross Margin: ${margin}%
- Payback Period: ${payback} months
- Churn Rate: ${churn}% monthly

Industry: ${industry}

Analyze these metrics:
1. Overall health assessment (excellent/good/fair/poor)
2. LTV:CAC ratio evaluation (target: 3:1)
3. Gross margin assessment (target: 70-80% for SaaS)
4. Payback period assessment (target: <12 months)
5. Churn rate assessment (good: <5% for B2B, <10% for B2C)
6. Benchmark comparisons for ${industry}
7. Specific improvement recommendations with actions

Return JSON only.
```

---

### 5. Generate Scenario
**Function:** `generateScenario(projectId, request)`

**Input:**
```typescript
interface ScenarioRequest {
  type: ScenarioType             // 'best' | 'worst' | 'realistic'
  baseMetrics: FinancialMetrics
  revenueStreams: RevenueStream[]
  expenses: Expense[]
  months: number                 // Projection period
}
```

**Output:**
```typescript
interface ScenarioGeneration {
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
```

**Prompt Template:**
```
You are a financial modeler creating ${type} case scenario.

Base Metrics:
- MRR: ${mrr}
- Burn Rate: ${burn}
- Customers: ${customers}
- Churn: ${churn}%

Revenue Streams: [list]
Expenses: [list]

Generate ${type} case scenario for ${months} months:

For ${type} case:
- Best: Optimistic but realistic (30% better growth, 20% lower expenses)
- Worst: Pessimistic but plausible (50% slower growth, 30% higher expenses)
- Realistic: Conservative base case

Provide:
1. Growth assumptions (revenue, expenses, churn, acquisition)
2. Month-by-month projections (MRR, customers, revenue, expenses, burn, cash, runway)
3. Summary metrics (final MRR, runway, break-even month if any)
4. Key insights (trends, inflection points, risks)
5. Action items to achieve this scenario (or avoid it for worst case)

Return JSON only.
```

---

## UI Design

### Dashboard Layout
```
┌─────────────────────────────────────────────────────────┐
│ Business Simulator                                       │
│ Model your startup's financial future                   │
│                                                          │
│ [Dashboard] [Revenue] [Expenses] [Runway] [Scenarios] [Analytics]
└─────────────────────────────────────────────────────────┘

┌──────────────┬──────────────┬──────────────┬──────────────┐
│ 💰 MRR       │ 🔥 Burn Rate │ ⏱️ Runway     │ 💵 Cash      │
│ $12,500      │ $18,000      │ 14 months    │ $250,000     │
│ +15% ↗       │ -5% ↘        │ 📊 Safe      │ Updated today│
└──────────────┴──────────────┴──────────────┴──────────────┘

┌──────────────┬──────────────┬──────────────┬──────────────┐
│ 👥 Customers │ 📉 Churn     │ 💸 CAC       │ 💎 LTV       │
│ 420          │ 3.5%         │ $450         │ $2,800       │
│              │ 📊 Healthy   │              │ Ratio: 6.2:1 │
└──────────────┴──────────────┴──────────────┴──────────────┘

[Revenue vs Expenses Chart - 12 months line chart]
[Cash Balance Projection Chart - waterfall]

Quick Actions:
[+ Add Revenue Stream] [+ Add Expense] [🧪 Run Scenario] [🤖 Get AI Insights]
```

### Revenue Model Layout
```
Revenue Streams                                [+ Add Stream]

┌─────────────────────────────────────────────────────────┐
│ ✅ Pro Subscription                             $8,400/mo│
│ SaaS Monthly • 140 subscribers @ $60/mo                  │
│ Growth: +10%/mo • Active since Jan 2025                  │
│ [Edit] [Duplicate] [Archive]                            │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│ ✅ Enterprise Plan                              $4,100/mo│
│ SaaS Annual • 20 subscribers @ $2,460/yr                 │
│ Growth: +5%/mo • Active since Mar 2025                   │
│ [Edit] [Duplicate] [Archive]                            │
└─────────────────────────────────────────────────────────┘

Total Monthly Revenue: $12,500
Projected 12mo Revenue: $175,000

[Monthly Revenue Chart - stacked by stream]
```

---

## Routes

```typescript
/finance/business-sim                    // Dashboard
/finance/business-sim/revenue            // Revenue Model
/finance/business-sim/expenses           // Expense Tracker
/finance/business-sim/runway             // Runway Calculator
/finance/business-sim/scenarios          // Scenario Planning
/finance/business-sim/analytics          // Break-Even Analysis
```

---

## Technical Notes

- **Currency Formatting:** Use Intl.NumberFormat with user's currency setting
- **Date Handling:** All dates in ISO format, display with user's locale
- **Chart Library:** Recharts for financial visualizations
- **Number Input Validation:** Prevent negative numbers for revenue/expenses
- **Auto-save:** Debounced auto-save every 3 seconds for inputs
- **Calculation Engine:** Pure functions for all financial calculations
- **Export:** PDF export for scenarios and projections
- **Responsive:** Mobile-friendly layout with collapsible sections

---

## Success Metrics

- **Engagement:** 80% of users who create a revenue stream also add expenses
- **AI Usage:** 50% of users run at least one AI function (forecast, optimize)
- **Scenario Planning:** 40% of users create multiple scenarios
- **Return Rate:** 60% of users return to update their model monthly
- **Completion Rate:** 70% of users complete full setup (revenue + expenses + runway)

---

## Future Enhancements

1. **Integrations:** Connect to Stripe, QuickBooks, Xero for auto-sync
2. **Team Collaboration:** Multi-user editing with role permissions
3. **Investor Sharing:** Generate investor-ready financial reports
4. **Advanced Modeling:** Cohort analysis, unit cohort economics
5. **Tax Planning:** Estimated tax calculations and quarterly payments
6. **Benchmarking:** Compare metrics to similar startups (anonymized data)
7. **Alert System:** Notify when runway drops below threshold
8. **Mobile App:** Dedicated mobile app for on-the-go tracking
