# [TASK-020] Firebase Security Rules & Testing

**Status:** pending
**Priority:** high
**Phase:** polish
**Estimated Hours:** 3-4
**Dependencies:** TASK-018
**Assigned Agent:** General-purpose
**Tags:** #backend #firebase #security #testing

---

## Description

Finalize and thoroughly test Firestore security rules and Storage rules. Verify all CRUD operations respect authentication and ownership. Test superadmin access controls. Ensure unauthorized access attempts are properly denied.

**Objectives:**
- Review and enhance existing Firestore rules
- Review and enhance existing Storage rules
- Create comprehensive rule test suite
- Test all user roles (user, admin, superadmin)
- Test ownership validation
- Test edge cases and unauthorized access

---

## Acceptance Criteria

- [ ] **Firestore Rules Testing**:
  - User can read/write own user doc
  - User can read/write own projects
  - User cannot access other users' projects
  - Superadmin can read all users
  - Superadmin can read all projects
  - Superadmin can update AI config
  - Module data is project-scoped
  - Conversations are project-scoped

- [ ] **Storage Rules Testing**:
  - User can upload to `/users/{userId}/**`
  - User cannot upload to other users' folders
  - File size limits enforced (5MB user, 10MB project)
  - File type validation (images only for avatars)
  - Project files scoped to project members

- [ ] **Test Suite Created**:
  - File: `tests/rules.test.ts`
  - Uses Firebase Emulator Test SDK
  - Tests for each collection
  - Tests for each role
  - Tests for unauthorized access (should fail)

- [ ] **Security Scenarios**:
  - Anonymous access denied
  - Cross-user data access denied
  - Role elevation blocked (user cannot set role: superadmin)
  - SQL injection attempts (sanitization)
  - XSS in user input (validation)

- [ ] **All Tests Passing**:
  - `npm run test:rules` command added
  - All tests green
  - No false positives

---

## Files to Create/Modify

- `firestore.rules` (reviewed/enhanced)
- `storage.rules` (reviewed/enhanced)
- `tests/rules.test.ts` (created)
- `tests/rules-helper.ts` (created - test utilities)
- `package.json` (add test:rules script)

---

## Notes

**Current Rules Status:**
- Firestore rules exist (70 lines)
- Storage rules exist (25 lines)
- Both use role-based access
- No automated tests yet

**Firebase Emulator Test SDK:**
```typescript
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing'

const testEnv = await initializeTestEnvironment({
  projectId: 'stairtup-test',
  firestore: { rules: fs.readFileSync('firestore.rules', 'utf8') }
})

// Test as authenticated user
const alice = testEnv.authenticatedContext('alice', { role: 'user' })
await assertSucceeds(alice.firestore().doc('users/alice').get())
await assertFails(alice.firestore().doc('users/bob').get())
```

**Key Test Cases:**

1. **User Role:**
   - ✅ Read own user doc
   - ✅ Write own user doc (except role)
   - ✅ Read own projects
   - ✅ Write own projects
   - ❌ Read other users
   - ❌ Write other users' projects
   - ❌ Access admin docs

2. **Superadmin Role:**
   - ✅ Read all users
   - ✅ Read all projects
   - ✅ Write AI config
   - ✅ Access admin docs

3. **Storage:**
   - ✅ Upload to own folder
   - ❌ Upload to others' folders
   - ❌ Upload files > size limit
   - ❌ Upload non-image to avatar folder

**Documentation:**
See `DEPLOYMENT.md` for full security rules reference.

---

## Changelog

### 2026-01-29 - Created
Task migrated from original tasks.json to new markdown format.
