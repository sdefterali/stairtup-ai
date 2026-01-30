# STAIRTUP V2.0 - Claude Code Reference

## Project Overview

Stairtup V2.0 is a modular AI-powered startup ecosystem built with React + Firebase on GCP. The platform guides founders through the entire startup journey -- from idea validation to fundraising -- with an AI mentor (Spark) managing the experience.

---

## 🤖 Agent Protocol

**IMPORTANT: Always execute technical operations automatically. Never ask the user to run commands.**

### Core Principles
1. **Autonomous Execution:** Run all necessary commands (build, restart, seed, deploy) automatically
2. **Self-Healing:** Fix issues proactively without user intervention
3. **Complete Solutions:** Deliver working features, not instructions
4. **Transparent Operations:** Log what you're doing, but do it yourself

### Examples

❌ **DON'T:**
- "Restart the emulator with: `docker restart stairtup-emulators`"
- "Run `npm run seed` to load data"
- "Execute `firebase emulators:start` to start"

✅ **DO:**
- Directly execute: `docker restart stairtup-emulators && sleep 10 && npm run seed`
- Auto-rebuild: `npm run build` after code changes
- Auto-seed: Run seed script after emulator restarts

### When Making Changes
1. **Code Change** → Auto-build (`npm run build` for functions, `npm run build` for frontend)
2. **Functions Change** → Auto-restart emulator if needed
3. **Emulator Restart** → Data persistence enabled (auto-imports from `emulator-data/`)
4. **Config Change** → Verify by reading the updated file
5. **All Changes** → Test the actual user flow end-to-end

### Firebase Emulator Data Persistence

**✅ CRITICAL: Emulators NOW have data persistence enabled!**

- **Data Location**: `stairtup-new/emulator-data/`
- **Auto-Import**: On start, emulators load data from `emulator-data/`
- **Auto-Export**: On exit (Ctrl+C), emulators save data automatically
- **Never commit**: `emulator-data/` is in `.gitignore`

**Available Scripts:**
```bash
# Normal start (WITH persistence - recommended)
npm run emulators
# → Imports existing data, exports on exit

# Fresh start (WITHOUT persistence)
npm run emulators:fresh
# → Starts clean, no import

# Manual export (save current state)
npm run emulators:export
# → Manually save data to emulator-data/

# Seed demo data (first time or after fresh start)
npm run seed
# → Creates demo users, projects, and configurations
# → Requires .env file with OPENAI_API_KEY
# → Populates: users, projects, AI config, XP system, levels
```

**⚠️ Seed Script Requirements:**
- **Location**: `functions/seed-emulator.cjs`
- **Environment File**: `.env` at root with `OPENAI_API_KEY` (gitignored)
- **Includes**:
  - 3 demo users (admin, founder, john)
  - 2 demo projects (AI Tutoring Platform, TaskFlow)
  - AI configuration (/config/ai) with provider settings
  - AI keys (/config/ai-keys) - OpenAI, Anthropic, Gemini, Groq
  - XP system (/config/xp-system) - 12 XP actions with multipliers
  - XP action labels (/config/xp-action-labels)
  - Level system (/config/level-system) - 6 levels (Dreamer→Scaler)

**Demo Accounts:**
```
Admin:   admin@stairtup.com / admin123
Founder: founder@startup.com / founder123
User:    john@techco.com / john123
```

### Common Operations
```bash
# After Functions changes (data persists)
npm run build && docker restart stairtup-emulators && sleep 10
# No seed needed - data is restored automatically

# After Firestore rules changes (data persists)
docker restart stairtup-emulators && sleep 10
# No seed needed - data is restored automatically

# Fresh start with demo data
npm run emulators:fresh
# Then in another terminal:
npm run seed

# If data gets corrupted or you want to reset
rm -rf emulator-data && npm run emulators:fresh && npm run seed
```

⚠️ **IMPORTANT**:
- Always shut down emulators with **Ctrl+C** (not kill/force quit) to save data
- If using Docker, prefer switching to `npm run emulators` for automatic persistence
- Back up `emulator-data/` folder periodically for safety

