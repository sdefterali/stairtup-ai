# STAIRTUP V2.0 - System Architecture

## Overview

Stairtup V2.0 is a modular AI-powered startup ecosystem built with React + Firebase on GCP. The platform guides founders through the entire startup journey -- from idea validation to fundraising -- with an AI mentor (Spark) managing the experience.

---

## High-Level Architecture

```
┌─────────────────────────────────────────────────────┐
│                    CLIENT (SPA)                      │
│  React 18 + Vite + TypeScript + Tailwind CSS        │
│                                                      │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐            │
│  │  Modules  │ │  Shared  │ │  Admin   │            │
│  │  (Build,  │ │   UI &   │ │ (Super,  │            │
│  │ Finance,  │ │  Layout  │ │ Startup) │            │
│  │Fundraise) │ │          │ │          │            │
│  └─────┬─────┘ └──────────┘ └────┬─────┘            │
│        │                         │                   │
│  ┌─────┴─────────────────────────┴─────┐            │
│  │         Core Infrastructure          │            │
│  │  Firebase │ AI Engine │ Auth │ Store │            │
│  └─────────────────┬───────────────────┘            │
└────────────────────┼────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────┐
│                  FIREBASE / GCP                      │
│                                                      │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐      │
│  │  Firebase   │ │  Cloud     │ │  Cloud     │      │
│  │  Auth       │ │  Firestore │ │  Functions │      │
│  └────────────┘ └────────────┘ └─────┬──────┘      │
│                                       │              │
│  ┌────────────┐ ┌────────────┐       │              │
│  │  Firebase   │ │  Firebase  │       │              │
│  │  Storage    │ │  Hosting   │       │              │
│  └────────────┘ └────────────┘       │              │
└──────────────────────────────────────┼──────────────┘
                                       │
                                       ▼
                          ┌────────────────────────┐
                          │    AI Providers         │
                          │  OpenAI │ Anthropic     │
                          │  Gemini │ Groq          │
                          └────────────────────────┘
```

---

## Technology Stack

| Layer | Technology | Version | Reasoning |
|-------|-----------|---------|-----------|
| Frontend | React + Vite + TypeScript | React 18, Vite 5 | Fast dev, SPA, future React Native |
| Styling | Tailwind CSS + Headless UI | Tailwind 3, HUI 2 | Visual-heavy UI, component library |
| State | Zustand | 4.x | Lightweight, modular state management |
| Routing | React Router | v6 | Client-side routing with lazy loading |
| Auth | Firebase Auth | v10 | Email/password + Google + future OAuth |
| Database | Cloud Firestore | v10 | NoSQL, real-time, serverless scaling |
| Backend | Firebase Cloud Functions | Node.js 18 | Serverless, pay-per-use, GCP native |
| AI Engine | Multi-provider | -- | Configurable from SuperAdmin |
| File Storage | Firebase Storage | v10 | Logos, exports, uploads |
| Hosting | Firebase Hosting | -- | CDN, SSL, custom domain |
| Testing | Vitest + RTL | -- | Fast, Vite-native |
| CI/CD | GitHub Actions | -- | Auto deploy to Firebase |

---

## Directory Structure

```
stairtup-new/
├── docs/                          # Documentation (this folder)
├── src/
│   ├── app/                       # App shell (App.tsx, main.tsx, routes.tsx)
│   ├── core/                      # Core infrastructure
│   │   ├── firebase/             # Firebase config & clients
│   │   ├── ai-engine/            # Multi-provider AI engine
│   │   ├── auth/                 # Auth context & guards
│   │   ├── store/                # Zustand stores
│   │   └── hooks/                # Shared hooks
│   ├── modules/                   # Feature modules (pluggable)
│   │   ├── project/              # Project CRUD & selection
│   │   ├── dashboard/            # Mission Control
│   │   ├── build/                # BUILD section (Idea Forge, Growth Engine, Product Roadmap)
│   │   ├── finance/              # FINANCE section (Business Sim, Cap Table)
│   │   ├── fundraise/            # FUNDRAISE section (Pitch Deck, Investor Hub)
│   │   ├── company/              # COMPANY section (Legal, Team)
│   │   ├── tools/                # TOOLS section (standalone utilities)
│   │   ├── mentor/               # MENTOR (Spark AI)
│   │   └── progress/             # Progress & reward system
│   ├── admin/                     # Admin panels (SuperAdmin, Startup Admin)
│   ├── shared/                    # Shared UI components
│   │   ├── ui/                   # Buttons, Cards, Modals, Inputs
│   │   ├── layout/              # Sidebar, Header, Shell
│   │   ├── charts/              # Progress bars, graphs
│   │   └── forms/               # Smart form components
│   └── styles/                    # Global styles & theme
├── functions/                     # Firebase Cloud Functions
│   └── src/
│       ├── ai/                   # AI processing functions
│       ├── auth/                 # Auth triggers
│       ├── modules/              # Module-specific functions
│       └── admin/                # Admin functions
├── firebase.json
├── firestore.rules
├── package.json
├── vite.config.ts
├── tailwind.config.ts
└── tsconfig.json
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
└── api.ts                # Module API calls (Firestore + Cloud Functions)
```

Modules are registered in the app router via lazy loading:

```typescript
// routes.tsx
const IdeaForge = lazy(() => import('./modules/build/idea-forge'));
```

Modules can be enabled/disabled from SuperAdmin without code changes -- the `admin/platform-config` Firestore document controls which modules are active.

---

## Data Flow

```
User Action → React Component
  → Zustand Store (optimistic update)
  → Firestore (persist)
  → Cloud Function (if AI processing needed)
  → AI Provider API
  → Cloud Function (process response)
  → Firestore (store result)
  → Real-time listener updates Zustand
  → React Component re-renders
```

---

## Authentication Flow

```
1. User signs up / logs in via Firebase Auth
2. Auth state listener updates Zustand auth store
3. Firestore creates/updates /users/{userId} document
4. AuthGuard component wraps protected routes
5. Role-based access (user/admin/superadmin) checked at route level
6. Cloud Functions verify Firebase ID token for API calls
```

---

## Deployment Architecture

```
GitHub Push → GitHub Actions
  → Build React app (Vite)
  → Deploy to Firebase Hosting (CDN)
  → Deploy Cloud Functions
  → Apply Firestore rules
  → Notify (optional)
```

**Environments:**
- `dev` - Local Firebase emulators
- `staging` - Firebase project (stairtup-staging)
- `production` - Firebase project (stairtup-prod)

---

## GCP Budget Estimate

| Service | Free Tier | Expected Cost |
|---------|-----------|---------------|
| Firebase Auth | 10k verifications/mo | $0 |
| Cloud Firestore | 50k reads, 20k writes/day | $0-5/mo |
| Cloud Functions | 2M invocations/mo | $0-10/mo |
| Firebase Hosting | 10GB storage, 360MB/day | $0 |
| Firebase Storage | 5GB storage, 1GB/day | $0-5/mo |
| **Total** | | **~$0-25/mo** |
