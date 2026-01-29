# STAIRTUP V2.0 - Cloud Functions API Reference

## Overview

Backend logic runs on Firebase Cloud Functions (Node.js 18). Functions handle AI processing, auth triggers, and admin operations. All callable functions require Firebase Authentication.

---

## Function Types

| Type | Trigger | Use Case |
|------|---------|----------|
| `onCall` | Client SDK call | AI chat, analysis, CRUD operations |
| `onRequest` | HTTP request | Webhooks, public endpoints |
| `onDocumentCreated` | Firestore trigger | Auto-setup on document creation |
| `onAuthCreated` | Auth trigger | User profile creation |
| `onSchedule` | Cron schedule | Daily analytics, cleanup |

---

## AI Functions

### `ai-chat`

General-purpose AI chat (Spark Mentor and module assistants).

```typescript
// Callable function
Request: {
  projectId: string;
  conversationId: string;       // Existing or new
  moduleContext?: string;        // e.g., "idea-forge/core-profile"
  messages: {
    role: 'user';
    content: string;
  }[];
}

Response: {
  content: string;
  conversationId: string;
  usage: {
    promptTokens: number;
    completionTokens: number;
  };
}
```

### `ai-analyze`

Structured AI analysis for modules (returns JSON).

```typescript
Request: {
  projectId: string;
  moduleId: string;             // e.g., "idea-forge"
  action: string;               // e.g., "analyze-idea", "score-validation"
  data: Record<string, any>;    // Module-specific input data
}

Response: {
  analysis: Record<string, any>;  // Structured analysis result
  score?: number;                 // Overall score if applicable
  recommendations?: string[];
  usage: { promptTokens: number; completionTokens: number };
}
```

### `ai-generate`

Content generation (interview scripts, copy, suggestions).

```typescript
Request: {
  projectId: string;
  moduleId: string;
  action: string;               // e.g., "generate-interview-script", "generate-copy"
  parameters: Record<string, any>;
}

Response: {
  content: string | string[];   // Generated content
  metadata?: Record<string, any>;
  usage: { promptTokens: number; completionTokens: number };
}
```

### `ai-suggest`

Quick AI suggestions (next steps, improvements).

```typescript
Request: {
  projectId: string;
  moduleId?: string;
  context: string;              // What to suggest about
}

Response: {
  suggestions: {
    title: string;
    description: string;
    action?: string;            // Optional action to take
    priority: 'high' | 'medium' | 'low';
  }[];
}
```

---

## Auth Functions

### `onAuthUserCreated` (trigger)

Automatically creates user profile in Firestore when a new user signs up.

```typescript
// Triggered on: auth.user().onCreate()
Action:
  1. Create /users/{userId} document
  2. Set default preferences
  3. Set role to "user"
  4. Send welcome email (optional)
```

### `onAuthUserDeleted` (trigger)

Cleanup when a user is deleted.

```typescript
// Triggered on: auth.user().onDelete()
Action:
  1. Mark user document as deleted
  2. Archive projects (don't delete)
  3. Log deletion event
```

---

## Module Functions

### `module-updateProgress`

Recalculates module and project progress.

```typescript
Request: {
  projectId: string;
  moduleId: string;
}

Response: {
  moduleProgress: number;       // 0-100
  overallProgress: number;      // 0-100
  xpEarned: number;
  newBadges?: Badge[];
  levelUp?: { newLevel: number; newLevelName: string };
}
```

### `module-export`

Export module data as PDF/JSON.

```typescript
Request: {
  projectId: string;
  moduleId: string;
  format: 'pdf' | 'json' | 'markdown';
}

Response: {
  downloadURL: string;          // Firebase Storage URL
  expiresAt: Timestamp;
}
```

---

## Admin Functions

### `admin-setUserRole`

Set a user's role (superadmin only).

```typescript
Request: {
  targetUserId: string;
  role: 'user' | 'admin' | 'superadmin';
}

Response: {
  success: boolean;
}
```

### `admin-updateAIConfig`

Update AI provider configuration (superadmin only).

```typescript
Request: {
  config: Partial<AIConfig>;    // Partial update
}

Response: {
  success: boolean;
  updatedFields: string[];
}
```

### `admin-getAnalytics`

Platform analytics (superadmin only).

```typescript
Request: {
  period: 'day' | 'week' | 'month';
  metrics: string[];            // e.g., ["users", "projects", "ai-usage"]
}

Response: {
  metrics: {
    [metricName: string]: {
      current: number;
      previous: number;
      change: number;           // Percentage change
      dataPoints: { date: string; value: number }[];
    };
  };
}
```

### `admin-toggleModule`

Enable/disable a module platform-wide (superadmin only).

```typescript
Request: {
  moduleId: string;
  enabled: boolean;
}

Response: {
  success: boolean;
  enabledModules: string[];     // Updated list
}
```

---

## Scheduled Functions

### `daily-analytics` (cron: every 24h)

Aggregates daily platform analytics.

### `cleanup-expired` (cron: every 24h)

Removes expired export files from Firebase Storage.

### `streak-check` (cron: every 24h at midnight)

Checks and updates user streaks, sends nudge notifications for streak-at-risk users.

---

## Error Codes

| Code | HTTP | Description |
|------|------|-------------|
| `unauthenticated` | 401 | No valid Firebase auth token |
| `permission-denied` | 403 | Insufficient role permissions |
| `not-found` | 404 | Project or module not found |
| `invalid-argument` | 400 | Missing or invalid request parameters |
| `resource-exhausted` | 429 | AI token limit exceeded |
| `internal` | 500 | Server error (AI provider failure, etc.) |
| `unavailable` | 503 | AI provider temporarily unavailable |

---

## Rate Limits

| Function | Limit | Window |
|----------|-------|--------|
| `ai-chat` | 30 calls | per minute per user |
| `ai-analyze` | 10 calls | per minute per user |
| `ai-generate` | 20 calls | per minute per user |
| `ai-suggest` | 60 calls | per minute per user |
| Admin functions | 10 calls | per minute per admin |

---

## Local Development

Use Firebase Emulators for local development:

```bash
firebase emulators:start --only functions,firestore,auth
```

Functions run on `http://localhost:5001`.
Firestore UI at `http://localhost:4000`.