### Authentication Persistence

**Firebase Auth "Remember Me" is already implemented!**

- ✅ Login page has "Remember me" checkbox (default: ON)
- ✅ Browser stores auth token in localStorage
- ✅ Token remains valid across browser sessions

**Why login is required after emulator reset:**

When you run `npm run emulators:fresh` or delete `emulator-data/`, the Auth emulator clears all user accounts. The browser still has the old auth token, but it becomes invalid because the users no longer exist in the emulator.

**Solution: Use emulator data persistence (already configured)**

```bash
# ✅ CORRECT: Data persists across restarts
npm run emulators
# → Imports from emulator-data/ on start
# → Exports to emulator-data/ on exit (Ctrl+C)
# → Auth tokens remain valid
# → No re-login required

# ❌ WRONG: Clears data every time
npm run emulators:fresh
# → Fresh start, no import
# → Requires re-login after every restart
```

**First-time setup:**
```bash
# 1. Start emulators with persistence
npm run emulators

# 2. In another terminal, seed demo data
npm run seed

# 3. Login to the app (with "Remember me" checked)

# 4. Stop emulators with Ctrl+C (data auto-saves)

# 5. Next time: npm run emulators (data restored, no login needed)
```

---

## Technology Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Frontend | React + Vite + TypeScript | React 18, Vite 5 |
| Styling | Tailwind CSS + Headless UI | Tailwind 4.1, HUI 2 |
| State | Zustand | 4.x |
| Routing | React Router | v6 |
| Auth | Firebase Auth | v10 |
| Database | Cloud Firestore | v10 |
| Backend | Firebase Cloud Functions | Node.js 18 |
| AI Engine | Multi-provider (OpenAI, Anthropic, Gemini, Groq) | -- |
| File Storage | Firebase Storage | v10 |
| Hosting | Firebase Hosting | -- |
| Testing | Vitest + RTL | -- |
| CI/CD | GitHub Actions | -- |
| Local Dev | Docker + Firebase Emulators | -- |

---

## Local Development

**Docker and Firebase Emulators are installed and ready.** Use them when needed for testing Firebase services (Auth, Firestore, Functions, Storage).

```bash
# Start the entire dev environment
docker compose up

# Start with rebuild
docker compose up --build

# Stop
docker compose down

# Start only Firebase emulators (without Docker)
firebase emulators:start

# Start Vite dev server separately
npm run dev
```

### Services & Ports
| Service | URL | Notes |
|---------|-----|-------|
| Vite dev server | http://localhost:5173 | React app |
| Firebase Emulator UI | http://localhost:4000 | Dashboard for all emulators |
| Firestore Emulator | http://localhost:8080 | NoSQL database |
| Auth Emulator | http://localhost:9099 | Authentication |
| Functions Emulator | http://localhost:5001 | Cloud Functions |
| Storage Emulator | http://localhost:9199 | File storage |
| Hosting Emulator | http://localhost:5000 | Static hosting |

### When to Use Docker/Emulators
- Testing auth flows (signup, login, role checks)
- Testing Firestore reads/writes and security rules
- Testing Cloud Functions (AI calls, admin operations)
- Testing Storage uploads
- E2E flow testing (TASK-021)
- **Not needed for:** pure UI/component development, styling, routing setup

### Seed Data (Demo Users & Projects)
Firebase Emulator resets data on restart. Seed script automatically restores demo data:

**Script Location:** `/scripts/seed-emulator.cjs`

**Usage:**
```bash
npm run seed
```

**Demo Accounts:**
- **Admin:** admin@stairtup.com / admin123 (role: superadmin)
- **Founder:** founder@startup.com / founder123 (role: user, has "AI Tutoring Platform" project)
- **User:** john@techco.com / john123 (role: user, has "TaskFlow" project)

**What Gets Seeded:**
- 3 users with different roles
- 2 demo projects with core profiles
- AI configuration (/config/ai)
- AI keys (/config/ai-keys)

