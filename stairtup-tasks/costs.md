# STAIRTUP V2.0 - Cost Analysis

This document tracks estimated costs for all platform features and operations.

---

## AI / LLM Costs

### Provider Pricing (as of Jan 2026)

| Provider | Model | Input (per 1M tokens) | Output (per 1M tokens) |
|----------|-------|----------------------|------------------------|
| OpenAI | gpt-4o-mini | $0.150 | $0.600 |
| OpenAI | gpt-4o | $2.50 | $10.00 |
| Anthropic | claude-sonnet-4 | $3.00 | $15.00 |
| Anthropic | claude-3.5-haiku | $0.80 | $4.00 |
| Google | gemini-2.0-flash | $0.075 | $0.30 |
| Groq | llama-3.3-70b | $0.59 | $0.79 |

---

## Feature Costs (Per User Action)

### TASK-023: AI Analysis Integration

#### Fast Insight (Onboarding)
- **Trigger:** After completing onboarding
- **Model:** gpt-4o-mini (default)
- **Prompt tokens:** ~200 (problem, solution, audience, value prop)
- **Response tokens:** ~100 (score + 2 observations)
- **Cost per insight:** ~$0.00018
  - Input: 200 tokens × $0.150 / 1M = $0.00003
  - Output: 100 tokens × $0.600 / 1M = $0.00006
  - **Total: ~$0.0001** (rounded)

#### Deep Analysis (Idea Forge)
- **Trigger:** User clicks "Deep Analyze" in Idea Forge
- **Model:** gpt-4o-mini (default)
- **Prompt tokens:** ~350 (full core profile + instructions)
- **Response tokens:** ~650 (5 scores + 3 strengths + 2 weaknesses + 3 suggestions)
- **Cost per analysis:** ~$0.00044
  - Input: 350 tokens × $0.150 / 1M = $0.000053
  - Output: 650 tokens × $0.600 / 1M = $0.00039
  - **Total: ~$0.0004** (rounded)

#### Monthly Estimate (AI Analysis)
**Assumptions:**
- 100 new users/month
- Each user runs:
  - 1 fast insight (onboarding)
  - 2 deep analyses (initial + rerun)

**Calculation:**
```
100 users × (1 × $0.0001 + 2 × $0.0004) = 100 × $0.0009 = $0.09/month
```

**Scale estimates:**
- 1,000 users/month: **$0.90**
- 10,000 users/month: **$9.00**

---

### Spark Mentor Chat (TASK-009)

#### Chat Message
- **Trigger:** User sends message to Spark
- **Model:** gpt-4o-mini (default, configurable per module)
- **Prompt tokens:** ~800 (system prompt + context + history + user message)
- **Response tokens:** ~200 (Spark response)
- **Cost per message:** ~$0.00024
  - Input: 800 tokens × $0.150 / 1M = $0.00012
  - Output: 200 tokens × $0.600 / 1M = $0.00012
  - **Total: ~$0.00024**

#### Monthly Estimate (Chat)
**Assumptions:**
- 100 active users/month
- Average 20 messages per user

**Calculation:**
```
100 users × 20 messages × $0.00024 = $4.80/month
```

**Scale estimates:**
- 1,000 users/month: **$48**
- 10,000 users/month: **$480**

---

### Market Intel Analysis (TASK-011)

#### Competitor Research
- **Trigger:** User generates competitor list
- **Model:** gpt-4o-mini
- **Prompt tokens:** ~300
- **Response tokens:** ~500 (3-5 competitors with analysis)
- **Cost per generation:** ~$0.00035

#### TAM/SAM/SOM Estimate
- **Trigger:** User requests market size calculation
- **Model:** gpt-4o-mini
- **Prompt tokens:** ~250
- **Response tokens:** ~150
- **Cost per estimate:** ~$0.00013

**Monthly estimate (Market Intel):**
- 50 users run competitor research: **$0.0175**
- 50 users get market size estimates: **$0.0065**
- **Total: ~$0.024/month** for 50 users

