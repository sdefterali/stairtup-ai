import { doc, getDoc, setDoc } from 'firebase/firestore'
import { db } from '@/core/firebase/config'
import { generate, analyze } from '@/core/ai-engine/engine'
import type {
  BusinessSimulatorData,
  RevenueStream,
  Expense,
  Scenario,
  ForecastRequest,
  ForecastResult,
  ExpenseOptimizationRequest,
  ExpenseOptimizationResult,
  FundraisingRequest,
  FundraisingRecommendation,
  UnitEconomicsRequest,
  UnitEconomicsAnalysis,
  ScenarioRequest,
  ScenarioGeneration,
} from './types'

const MODULE_ID = 'business-simulator'

// ===========================
// Firestore Operations
// ===========================

export async function loadBusinessSimulator(projectId: string): Promise<BusinessSimulatorData | null> {
  try {
    const docRef = doc(db, 'projects', projectId, 'modules', MODULE_ID)
    const docSnap = await getDoc(docRef)

    if (docSnap.exists()) {
      return docSnap.data() as BusinessSimulatorData
    }
    return null
  } catch (error) {
    console.error('[loadBusinessSimulator] Error:', error)
    throw error
  }
}

export async function saveBusinessSimulator(projectId: string, data: BusinessSimulatorData): Promise<void> {
  try {
    const docRef = doc(db, 'projects', projectId, 'modules', MODULE_ID)
    await setDoc(docRef, data, { merge: true })
  } catch (error) {
    console.error('[saveBusinessSimulator] Error:', error)
    throw error
  }
}

export async function saveRevenueStream(projectId: string, stream: RevenueStream): Promise<void> {
  try {
    const docRef = doc(db, 'projects', projectId, 'modules', MODULE_ID)
    const docSnap = await getDoc(docRef)
    const data = docSnap.exists() ? (docSnap.data() as BusinessSimulatorData) : { revenueStreams: {} }

    data.revenueStreams = { ...data.revenueStreams, [stream.id]: stream }
    await setDoc(docRef, data, { merge: true })
  } catch (error) {
    console.error('[saveRevenueStream] Error:', error)
    throw error
  }
}

export async function saveExpense(projectId: string, expense: Expense): Promise<void> {
  try {
    const docRef = doc(db, 'projects', projectId, 'modules', MODULE_ID)
    const docSnap = await getDoc(docRef)
    const data = docSnap.exists() ? (docSnap.data() as BusinessSimulatorData) : { expenses: {} }

    data.expenses = { ...data.expenses, [expense.id]: expense }
    await setDoc(docRef, data, { merge: true })
  } catch (error) {
    console.error('[saveExpense] Error:', error)
    throw error
  }
}

export async function saveScenario(projectId: string, scenario: Scenario): Promise<void> {
  try {
    const docRef = doc(db, 'projects', projectId, 'modules', MODULE_ID)
    const docSnap = await getDoc(docRef)
    const data = docSnap.exists() ? (docSnap.data() as BusinessSimulatorData) : { scenarios: {} }

    data.scenarios = { ...data.scenarios, [scenario.id]: scenario }
    await setDoc(docRef, data, { merge: true })
  } catch (error) {
    console.error('[saveScenario] Error:', error)
    throw error
  }
}

// ===========================
// AI Functions
// ===========================

/**
 * AI Function 1: Forecast Revenue
 * Projects future revenue based on growth assumptions
 */
export async function forecastRevenue(projectId: string, request: ForecastRequest): Promise<ForecastResult> {
  const prompt = `You are a financial analyst forecasting SaaS revenue.

Current Metrics:
- MRR: $${request.currentMRR}
- Customers: ${request.currentCustomers}
- Growth rate: ${request.growthRate}% monthly
- Churn rate: ${request.churnRate}% monthly

Revenue Streams:
${request.revenueStreams.map((s) => `- ${s.name} (${s.type}): $${s.monthlyRevenue}/mo`).join('\n')}

Generate a ${request.months}-month revenue forecast with:

1. Monthly projections with:
   - month (number 1-${request.months})
   - mrr (Monthly Recurring Revenue)
   - customers (customer count)
   - revenue (total monthly revenue)

2. insights: Array of 3-5 key insights about trends and inflection points

3. risks: Array of 2-3 potential risks (churn impact, growth sustainability)

4. opportunities: Array of 2-3 growth opportunities (expansion revenue, upsells)

Return ONLY a JSON object with: projections (array), insights (array), risks (array), opportunities (array)`

  try {
    const response = await analyze(projectId, MODULE_ID, prompt, {
      responseFormat: 'json',
      maxTokens: 2000,
    })

    return JSON.parse(response.content)
  } catch (error) {
    console.error('[forecastRevenue] Error:', error)
    throw error
  }
}

