# STAIRTUP V2.0 - Progress & Reward System

## Overview

The progress system gamifies the startup journey, providing motivation through XP, levels, badges, streaks, and visual progress tracking. Every action earns points and moves the founder closer to launch readiness.

---

## Progress Calculation

### Overall Progress

Overall startup progress is a weighted sum of module completions:

```
overallProgress = SUM(moduleProgress[i] * moduleWeight[i]) / 100
```

### Module Weights (MVP)

| Module | Weight | Phase |
|--------|--------|-------|
| Idea Forge | 40% | Phase 1 (MVP) |
| Growth Engine | 25% | Phase 2 |
| Business Simulator | 20% | Phase 3 |
| Pitch Deck | 15% | Phase 4 |
| **Total** | **100%** | |

Note: In MVP, only Idea Forge contributes to progress. Other weights are reserved for future modules.

### Idea Forge Sub-Module Progress

Each sub-module has equal weight within Idea Forge:

| Sub-Module | Weight | Completion Criteria |
|------------|--------|-------------------|
| Core Profile | 25% | All 5 fields completed + AI analysis |
| Market Intel | 25% | TAM/SAM/SOM + 3 competitors + AI analysis |
| Validation | 25% | 3 interviews logged + validation score generated |
| Pivot Lab | 25% | Strategy reviewed (even if no pivot needed) |

### Field-Level Progress

Each sub-module tracks individual field completion:

```typescript
// Core Profile example
const coreProfileFields = [
  'problem',           // 20% of Core Profile
  'solution',          // 20%
  'targetAudience',    // 20%
  'valueProposition',  // 20%
  'aiAnalysis',        // 20% (triggered after first 4)
];

// Progress = completedFields.length / totalFields * 100
```

---

## XP System

### XP Earning Actions

| Action | XP | Category |
|--------|-----|---------|
| Complete a form field | 10 | Input |
| Complete a sub-module | 50 | Milestone |
| Complete a full module | 200 | Major Milestone |
| Run AI analysis | 15 | AI Usage |
| Log an interview | 25 | Validation |
| Add a competitor | 15 | Research |
| Start a Spark conversation | 5 | Engagement |
| Daily login | 10 | Streak |
| Streak bonus (7 days) | 50 | Streak |
| Streak bonus (30 days) | 200 | Streak |
| Export a document | 10 | Output |

### XP Calculation

```typescript
function calculateXP(action: string, context?: any): number {
  const baseXP = XP_TABLE[action];
  const streakMultiplier = getStreakMultiplier(context?.streak);
  return Math.round(baseXP * streakMultiplier);
}

function getStreakMultiplier(streak: number): number {
  if (streak >= 30) return 1.5;
  if (streak >= 14) return 1.3;
  if (streak >= 7) return 1.2;
  if (streak >= 3) return 1.1;
  return 1.0;
}
```

---

## Level System

| Level | Name | XP Required | Unlocks |
|-------|------|-------------|---------|
| 0 | Dreamer | 0 | Basic access |
| 1 | Thinker | 100 | Spark personality options |
| 2 | Planner | 250 | Export features |
| 3 | Builder | 500 | Advanced AI analysis |
| 4 | Launcher | 1000 | Pitch tools access |
| 5 | Scaler | 2500 | All premium features |

### Level-Up Flow

```
1. User completes action → XP earned
2. Check if totalXP >= nextLevelThreshold
3. If yes:
   a. Update level in Firestore
   b. Show level-up animation/modal
   c. Notify about new unlocks
   d. Award level-up badge
4. Update progress ring on dashboard
```

---

## Badge System

### Badge Categories

**Journey Badges** (milestone-based)
| Badge | Icon | Condition |
|-------|------|-----------|
| First Spark | lightbulb | Complete first form field |
| Idea Born | brain | Complete Core Profile |
| Market Explorer | globe | Complete Market Intel |
| Validator | flask | Complete 3 interviews |
| Pivot Master | arrows | Complete Pivot Lab |
| Forge Complete | fire | Complete entire Idea Forge |