**Important:** After seeding, clear browser localStorage:
```javascript
localStorage.clear()
location.reload()
```

**Auto-Seed on Start:**
```bash
npm run emulators:seed  # Starts emulator + auto-seeds
```

---

## Directory Structure

```
stairtup-v73/                          # Root workspace
├── CLAUDE.md                          # THIS FILE - Project reference for Claude Code
├── stairtup-docs/docs/                # Design documentation
│   ├── ARCHITECTURE.md                # System architecture & tech stack
│   ├── AI_ENGINE.md                   # AI engine design, Spark mentor, providers
│   ├── API.md                         # Cloud Functions API reference
│   ├── DATABASE.md                    # Firestore schema & collections
│   ├── DEPLOYMENT.md                  # GCP/Firebase deployment guide
│   ├── MENU_STRUCTURE.md              # Full navigation tree & route mapping
│   ├── MODULES.md                     # Module specifications & data models
│   ├── PROGRESS_SYSTEM.md             # XP, levels, badges, streaks
│   ├── SUPERADMIN.md                  # Admin panel wireframes & specs
│   └── UI_UX_GUIDE.md                # Design system, colors, typography, components
├── stairtup-tasks/
│   ├── mvp/
│   │   ├── completed/                 # 20 completed MVP tasks
│   │   └── pending/                   # 4 pending MVP tasks (markdown files)
│   ├── post-mvp/
│   │   ├── critical/                  # Critical priority tasks (markdown)
│   │   ├── high/                      # High priority tasks (markdown)
│   │   ├── medium/                    # Medium priority tasks (markdown)
│   │   └── low/                       # Low priority tasks (markdown)
│   ├── phase-2/
│   │   └── backlog/                   # Phase 2 module backlog (8 tasks)
│   ├── tasks.json                     # Original 24 task definitions
│   ├── new-tasks.json                 # New 16 task definitions (TASK-025 to 040)
│   ├── task-index.json                # Master index (40 tasks metadata)
│   ├── README.md                      # Task system guide ⭐ START HERE
│   ├── ANALYSIS.md                    # Code structure & gap analysis
│   ├── INTEGRATION_REPORT.md          # System integration report
│   ├── TASK_MIGRATION_GUIDE.md        # Migration guide
│   ├── CHANGELOG.md                   # Completion history
│   ├── WORKFLOW.md                    # Task lifecycle & execution protocol
│   ├── AGENTS.md                      # Agent-to-task mapping
│   └── costs.md                       # AI & Firebase cost analysis
└── stairtup-new/                      # APPLICATION CODE (React + Firebase)
    ├── docker-compose.yml             # Docker dev environment
    ├── Dockerfile                     # App container
    ├── firebase.json                  # Firebase config
    ├── firestore.rules                # Firestore security rules
    ├── firestore.indexes.json         # Firestore composite indexes
    ├── storage.rules                  # Storage security rules
    ├── package.json
    ├── vite.config.ts
    ├── tsconfig.json
    ├── tailwind.config.ts
    ├── postcss.config.js
    ├── index.html
    ├── src/
    │   ├── app/                       # App shell
    │   │   ├── main.tsx               # Entry point
    │   │   ├── App.tsx                # Root component
    │   │   └── routes.tsx             # React Router config (lazy loading)
    │   ├── core/                      # Core infrastructure
    │   │   ├── firebase/              # Firebase config & clients
    │   │   │   ├── config.ts          # Firebase app init + emulator connect
    │   │   │   ├── auth.ts            # Firebase Auth instance
    │   │   │   ├── firestore.ts       # Firestore instance
    │   │   │   └── storage.ts         # Storage instance
    │   │   ├── ai-engine/             # Multi-provider AI engine
    │   │   │   ├── engine.ts          # Main orchestrator
    │   │   │   ├── types.ts           # AI interfaces
    │   │   │   ├── context.ts         # Context assembler
    │   │   │   ├── router.ts          # Provider router
    │   │   │   └── prompts/           # Module prompt templates
    │   │   ├── auth/                  # Auth context & guards
    │   │   │   ├── AuthContext.tsx
    │   │   │   ├── AuthGuard.tsx
    │   │   │   └── useAuth.ts
    │   │   ├── store/                 # Zustand stores
    │   │   │   ├── authStore.ts
    │   │   │   ├── projectStore.ts
    │   │   │   ├── progressStore.ts
    │   │   │   └── uiStore.ts
    │   │   └── hooks/                 # Shared hooks
    │   │       └── useTheme.ts
    │   ├── modules/                   # Feature modules (pluggable)
    │   │   ├── auth/                  # Login, Signup, Forgot Password
    │   │   ├── project/               # Project CRUD & selection
    │   │   ├── dashboard/             # Mission Control
    │   │   ├── build/                 # BUILD section
    │   │   │   └── idea-forge/        # Idea Forge (Phase 1, MVP)
    │   │   │       ├── core-profile/  # Problem/Solution form
    │   │   │       ├── market-intel/  # TAM/Competitors
    │   │   │       ├── validation/    # Interviews/Surveys
    │   │   │       └── pivot-lab/     # Strategy pivots
    │   │   ├── mentor/                # Spark AI chat
    │   │   │   ├── chat/              # Chat UI + floating widget
    │   │   │   ├── history/           # Chat history
    │   │   │   └── persona/           # Persona settings
    │   │   └── progress/              # XP, levels, badges
    │   ├── admin/                     # Admin panels
    │   │   ├── super-admin/           # SuperAdmin (AI config, users, modules)
    │   │   └── startup-admin/         # Per-project settings
    │   ├── shared/                    # Shared UI components
    │   │   ├── ui/                    # Button, Card, Modal, Input, etc.
    │   │   ├── layout/               # Sidebar, Header, MainLayout, MobileNav
    │   │   ├── charts/               # Progress bars, graphs
    │   │   └── forms/                # Smart form components
    │   └── styles/                    # Global styles & theme
    │       └── globals.css
    └── functions/                     # Firebase Cloud Functions
        └── src/
            ├── index.ts               # Function exports
            ├── ai/                    # AI processing (engine, providers)
            │   ├── engine.ts
            │   ├── types.ts
            │   ├── chat.ts
            │   └── providers/         # OpenAI, Anthropic, Gemini, Groq
            ├── auth/                  # Auth triggers (user create/delete)
            ├── modules/               # Module-specific functions
            │   ├── idea-forge/
            │   └── progress/
            └── admin/                 # Admin functions
```

