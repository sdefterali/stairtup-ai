# STAIRTUP V2.0 - Module Specifications

## Module Overview

Stairtup is organized into major sections, each containing feature modules. Modules are self-contained, pluggable units that can be enabled/disabled from the SuperAdmin panel.

---

## 1. MISSION CONTROL (Dashboard)

**Path**: `/dashboard`
**Module ID**: `dashboard`
**Status**: MVP

The central hub showing startup progress, quick actions, and Spark AI suggestions.

### Sub-sections
| Name | Description | Route |
|------|-------------|-------|
| Daily Pulse | Active sprint tasks, today's priorities | `/dashboard` (default) |
| North Star | Main traction graph, key metrics | `/dashboard/north-star` |
| Notifications | System alerts, mentor nudges | `/dashboard/notifications` |

### Key Features
- Circular progress ring (overall startup completion %)
- Module progress bars with phase icons
- Spark AI "What's Next" suggestions
- Achievement cards with recent unlocks
- Journey map (completed / current / upcoming phases)
- Quick action cards (continue where you left off)

---

## 2. BUILD (The Product)

### 2.1 Idea Forge [Phase 1] -- MVP

**Path**: `/build/idea-forge`
**Module ID**: `idea-forge`
**Status**: MVP
**Progress Weight**: 40% of total

The foundational module where founders define, validate, and refine their startup idea.

#### Sub-modules

**Core Profile** (`/build/idea-forge/core-profile`)
- Problem statement (guided form, one question at a time)
- Solution description
- Target audience definition
- Unique value proposition
- AI analysis: strength score, improvement suggestions, competitive positioning
- Output: Structured idea profile document

**Market Intel** (`/build/idea-forge/market-intel`)
- TAM / SAM / SOM calculator (AI-assisted)
- Competitor landscape (AI research)
- Market trends analysis
- Industry category selection
- AI output: Market opportunity score, key insights, competitor matrix

**Validation** (`/build/idea-forge/validation`)
- Customer interview script generator (AI)
- Interview notes capture & analysis
- Survey question builder
- Validation scorecard (problem-solution fit)
- AI output: Validation confidence score, key findings, recommended pivots

**Pivot Lab** (`/build/idea-forge/pivot-lab`)
- Current strategy summary (pulled from other sub-modules)
- AI pivot suggestions based on validation data
- Pivot type selector (customer, problem, solution, channel, revenue model)
- Before/after comparison
- AI output: Pivot recommendation with confidence level, risk assessment

#### Data Model (Firestore)
```
/projects/{projectId}/modules/idea-forge
{
  moduleType: "idea-forge",
  status: "not_started" | "in_progress" | "completed",
  data: {
    coreProfile: {
      problem: string,
      solution: string,
      targetAudience: string,
      valueProposition: string,
      category: string,
      completedFields: string[]
    },
    marketIntel: {
      tam: number,
      sam: number,
      som: number,
      competitors: [{ name, description, strengths, weaknesses }],
      trends: string[],
      completedSections: string[]
    },
    validation: {
      interviews: [{ name, date, notes, keyInsights }],
      surveyQuestions: string[],
      surveyResponses: number,
      validationScore: number,
      completedSections: string[]
    },
    pivotLab: {
      pivots: [{ type, description, date, accepted }],
      currentStrategy: string,
      completedSections: string[]
    }
  },
  aiAnalysis: {
    ideaScore: number,        // 0-100
    marketScore: number,      // 0-100
    validationScore: number,  // 0-100
    overallReadiness: number, // 0-100
    insights: string[],
    lastAnalyzed: timestamp
  },
  progress: number,  // 0-100 calculated from completed fields
  updatedAt: timestamp
}
```

---

### 2.2 Growth Engine [Phase 2]

**Path**: `/build/growth-engine`
**Module ID**: `growth-engine`
**Status**: Post-MVP
**Progress Weight**: 25% of total

#### Sub-modules
- **Sprint Board** - Active growth missions with task management
- **Experiments** - A/B testing logs, hypothesis tracking
- **Channels** - Social, email, ads channel management
- **User CRM** - Waitlist & early adopter management

---

### 2.3 Product Roadmap

**Path**: `/build/product-roadmap`
**Module ID**: `product-roadmap`
**Status**: Post-MVP

#### Sub-modules
- **Feature Map** - Prioritized feature list with voting
- **User Feedback** - Feature request collection & analysis

---

## 3. FINANCE (The Business)

### 3.1 Business Simulator [Phase 3]

**Path**: `/finance/business-sim`
**Module ID**: `business-sim`
**Status**: Post-MVP
**Progress Weight**: 20% of total

#### Sub-modules
- **Pricing Lab** - Price point simulator with elasticity modeling
- **Unit Economics** - CAC/LTV calculator with projections
- **Burn & Runway** - Cash flow projections, runway calculator

### 3.2 Cap Table

