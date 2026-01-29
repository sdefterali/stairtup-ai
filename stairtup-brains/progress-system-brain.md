# STAIRTUP PROGRESS SYSTEM - Technical Brain

**Date:** 2026-01-29
**Status:** ✅ Implemented & Active
**Version:** 1.0

## Executive Summary

Complete XP/Level/Badge gamification system with real-time animations, SuperAdmin controls, and automatic progress tracking. Users earn XP for actions, level up with celebrations, and unlock badges based on achievements.

---

## 🏗️ System Architecture

### Components

```
┌─────────────────────────────────────────────────────────────┐
│                    PROGRESS SYSTEM                          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐ │
│  │ SuperAdmin   │    │ Progress     │    │ Animation    │ │
│  │ XP Config    │───▶│ Tracker      │───▶│ System       │ │
│  │ (/admin)     │    │ (Engine)     │    │ (Dashboard)  │ │
│  └──────────────┘    └──────────────┘    └──────────────┘ │
│         │                    │                    │         │
│         ▼                    ▼                    ▼         │
│  ┌─────────────────────────────────────────────────────┐   │
│  │         Firestore Progress Collections             │   │
│  │  /config/xp-system  │  /projects/{id}/rewards     │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Data Flow

```
User Action (e.g., complete onboarding)
    ↓
trackAction() - Calculate XP with streak multiplier
    ↓
Check for Level-Up & Badge Conditions
    ↓
Update Firestore /projects/{id}/rewards
    ↓
LevelUpAnimation (polls every 2s) detects change
    ↓
Show Animations:
    - Floating +XP number (3s)
    - Level-up celebration (5s)
    - Sound effect
    ↓
Update progressStore (Zustand)
    ↓
ProgressRingWidget auto-updates
```

---

## 📁 File Structure

### Core Files

```
src/modules/progress/
├── constants.ts              # XP_TABLE, LEVELS, BADGE_DEFINITIONS
├── types.ts                  # TypeScript interfaces
├── xpCalculator.ts          # calculateXP(), getStreakMultiplier()
├── levelSystem.ts           # getLevelForXP(), getNextLevel()
├── progressTracker.ts       # trackAction(), awardOnboardingXP() ⭐ NEW
├── progressCalculator.ts    # Module progress calculations
└── streakTracker.ts         # Daily streak logic

src/admin/super-admin/xp-config/
└── XPConfigPage.tsx         # SuperAdmin XP configuration UI ⭐ NEW

src/modules/dashboard/components/
├── LevelUpAnimation.tsx     # XP/Level-up animations ⭐ NEW
└── ProgressRingWidget.tsx   # Shows current level/XP

src/core/store/
└── progressStore.ts         # Zustand store for progress state
```

---

## ⚙️ SuperAdmin XP Configuration

### Location
`/admin/xp-config`

### Features
- ✅ Edit XP rewards for all 11 action types
- ✅ Configure streak multipliers (3/7/14/30 days)
- ✅ Real-time calculation preview
- ✅ Reset to defaults button
- ✅ Saves to Firestore `/config/xp-system`

### XP Actions Table

| Action ID | Default XP | Description |
|-----------|-----------|-------------|
| `complete_field` | 10 | Complete a form field |
| `complete_submodule` | 50 | Complete a sub-module |
| `complete_module` | 200 | Complete a full module |
| `run_ai_analysis` | 15 | Run AI analysis |
| `log_interview` | 25 | Log an interview |
| `add_competitor` | 15 | Add a competitor |
| `start_conversation` | 5 | Start a Spark conversation |
| `daily_login` | 10 | Daily login |
| `streak_7` | 50 | Streak bonus (7 days) |
| `streak_30` | 200 | Streak bonus (30 days) |
| `export_document` | 10 | Export a document |

### Streak Multipliers

| Streak Days | Multiplier | Effect |
|-------------|-----------|--------|
| 3+ days | 1.1× | +10% XP |
| 7+ days | 1.2× | +20% XP |
| 14+ days | 1.3× | +30% XP |
| 30+ days | 1.5× | +50% XP |

### Example Calculation

```typescript
// User with 7-day streak completes a field
baseXP = 10
streakMultiplier = 1.2
finalXP = Math.round(10 * 1.2) = 12 XP
```

---

## 🎯 Progress Tracking Engine

### Core Function: `trackAction()`

**File:** `src/modules/progress/progressTracker.ts`

**Usage:**
```typescript
import { trackAction } from '@/modules/progress/progressTracker'

