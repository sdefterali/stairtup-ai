# [TASK-019] Responsive UI Polish

**Status:** pending
**Priority:** medium
**Phase:** polish
**Estimated Hours:** 2-3
**Dependencies:** TASK-015
**Assigned Agent:** General-purpose
**Tags:** #frontend #responsive #mobile #ui

---

## Description

Polish all UI components and pages for responsive design across mobile, tablet, and desktop breakpoints. Ensure consistent touch-friendly experience on mobile devices and proper layout adaptation.

**Objectives:**
- Test and fix all pages at standard breakpoints (640px, 768px, 1024px, 1280px)
- Mobile sidebar as overlay (not push)
- Touch-friendly targets (min 44x44px)
- Form adjustments for mobile keyboards
- Spark widget mobile adaptation
- Image/chart scaling and overflow handling

---

## Acceptance Criteria

- [ ] **Mobile Sidebar** (< 768px):
  - Sidebar appears as overlay with backdrop
  - Hamburger menu button in header
  - Close on backdrop click or route change
  - Smooth slide-in animation

- [ ] **Bottom Navigation** (< 768px):
  - 5 tabs: Dashboard, Build, Mentor, Progress, Settings
  - Active state highlighting
  - Icons + labels
  - Fixed positioning

- [ ] **Touch Targets**:
  - All buttons min 44x44px
  - Adequate spacing between interactive elements
  - Larger tap areas for mobile

- [ ] **Forms**:
  - Input fields stack vertically on mobile
  - Adequate padding for keyboard
  - Proper input types (email, tel, url)
  - Auto-focus behavior controlled

- [ ] **Spark Widget**:
  - Smaller on mobile (320x400px vs 380x500px)
  - Repositioned if needed (bottom-right might overlap)
  - Collapse to floating button option

- [ ] **Images/Charts**:
  - Responsive scaling (max-width: 100%)
  - Maintain aspect ratio
  - No horizontal overflow
  - Progress rings scale properly

- [ ] **Tables**:
  - Horizontal scroll on mobile
  - Or card layout transformation
  - Key data visible without scroll

- [ ] **Tested Breakpoints**:
  - Mobile: 375px, 640px
  - Tablet: 768px, 1024px
  - Desktop: 1280px, 1440px

---

## Files to Create/Modify

- Review and update all components in:
  - `src/shared/layout/*.tsx`
  - `src/modules/**/*.tsx`
  - `src/admin/**/*.tsx`
- Potential Tailwind utility additions in `globals.css`

---

## Notes

**Testing Strategy:**
1. Chrome DevTools responsive mode
2. Test on actual devices (iPhone, iPad, Android)
3. Landscape and portrait orientations
4. Dark mode on all breakpoints

**Common Issues to Fix:**
- Sidebar width causing horizontal scroll
- Header elements wrapping awkwardly
- Form labels too wide on mobile
- Progress charts overflowing
- Modal dialogs too wide for mobile
- Table columns crushed on small screens

**Tailwind Responsive Utilities:**
- `sm:` (640px)
- `md:` (768px)
- `lg:` (1024px)
- `xl:` (1280px)

---

## Changelog

### 2026-01-29 - Created
Task migrated from original tasks.json to new markdown format.
