# Firebase Production Deployment Guide

**Project:** Stairtup V2.0
**Environment:** Production (stairtup-dev)
**Date:** 2026-01-30
**Status:** ✅ Live at https://stairtup-dev.web.app

---

## 🎯 Quick Reference

| Service | URL | Status |
|---------|-----|--------|
| **Live Site** | https://stairtup-dev.web.app | ✅ Deployed |
| **Firebase Console** | https://console.firebase.google.com/project/stairtup-dev | ✅ Active |
| **Firestore Database** | europe-west3 | ✅ Configured |
| **Cloud Functions** | us-central1 (Node.js 20) | ✅ Deployed |

---

## 📋 Configuration Summary

### Firebase Project
- **Project ID:** `stairtup-dev`
- **Project Name:** Stairtup Dev
- **Billing Plan:** Blaze (Pay-as-you-go with free tier)
- **Region:** Europe West 3 (Frankfurt)

### Services Enabled
- ✅ **Hosting** - Static site hosting
- ✅ **Authentication** - Email/Password enabled
- ✅ **Firestore Database** - Production mode, europe-west3
- ✅ **Cloud Functions** - Node.js 20 runtime
- ⏸️ **Storage** - Not enabled (requires Blaze plan, skipped for MVP)

### APIs Enabled
- `firestore.googleapis.com` - Firestore Database
- `identitytoolkit.googleapis.com` - Firebase Authentication
- `cloudfunctions.googleapis.com` - Cloud Functions
- `cloudbuild.googleapis.com` - Cloud Build for functions
- `artifactregistry.googleapis.com` - Artifact Registry
- `run.googleapis.com` - Cloud Run (for 2nd gen functions)
- `eventarc.googleapis.com` - Event triggers
- `pubsub.googleapis.com` - Pub/Sub messaging

---

## 🔧 Local Configuration Files

### 1. `.env.production`
```env
VITE_FIREBASE_API_KEY=AIzaSyC__oDtfZmwLAdVqwsSv1XBJ_7fvNBTI3E
VITE_FIREBASE_AUTH_DOMAIN=stairtup-dev.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=stairtup-dev
VITE_FIREBASE_STORAGE_BUCKET=stairtup-dev.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=982530339028
VITE_FIREBASE_APP_ID=1:982530339028:web:e56d922107465101b7cb41
VITE_USE_EMULATORS=false
```

### 2. `.firebaserc`
```json
{
  "projects": {
    "default": "stairtup-dev"
  }
}
```

### 3. `firebase.json`
```json
{
  "hosting": {
    "public": "dist",
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
    "rewrites": [
      { "source": "**", "destination": "/index.html" }
    ],
    "headers": [
      {
        "source": "**/*.@(js|css)",
        "headers": [
          { "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }
        ]
      }
    ]
  },
  "firestore": {
    "rules": "firestore.rules",
    "indexes": "firestore.indexes.json"
  },
  "functions": {
    "source": "functions",
    "runtime": "nodejs20"
  }
}
```

### 4. `functions/package.json` (Key Parts)
```json
{
  "name": "stairtup-functions",
  "engines": {
    "node": "20"
  },
  "dependencies": {
    "firebase-admin": "^12.0.0",
    "firebase-functions": "^5.0.0"
  }
}
```

---

## 🚀 Deployment Process

### Initial Setup (One-Time)

```bash
# 1. Install Firebase CLI globally
npm install -g firebase-tools

# 2. Login to Firebase
firebase login
# Opens browser → Google login → Success

# 3. Connect project
cd stairtup-new
firebase use stairtup-dev
# Output: Now using project stairtup-dev

# 4. Configure environment
cp .env.production .env.production.local
# Edit with production Firebase config

# 5. Upgrade to Blaze Plan
# Visit: https://console.firebase.google.com/project/stairtup-dev/usage/details
# Click "Upgrade to Blaze"
# Add credit card (required but free tier covers MVP usage)
# Set spending limit: $10/month (safety limit)
```

### Regular Deployment

```bash
# 1. Build frontend
npm run build
# Output: dist/ folder with optimized assets

# 2. Build functions
cd functions
npm run build
cd ..
# Output: functions/lib/ folder with compiled JS

# 3. Deploy everything
firebase deploy
# Deploys: hosting + firestore rules + functions

# 4. Deploy specific services (faster)
firebase deploy --only hosting          # Just frontend
firebase deploy --only functions        # Just backend
firebase deploy --only firestore:rules  # Just security rules
```

### Troubleshooting Deployment

**Issue: Node.js version error**
```
Error: Runtime Node.js 18 was decommissioned
```
**Fix:** Update `firebase.json` and `functions/package.json` to `nodejs20`

**Issue: Permission denied**
```
Error: Caller does not have required permission
```
**Fix:** Add "Service Usage Consumer" role to service account in IAM

**Issue: Build errors**
```
TypeScript compilation errors
```
**Fix:** Run `npm run build` locally first, fix errors before deploying

---

## 🗄️ Database Seeding

### Seed Data Included
- 3 demo users (admin, founder, user)
- AI configuration (providers, models, assignments)
- XP system (action rewards, level thresholds)

### Seed Script Location
```
functions/seed-production.cjs
```

### Running Seed Script

**Prerequisites:**
1. Service account key downloaded from Firebase Console
2. Key file saved as `functions/service-account-key.json`
3. Service account has "Service Usage Consumer" role

**Command:**
```bash
cd functions
node seed-production.cjs
```

