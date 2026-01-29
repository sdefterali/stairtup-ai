# [TASK-022] GCP/Firebase Deployment

**Status:** pending
**Priority:** high
**Phase:** deploy
**Estimated Hours:** 3-4
**Dependencies:** TASK-021
**Assigned Agent:** Bash + General-purpose
**Tags:** #deployment #firebase #gcp #production

---

## Description

Deploy the application to Firebase Hosting and Cloud Functions on Google Cloud Platform. Set up production Firebase project, configure environment variables, deploy security rules, and optionally set up custom domain and CI/CD pipeline.

**Objectives:**
- Create production Firebase project
- Configure production environment variables
- Deploy Firestore/Storage rules
- Deploy Cloud Functions
- Deploy frontend to Firebase Hosting
- Set up custom domain (optional)
- Configure GitHub Actions CI/CD (optional)

---

## Acceptance Criteria

- [ ] **Production Firebase Project**:
  - Project created in Firebase Console
  - Project ID: `stairtup-production` (or similar)
  - Firestore enabled (production mode)
  - Firebase Auth enabled
  - Firebase Storage enabled
  - Firebase Functions enabled (Blaze plan)
  - Firebase Hosting enabled

- [ ] **Environment Variables**:
  - `.env.production` created with production Firebase config:
    - `VITE_FIREBASE_API_KEY`
    - `VITE_FIREBASE_AUTH_DOMAIN`
    - `VITE_FIREBASE_PROJECT_ID`
    - `VITE_FIREBASE_STORAGE_BUCKET`
    - `VITE_FIREBASE_MESSAGING_SENDER_ID`
    - `VITE_FIREBASE_APP_ID`
    - `VITE_USE_EMULATORS=false`
  - Cloud Functions environment secrets set:
    - OpenAI API key
    - Anthropic API key
    - Gemini API key
    - Groq API key
  - Secrets stored in Google Secret Manager

- [ ] **Firestore Rules Deployed**:
  - `firebase deploy --only firestore:rules`
  - Rules verified in Firebase Console
  - Indexes deployed: `firebase deploy --only firestore:indexes`

- [ ] **Storage Rules Deployed**:
  - `firebase deploy --only storage`
  - Rules verified in Firebase Console

- [ ] **Cloud Functions Deployed**:
  - `cd functions && npm run build`
  - `firebase deploy --only functions`
  - Functions verified in Firebase Console:
    - `aiChat`
    - `aiAnalyze`
    - `aiGenerate`
    - `aiSuggest`
  - Function logs checked (no errors)

- [ ] **Frontend Deployed**:
  - `npm run build` (production build)
  - `firebase deploy --only hosting`
  - App accessible at https://stairtup-production.web.app
  - No console errors on production site
  - All routes working
  - HTTPS enabled

- [ ] **Custom Domain** (optional):
  - Domain purchased/configured
  - DNS records added
  - Domain verified in Firebase
  - SSL certificate issued (automatic)
  - App accessible at custom domain

- [ ] **GitHub Actions CI/CD** (optional):
  - `.github/workflows/deploy.yml` created
  - Workflow triggers on push to `main` branch
  - Automated tests run
  - Automated build
  - Automated deployment to Firebase
  - GitHub secrets configured:
    - `FIREBASE_TOKEN`
    - Firebase config vars

- [ ] **Post-Deployment Verification**:
  - Create test account on production
  - Complete full user flow (signup → project → Idea Forge)
  - Verify AI functions work
  - Verify file uploads work
  - Verify SuperAdmin panel works
  - Check Firebase Console for usage/errors

---

## Files to Create/Modify

- `.env.production` (created)
- `.github/workflows/deploy.yml` (created - if CI/CD enabled)
- `DEPLOYMENT_NOTES.md` (created - deployment checklist and post-deploy steps)
- Firebase project settings (via console)

---

## Notes

**Pre-Deployment Checklist:**
1. ✅ All critical bugs fixed (TASK-021)
2. ✅ Security rules tested (TASK-020)
3. ✅ Responsive UI polished (TASK-019)
4. ✅ AI providers tested with real API keys (local)
5. ✅ Error handling verified
6. ✅ Loading states verified

**Firebase Deployment Commands:**
```bash
# Build frontend
npm run build

# Deploy all (first time)
firebase deploy

# Deploy specific targets
firebase deploy --only hosting
firebase deploy --only functions
firebase deploy --only firestore:rules
firebase deploy --only storage

# Deploy with specific project
firebase use stairtup-production
firebase deploy
```

**Cloud Functions Environment Setup:**
```bash
# Set API keys as secrets
firebase functions:secrets:set OPENAI_API_KEY
firebase functions:secrets:set ANTHROPIC_API_KEY
firebase functions:secrets:set GEMINI_API_KEY
firebase functions:secrets:set GROQ_API_KEY

# Or use .env file in functions/
# functions/.env (NOT committed to git)
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
GEMINI_API_KEY=AIza...
GROQ_API_KEY=gsk_...
```

**GitHub Actions Workflow Example:**
```yaml
name: Deploy to Firebase

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: npm ci
      - run: npm run build
      - uses: FirebaseExtended/action-hosting-deploy@v0
        with:
          repoToken: '${{ secrets.GITHUB_TOKEN }}'
          firebaseServiceAccount: '${{ secrets.FIREBASE_SERVICE_ACCOUNT }}'
          channelId: live
          projectId: stairtup-production
```

**Post-Deployment Monitoring:**
- Firebase Console → Functions → Logs
- Firebase Console → Firestore → Usage
- Firebase Console → Hosting → Usage & Performance
- Google Cloud Console → Billing
- Set up budget alerts (see costs.md)

**Custom Domain Setup:**
1. Firebase Console → Hosting → Add custom domain
2. Add DNS records (A/CNAME) at domain registrar
3. Wait for SSL certificate (15-60 min)
4. Verify HTTPS working

**Rollback Plan:**
If deployment fails or critical bugs found:
1. `firebase hosting:rollback` (frontend)
2. Redeploy previous functions version
3. Notify users via status page

**Cost Monitoring:**
- See `costs.md` for estimates
- Set budget alerts at 50%, 80%, 100%
- Expected cost: ~$5-10/month for 100 users

---

## Changelog

### 2026-01-29 - Created
Task migrated from original tasks.json to new markdown format.