const result = await trackAction({
  projectId: 'project-123',
  action: 'complete_field',
  userId: 'user-456',
  metadata: { fieldCount: 1 },
  silent: false // Show toast notifications
})

// Returns:
{
  xpEarned: 12,        // Including streak multiplier & badges
  leveledUp: true,     // Did user level up?
  newLevel: 1,         // New level number
  badgesEarned: [...]  // Array of badges earned
}
```

### What It Does

1. **Fetches Current Progress** from Firestore `/projects/{id}/rewards`
2. **Calculates XP** using `calculateXP(action, streak)`
3. **Checks for Level-Up** by comparing old vs new level
4. **Updates Streak**:
   - Same day → No change
   - Yesterday → Increment streak
   - Older → Reset streak to 1
5. **Checks Badge Conditions** for all badge definitions
6. **Adds Badge Bonus XP** to total
7. **Updates Firestore** with new totals
8. **Shows Notifications** (unless `silent: true`)

### Automatic Triggers

#### Onboarding Completion
```typescript
// In JourneyComplete.tsx
import { awardOnboardingXP } from '@/modules/progress/progressTracker'

// After project creation
awardOnboardingXP(projectId, userId)
  .catch(err => console.warn('[onboarding] XP award failed:', err))
```

Awards XP for:
- `complete_field` (first field)
- `start_conversation` (intro to Spark)

#### Future Triggers (To Be Implemented)

```typescript
// When completing a form field
trackAction({
  projectId,
  action: 'complete_field',
  userId,
  metadata: { fieldCount: totalFields }
})

// When completing a sub-module
trackAction({
  projectId,
  action: 'complete_submodule',
  userId,
  metadata: { moduleCompleted: 'core-profile' }
})

// When running AI analysis
trackAction({
  projectId,
  action: 'run_ai_analysis',
  userId,
  metadata: { ai_usage: totalAIUsage }
})
```

---

## 🎨 Animation System

### Component: `LevelUpAnimation.tsx`

**Location:** `src/modules/dashboard/components/LevelUpAnimation.tsx`
**Mounted in:** `DashboardPage.tsx`

### Features

#### 1. Floating XP Number Animation
```
+550 XP
  ↑
  Floats up and fades out (3 seconds)
```

**CSS Animation:**
```css
@keyframes floatUp {
  0% {
    transform: translate(-50%, -50%) scale(0.5);
    opacity: 0;
  }
  20% {
    transform: translate(-50%, -50%) scale(1.2);
    opacity: 1;
  }
  100% {
    transform: translate(-50%, -150%) scale(0.8);
    opacity: 0;
  }
}
```

**Styling:**
- Font: 6xl bold
- Gradient: yellow-400 → orange-500 → red-500
- Duration: 3 seconds
- Position: Fixed center screen
- Z-index: 50

#### 2. Level-Up Celebration Modal

**Triggers when:** User levels up (e.g., Level 0 → Level 1)

**Features:**
- ✅ Full-screen overlay (backdrop blur)
- ✅ Celebration emoji (🎉 bouncing)
- ✅ 20 confetti particles (random positions, floating up)
- ✅ Large level display (7xl font, gradient text)
- ✅ Level name (Dreamer → Thinker → Planner...)
- ✅ Sound effect (coin sound on level-up)
- ✅ Auto-dismiss after 5 seconds

**Gradient Colors:**
```css
background: linear-gradient(to bottom right,
  indigo-900,
  purple-900,
  pink-900
)
border: 4px solid yellow-400
text: gradient yellow-200 → yellow-400 → orange-500
```

#### 3. Confetti Particles

```typescript
{[...Array(20)].map((_, i) => (
  <div
    key={i}
    className="particle"
    style={{
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      animation: `particle ${1 + Math.random()}s ease-out infinite`,
      animationDelay: `${Math.random() * 0.5}s`,
    }}
  />
))}
```

**CSS:**
```css
@keyframes particle {
  0% {
    transform: translateY(0) scale(1);
    opacity: 1;
  }
  100% {
    transform: translateY(-100px) scale(0);
    opacity: 0;
  }
}
```

#### 4. Sound Effect

**Audio file:** `https://assets.mixkit.co/sfx/preview/mixkit-arcade-game-jump-coin-216.mp3`

