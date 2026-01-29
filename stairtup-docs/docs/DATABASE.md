# STAIRTUP V2.0 - Firestore Database Schema

## Overview

Stairtup uses Cloud Firestore as its primary database. The schema is organized around users, projects, and module data with real-time listeners for live updates.

---

## Collection Structure

```
firestore/
├── users/                          # User profiles
├── projects/                       # Startup projects
│   └── {projectId}/
│       ├── modules/               # Module data per project
│       └── conversations/         # AI conversations per project
├── admin/                          # Platform configuration
│   ├── ai-config                  # AI provider settings
│   └── platform-config            # Feature flags & module settings
└── analytics/                      # Usage tracking (optional)
```

---

## Collections

### `/users/{userId}`

User profile and preferences. Created on first signup.

```typescript
interface User {
  // Identity
  email: string;
  displayName: string;
  photoURL: string | null;

  // Access
  role: 'user' | 'admin' | 'superadmin';

  // Timestamps
  createdAt: Timestamp;
  lastLoginAt: Timestamp;

  // Preferences
  preferences: {
    theme: 'light' | 'dark' | 'system';
    language: string;           // e.g., "en", "tr"
    notifications: {
      email: boolean;
      push: boolean;
      mentorNudges: boolean;
    };
  };

  // Stats
  totalProjects: number;
  activeProjectId: string | null;  // Currently selected project
}
```

**Indexes**: `role`, `email`, `createdAt`

---

### `/projects/{projectId}`

A startup project owned by a user. One user can have multiple projects.

```typescript
interface Project {
  // Ownership
  userId: string;               // Owner's user ID
  members: ProjectMember[];     // Team members (future)

  // Basic Info
  name: string;
  description: string;
  stage: 'idea' | 'validation' | 'building' | 'growth' | 'fundraising';
  category: string;             // e.g., "SaaS", "Marketplace", "AI/ML"
  logoURL: string | null;

  // Timestamps
  createdAt: Timestamp;
  updatedAt: Timestamp;

  // Progress
  progress: {
    overall: number;            // 0-100, calculated
    modules: {
      [moduleId: string]: number;  // 0-100 per module
    };
  };

  // Rewards
  rewards: {
    totalXP: number;
    level: number;
    levelName: string;          // e.g., "Builder"
    badges: Badge[];
    currentStreak: number;      // Consecutive days
    longestStreak: number;
    lastActiveDate: string;     // YYYY-MM-DD
  };

  // Configuration
  activeModules: string[];      // Which modules are activated
  settings: {
    currency: string;           // e.g., "USD", "TRY"
    industry: string;
    targetRegion: string;
  };
}

interface ProjectMember {
  userId: string;
  role: 'owner' | 'editor' | 'viewer';
  joinedAt: Timestamp;
}

interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  earnedAt: Timestamp;
}
```

**Indexes**: `userId`, `createdAt`, `stage`

---

### `/projects/{projectId}/modules/{moduleId}`

Module-specific data for a project. Each module stores its own data shape.

```typescript
interface ModuleDocument {
  moduleType: string;           // e.g., "idea-forge", "growth-engine"
  status: 'not_started' | 'in_progress' | 'completed';
  progress: number;             // 0-100

  // Module-specific data (varies by module type)
  data: Record<string, any>;

  // AI-generated analysis
  aiAnalysis: {
    lastAnalyzed: Timestamp;
    [key: string]: any;         // Module-specific AI outputs
  };

  // Timestamps
  createdAt: Timestamp;
  updatedAt: Timestamp;
  completedAt: Timestamp | null;
}
```

#### Idea Forge Module Data Shape

