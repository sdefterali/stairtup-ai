# [TASK-026] Progress Update Cloud Functions

**Status:** pending
**Priority:** high
**Phase:** progress
**Estimated Hours:** 3
**Dependencies:** TASK-014
**Assigned Agent:** General-purpose
**Tags:** #backend #firebase #progress #gamification

---

## Description

Implement server-side Cloud Functions for authoritative progress tracking. Currently, XP, level, badge, and streak calculations exist client-side, which is insecure and can be manipulated. Move critical logic to Cloud Functions to ensure data integrity.

**Objectives:**
- Create `updateProgress` callable function for XP award and level updates
- Implement badge unlock detection and notifications
- Add streak tracking with daily activity checks
- Use Firestore transactions to prevent race conditions

---

## Acceptance Criteria

- [ ] `updateProgress` callable function accepts:
  - `projectId: string`
  - `action: XPAction` (from PROGRESS_SYSTEM.md)
  - `metadata?: object` (optional context)
- [ ] Function logic:
  - Reads current user progress from `/users/{userId}/rewards`
  - Calculates XP based on action + streak multiplier
  - Updates level if XP threshold crossed
  - Checks badge unlock conditions
  - Updates streak (today's activity)
  - Writes updated progress atomically (transaction)
- [ ] Badge unlock triggers:
  - Returns newly unlocked badges in response
  - Creates notification in `/users/{userId}/notifications`
  - (Optional) Sends push notification if configured
- [ ] Streak tracking:
  - Increments streak if last activity was yesterday
  - Resets streak to 1 if activity gap > 1 day
  - Calculates streak multiplier (1.0x to 1.5x per PROGRESS_SYSTEM.md)
- [ ] Error handling:
  - Validates action type
  - Handles transaction conflicts (retry)
  - Returns clear error messages
- [ ] Cloud Functions deployed and tested

---

## Files to Create/Modify

- `functions/src/modules/progress/updateProgress.ts` (created)
- `functions/src/modules/progress/badgeChecker.ts` (created - badge unlock logic)
- `functions/src/modules/progress/streakUpdater.ts` (created - streak calculation)
- `functions/src/index.ts` (modified - export updateProgress)
- Client calls updated to use Cloud Function instead of local calculation

---

## Notes

**Security Benefit:**
- Prevents client-side XP manipulation
- Ensures consistent level/badge calculation
- Server is source of truth for progress

**Implementation Details:**
- Use `functions.https.onCall()` for callable function
- Use Firestore `runTransaction()` for atomic updates
- Import XP_TABLE, BADGE_DEFINITIONS from shared constants
- Copy client-side logic from:
  - `src/modules/progress/xpCalculator.ts`
  - `src/modules/progress/badgeChecker.ts`
  - `src/modules/progress/streakTracker.ts`

**Client Integration:**
After module action completion (e.g., complete Idea Forge step):
```typescript
const result = await updateProgress({
  projectId: activeProjectId,
  action: 'complete_idea_forge_step',
  metadata: { step: 'core-profile' }
})
// result: { newXP, newLevel, unlockedBadges[], streakDays }
```

---

## Changelog

### 2026-01-29 - Created
Task definition created from codebase gap analysis.