---

### Validation Script Generator (TASK-012)

#### Interview Script
- **Trigger:** User generates customer interview questions
- **Model:** gpt-4o-mini
- **Prompt tokens:** ~400 (core profile + guidance)
- **Response tokens:** ~600 (15-20 interview questions)
- **Cost per script:** ~$0.00042

**Monthly estimate (Validation):**
- 40 users generate scripts: **$0.0168/month**

---

### Pivot Suggestions (TASK-013)

#### Pivot Analysis
- **Trigger:** User requests pivot suggestions
- **Model:** gpt-4o-mini
- **Prompt tokens:** ~600 (full context: core profile + market + validation data)
- **Response tokens:** ~800 (3-5 pivot suggestions with reasoning)
- **Cost per analysis:** ~$0.00057

**Monthly estimate (Pivot Lab):**
- 20 users run pivot analysis: **$0.0114/month**

---

## Total AI Costs (Monthly Estimates)

### Conservative Scenario (100 active users)
| Feature | Cost |
|---------|------|
| Fast Insight | $0.01 |
| Deep Analysis | $0.08 |
| Spark Chat (20 msg/user) | $4.80 |
| Market Intel | $0.024 |
| Validation Scripts | $0.017 |
| Pivot Suggestions | $0.011 |
| **Total** | **~$4.94/month** |

**Cost per active user:** ~$0.049/month

---

### Growth Scenario (1,000 active users)
| Feature | Cost |
|---------|------|
| Fast Insight | $0.10 |
| Deep Analysis | $0.80 |
| Spark Chat (20 msg/user) | $48 |
| Market Intel | $0.24 |
| Validation Scripts | $0.17 |
| Pivot Suggestions | $0.11 |
| **Total** | **~$49.42/month** |

**Cost per active user:** ~$0.049/month

---

### Scale Scenario (10,000 active users)
| Feature | Cost |
|---------|------|
| Fast Insight | $1.00 |
| Deep Analysis | $8.00 |
| Spark Chat (20 msg/user) | $480 |
| Market Intel | $2.40 |
| Validation Scripts | $1.70 |
| Pivot Suggestions | $1.10 |
| **Total** | **~$494.20/month** |

**Cost per active user:** ~$0.049/month

---

## Firebase Costs

### Firestore

**Pricing (as of Jan 2026):**
- Reads: $0.06 per 100k documents
- Writes: $0.18 per 100k documents
- Deletes: $0.02 per 100k documents
- Storage: $0.18 per GB/month

**Estimated Operations (per user/month):**
- Reads: ~2,000 (dashboard loads, navigation, data fetching)
- Writes: ~500 (onboarding, analysis saves, progress updates)
- Deletes: ~10 (cleanup operations)

**Cost per user/month:**
```
Reads: 2,000 / 100,000 × $0.06 = $0.0012
Writes: 500 / 100,000 × $0.18 = $0.0009
Deletes: 10 / 100,000 × $0.02 = $0.000002
Storage: 5MB / 1GB × $0.18 = $0.0009
Total: ~$0.003/user/month
```

**Monthly estimates:**
- 100 users: **$0.30**
- 1,000 users: **$3.00**
- 10,000 users: **$30.00**

---

### Firebase Storage

**Pricing:**
- Storage: $0.026 per GB/month
- Downloads: $0.12 per GB
- Uploads: Free (first 5GB/day)

**Estimated Usage (per user):**
- Logo uploads: 1-2 images × 500KB = ~1MB
- Profile images: 1 image × 200KB = 200KB
- Monthly storage per user: ~2MB

**Cost per user/month:**
```
Storage: 2MB / 1GB × $0.026 = $0.000052
Downloads: 1MB / 1GB × $0.12 = $0.00012
Total: ~$0.0002/user/month
```

**Monthly estimates:**
- 100 users: **$0.02**
- 1,000 users: **$0.20**
- 10,000 users: **$2.00**

---

### Cloud Functions