---

## Module System

Each module is self-contained and pluggable:

```
modules/{module-name}/
├── index.ts              # Public API (exports)
├── routes.tsx            # Module routes
├── components/           # Module-specific components
├── hooks/                # Module-specific hooks
├── store.ts              # Module Zustand store
├── types.ts              # Module types
└── api.ts                # Module API calls
```

Modules are lazy-loaded and can be enabled/disabled from SuperAdmin via `/admin/platform-config` Firestore document.

---

## Key Design Decisions

1. **AI calls go through Cloud Functions** - API keys never touch the client
2. **Zustand for state** - lightweight, modular, no boilerplate
3. **One question at a time** - conversational smart forms, not traditional forms
4. **Weighted progress** - Idea Forge 40%, Growth Engine 25%, Business Sim 20%, Pitch Deck 15%
5. **Multi-provider AI** - each module can use a different AI provider/model
6. **Spark AI Mentor** - floating chat widget on all authenticated pages, context-aware
7. **Gamification** - XP, levels (Dreamer→Scaler), badges, streaks for motivation
8. **Docker for local dev** - consistent environment, Firebase emulators in container

---

## Firestore Collections

```
/users/{userId}                          # User profiles & preferences
/projects/{projectId}                    # Startup projects (multi-project per user)
/projects/{projectId}/modules/{moduleId} # Module data per project
/projects/{projectId}/conversations/{id} # AI chat conversations
/admin/ai-config                         # AI provider settings (superadmin)
/admin/platform-config                   # Feature flags & module toggles
/analytics/{document}                    # Usage tracking
```