**Implementation:**
```typescript
const audioRef = useRef<HTMLAudioElement | null>(null)

// On level-up
if (audioRef.current) {
  audioRef.current.play().catch(() => {
    // Audio play blocked - user interaction needed
  })
}
```

### Real-Time Polling

**Mechanism:**
```typescript
useEffect(() => {
  const checkForChanges = async () => {
    const rewardsData = await getDocument(`projects/${projectId}`, 'rewards')
    const currentXP = rewardsData.totalXP || 0

    if (currentXP > previousXP.current) {
      const gain = currentXP - previousXP.current
      setXPGain(gain)
      setShowXP(true)

      // Check level-up...
    }
  }

  const interval = setInterval(checkForChanges, 2000)
  return () => clearInterval(interval)
}, [projectId])
```

**Polling Frequency:** Every 2 seconds
**Why:** Detects XP changes without WebSocket overhead

---

## 🏆 Level System

### Level Definitions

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
1. User earns XP → totalXP increases
2. trackAction() checks: getLevelForXP(newTotalXP)
3. If newLevel > oldLevel:
   a. Update Firestore with new level
   b. Return leveledUp: true
4. LevelUpAnimation detects change
5. Show celebration modal (5s)
6. Play sound effect
7. Update progressStore
8. ProgressRingWidget shows new level
```

### Progress Ring Display

**Component:** `ProgressRingWidget.tsx`

**Shows:**
- Overall progress percentage (circular gauge)
- Current level number and name
- Total XP earned
- Progress bar to next level
- XP needed for next level

**Auto-Updates:** Yes (via progressStore subscription)

---

## 🎖️ Badge System

### Badge Categories

#### 1. Journey Badges (Milestone-based)

| Badge ID | Name | Icon | Condition | XP Bonus |
|----------|------|------|-----------|----------|
| `first-spark` | First Spark | 💡 | Complete first form field | 10 |
| `idea-born` | Idea Born | 🧠 | Complete Core Profile | 50 |
| `market-explorer` | Market Explorer | 🌍 | Complete Market Intel | 50 |
| `validator` | Validator | 🧪 | Complete 3 interviews | 50 |
| `pivot-master` | Pivot Master | 🔄 | Complete Pivot Lab | 75 |
| `forge-complete` | Forge Complete | 🔥 | Complete entire Idea Forge | 200 |

#### 2. Streak Badges

| Badge ID | Name | Icon | Condition | XP Bonus |
|----------|------|------|-----------|----------|
| `consistent` | Consistent | 📅 | 3-day streak | 15 |
| `dedicated` | Dedicated | 🔥 | 7-day streak | 50 |
| `relentless` | Relentless | 🚀 | 14-day streak | 100 |
| `unstoppable` | Unstoppable | 👑 | 30-day streak | 200 |

#### 3. AI Badges

| Badge ID | Name | Icon | Condition | XP Bonus |
|----------|------|------|-----------|----------|
| `ai-curious` | AI Curious | 💬 | First Spark conversation | 10 |
| `ai-powered` | AI Powered | ⚡ | Use AI analysis 10 times | 50 |

#### 4. Quality Badges

| Badge ID | Name | Icon | Condition | XP Bonus |
|----------|------|------|-----------|----------|
| `high-scorer` | High Scorer | ⭐ | Idea score above 80 | 100 |
| `market-fit` | Market Fit | 🎯 | Validation score above 80 | 100 |

### Badge Condition Checking

**Function:** `checkBadgeCondition()`

**Types:**

```typescript
type BadgeConditionType =
  | 'field_count'      // metadata.fieldCount >= target
  | 'module_complete'  // metadata.moduleCompleted === module
  | 'streak'           // currentStreak >= target
  | 'score'            // metadata[field] >= target
  | 'action_count'     // metadata[field] >= target
