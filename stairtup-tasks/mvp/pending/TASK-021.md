# [TASK-021] Local Testing & QA

**Status:** pending
**Priority:** high
**Phase:** polish
**Estimated Hours:** 4-6
**Dependencies:** TASK-019, TASK-020
**Assigned Agent:** Bash + General-purpose
**Tags:** #testing #qa #e2e #emulators

---

## Description

Full end-to-end testing on Firebase Emulators. Test the complete user journey from signup to dashboard, including all major features. Identify and fix bugs before production deployment.

**Test Flow:**
1. Signup → Create project → Complete Idea Forge (all 4 sub-modules)
2. See progress/badges → Chat with Spark → Check SuperAdmin
3. Light/dark mode toggle → Mobile layout → Error handling

---

## Acceptance Criteria

- [ ] **Firebase Emulators Running**:
  - All emulators started (Auth, Firestore, Functions, Storage)
  - Seed data loaded (`npm run seed`)
  - Emulator UI accessible at http://localhost:4000

- [ ] **Auth Flow**:
  - ✅ Signup with email/password
  - ✅ Login with existing account
  - ✅ Google OAuth (emulator mode)
  - ✅ Forgot password flow
  - ✅ Logout
  - ✅ User doc created in Firestore
  - ✅ Default preferences set

- [ ] **Onboarding Flow**:
  - ✅ Welcome screen displays
  - ✅ Question steps advance correctly
  - ✅ Answers saved to Firestore
  - ✅ Fast insight generated after completion
  - ✅ Dashboard redirect

- [ ] **Project Management**:
  - ✅ Create new project
  - ✅ Project appears in sidebar
  - ✅ Project selector dropdown works
  - ✅ Switch between projects
  - ✅ Active project persists on refresh
  - ✅ Project settings editable

- [ ] **Idea Forge (All 4 Sub-modules)**:
  - ✅ Core Profile:
    - 5-step form (Problem → Solution → Audience → Value Prop → Category)
    - Spark tips display
    - Analysis view shows score + insights
  - ✅ Market Intel:
    - TAM/SAM/SOM calculator
    - Competitor list CRUD
    - AI competitor research
    - Trend discovery
  - ✅ Validation:
    - Interview script generator
    - Interview log CRUD
    - Validation score calculation
  - ✅ Pivot Lab:
    - Current strategy summary
    - AI pivot suggestions
    - Pivot type selection

- [ ] **Dashboard (Mission Control)**:
  - ✅ Progress ring displays correct %
  - ✅ Module progress bars
  - ✅ What's Next suggestions
  - ✅ Achievement cards (earned + locked)
  - ✅ Journey map shows current phase
  - ✅ Quick actions work
  - ✅ Daily pulse (streak display)
  - ✅ AI Insights widget
  - ✅ Welcome analysis modal (first time)

- [ ] **Spark Mentor**:
  - ✅ Floating widget appears
  - ✅ Widget expands/collapses
  - ✅ Send message → AI response
  - ✅ Conversation persists
  - ✅ History page shows past conversations
  - ✅ Persona page displays capabilities
  - ✅ Context-aware responses

- [ ] **Progress System**:
  - ✅ XP awarded for actions
  - ✅ Level up notification
  - ✅ Badge unlock
  - ✅ Streak tracking
  - ✅ Progress calculation accurate

- [ ] **SuperAdmin Panel** (login as admin@stairtup.com):
  - ✅ AI Brains page:
    - Provider cards display
    - API key input (show/hide)
    - Module assignments table
    - Spark persona editor
    - Save to Firestore
  - ✅ Users page:
    - User table with all users
    - Search/filter works
    - User detail panel
    - Role selector
    - Role change saves

- [ ] **Responsive Design**:
  - ✅ Mobile sidebar overlay (< 768px)
  - ✅ Bottom navigation (< 768px)
  - ✅ Desktop sidebar (≥ 768px)
  - ✅ All pages responsive at 375px, 768px, 1280px

- [ ] **Theme Toggle**:
  - ✅ Light mode renders correctly
  - ✅ Dark mode renders correctly
  - ✅ System mode follows OS preference
  - ✅ Theme persists on refresh

- [ ] **Error Handling**:
  - ✅ Network errors show toast
  - ✅ Invalid input shows validation
  - ✅ AI errors have fallback
  - ✅ Loading states display
  - ✅ Empty states display

- [ ] **AI Provider Fallback**:
  - ✅ Primary provider fails → fallback to Groq
  - ✅ Error logged to console
  - ✅ User sees response (not error)

- [ ] **Bugs Fixed**:
  - Document all bugs found
  - Fix critical bugs before TASK-022
  - Log minor bugs for future tasks

---

## Files to Create/Modify

- `QA_CHECKLIST.md` (created - detailed test results)
- Bug fixes across various files
- Updated seed data if needed

---

## Notes

**Test Setup:**
```bash
# Terminal 1: Start emulators
npm run emulators:seed

# Terminal 2: Start dev server
npm run dev

# Browser: http://localhost:5173
```

**Demo Accounts (from seed data):**
- **Admin:** admin@stairtup.com / admin123 (superadmin)
- **Founder:** founder@startup.com / founder123 (user, has project)
- **User:** john@techco.com / john123 (user, has project)

**Testing Checklist:**
- [ ] Test all forms (validation, submit, error states)
- [ ] Test all buttons (click, disabled, loading)
- [ ] Test all modals (open, close, backdrop, keyboard)
- [ ] Test all dropdowns (open, select, close)
- [ ] Test all navigation (routes, back button, breadcrumbs)
- [ ] Test localStorage persistence
- [ ] Test Firestore real-time updates
- [ ] Test AI streaming responses
- [ ] Test file uploads (avatars, logos)

**Browser Compatibility:**
- Chrome (primary)
- Firefox
- Safari
- Edge

**Performance Checks:**
- Page load times < 3s
- AI responses < 5s (fast insight)
- No console errors (except known)
- No memory leaks (long session test)

**Known Issues to Verify:**
- localStorage cleared between emulator restarts (expected)
- AI provider keys in emulator are mock (expected)
- Emulator data resets on restart (use seed script)

---

## Changelog

### 2026-01-29 - Created
Task migrated from original tasks.json to new markdown format.