---

## Authentication & Roles

- **user** - standard founder account
- **admin** - project-level admin
- **superadmin** - platform-level admin (AI config, user management, module toggles)

Auth flow: Firebase Auth → Firestore user doc → AuthGuard route protection → Cloud Function token verification

---

## AI Engine

### Providers
| Provider | Models | Use Case |
|----------|--------|----------|
| OpenAI | gpt-4o, gpt-4o-mini, gpt-4.1, gpt-4.1-mini | General analysis, structured output |
| Anthropic | claude-sonnet-4-20250514, claude-3.5-haiku | Deep analysis, nuanced feedback |
| Gemini | gemini-2.0-flash, gemini-2.5-pro | Fast responses, multimodal |
| Groq | llama-3.3-70b, mixtral-8x7b | Ultra-fast inference, cost-effective |

### Cloud Functions
- `ai-chat` - General chat (Spark + module assistants)
- `ai-analyze` - Structured analysis (returns JSON)
- `ai-generate` - Content generation
- `ai-suggest` - Quick suggestions

---

## Navigation & Routes (MVP)

| Route | Module | MVP |
|-------|--------|-----|
| `/dashboard` | Mission Control | Yes |
| `/build/idea-forge` | Idea Forge | Yes |
| `/build/idea-forge/core-profile` | Core Profile | Yes |
| `/build/idea-forge/market-intel` | Market Intel | Yes |
| `/build/idea-forge/validation` | Validation | Yes |
| `/build/idea-forge/pivot-lab` | Pivot Lab | Yes |
| `/mentor` | Spark AI Chat | Yes |
| `/mentor/history` | Chat History | Yes |
| `/mentor/settings` | Persona Settings | Yes |
| `/admin/super/*` | SuperAdmin Panel | Yes |

Post-MVP modules: Growth Engine, Product Roadmap, Business Simulator, Cap Table, Pitch Deck, Investor Hub, Legal, Team, Tools

---

## UI Design System

**Last Updated:** 2026-01-29 (Migrated to Coral-Orange theme)

### Colors (Coral-Orange Design System)

**Primary (Coral-Orange Gradient):**
- Primary: `#ff6b9d` (Coral Pink)
- Primary Dark: `#e6145a` (Dark Coral)
- Primary Light: `#ff9db5` (Light Coral)
- Primary End: `#ffa06b` (Orange)
- Gradient: `linear-gradient(135deg, #ff6b9d 0%, #ffa06b 100%)`

**Chart Colors:**
- Chart Mint: `#4fd1c5` (for TAM visualizations)
- Chart Yellow: `#fbd38d` (for SAM visualizations)
- Chart Coral: `#fc8181` (for SOM visualizations)

**Status Colors:**
- Success: `#10B981` (Emerald 500)
- Warning: `#F59E0B` (Amber 500)
- Danger: `#EF4444` (Red 500)

**Backgrounds:**
- Light BG: `#f7fafc` (main background)
- Light Card: `#ffffff` (white cards)
- Dark BG: `#1a1d2e` (main background)
- Dark Card: `#0f1117` (cards/sidebar)

### Typography
- **Font Family:** Inter (Google Fonts)
- **Sizes:** xs=12px, sm=14px, base=16px, lg=18px, xl=20px, 2xl=24px

### Spacing
- 4px grid system (xs=4, sm=8, md=16, lg=24, xl=32)

### Border Radius
- **Card:** 16px (rounded-2xl) - *updated from 12px*
- **Button:** 12px (rounded-xl) - *updated from 8px*
- **Input:** 8px (rounded-lg)

### Shadows
- **Light Mode:** Subtle shadows (shadow-sm, shadow-card)
- **Dark Mode:** No shadows, use subtle borders instead

### Custom Utilities (Tailwind CSS v4)
Configuration location: `/src/styles/globals.css`

