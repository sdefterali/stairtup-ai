# [TASK-029] Sentry Integration + Performance Monitoring

**Status:** pending
**Priority:** high
**Phase:** deploy
**Estimated Hours:** 3
**Dependencies:** TASK-022
**Assigned Agent:** General-purpose
**Tags:** #monitoring #sentry #error-tracking #performance

---

## Description

Integrate Sentry SDK for comprehensive error tracking and performance monitoring in both frontend (React) and backend (Firebase Functions). Create ErrorBoundary component for graceful error handling. Set up Web Vitals tracking, user feedback widget, and source map upload.

---

## Acceptance Criteria

- [ ] Sentry account created and project configured
- [ ] Frontend Sentry SDK installed and configured
- [ ] Backend Sentry SDK installed (Cloud Functions)
- [ ] ErrorBoundary component created and implemented
- [ ] Performance monitoring enabled (Web Vitals)
- [ ] User feedback widget configured
- [ ] Source maps uploaded to Sentry
- [ ] Test error tracking working (dev + production)

---

## Files to Create/Modify

- `src/core/monitoring/sentry.ts` (created)
- `src/shared/ErrorBoundary.tsx` (created)
- `functions/src/monitoring/sentry.ts` (created)
- `.sentryclirc` (created)
- `vite.config.ts` (modified - source map upload)
- `package.json` (dependencies added)
- `src/app/App.tsx` (ErrorBoundary wrapper)

---

## Notes

**Installation:**
```bash
npm install @sentry/react @sentry/vite-plugin
cd functions && npm install @sentry/node
```

**Key Features:**
- Automatic error capturing
- Performance monitoring (LCP, FID, CLS)
- User session replay
- Breadcrumb tracking
- Release tracking
- Source map support

---

## Changelog

### 2026-01-29 - Created
Task defined from production monitoring gap.
