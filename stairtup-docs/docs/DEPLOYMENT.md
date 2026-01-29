# STAIRTUP V2.0 - GCP/Firebase Deployment Guide

## Overview

Stairtup runs entirely on Google Cloud Platform via Firebase services. This guide covers environment setup, deployment procedures, and security configuration.

---

## Firebase Project Setup

### 1. Create Firebase Projects

Create two Firebase projects:

| Environment | Project ID | Purpose |
|-------------|-----------|---------|
| Staging | `stairtup-staging` | Testing and QA |
| Production | `stairtup-prod` | Live application |

### 2. Enable Firebase Services

For each project, enable:

- **Authentication** - Email/Password + Google sign-in
- **Cloud Firestore** - Database (start in production mode)
- **Cloud Functions** - Backend (Blaze plan required)
- **Firebase Storage** - File uploads
- **Firebase Hosting** - Frontend deployment

### 3. Install Firebase CLI

```bash
npm install -g firebase-tools
firebase login
firebase init
```

Select: Firestore, Functions, Hosting, Storage, Emulators

---

## Environment Configuration

### `.env` Files

```
# .env.development (local)
VITE_FIREBASE_API_KEY=dev-api-key
VITE_FIREBASE_AUTH_DOMAIN=stairtup-staging.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=stairtup-staging
VITE_FIREBASE_STORAGE_BUCKET=stairtup-staging.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
VITE_USE_EMULATORS=true

# .env.staging
VITE_FIREBASE_API_KEY=staging-api-key
VITE_FIREBASE_AUTH_DOMAIN=stairtup-staging.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=stairtup-staging
VITE_FIREBASE_STORAGE_BUCKET=stairtup-staging.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
VITE_USE_EMULATORS=false

# .env.production
VITE_FIREBASE_API_KEY=prod-api-key
VITE_FIREBASE_AUTH_DOMAIN=stairtup-prod.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=stairtup-prod
VITE_FIREBASE_STORAGE_BUCKET=stairtup-prod.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=987654321
VITE_FIREBASE_APP_ID=1:987654321:web:xyz789
VITE_USE_EMULATORS=false
```

### Cloud Functions Environment

```bash
# Set secrets for Cloud Functions (production)
firebase functions:secrets:set OPENAI_API_KEY
firebase functions:secrets:set ANTHROPIC_API_KEY
firebase functions:secrets:set GEMINI_API_KEY
firebase functions:secrets:set GROQ_API_KEY
```

---

## Firebase Configuration Files

### `firebase.json`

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
      },
      {
        "source": "**/*.@(png|jpg|jpeg|gif|svg|ico|webp)",
        "headers": [
          { "key": "Cache-Control", "value": "public, max-age=86400" }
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
    "runtime": "nodejs18"
  },
  "storage": {
    "rules": "storage.rules"
  },
  "emulators": {
    "auth": { "port": 9099 },
    "functions": { "port": 5001 },
    "firestore": { "port": 8080 },
    "hosting": { "port": 5000 },
    "storage": { "port": 9199 },
    "ui": { "enabled": true, "port": 4000 }
  }
}
```

### `firestore.rules`

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Helper functions
    function isAuthenticated() {
      return request.auth != null;
    }

    function isOwner(userId) {
      return request.auth.uid == userId;
    }

    function isSuperAdmin() {
      return isAuthenticated() &&
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'superadmin';
    }

    function isProjectOwner(projectId) {
      return isAuthenticated() &&
        get(/databases/$(database)/documents/projects/$(projectId)).data.userId == request.auth.uid;
    }

    function isProjectMember(projectId) {
      let project = get(/databases/$(database)/documents/projects/$(projectId));
      return isAuthenticated() && (
        project.data.userId == request.auth.uid ||
        request.auth.uid in project.data.members.map(m => m.userId)
      );
    }

    // Users collection
    match /users/{userId} {
      allow read: if isOwner(userId) || isSuperAdmin();
      allow create: if isOwner(userId);
      allow update: if isOwner(userId);
      allow delete: if false;  // Users cannot delete themselves
    }

    // Projects collection
    match /projects/{projectId} {
      allow read: if isProjectOwner(projectId) || isSuperAdmin();
      allow create: if isAuthenticated() && request.resource.data.userId == request.auth.uid;
      allow update: if isProjectOwner(projectId);
      allow delete: if isProjectOwner(projectId);

      // Module data (sub-collection)
      match /modules/{moduleId} {
        allow read: if isProjectOwner(projectId) || isSuperAdmin();
        allow write: if isProjectOwner(projectId);
      }

      // Conversations (sub-collection)
      match /conversations/{conversationId} {
        allow read: if isProjectOwner(projectId) || isSuperAdmin();
        allow write: if isProjectOwner(projectId);
      }
    }

    // Admin collection - superadmin only
    match /admin/{document=**} {
      allow read: if isSuperAdmin();
      allow write: if isSuperAdmin();
    }

    // Analytics collection - superadmin only
    match /analytics/{document=**} {
      allow read: if isSuperAdmin();
      allow write: if false;  // Only Cloud Functions write analytics
    }
  }
}
```