**Streak Badges**
| Badge | Icon | Condition |
|-------|------|-----------|
| Consistent | calendar | 3-day streak |
| Dedicated | flame | 7-day streak |
| Relentless | rocket | 14-day streak |
| Unstoppable | crown | 30-day streak |

**AI Badges**
| Badge | Icon | Condition |
|-------|------|-----------|
| AI Curious | chat | First Spark conversation |
| AI Powered | bolt | Use AI analysis 10 times |
| AI Native | brain-circuit | Use AI in every sub-module |

**Quality Badges**
| Badge | Icon | Condition |
|-------|------|-----------|
| Detail Oriented | magnifier | All optional fields filled |
| High Scorer | star | Idea score above 80 |
| Market Fit | target | Validation score above 80 |

### Badge Data Model

```typescript
interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;              // Icon component name
  category: 'journey' | 'streak' | 'ai' | 'quality';
  condition: {
    type: 'field_count' | 'module_complete' | 'streak' | 'score' | 'action_count';
    target: number;
    field?: string;
    module?: string;
  };
  rarity: 'common' | 'uncommon' | 'rare' | 'epic';
  xpBonus: number;           // Bonus XP when earned
}
```

---

## Streak System

### How Streaks Work

```
1. User performs any meaningful action (form input, AI chat, etc.)
2. Check if lastActiveDate is:
   a. Today → No change
   b. Yesterday → Increment currentStreak
   c. Older → Reset currentStreak to 1
3. Update lastActiveDate to today
4. Update longestStreak if currentStreak > longestStreak
5. Check streak badge conditions
```

### Streak Notifications

- **Streak at risk**: Push notification at 8pm if no activity today (and streak >= 3)
- **Streak broken**: Sympathetic message + encouragement to rebuild
- **Streak milestone**: Celebration animation at 7, 14, 30 days

---

## Visual Components

### Dashboard Progress Ring

Large circular progress indicator showing overall completion:

```
┌────────────────────────┐
│                        │
│     ╭──────────╮       │
│    ╱   42%      ╲      │
│   │   Builder    │     │
│   │   Level 3    │     │
│    ╲   520 XP   ╱      │
│     ╰──────────╯       │
│                        │
│  ▓▓▓▓▓▓▓▓░░ Idea Forge │
│  ▓▓░░░░░░░░ Growth Eng │
│  ░░░░░░░░░░ Biz Sim    │
│  ░░░░░░░░░░ Pitch Deck │
│                        │
└────────────────────────┘
```

### Achievement Cards

Shown on dashboard and in notification toasts:

```
┌─────────────────────────┐
│ ⭐ Badge Unlocked!       │
│                          │
│ 🧠 Idea Born             │
│ Complete your Core       │
│ Profile for the first    │
│ time.                    │
│                          │
│ +50 XP                   │
└─────────────────────────┘
```

### Module Progress Bar

Per-module progress indicator:

```
💡 Idea Forge    [████████░░] 78%
  🎯 Core Profile  ✅ Complete
  🌍 Market Intel   ████░░ 65%
  🧪 Validation     ██░░░░ 30%
  🔄 Pivot Lab      ░░░░░░ Not started
```

### Journey Map

Visual path showing the startup journey:

```
[✅ Idea] → [🔵 Growth] → [⬜ Finance] → [⬜ Pitch]
   Phase 1      Phase 2       Phase 3       Phase 4
```

---

## Firestore Updates

Progress updates are handled both client-side (optimistic) and server-side (authoritative):

```
Client: User completes field
  → Optimistic: Update Zustand store immediately
  → Firestore: Write field data
  → Cloud Function: Recalculate progress (triggered or called)
  → Firestore: Update progress numbers
  → Real-time listener: Sync back to client
```

This ensures the UI feels instant while the server maintains accurate calculations.