/**
 * AI Function 2: Optimize Expenses
 * Recommends expense cuts to reduce burn rate
 */
export async function optimizeExpenses(
  projectId: string,
  request: ExpenseOptimizationRequest
): Promise<ExpenseOptimizationResult> {
  const prompt = `You are a startup CFO analyzing expenses.

Current Expenses:
${request.expenses
  .map((e) => `- ${e.name} (${e.category}): $${e.monthlyAmount}/mo ${e.isFixed ? '[Fixed]' : '[Variable]'}`)
  .join('\n')}

Current burn rate: $${request.currentBurnRate}/mo
Target reduction: ${request.targetReduction}%
Must-keep categories: ${request.priorities.join(', ')}

Recommend specific expense cuts to achieve ${request.targetReduction}% reduction.

For each recommendation provide:
- category: The expense category
- currentAmount: Current monthly amount
- recommendedAmount: Recommended monthly amount
- savings: Savings amount
- savingsPercent: Savings percentage
- rationale: Why this cut makes sense (1-2 sentences)
- difficulty: easy | medium | hard (implementation difficulty)

Prioritize low-difficulty, high-impact cuts. Avoid cutting must-keep categories.

Also provide:
- totalSavings: Total monthly savings
- newBurnRate: New burn rate after cuts
- riskAssessment: Overall risk assessment of these cuts (1 paragraph)

Return ONLY a JSON object with: recommendations (array), totalSavings (number), newBurnRate (number), riskAssessment (string)`

  try {
    const response = await analyze(projectId, MODULE_ID, prompt, {
      responseFormat: 'json',
      maxTokens: 1500,
    })

    return JSON.parse(response.content)
  } catch (error) {
    console.error('[optimizeExpenses] Error:', error)
    throw error
  }
}

/**
 * AI Function 3: Recommend Fundraising
 * Provides fundraising timing and amount recommendations
 */
export async function recommendFundraising(
  projectId: string,
  request: FundraisingRequest
): Promise<FundraisingRecommendation> {
  const prompt = `You are a venture capital advisor.

Current Financial State:
- Cash: $${request.currentCash}
- Monthly burn: $${request.monthlyBurnRate}
- Runway: ${request.currentRunway} months

Upcoming Milestones:
${request.upcomingMilestones.map((m) => `- ${m.name} (${m.targetDate}): $${m.cost}`).join('\n')}

Fundraising Stage: ${request.stage}

Provide fundraising recommendation with:

1. shouldRaise: boolean (should they raise now?)

2. recommendedAmount: number (raise amount in dollars, target 18-24 month runway)

3. timing: string (when to start fundraising, e.g., "Immediately" or "In 3 months")

4. rationale: string (why this recommendation, 2-3 sentences)

5. targetRunway: number (months of runway post-raise)

6. useOfFunds: array of objects with:
   - category: spending category
   - amount: dollar amount
   - percentage: % of total raise
   - rationale: why this allocation

7. milestones: array of strings (what to achieve before next raise)

8. risks: array of strings (2-3 key risks to address)

Return ONLY a JSON object.`

  try {
    const response = await analyze(projectId, MODULE_ID, prompt, {
      responseFormat: 'json',
      maxTokens: 1500,
    })

    return JSON.parse(response.content)
  } catch (error) {
    console.error('[recommendFundraising] Error:', error)
    throw error
  }
}

/**
 * AI Function 4: Analyze Unit Economics
 * Evaluates CAC, LTV, and other unit economics
 */