**Pricing:**
- Invocations: $0.40 per million
- Compute time: $0.0000025 per GB-second
- Networking: $0.12 per GB

**Estimated Invocations (per user/month):**
- AI calls: 25 (chat + analysis)
- Progress updates: 10
- Admin operations: 2
- Total: ~37 invocations

**Cost per user/month:**
```
Invocations: 37 / 1,000,000 × $0.40 = $0.0000148
Compute (avg 2s, 512MB): 37 × 2 × 0.5 × $0.0000025 = $0.0000925
Networking: negligible
Total: ~$0.0001/user/month
```

**Monthly estimates:**
- 100 users: **$0.01**
- 1,000 users: **$0.10**
- 10,000 users: **$1.00**

---

### Firebase Hosting

**Pricing:**
- Storage: $0.026 per GB/month
- Transfer: $0.15 per GB

**Application size:** ~50MB (built assets)
**Monthly transfer per user:** ~5MB (initial load + updates)

**Cost per user/month:**
```
Storage: $0.026 (fixed, not per user)
Transfer: 5MB / 1GB × $0.15 = $0.00075
Total: ~$0.0008/user/month
```

**Monthly estimates:**
- 100 users: **$0.08** + $0.026 = **$0.11**
- 1,000 users: **$0.80** + $0.026 = **$0.83**
- 10,000 users: **$8.00** + $0.026 = **$8.03**

---

## Total Platform Costs (Monthly)

### Summary Table

| Component | 100 Users | 1,000 Users | 10,000 Users |
|-----------|-----------|-------------|--------------|
| AI (LLM) | $4.94 | $49.42 | $494.20 |
| Firestore | $0.30 | $3.00 | $30.00 |
| Storage | $0.02 | $0.20 | $2.00 |
| Functions | $0.01 | $0.10 | $1.00 |
| Hosting | $0.11 | $0.83 | $8.03 |
| **Total** | **$5.38** | **$53.55** | **$535.23** |

### Cost Per Active User

- 100 users: **$0.054/user/month**
- 1,000 users: **$0.054/user/month**
- 10,000 users: **$0.054/user/month**

**Note:** Cost per user remains stable due to linear scaling. AI costs (Spark chat) are the primary driver (~90% of total).

---

## Cost Optimization Strategies

### 1. Model Selection
- Use **gpt-4o-mini** (default) for most tasks: 83% cheaper than gpt-4o
- Reserve **gpt-4o** for complex analysis only (optional upgrade)
- Consider **gemini-2.0-flash** for high-volume operations: 50% cheaper than gpt-4o-mini

### 2. Token Optimization
- Cache frequently used context (project data, system prompts)
- Implement response streaming to reduce timeout costs
- Limit conversation history to last 5 messages (vs full history)

### 3. Rate Limiting
- Cap Spark messages to 50/user/day (prevents abuse)
- Implement 3s cooldown between AI requests
- Queue non-urgent AI operations (batch processing)

### 4. Tiered Pricing Model (Recommended)
- **Free Tier:** 20 Spark messages/month, 1 deep analysis/month
- **Pro Tier ($9/month):** Unlimited messages, unlimited analysis
- **Team Tier ($29/month):** All Pro features + team collaboration

**Break-even analysis (Pro tier):**
- User cost: $0.054/month
- Subscription: $9/month
- Margin: **$8.95/user** (99.4%)

---

## GCP Budget Alerts

Recommended budget alerts for monitoring:

1. **Alert at 50% of monthly budget:** Email notification
2. **Alert at 80% of monthly budget:** Email + Slack notification
3. **Alert at 100% of monthly budget:** Email + Slack + Auto-disable AI features

**Recommended budgets:**
- Beta (100 users): $50/month
- Launch (1,000 users): $100/month
- Growth (10,000 users): $600/month

---

## Updated: 2026-01-29

**Note:** This cost analysis is based on current pricing as of January 2026. Actual costs may vary based on usage patterns, provider pricing changes, and feature adoption rates. Monitor actual usage via Firebase Console > Usage & Billing.