```typescript
// moduleId: "idea-forge"
interface IdeaForgeData {
  coreProfile: {
    problem: string;
    solution: string;
    targetAudience: string;
    valueProposition: string;
    category: string;
    tags: string[];
    completedFields: string[];
  };

  marketIntel: {
    tam: number | null;         // Total Addressable Market ($)
    sam: number | null;         // Serviceable Addressable Market ($)
    som: number | null;         // Serviceable Obtainable Market ($)
    competitors: Competitor[];
    trends: string[];
    sources: string[];
    completedSections: string[];
  };

  validation: {
    interviews: Interview[];
    surveyQuestions: string[];
    surveyResponses: number;
    validationScore: number | null;  // 0-100
    keyFindings: string[];
    completedSections: string[];
  };

  pivotLab: {
    pivots: Pivot[];
    currentStrategy: string;
    completedSections: string[];
  };
}

interface Competitor {
  name: string;
  description: string;
  website: string;
  strengths: string[];
  weaknesses: string[];
  differentiator: string;     // How we differ
}

interface Interview {
  id: string;
  contactName: string;
  date: Timestamp;
  notes: string;
  keyInsights: string[];
  sentiment: 'positive' | 'neutral' | 'negative';
}

interface Pivot {
  id: string;
  type: 'customer' | 'problem' | 'solution' | 'channel' | 'revenue';
  description: string;
  reason: string;
  date: Timestamp;
  accepted: boolean;
  beforeSnapshot: Record<string, any>;
  afterSnapshot: Record<string, any>;
}
```

#### Idea Forge AI Analysis Shape

```typescript
interface IdeaForgeAIAnalysis {
  ideaScore: number;            // 0-100
  marketScore: number;          // 0-100
  validationScore: number;      // 0-100
  overallReadiness: number;     // 0-100
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
  recommendations: string[];
  competitivePosition: string;
  lastAnalyzed: Timestamp;
}
```

---

### `/projects/{projectId}/conversations/{conversationId}`

Chat conversations with Spark or module assistants.

```typescript
interface Conversation {
  type: 'mentor' | 'module-assist';
  title: string;                // Auto-generated or user-set
  moduleContext: string | null;  // e.g., "idea-forge/core-profile"

  messages: Message[];

  createdAt: Timestamp;
  updatedAt: Timestamp;
  messageCount: number;
}

interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Timestamp;
  metadata?: {
    moduleAction?: string;     // If AI performed a module action
    sources?: string[];        // Data sources referenced
    tokenUsage?: {
      prompt: number;
      completion: number;
    };
  };
}
```

---

### `/admin/ai-config`

Platform-wide AI configuration. Only writable by superadmins.

```typescript
interface AIConfig {
  providers: {
    [providerId: string]: {
      apiKey: string;           // Encrypted
      enabled: boolean;
      models: string[];
      defaultModel: string;
    };
  };

  defaultProvider: string;
  defaultModel: string;

  moduleAssignments: {
    [moduleId: string]: {
      provider: string;
      model: string;
      temperature: number;
      maxTokens: number;
      systemPrompt: string;
      responseFormat: 'text' | 'json';
    };
  };

  sparkPersona: {
    name: string;               // "Spark"
    personality: string;        // Description of personality
    systemPrompt: string;       // Base system prompt
    greeting: string;           // First message to new users
  };

  limits: {
    dailyTokenLimit: number;
    monthlyTokenLimit: number;
    maxConversationLength: number;
  };
}
```

---

### `/admin/platform-config`

Platform-wide feature configuration.

```typescript
interface PlatformConfig {
  enabledModules: string[];     // e.g., ["idea-forge", "mentor", "dashboard"]

  featureFlags: {
    [flagName: string]: boolean;
  };

  progressWeights: {
    [moduleId: string]: number; // Weight as percentage (must sum to 100)
  };

  onboarding: {
    enabled: boolean;
    steps: string[];
  };

  maintenance: {
    enabled: boolean;
    message: string;
  };
}
```

---

## Security Rules Summary

```
users/{userId}:
  - Read/Write: only own document (auth.uid == userId)
  - Exception: superadmin can read all

projects/{projectId}:
  - Read/Write: project owner (resource.data.userId == auth.uid)
  - Read: project members
  - Exception: superadmin can read all

projects/{projectId}/modules/{moduleId}:
  - Inherits from parent project permissions

projects/{projectId}/conversations/{conversationId}:
  - Inherits from parent project permissions

admin/*:
  - Read: superadmin only
  - Write: superadmin only
```

See [DEPLOYMENT.md](./DEPLOYMENT.md) for full Firestore security rules.

---

## Indexes

Firestore composite indexes needed:

```
1. projects: userId ASC, createdAt DESC
2. projects: userId ASC, updatedAt DESC
3. conversations: projectId ASC, updatedAt DESC
4. conversations: projectId ASC, type ASC, updatedAt DESC
```

---

## Data Migration Strategy

- No migration needed for V2.0 (fresh start)
- V1.0 data can be exported and imported via admin tool (post-MVP)
- Schema versioning via `_schemaVersion` field on documents (if needed)