export async function analyzeUnitEconomics(
  projectId: string,
  request: UnitEconomicsRequest
): Promise<UnitEconomicsAnalysis> {
  const prompt = `You are a SaaS metrics expert.

Current Unit Economics:
- CAC: $${request.cac}
- LTV: $${request.ltv}
- LTV:CAC Ratio: ${(request.ltv / request.cac).toFixed(2)}
- Gross Margin: ${request.grossMargin}%
- Payback Period: ${request.paybackPeriod} months
- Churn Rate: ${request.churnRate}% monthly

Industry: ${request.industry}

Analyze these metrics and provide:

1. health: string (excellent | good | fair | poor)

2. ltvCacRatio: number (the ratio)

3. ltvCacAssessment: string (evaluation, target: 3:1, 1-2 sentences)

4. grossMarginAssessment: string (evaluation, target: 70-80% for SaaS, 1-2 sentences)

5. paybackAssessment: string (evaluation, target: <12 months, 1-2 sentences)

6. churnAssessment: string (evaluation, good: <5% B2B, <10% B2C, 1-2 sentences)

7. benchmarks: object with:
   - industryAvgLtvCac: number
   - industryAvgGrossMargin: number
   - industryAvgChurn: number

8. improvements: array of objects with:
   - metric: string (which metric to improve)
   - currentValue: number
   - targetValue: number
   - actions: array of strings (3-5 specific actions)
   - impact: string (expected impact, 1 sentence)

Return ONLY a JSON object.`

  try {
    const response = await analyze(projectId, MODULE_ID, prompt, {
      responseFormat: 'json',
      maxTokens: 1500,
    })

    return JSON.parse(response.content)
  } catch (error) {
    console.error('[analyzeUnitEconomics] Error:', error)
    throw error
  }
}

/**
 * AI Function 5: Generate Scenario
 * Creates best/worst/realistic case projections
 */
export async function generateScenario(projectId: string, request: ScenarioRequest): Promise<ScenarioGeneration> {
  const scenarioGuide: Record<string, string> = {
    best: 'Optimistic but realistic: 30% better revenue growth, 20% lower expenses',
    worst: 'Pessimistic but plausible: 50% slower revenue growth, 30% higher expenses',
    realistic: 'Conservative base case: expected growth rates and planned expenses',
    custom: 'User-defined scenario',
  }

  const prompt = `You are a financial modeler creating a ${request.type} case scenario.

Base Metrics:
- MRR: $${request.baseMetrics.mrr}
- Burn Rate: $${request.baseMetrics.burnRate}/mo
- Cash Balance: $${request.baseMetrics.cashBalance}
- Customers: ${request.baseMetrics.customerCount}
- Churn: ${request.baseMetrics.churnRate}%

Revenue Streams:
${request.revenueStreams.map((s) => `- ${s.name}: $${s.monthlyRevenue}/mo (growth: ${s.growthRate}%)`).join('\n')}

Expenses:
${request.expenses.map((e) => `- ${e.name}: $${e.monthlyAmount}/mo`).join('\n')}

Scenario Type: ${request.type}
Guidance: ${scenarioGuide[request.type]}
Projection Period: ${request.months} months

Generate a ${request.type} case scenario with:

1. assumptions: object with:
   - revenueGrowthRate: number (monthly %)
   - expenseGrowthRate: number (monthly %)
   - churnRate: number (monthly %)
   - newCustomersPerMonth: number
   - reasoning: string (why these assumptions for ${request.type} case)

2. projections: array of ${request.months} monthly projections, each with:
   - month: number (1-${request.months})
   - monthLabel: string (e.g., "Jan 2026")
   - date: string (ISO date)
   - mrr, revenue, fixedCosts, variableCosts, totalExpenses
   - burnRate, cashBalance, runway, customerCount
   - cac, ltv, ltvCacRatio

3. summary: object with:
   - finalMRR: number
   - finalRunway: number
   - breakEvenMonth: number or null (month when profitable)
   - totalRevenue: number (sum of all months)
   - totalExpenses: number (sum of all months)

4. keyInsights: array of 3-5 strings (trends, inflection points, risks)

5. actionItems: array of 3-5 strings (actions to achieve this scenario, or avoid it for worst case)

Return ONLY a JSON object.`

  try {
    const response = await generate(projectId, MODULE_ID, prompt, {
      responseFormat: 'json',
      maxTokens: 3000,
    })

    return JSON.parse(response.content)
  } catch (error) {
    console.error('[generateScenario] Error:', error)
    throw error
  }
}
