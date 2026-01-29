# [TASK-028] Playwright E2E Testing Setup

**Status:** pending
**Priority:** medium
**Phase:** polish
**Estimated Hours:** 6
**Dependencies:** TASK-021
**Assigned Agent:** General-purpose
**Tags:** #testing #playwright #e2e #automation

---

## Description

Install and configure Playwright for comprehensive end-to-end testing. Create automated test scenarios for critical user flows: authentication, project management, Idea Forge completion, Spark chat, and SuperAdmin access. Integrate with CI pipeline for automated testing on pull requests.

---

## Acceptance Criteria

- [ ] Playwright installed and configured
- [ ] E2E test scenarios created:
  - Auth flow (signup, login, logout)
  - Project creation and switching
  - Idea Forge completion (all 4 sub-modules)
  - Spark chat interaction
  - SuperAdmin access and operations
- [ ] Tests run against Firebase Emulators
- [ ] CI integration (GitHub Actions)
- [ ] All tests passing
- [ ] Test reports generated

---

## Files to Create/Modify

- `playwright.config.ts` (created)
- `e2e/auth.spec.ts` (created)
- `e2e/project.spec.ts` (created)
- `e2e/idea-forge.spec.ts` (created)
- `e2e/spark.spec.ts` (created)
- `e2e/admin.spec.ts` (created)
- `package.json` (scripts added)
- `.github/workflows/e2e-tests.yml` (created)

---

## Notes

**Installation:**
```bash
npm init playwright@latest
```

**Test against Firebase Emulators:**
```typescript
test.beforeAll(async () => {
  // Start emulators + seed data
})
```

---

## Changelog

### 2026-01-29 - Created
Task defined from testing infrastructure gap.