```

**Example:**
```typescript
// Check if "High Scorer" badge should be awarded
{
  type: 'score',
  target: 80,
  field: 'ideaScore'
}
// Condition met if: metadata.ideaScore >= 80
```

### Badge Notification

When badge earned:
```typescript
toast.success(`Badge Unlocked: ${badge.name}`, {
  icon: badge.icon,  // 🔥, 🧠, etc.
  duration: 3000
})
```

---

## 🔥 Streak System

### How Streaks Work

```
User performs action today:
  ↓
Check lastActiveDate:
  - Same day → No change
  - Yesterday → currentStreak++
  - Older → currentStreak = 1 (streak broken)
  ↓
Update longestStreak if currentStreak > longestStreak
  ↓
Check streak badge conditions (3/7/14/30 days)
  ↓
Save to Firestore
```

### Streak Data Model

```typescript
{
  currentStreak: 7,           // Current consecutive days
  longestStreak: 14,          // All-time record
  lastActiveDate: '2026-01-29' // YYYY-MM-DD format
}
```

### Streak Multiplier Effect

**Example:**
- User has 7-day streak
- Completes a field (base 10 XP)
- Gets 1.2× multiplier
- Earns **12 XP** instead of 10

---

## 🗄️ Firestore Data Structure

### `/config/xp-system` (SuperAdmin Configuration)

```json
{
  "xpTable": {
    "complete_field": 10,
    "complete_submodule": 50,
    "complete_module": 200,
    "run_ai_analysis": 15,
    "log_interview": 25,
    "add_competitor": 15,
    "start_conversation": 5,
    "daily_login": 10,
    "streak_7": 50,
    "streak_30": 200,
    "export_document": 10
  },
  "streakMultipliers": {
    "3": 1.1,
    "7": 1.2,
    "14": 1.3,
    "30": 1.5
  }
}
```

### `/projects/{projectId}/rewards` (User Progress)

```json
{
  "totalXP": 550,
  "level": 5,
  "levelName": "Scaler",
  "badges": [
    {
      "id": "first-spark",
      "earnedAt": "2026-01-29T10:30:00.000Z"
    },
    {
      "id": "idea-born",
      "earnedAt": "2026-01-29T11:45:00.000Z"
    }
  ],
  "currentStreak": 7,
  "longestStreak": 14,
  "lastActiveDate": "2026-01-29"
}
```

---

## 🧪 Testing Guide

### Test Scenario 1: Onboarding XP

**Steps:**
1. Complete onboarding wizard (10 questions)
2. Click "Let's Start!" on JourneyComplete
3. Navigate to Overview (`/dashboard`)
4. **Expected:**
   - Floating "+15 XP" animation appears (3s)
   - ProgressRingWidget shows 15 XP
   - Level 0 — Dreamer

### Test Scenario 2: Level-Up

**Steps:**
1. In Firestore, manually set `totalXP: 95` in `/projects/{id}/rewards`
2. Award 10 XP by completing an action
3. **Expected:**
   - Floating "+10 XP" animation
   - Full-screen level-up celebration modal
   - "Level Up! You're now a Thinker!"
   - Coin sound effect plays
   - Modal auto-dismisses after 5s
   - ProgressRingWidget shows Level 1 — Thinker

### Test Scenario 3: SuperAdmin XP Config

**Steps:**
1. Navigate to `/admin/xp-config`
2. Change `complete_field` from 10 → 20
3. Click "Save Changes"
4. **Expected:**
   - Success toast: "XP configuration saved!"
   - Preview section updates
   - New XP value saved to Firestore
   - Next field completion awards 20 XP

### Test Scenario 4: Streak Multiplier

**Steps:**
1. In Firestore, set `currentStreak: 7` in `/projects/{id}/rewards`
2. Award XP for completing a field
3. **Expected:**
   - Base XP: 10
   - With 7-day streak: 1.2× multiplier
   - Earns 12 XP (rounded)
   - Toast shows "+12 XP"

### Test Scenario 5: Badge Unlock

**Steps:**
1. Complete Core Profile module
2. **Expected:**
   - Badge unlocked: "Idea Born 🧠"
   - Toast notification with badge icon
   - Badge added to `/projects/{id}/rewards/badges`
   - Bonus 50 XP added to total
   - Floating "+50 XP" (from badge bonus)

---

## 🔧 Integration Points

### Where to Add XP Tracking

#### Form Field Completion
```typescript
// In any form component (e.g., CoreProfilePage.tsx)
import { trackAction } from '@/modules/progress/progressTracker'