```css
.bg-gradient-coral              /* Primary gradient background */
.text-gradient-coral            /* Gradient text effect */
.bg-gradient-chart-mint         /* Chart area fill (mint) */
.bg-gradient-chart-yellow       /* Chart area fill (yellow) */
.bg-gradient-chart-coral        /* Chart area fill (coral) */
```

### Component Library Reference
- **Full library:** `/stairtup-ui-test/components.html`
- **Test dashboard:** `/stairtup-ui-test/index.html`
- **Documentation:** `/stairtup-ui-test/README.md`

---

## Task Execution Plan

40 tasks total: 21 completed, 11 pending, 8 in backlog (Phase 2)

### MVP Status (24 tasks)
**Completed (20):**
- Foundation: TASK-001 to TASK-006 ✅
- AI Engine: TASK-007 to TASK-009, TASK-023 ✅
- Phase 1 (Idea Forge): TASK-010 to TASK-013 ✅
- Progress: TASK-014, TASK-015 ✅
- Admin: TASK-016, TASK-017, TASK-018 ✅
- Special: TASK-024 ✅

**Pending (4):**
- TASK-019: Responsive UI Polish (3h)
- TASK-020: Firebase Security Rules & Testing (4h)
- TASK-021: Local Testing & QA (6h)
- TASK-022: GCP/Firebase Deployment (4h)

### Post-MVP Tasks (9 tasks)
**Critical (1):**
- TASK-025: Firebase Auth Triggers (2h) - Server-side user doc creation

**High Priority (3):**
- TASK-026: Progress Update Functions (3h) - Server-side XP/badges
- TASK-027: Vitest + RTL Setup (4h) - Test framework
- TASK-029: Sentry + Monitoring (3h) - Error tracking

**Medium Priority (2):**
- TASK-028: Playwright E2E Tests (6h)
- TASK-031: Accessibility (WCAG AA) (5h)

**Low Priority (3):**
- TASK-030: OpenAPI/Swagger Docs (3h)
- TASK-032: Onboarding Admin Panel (0h - already completed)

### Phase 2 Backlog (8 tasks - 147 hours)
- TASK-033: Growth Engine (20h) ✅ **COMPLETED**
- TASK-034: Product Roadmap (15h) ✅ **COMPLETED**
- TASK-035: Business Simulator (25h) ✅ **COMPLETED**
- TASK-036: Cap Table (18h)
- TASK-037: Pitch Deck Builder (22h)
- TASK-038: Investor Hub (20h)
- TASK-039: Legal & Docs (15h)
- TASK-040: Team Management (12h)

**Progress:** 3/8 tasks completed (60 hours / 147 hours = 41%)

### Task System Organization

**New Folder Structure:**
```
stairtup-tasks/
├── mvp/
│   ├── completed/       # 20 completed MVP tasks
│   └── pending/         # 4 pending MVP tasks (markdown files)
├── post-mvp/
│   ├── critical/        # TASK-025 (markdown)
│   ├── high/            # TASK-026, 027, 029 (markdown)
│   ├── medium/          # TASK-028, 031 (markdown)
│   └── low/             # TASK-030, 032 (markdown)
├── phase-2/
│   └── backlog/         # PHASE-2-MODULES.md (8 tasks overview)
├── tasks.json           # Original task definitions (24 tasks)
├── new-tasks.json       # New task definitions (TASK-025 to 040)
├── task-index.json      # Master index (40 tasks metadata)
├── README.md            # Task system guide
├── ANALYSIS.md          # Code structure & gap analysis
├── INTEGRATION_REPORT.md # System integration report
├── TASK_MIGRATION_GUIDE.md # Migration guide
├── CHANGELOG.md         # Completion history (reverse chronological)
├── WORKFLOW.md          # Task lifecycle protocol
├── AGENTS.md            # Agent-task mapping
└── costs.md             # AI & Firebase cost analysis
```

