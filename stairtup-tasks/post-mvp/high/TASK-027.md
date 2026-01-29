# [TASK-027] Vitest + React Testing Library Setup

**Status:** pending
**Priority:** high
**Phase:** polish
**Estimated Hours:** 4
**Dependencies:** TASK-001
**Assigned Agent:** General-purpose
**Tags:** #testing #vitest #rtl #unit-tests

---

## Description

Set up comprehensive testing infrastructure for the project. Currently, there are zero tests, which is a critical gap for production readiness. Install and configure Vitest for unit tests and React Testing Library for component tests. Create test utilities and example tests for critical components.

**Objectives:**
- Install Vitest, React Testing Library, and testing utilities
- Configure Vitest with proper TypeScript and React support
- Create test setup file with custom renders and mocks
- Write example tests for shared UI components
- Write example tests for auth module
- Set up coverage reporting

---

## Acceptance Criteria

- [ ] Vitest installed and configured (`vitest.config.ts`)
- [ ] React Testing Library installed (`@testing-library/react`, `@testing-library/jest-dom`)
- [ ] Test setup file created (`src/test/setup.ts`) with:
  - jsdom environment
  - @testing-library/jest-dom matchers
  - Global mocks (Firebase, localStorage, etc.)
- [ ] Custom test utilities (`src/test/utils.tsx`) with:
  - `renderWithProviders()` - wraps with AuthProvider, Router, etc.
  - `mockFirebaseAuth()` - Firebase Auth mock
  - `mockFirestore()` - Firestore mock
- [ ] Example UI component tests:
  - `src/shared/ui/__tests__/Button.test.tsx`
  - `src/shared/ui/__tests__/Input.test.tsx`
  - `src/shared/ui/__tests__/Modal.test.tsx`
- [ ] Example module tests:
  - `src/modules/auth/__tests__/LoginPage.test.tsx`
- [ ] Coverage reporting configured (threshold: 70%+)
- [ ] npm scripts added:
  - `npm test` - run tests
  - `npm run test:watch` - watch mode
  - `npm run test:coverage` - generate coverage report
- [ ] All tests passing

---

## Files to Create/Modify

- `vitest.config.ts` (created)
- `src/test/setup.ts` (created)
- `src/test/utils.tsx` (created)
- `src/shared/ui/__tests__/Button.test.tsx` (created)
- `src/shared/ui/__tests__/Input.test.tsx` (created)
- `src/shared/ui/__tests__/Modal.test.tsx` (created)
- `src/modules/auth/__tests__/LoginPage.test.tsx` (created)
- `package.json` (modified - add dependencies and scripts)
- `.gitignore` (modified - add coverage/ folder)

---

## Notes

**Testing Strategy:**
- **Unit Tests:** Pure functions (xpCalculator, levelSystem, etc.)
- **Component Tests:** UI components with RTL
- **Integration Tests:** Module flows (auth, project creation)
- **E2E Tests:** Full user flows (separate task: TASK-028)

**Key Test Cases:**
1. **Button:** Variants, sizes, disabled, loading, onClick
2. **Input:** Value change, error state, validation
3. **Modal:** Open/close, backdrop click, keyboard (Esc)
4. **LoginPage:** Form submit, validation errors, success flow

**Dependencies to Install:**
```json
{
  "devDependencies": {
    "vitest": "^1.0.0",
    "@testing-library/react": "^14.0.0",
    "@testing-library/jest-dom": "^6.0.0",
    "@testing-library/user-event": "^14.0.0",
    "jsdom": "^23.0.0",
    "@vitest/ui": "^1.0.0"
  }
}
```

**Example vitest.config.ts:**
```typescript
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: ['node_modules/', 'src/test/']
    }
  },
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') }
  }
})
```

---

## Changelog

### 2026-01-29 - Created
Task definition created from testing gap analysis.