### `firestore.indexes.json`

```json
{
  "indexes": [
    {
      "collectionGroup": "projects",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "userId", "order": "ASCENDING" },
        { "fieldPath": "createdAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "projects",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "userId", "order": "ASCENDING" },
        { "fieldPath": "updatedAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "conversations",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "type", "order": "ASCENDING" },
        { "fieldPath": "updatedAt", "order": "DESCENDING" }
      ]
    }
  ],
  "fieldOverrides": []
}
```

### `storage.rules`

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // User uploads (avatars, logos)
    match /users/{userId}/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == userId
                   && request.resource.size < 5 * 1024 * 1024  // 5MB limit
                   && request.resource.contentType.matches('image/.*');
    }

    // Project files (exports, uploads)
    match /projects/{projectId}/{allPaths=**} {
      allow read: if request.auth != null;  // TODO: check project membership
      allow write: if request.auth != null
                   && request.resource.size < 10 * 1024 * 1024;  // 10MB limit
    }

    // Exports (temporary, generated by Cloud Functions)
    match /exports/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if false;  // Only Cloud Functions write exports
    }
  }
}
```

---

## Deployment Commands

### Local Development

```bash
# Start Firebase emulators
firebase emulators:start

# Start Vite dev server (in another terminal)
npm run dev
```

### Deploy to Staging

```bash
# Build frontend
npm run build

# Deploy everything to staging
firebase use stairtup-staging
firebase deploy

# Deploy specific services
firebase deploy --only hosting
firebase deploy --only functions
firebase deploy --only firestore:rules
firebase deploy --only storage
```

### Deploy to Production

```bash
# Build frontend (production)
npm run build

# Deploy to production
firebase use stairtup-prod
firebase deploy
```

---

## GitHub Actions CI/CD

### `.github/workflows/deploy.yml`

```yaml
name: Deploy to Firebase

on:
  push:
    branches:
      - main        # Deploy to production
      - staging     # Deploy to staging

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Install function dependencies
        run: cd functions && npm ci

      - name: Run tests
        run: npm test

      - name: Build
        run: npm run build
        env:
          VITE_FIREBASE_API_KEY: ${{ secrets.FIREBASE_API_KEY }}
          VITE_FIREBASE_AUTH_DOMAIN: ${{ secrets.FIREBASE_AUTH_DOMAIN }}
          VITE_FIREBASE_PROJECT_ID: ${{ secrets.FIREBASE_PROJECT_ID }}
          VITE_FIREBASE_STORAGE_BUCKET: ${{ secrets.FIREBASE_STORAGE_BUCKET }}
          VITE_FIREBASE_MESSAGING_SENDER_ID: ${{ secrets.FIREBASE_MESSAGING_SENDER_ID }}
          VITE_FIREBASE_APP_ID: ${{ secrets.FIREBASE_APP_ID }}

      - name: Deploy to Firebase (staging)
        if: github.ref == 'refs/heads/staging'
        uses: FirebaseExtended/action-hosting-deploy@v0
        with:
          repoToken: ${{ secrets.GITHUB_TOKEN }}
          firebaseServiceAccount: ${{ secrets.FIREBASE_SERVICE_ACCOUNT_STAGING }}
          projectId: stairtup-staging

      - name: Deploy to Firebase (production)
        if: github.ref == 'refs/heads/main'
        uses: FirebaseExtended/action-hosting-deploy@v0
        with:
          repoToken: ${{ secrets.GITHUB_TOKEN }}
          firebaseServiceAccount: ${{ secrets.FIREBASE_SERVICE_ACCOUNT_PROD }}
          projectId: stairtup-prod
          channelId: live
```

---

## Custom Domain Setup

1. Go to Firebase Console > Hosting > Custom domain
2. Add domain (e.g., `app.stairtup.co`)
3. Add DNS records (A records) as provided by Firebase
4. Wait for SSL provisioning (can take up to 24h)

---

## Monitoring & Alerts

- **Firebase Console** - Real-time usage dashboard
- **Google Cloud Console** - Function logs, error reporting
- **Firebase Performance** - Web vitals monitoring (optional)
- **Firebase Crashlytics** - Error tracking (optional, for future mobile)

### Key Metrics to Monitor

| Metric | Alert Threshold |
|--------|----------------|
| Cloud Function errors | > 5% error rate |
| Firestore reads/day | > 40k (approaching free tier limit) |
| Function execution time | > 10s average |
| Auth failures | > 20/hour |
| Storage usage | > 4GB (approaching free tier limit) |

---

## Backup Strategy

- Firestore: Enable automatic daily backups via GCP Console
- Storage: Firebase Storage has built-in redundancy
- Code: GitHub repository (source of truth)
- Configuration: Admin config exported weekly (manual or scheduled function)
