# STAIRTUP V2.0 - Agent Assignments per Task

## Agent Types

| Agent | Capabilities | Best For |
|-------|-------------|----------|
| **Bash** | Command execution, git, npm, Firebase CLI | Project setup, installs, deployments |
| **Explore** | Codebase search, file finding, pattern matching | Understanding existing code, finding files |
| **Plan** | Architecture design, implementation strategy | Complex module design, trade-off analysis |
| **General-purpose** | Multi-step implementation, file creation/editing | Building features, writing components |

---

## Task-to-Agent Mapping

### Foundation Phase

| Task | Primary Agent | Secondary Agent | Notes |
|------|--------------|-----------------|-------|
| TASK-001: Scaffolding | **Bash** | General-purpose | `npm create vite`, install deps, config files |
| TASK-002: Firebase Setup | **Bash** + General-purpose | -- | `firebase init`, config files, emulator setup |
| TASK-003: Design System | **General-purpose** | -- | Write all UI components, reference UI_UX_GUIDE.md |
| TASK-004: Auth Module | **General-purpose** | -- | Auth pages, context, guards, store |
| TASK-005: Project Module | **General-purpose** | -- | CRUD pages, store, Firestore integration |
| TASK-006: App Shell | **General-purpose** | Explore | Build layout, read newMenu.html for nav |

### AI Engine Phase

| Task | Primary Agent | Secondary Agent | Notes |
|------|--------------|-----------------|-------|
| TASK-007: AI Engine Core | **General-purpose** | Plan | Design orchestrator, types, context assembly |
| TASK-008: AI Providers | **General-purpose** | -- | Provider adapter implementations |
| TASK-009: Spark Mentor | **General-purpose** | -- | Chat UI, widget, Cloud Function |

### Phase 1 (Idea Forge)

| Task | Primary Agent | Secondary Agent | Notes |
|------|--------------|-----------------|-------|
| TASK-010: Core Profile | **General-purpose** | -- | Conversational form + AI analysis |
| TASK-011: Market Intel | **General-purpose** | -- | TAM calculator, competitor cards, AI research |
| TASK-012: Validation | **General-purpose** | -- | Interview kit, survey builder, scoring |
| TASK-013: Pivot Lab | **General-purpose** | -- | Strategy summary, pivot suggestions |

### Progress & Dashboard

| Task | Primary Agent | Secondary Agent | Notes |
|------|--------------|-----------------|-------|
| TASK-014: Progress System | **General-purpose** | -- | XP, levels, badges, calculations |
| TASK-015: Dashboard | **General-purpose** | -- | Progress widgets, journey map, charts |

### Admin Phase

| Task | Primary Agent | Secondary Agent | Notes |
|------|--------------|-----------------|-------|
| TASK-016: SuperAdmin AI | **General-purpose** | -- | Config forms, provider cards, persona editor |
| TASK-017: User Management | **General-purpose** | -- | User table, detail panel, role management |
| TASK-018: Project Settings | **General-purpose** | -- | Settings form, logo upload, members |

### Polish & Deploy

| Task | Primary Agent | Secondary Agent | Notes |
|------|--------------|-----------------|-------|
| TASK-019: Responsive Polish | **General-purpose** | Explore | Review all pages at breakpoints |
| TASK-020: Security Rules | **General-purpose** | -- | Write and test Firestore/Storage rules |
| TASK-021: QA Testing | **Bash** | General-purpose | Run emulators, test E2E flow |
| TASK-022: Deployment | **Bash** | General-purpose | Firebase deploy, GitHub Actions setup |

---

## Agent Usage Patterns

### Starting a New Task

```
1. Read task from tasks.json (Read tool)
2. Read relevant docs (Read tool)
3. If complex architecture decision needed → Plan agent
4. If need to understand existing code → Explore agent
5. For implementation → General-purpose agent
6. For CLI commands (install, build, deploy) → Bash agent
```

### During Implementation

```
- Write new files → General-purpose (Write tool)
- Edit existing files → General-purpose (Edit tool)
- Search codebase → Explore agent (or Grep/Glob tools)
- Run commands → Bash agent
- Test → Bash agent (npm test, firebase emulators)
```

### Parallel Task Execution

When tasks in the same round have no dependencies, launch multiple agents in parallel:

```
Round 5 example:
- Agent 1 (General-purpose): TASK-006 (App Shell)
- Agent 2 (General-purpose): TASK-008 (AI Providers)
- Agent 3 (General-purpose): TASK-014 (Progress System)
```

---

## Documentation References per Task Type

| Task Type | Required Reading |
|-----------|-----------------|
| UI Components | `UI_UX_GUIDE.md` |
| Module Implementation | `MODULES.md`, `DATABASE.md` |
| AI Features | `AI_ENGINE.md`, `API.md` |
| Navigation/Layout | `MENU_STRUCTURE.md`, `UI_UX_GUIDE.md` |
| Admin Panels | `SUPERADMIN.md` |
| Progress/Gamification | `PROGRESS_SYSTEM.md` |
| Firebase/Deploy | `DEPLOYMENT.md`, `DATABASE.md` |
| Architecture Decisions | `ARCHITECTURE.md` |