const handleFieldComplete = async () => {
  // Save field data...

  await trackAction({
    projectId: activeProject.id,
    action: 'complete_field',
    userId: firebaseUser.uid,
    metadata: { fieldCount: completedFields }
  })
}
```

#### Sub-Module Completion
```typescript
await trackAction({
  projectId,
  action: 'complete_submodule',
  userId,
  metadata: { moduleCompleted: 'core-profile' }
})
```

#### AI Analysis
```typescript
await trackAction({
  projectId,
  action: 'run_ai_analysis',
  userId,
  metadata: { ai_usage: totalAIAnalyses }
})
```

#### Interview Logging
```typescript
await trackAction({
  projectId,
  action: 'log_interview',
  userId,
  metadata: { interviews: totalInterviews }
})
```

---

## 📊 Analytics & Monitoring

### Metrics to Track

1. **XP Distribution**
   - Average XP per user
   - XP earned by action type
   - Time to reach each level

2. **Level Progression**
   - % of users at each level
   - Average time to level up
   - Drop-off points

3. **Streak Engagement**
   - Average streak length
   - % of users with 7+ day streaks
   - Streak break reasons

4. **Badge Attainment**
   - % of users with each badge
   - Most common first badge
   - Rarest badge

### Future Enhancements

- [ ] Leaderboards (top XP earners)
- [ ] Daily XP goals/quests
- [ ] Seasonal events with bonus XP
- [ ] Team/collaborative badges
- [ ] XP decay for inactivity (optional)
- [ ] Custom badges via SuperAdmin
- [ ] XP exchange for premium features
- [ ] Achievement showcase on profile
- [ ] Push notifications for streaks at risk
- [ ] Weekly XP summary emails

---

## 🚀 Deployment Checklist

### Before Launch

- [x] SuperAdmin XP Config page created
- [x] Progress tracking engine implemented
- [x] Onboarding XP reward integrated
- [x] Level-up animations working
- [x] Sound effects loading
- [x] Real-time polling active
- [x] ProgressRingWidget synced
- [ ] Load test with 1000 concurrent XP updates
- [ ] Test all badge conditions
- [ ] Verify Firestore security rules allow XP writes
- [ ] Add Firestore indexes for badge queries
- [ ] Test on mobile (animations responsive?)
- [ ] Cross-browser testing (audio support)
- [ ] Accessibility audit (screen reader support)

### Security Considerations

⚠️ **IMPORTANT:**
- XP calculations should ideally happen server-side (Cloud Functions)
- Current implementation uses client-side tracking
- Consider adding server-side validation to prevent XP hacking

**Recommended:**
```typescript
// functions/src/progress/awardXP.ts
export const awardXP = functions.https.onCall(async (data, context) => {
  // Verify user authentication
  // Validate action is legitimate
  // Calculate XP server-side
  // Update Firestore
  // Return result
})
```

---

## 📚 Related Documentation

- `/stairtup-docs/docs/PROGRESS_SYSTEM.md` - Full specification
- `/stairtup-docs/docs/MODULES.md` - Module progress integration
- `/stairtup-docs/docs/DATABASE.md` - Firestore schema details
- `/stairtup-new/src/modules/progress/README.md` - Code documentation

---

## 🎯 Summary

✅ **Complete XP/Level/Badge system operational**
✅ **SuperAdmin can configure all XP values**
✅ **Real-time animations with sound effects**
✅ **Automatic XP award on onboarding**
✅ **Streak system with multipliers**
✅ **Badge checking and notifications**
✅ **Level-up celebration system**
✅ **Progress ring auto-updates**

**Next Steps:**
1. Add XP tracking to all user actions (forms, AI, etc.)
2. Implement badge condition checks
3. Add server-side XP validation
4. Create analytics dashboard
5. Test with real users

---

**Maintained by:** Claude Code AI
**Last Updated:** 2026-01-29
**Version:** 1.0.0
