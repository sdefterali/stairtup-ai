# [TASK-025] Firebase Auth Cloud Functions Triggers

**Status:** pending
**Priority:** critical
**Phase:** foundation
**Estimated Hours:** 2
**Dependencies:** TASK-002
**Assigned Agent:** General-purpose
**Tags:** #backend #firebase #auth #triggers

---

## Description

Implement Firebase Auth Cloud Functions triggers for user lifecycle management. Currently, user documents are created client-side in AuthContext, which is insecure and unreliable. Move this logic to server-side triggers for proper security and data consistency.

**Objectives:**
- Create `onCreate` trigger to automatically create Firestore user document on signup
- Create `onDelete` trigger to cleanup user data when account is deleted
- Initialize default preferences, XP, level, and badges
- Ensure atomic operations and error handling

---

## Acceptance Criteria

- [ ] `onCreate` trigger creates user doc in `/users/{userId}` with:
  - `email`, `displayName`, `photoURL` from Firebase Auth
  - `role: 'user'` (default)
  - `preferences: { theme: 'system', language: 'en' }`
  - `rewards: { totalXP: 0, level: 0, badges: [], streak: 0 }`
  - `createdAt`, `updatedAt` timestamps
- [ ] `onDelete` trigger:
  - Deletes user document from `/users/{userId}`
  - Deletes all user projects from `/projects` where `userId` matches
  - Deletes all conversations from `/conversations` where `userId` matches
  - Logs deletion to analytics
- [ ] Error handling with retry logic
- [ ] Cloud Functions deployed and tested with Firebase Emulators
- [ ] Client-side user doc creation removed from AuthContext

---

## Files to Create/Modify

- `functions/src/auth/onCreate.ts` (created)
- `functions/src/auth/onDelete.ts` (created)
- `functions/src/index.ts` (modified - export triggers)
- `src/core/auth/AuthContext.tsx` (modified - remove client-side doc creation)

---

## Notes

**Security Benefit:**
- Client-side doc creation allows users to set their own role (security risk)
- Server-side trigger enforces role: 'user' default
- Only superadmin can change roles via admin panel

**Implementation Details:**
- Use `functions.auth.user().onCreate()` for trigger
- Use `functions.auth.user().onDelete()` for cleanup
- Use Firestore batch writes for atomic operations
- Add retry logic for transient failures

**Testing:**
1. Create new user in Firebase Emulator
2. Verify user doc created in Firestore with correct fields
3. Delete user in Firebase Emulator
4. Verify all user data cleaned up

---

## Changelog

### 2026-01-29 - Created
Task definition created from codebase gap analysis.