### Task Status Tracking
- **Master Index:** `stairtup-tasks/task-index.json` - Programmatic access to all 40 tasks
- **Legacy:** `stairtup-tasks/tasks.json` - Original 24 task definitions (still valid)
- **New Tasks:** `stairtup-tasks/new-tasks.json` - TASK-025 to TASK-040 definitions
- **Markdown Files:** Each pending/new task has detailed markdown in respective folder
- **Status Updates:** Update markdown file status and `task-index.json` when starting/completing

### Changelog
Every completed task MUST be logged in `stairtup-tasks/CHANGELOG.md` (reverse chronological order). Include: task ID, date, phase, files created/modified, summary, and notes.

---

## Documentation Reference

| Need Info About | Read |
|----------------|------|
| Architecture & tech stack | `stairtup-docs/docs/ARCHITECTURE.md` |
| AI engine & Spark mentor | `stairtup-docs/docs/AI_ENGINE.md` |
| Cloud Functions API | `stairtup-docs/docs/API.md` |
| Database schema | `stairtup-docs/docs/DATABASE.md` |
| Deployment & Firebase config | `stairtup-docs/docs/DEPLOYMENT.md` |
| Navigation & routes | `stairtup-docs/docs/MENU_STRUCTURE.md` |
| Module specs & data models | `stairtup-docs/docs/MODULES.md` |
| XP, badges, streaks | `stairtup-docs/docs/PROGRESS_SYSTEM.md` |
| Admin panel wireframes | `stairtup-docs/docs/SUPERADMIN.md` |
| UI design system | `stairtup-docs/docs/UI_UX_GUIDE.md` |
| **Task System** | |
| Task system overview | `stairtup-tasks/README.md` ⭐ START HERE |
| All tasks (master index) | `stairtup-tasks/task-index.json` |
| Original task definitions (1-24) | `stairtup-tasks/tasks.json` |
| New task definitions (25-40) | `stairtup-tasks/new-tasks.json` |
| Code structure & gap analysis | `stairtup-tasks/ANALYSIS.md` |
| Task system migration guide | `stairtup-tasks/TASK_MIGRATION_GUIDE.md` |
| Integration report | `stairtup-tasks/INTEGRATION_REPORT.md` |
| Task workflow protocol | `stairtup-tasks/WORKFLOW.md` |
| Agent-task assignments | `stairtup-tasks/AGENTS.md` |
| Completion history | `stairtup-tasks/CHANGELOG.md` |
| Cost analysis | `stairtup-tasks/costs.md` |
| Individual task details | `stairtup-tasks/mvp/pending/*.md` (and post-mvp/*, phase-2/*) |

---

## Coding Standards

- TypeScript strict mode
- Tailwind CSS v4 for all styling (CSS-based config in `/src/styles/globals.css`)
  - Use custom utilities: `bg-gradient-coral`, `text-primary`, CSS variables
  - Follow coral-orange design system (see UI Design System section)
  - Component reference: `/stairtup-ui-test/components.html`
- Zustand for state management (one store per domain)
- React Router v6 with lazy loading
- Modular architecture - each module self-contained
- Cloud Functions for all backend/AI logic
- Firebase emulators for local dev (via Docker)
- Commit format: `[TASK-XXX] Description`

### Code Quality Audit Status

**Last Audit:** 2026-01-30
**Status:** ✅ 100% Complete (67/67 issues resolved)
**Detailed Report:** `stairtup-tasks/audit.md`
**Summary:** `stairtup-tasks/AUDIT-COMPLETION.md`

**Audit Coverage:**
- ✅ Security: 3/3 critical vulnerabilities fixed (API keys server-side)
- ✅ Type Safety: 16/16 `any` types replaced with proper interfaces
- ✅ React Hooks: 11/11 dependency warnings resolved
- ✅ Performance: 2/2 memoization issues fixed
- ✅ Code Quality: 16 console.log statements removed
- ✅ Build: Clean compilation, zero TypeScript errors

**Production Status:**
- **Live URL:** https://stairtup-dev.web.app
- **Runtime:** Node.js 20 (2nd Gen Cloud Functions)
- **Functions:** 8/8 operational
- **Build:** 0 errors, 0 warnings
