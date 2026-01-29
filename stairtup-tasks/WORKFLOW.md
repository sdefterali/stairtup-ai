# STAIRTUP V2.0 - Task Workflow Protocol

## Task Lifecycle

```
pending → in_progress → completed
                ↓
            blocked (if dependency not met)
```

---

## Before Starting a Task

1. **Read task details** from `tasks.json`
2. **Check dependencies** - all dependency tasks must be `completed`
3. **Read relevant documentation** from `stairtup-new/docs/`:
   - `ARCHITECTURE.md` - overall system design
   - `MODULES.md` - module specifications and data models
   - `AI_ENGINE.md` - AI system design (for AI tasks)
   - `DATABASE.md` - Firestore schema
   - `API.md` - Cloud Functions API reference
   - `PROGRESS_SYSTEM.md` - gamification specs
   - `UI_UX_GUIDE.md` - design system and UX principles
   - `DEPLOYMENT.md` - Firebase config and security rules
   - `SUPERADMIN.md` - admin panel specs
   - `MENU_STRUCTURE.md` - navigation tree and route mapping
4. **Read dependency task outputs** - check completed tasks for context
5. **Update task status** to `"in_progress"` in `tasks.json`

---

## During a Task

- Follow the `estimatedFiles` list as a guide (not strict)
- Reference documentation for data models, UI patterns, and API specs
- Keep files modular and self-contained per module structure
- Use TypeScript strict mode
- Follow Tailwind CSS patterns from `UI_UX_GUIDE.md`
- Commit frequently with descriptive messages

---

## After Completing a Task

1. **Update `tasks.json`**:
   - Set `status` to `"completed"`
   - Add completion notes in `notes` field
   - Update `estimatedFiles` if actual files differ
2. **Update `CHANGELOG.md`**:
   - Add a new entry at the top (reverse chronological order)
   - Include: task ID, title, date, phase, files created/modified, summary, notes
   - Follow the format template defined in CHANGELOG.md
3. **Update documentation** if architecture changed
4. **Git stage & commit** (local only, do NOT push):
   - Stage task-related files: `git add <files>`
   - Commit with format: `[TASK-XXX] Brief description`
   - Include file list in commit body
   - Add `Co-Authored-By: Claude Opus 4.5 <noreply@anthropic.com>`
   - Git stays local — never push unless explicitly asked
5. **Verify** the task output works (run dev server, test in browser)

---

## Task Priority Guide

| Priority | Meaning |
|----------|---------|
| `critical` | Must be done first, blocks many tasks |
| `high` | Core functionality, part of MVP |
| `medium` | Important but not blocking |
| `low` | Nice to have, can be deferred |

---

## Task Phases

| Phase | Description | Tasks |
|-------|-------------|-------|
| `foundation` | Project setup, auth, navigation | TASK-001 to TASK-006 |
| `ai-engine` | AI orchestrator and providers | TASK-007 to TASK-009 |
| `phase-1` | Idea Forge modules | TASK-010 to TASK-013 |
| `progress` | Gamification and dashboard | TASK-014 to TASK-015 |
| `admin` | Admin panels | TASK-016 to TASK-018 |
| `polish` | UI polish, testing, security | TASK-019 to TASK-021 |
| `deploy` | Production deployment | TASK-022 |

---

## Dependency Graph

```
TASK-001 (Scaffold)
├── TASK-002 (Firebase)
│   ├── TASK-007 (AI Engine Core)
│   │   └── TASK-008 (AI Providers)
│   │       └── TASK-009 (Spark Mentor) ──────┐
│   │       └── TASK-016 (SuperAdmin AI)      │
│   └── TASK-004 (Auth) ──────────────────────┤
│       └── TASK-005 (Project)                │
│           ├── TASK-014 (Progress System)    │
│           │   └── TASK-015 (Dashboard)      │
│           ├── TASK-006 (App Shell) ─────────┤
│           │   ├── TASK-009 (Spark) ◄────────┘
│           │   ├── TASK-010 (Core Profile)
│           │   │   ├── TASK-011 (Market Intel)
│           │   │   │   └── TASK-013 (Pivot Lab)
│           │   │   └── TASK-012 (Validation)
│           │   │       └── TASK-013 (Pivot Lab)
│           │   ├── TASK-015 (Dashboard)
│           │   ├── TASK-016 (SuperAdmin AI)
│           │   └── TASK-017 (User Mgmt)
│           └── TASK-018 (Project Settings)
│
├── TASK-003 (Design System)
│   ├── TASK-004 (Auth)
│   └── TASK-006 (App Shell)
│
TASK-018 → TASK-020 (Security Rules)
TASK-015 → TASK-019 (Responsive Polish)
TASK-019 + TASK-020 → TASK-021 (QA)
TASK-021 → TASK-022 (Deploy)
```

---

## Recommended Execution Order

Optimal order considering dependencies and parallelism:

```
Round 1: TASK-001
Round 2: TASK-002, TASK-003 (parallel)
Round 3: TASK-004 (needs 002 + 003)
Round 4: TASK-005, TASK-007 (parallel)
Round 5: TASK-006, TASK-008, TASK-014 (parallel)
Round 6: TASK-009, TASK-010, TASK-015 (parallel)
Round 7: TASK-011, TASK-012, TASK-016, TASK-017 (parallel)
Round 8: TASK-013, TASK-018
Round 9: TASK-019, TASK-020 (parallel)
Round 10: TASK-021
Round 11: TASK-022
```