**Path**: `/finance/cap-table`
**Module ID**: `cap-table`
**Status**: Post-MVP

#### Sub-modules
- **Equity Slicer** - Co-founder equity split calculator
- **Option Pool** - Employee stock option pool manager

---

## 4. FUNDRAISE (The Capital)

### 4.1 Pitch Deck [Phase 4]

**Path**: `/fundraise/pitch-deck`
**Module ID**: `pitch-deck`
**Status**: Post-MVP
**Progress Weight**: 15% of total

#### Sub-modules
- **Slide Builder** - AI-powered pitch deck slide creator
- **Script Writer** - Presenter notes and talking points
- **Rehearsal Room** - Practice pitch with AI feedback

### 4.2 Investor Hub

**Path**: `/fundraise/investor-hub`
**Module ID**: `investor-hub`
**Status**: Post-MVP

#### Sub-modules
- **Pipeline** - Investor CRM with tracking
- **Data Room** - Document management for due diligence
- **Updates** - Monthly investor update writer

---

## 5. COMPANY (The Operations)

### 5.1 Legal

**Path**: `/company/legal`
**Module ID**: `legal`
**Status**: Post-MVP

#### Sub-modules
- **Contract Decoder** - Upload & analyze contracts with AI
- **Doc Generator** - Generate NDAs, advisor agreements, etc.

### 5.2 Team

**Path**: `/company/team`
**Module ID**: `team`
**Status**: Post-MVP

#### Sub-modules
- **Co-founders** - Co-founder matching & agreement tools
- **Hiring** - AI-powered job post writer

---

## 6. TOOLS (Standalone Utilities)

Standalone tools that work independently of the main journey flow. Each tool is a single-page utility.

### 6.1 Marketing Tools (`/tools/marketing`)
| Tool | Description |
|------|-------------|
| Landing Page Creator | AI-generated landing page content |
| Copy Generator | Ad copy, email copy, social media copy |
| Email Sequences | Drip campaign builder |
| Social Post Writer | Platform-specific post generator |
| Ad Creative Helper | Headlines + CTA generator |

### 6.2 Ideation Tools (`/tools/ideation`)
| Tool | Description |
|------|-------------|
| Name Generator | Startup/product name suggestions |
| Tagline Generator | Catchy tagline creator |
| Domain Checker | Domain availability + suggestions |
| Positioning Statement | One-liner positioning generator |

### 6.3 Research Tools (`/tools/research`)
| Tool | Description |
|------|-------------|
| Interview Kit | Customer interview script generator |
| Survey Builder | Validation survey creator |
| Competitor Tracker | Competitive landscape watchlist |
| Market Sizer | Quick TAM/SAM/SOM calculator |

### 6.4 Finance Tools (`/tools/finance`)
| Tool | Description |
|------|-------------|
| Valuation Estimator | Quick startup valuation |
| CAC Calculator | Customer acquisition cost |
| LTV Calculator | Customer lifetime value |
| Runway Calculator | Cash burn rate & runway |

### 6.5 Pitch Tools (`/tools/pitch`)
| Tool | Description |
|------|-------------|
| Deck Reviewer | Upload pitch deck for AI critique |
| Executive Summary | One-page summary generator |
| One-Pager | Visual startup summary |
| Objection Handler | Investor Q&A preparation |

### 6.6 Templates (`/tools/templates`)
| Tool | Description |
|------|-------------|
| Email Templates | Investor outreach, cold emails |
| Document Templates | NDAs, advisor agreements |
| Spreadsheet Templates | Financial models, trackers |
| Design Templates | Slide decks, one-pagers |

---

## 7. MENTOR (Spark AI)

**Path**: `/mentor`
**Module ID**: `mentor`
**Status**: MVP

### Features
- **New Chat** - Start a conversation with Spark
- **Chat History** - Browse past conversations
- **Persona Settings** - Customize Spark's personality

### Floating Chat Widget
Spark is also available as a floating chat button on every page. The floating widget:
- Shows on all authenticated pages (bottom-right corner)
- Is context-aware (knows which module the user is viewing)
- Can reference and modify project data
- Maintains conversation history per project

See [AI_ENGINE.md](./AI_ENGINE.md) for Spark's technical architecture.

---

## Module Registration

Each module exports a registration object:

```typescript
interface ModuleRegistration {
  id: string;                    // Unique module identifier
  name: string;                  // Display name
  description: string;           // Short description
  icon: string;                  // Icon identifier
  route: string;                 // Base route path
  section: 'build' | 'finance' | 'fundraise' | 'company' | 'tools' | 'mentor';
  phase?: number;                // Journey phase (1-4)
  progressWeight?: number;       // Weight in overall progress (0-100)
  status: 'mvp' | 'post-mvp';   // Implementation status
  subModules?: SubModuleRegistration[];
}
```

Modules are lazily loaded and can be toggled via the `admin/platform-config` Firestore document.