**Output:**
```
🌱 Seeding Firebase Production (stairtup-dev)...

👥 Creating users...
  ✓ admin@stairtup.com (superadmin)
  ✓ founder@startup.com (user)
  ✓ john@techco.com (user)

🤖 Creating AI configuration...
  ✓ AI config created

⭐ Creating XP configuration...
  ✓ XP system configured

✅ Seeding complete!
```

**Demo Accounts:**
```
Admin:   admin@stairtup.com / admin123
Founder: founder@startup.com / founder123
User:    john@techco.com / john123
```

### Manual Firestore Setup (Required for AI)

**Collection:** `config`
**Document:** `ai-keys`

**Fields:**
```
groq: "gsk_..." (Get free key from https://console.groq.com)
gemini: "AIza..." (Get free key from https://aistudio.google.com/apikey)
```

⚠️ **IMPORTANT:** AI features will not work without these keys in Firestore.

---

## 🔐 Security Configuration

### Service Account
- **Email:** `firebase-adminsdk-fbsvc@stairtup-dev.iam.gserviceaccount.com`
- **Roles:**
  - Firebase Admin SDK Administrator Service Agent (auto)
  - Service Usage Consumer (manual - required for deployment)

### Firestore Security Rules

**Location:** `firestore.rules`

**Key Rules:**
```javascript
// Users can only read/write their own data
match /users/{userId} {
  allow read, write: if request.auth.uid == userId;
}

// Projects: authenticated users only
match /projects/{projectId} {
  allow read, write: if request.auth != null;
}

// Config: read-only for authenticated users
match /config/{doc} {
  allow read: if request.auth != null;
}
```

### Authentication
- **Provider:** Email/Password
- **Password Reset:** Enabled
- **Email Verification:** Disabled (can enable later)

---

## 📊 Free Tier Limits & Monitoring

### Blaze Plan Free Tier (Monthly)

| Service | Free Limit | Overage Cost |
|---------|-----------|--------------|
| **Hosting** | 10GB storage, 360MB/day transfer | $0.026/GB |
| **Firestore** | 1GB storage, 50K reads/day, 20K writes/day | $0.06/100K ops |
| **Functions** | 2M invocations, 400K GB-sec, 200K CPU-sec | $0.40/M invocations |
| **Authentication** | Unlimited | Free |

### Estimated Usage (MVP with 10-20 users)
- **Hosting:** ~500MB/month (well under limit)
- **Firestore:** ~10K reads/day, 2K writes/day (under limit)
- **Functions:** ~1K invocations/day (30K/month, under limit)
- **Monthly Cost:** $0 (within free tier)

### Monitoring Commands
```bash
# Check deployed functions
firebase functions:list

# View function logs
firebase functions:log

# Check hosting deployment
firebase hosting:channel:list

# View Firestore usage
# Visit: https://console.firebase.google.com/project/stairtup-dev/usage
```

---

## 🛠️ Maintenance Tasks

### Weekly
- [ ] Check Firebase Console for errors
- [ ] Review function logs: `firebase functions:log --only errors`
- [ ] Monitor Firestore quota usage

### Monthly
- [ ] Review billing (should be $0 for MVP)
- [ ] Update dependencies: `npm update`
- [ ] Redeploy: `firebase deploy`

### As Needed
- [ ] Update Firestore rules when adding features
- [ ] Deploy functions after API changes
- [ ] Rebuild + redeploy after major updates

---

## 🚨 Emergency Rollback

### Hosting Rollback
```bash
# List previous deployments
firebase hosting:channel:list

# Deploy previous version
firebase hosting:rollback
```

### Functions Rollback
```bash
# Functions don't have built-in rollback
# Redeploy previous code version:
git checkout <previous-commit>
firebase deploy --only functions
```

### Firestore Rules Rollback
```bash
# Manually restore previous rules in Firebase Console
# Or redeploy from git:
git checkout <previous-commit> firestore.rules
firebase deploy --only firestore:rules
```

---

## 📝 Important Notes

### DO NOT Commit These Files
```
functions/service-account-key.json
.env.production.local
firebase-debug.log
firestore-debug.log
```

### Always Use These Files
```
.env.production (committed, safe config)
.firebaserc (committed, project mapping)
firebase.json (committed, deployment config)
```

### Before Every Deploy
1. ✅ Run `npm run build` locally (check for errors)
2. ✅ Test on local emulator if possible
3. ✅ Review changed files
4. ✅ Deploy during low-traffic time
5. ✅ Monitor logs after deployment

### If Something Breaks
1. Check function logs: `firebase functions:log`
2. Check browser console for client errors
3. Verify Firestore rules allow operations
4. Check that AI keys exist in `/config/ai-keys`
5. Rollback if needed (see Emergency Rollback)

---

## 🔗 Useful Links

- **Live Site:** https://stairtup-dev.web.app
- **Firebase Console:** https://console.firebase.google.com/project/stairtup-dev
- **Firestore Data:** https://console.firebase.google.com/project/stairtup-dev/firestore
- **Functions Dashboard:** https://console.firebase.google.com/project/stairtup-dev/functions
- **Usage & Billing:** https://console.firebase.google.com/project/stairtup-dev/usage
- **IAM Permissions:** https://console.cloud.google.com/iam-admin/iam?project=stairtup-dev
- **API Library:** https://console.cloud.google.com/apis/library?project=stairtup-dev

---

**Last Updated:** 2026-01-30
**Maintained By:** Development Team
**Next Review:** 2026-02-30
