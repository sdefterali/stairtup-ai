# STAIRTUP V2.0 - SuperAdmin Panel Specifications

## Overview

The SuperAdmin panel provides platform-level control over AI configuration, user management, module toggling, and analytics. Only users with `role: "superadmin"` can access this panel.

**Route**: `/admin/super`

---

## Access Control

```
SuperAdmin access check:
1. User must be authenticated
2. User document must have role == "superadmin"
3. Route guard redirects unauthorized users to dashboard
4. Cloud Functions verify superadmin role for all admin API calls
```

### Setting the First SuperAdmin

On fresh deployment, the first user must be manually promoted:

```bash
# Using Firebase Admin SDK or Firestore Console
# Set /users/{firstUserId}.role = "superadmin"
```

After that, the superadmin can promote others from the panel.

---

## Panel Sections

### 1. AI Brains Configuration

**Route**: `/admin/super/ai-brains`

Manage AI providers, models, and per-module configurations.

#### Provider Management

```
┌─────────────────────────────────────────────────────┐
│ AI Providers                                         │
│                                                      │
│ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ │
│ │ OpenAI       │ │ Anthropic    │ │ Gemini       │ │
│ │ ✅ Enabled    │ │ ✅ Enabled    │ │ ✅ Enabled    │ │
│ │ 4 models     │ │ 2 models     │ │ 2 models     │ │
│ │ [Configure]  │ │ [Configure]  │ │ [Configure]  │ │
│ └──────────────┘ └──────────────┘ └──────────────┘ │
│                                                      │
│ ┌──────────────┐                                    │
│ │ Groq         │                                    │
│ │ ✅ Enabled    │                                    │
│ │ 2 models     │                                    │
│ │ [Configure]  │                                    │
│ └──────────────┘                                    │
└─────────────────────────────────────────────────────┘
```

**Provider Configuration Form:**
- API Key (masked input, encrypted in Firestore)
- Enabled toggle
- Available models (checkboxes)
- Default model (dropdown)
- Test connection button

#### Module AI Assignments

```
┌─────────────────────────────────────────────────────┐
│ Module AI Assignments                                │
│                                                      │
│ Module          │ Provider  │ Model        │ Temp   │
│ ────────────────┼───────────┼──────────────┼────────│
│ Idea Forge      │ OpenAI    │ gpt-4o       │ 0.7   │
│ Growth Engine   │ OpenAI    │ gpt-4o-mini  │ 0.7   │
│ Business Sim    │ Gemini    │ gemini-flash │ 0.5   │
│ Pitch Deck      │ Anthropic │ claude-sonnet│ 0.7   │
│ Mentor (Spark)  │ Anthropic │ claude-sonnet│ 0.8   │
│ Tools           │ Groq      │ llama-3.3    │ 0.7   │
│                                                      │
│ [Edit] opens modal with:                             │
│ - Provider dropdown                                  │
│ - Model dropdown (filtered by provider)              │
│ - Temperature slider (0.0 - 2.0)                     │
│ - Max tokens input                                   │
│ - System prompt textarea (with template variables)   │
│ - Response format toggle (text/json)                 │
│ - Test button (sends sample prompt)                  │
└─────────────────────────────────────────────────────┘
```

#### Spark Persona Editor

```
┌─────────────────────────────────────────────────────┐
│ Spark Persona                                        │
│                                                      │
│ Name:        [Spark                            ]     │
│                                                      │
│ Personality: [Encouraging but honest, concise, ]     │
│              [action-oriented startup mentor    ]     │
│                                                      │
│ System Prompt:                                       │
│ ┌───────────────────────────────────────────────┐   │
│ │ You are {name}, an AI startup mentor on the   │   │
│ │ Stairtup platform.                            │   │
│ │                                               │   │
│ │ Available variables:                          │   │
│ │ {projectName}, {projectStage}, {progress},    │   │
│ │ {currentModule}, {moduleData}                 │   │
│ └───────────────────────────────────────────────┘   │
│                                                      │
│ Greeting:    [Hey there! I'm Spark, your AI    ]     │
│              [startup mentor. Ready to build?   ]     │
│                                                      │
│ [Save Changes]  [Reset to Default]                   │
└─────────────────────────────────────────────────────┘
```

---

### 2. User Management

**Route**: `/admin/super/users`

View, search, and manage platform users.

```
┌─────────────────────────────────────────────────────┐
│ Users (47 total)                [Search...] [Filter] │
│                                                      │
│ Name           │ Email          │ Role    │ Projects │
│ ────────────────┼────────────────┼─────────┼──────── │
│ Ash Cyprian    │ ash@...        │ super   │ 3       │
│ Jane Doe       │ jane@...       │ user    │ 1       │
│ John Smith     │ john@...       │ admin   │ 2       │
│                                                      │
│ Pagination: [< 1 2 3 >]                             │
│                                                      │
│ Clicking a user opens detail panel:                  │
│ - Full profile info                                  │
│ - Role dropdown (user/admin/superadmin)              │
│ - Projects list                                      │
│ - Last active date                                   │
│ - AI usage stats                                     │
│ - [Disable Account] [Delete Account]                 │
└─────────────────────────────────────────────────────┘
```

---

### 3. Platform Analytics

**Route**: `/admin/super/analytics`

Overview of platform usage and health.

```
┌─────────────────────────────────────────────────────┐
│ Platform Analytics          [Day] [Week] [Month]     │
│                                                      │
│ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌─────────┐│
│ │ 47       │ │ 82       │ │ 1,240    │ │ 98%     ││
│ │ Users    │ │ Projects │ │ AI Calls │ │ Uptime  ││
│ │ +5 ↑     │ │ +12 ↑    │ │ +340 ↑   │ │         ││
│ └──────────┘ └──────────┘ └──────────┘ └─────────┘│
│                                                      │
│ ┌───────────────────────────────────────────────┐   │
│ │ AI Usage Over Time (line chart)               │   │
│ │ ▁▂▃▅▆▇█▇▆▅▃▂▁                               │   │
│ └───────────────────────────────────────────────┘   │
│                                                      │
│ ┌───────────────────────────────────────────────┐   │
│ │ Module Usage (bar chart)                      │   │
│ │ Idea Forge:     ██████████████ 65%            │   │
│ │ Mentor Chat:    ████████████ 55%              │   │
│ │ Dashboard:      ██████████ 48%                │   │
│ │ Tools:          ████ 18%                      │   │
│ └───────────────────────────────────────────────┘   │
│                                                      │
│ Token Usage:                                         │
│ - Today: 12,450 tokens ($0.02)                      │
│ - This month: 342,100 tokens ($0.51)                │
│ - Provider breakdown: OpenAI 60%, Anthropic 30%...  │
└─────────────────────────────────────────────────────┘
```

---

### 4. Module Management

**Route**: `/admin/super/modules`

Enable/disable modules platform-wide.

```
┌─────────────────────────────────────────────────────┐
│ Module Management                                    │
│                                                      │
│ Module            │ Status    │ Phase │ Users │ Act. │
│ ──────────────────┼───────────┼───────┼───────┼──────│
│ Dashboard         │ ✅ Active  │ -     │ 47    │ [·] │
│ Idea Forge        │ ✅ Active  │ 1     │ 35    │ [·] │
│ Mentor (Spark)    │ ✅ Active  │ -     │ 28    │ [·] │
│ Growth Engine     │ 🔒 Locked │ 2     │ 0     │ [·] │
│ Business Sim      │ 🔒 Locked │ 3     │ 0     │ [·] │
│ Pitch Deck        │ 🔒 Locked │ 4     │ 0     │ [·] │
│ Investor Hub      │ 🔒 Locked │ -     │ 0     │ [·] │
│ Legal             │ 🔒 Locked │ -     │ 0     │ [·] │
│ Team              │ 🔒 Locked │ -     │ 0     │ [·] │
│ Tools             │ 🔒 Locked │ -     │ 0     │ [·] │
│                                                      │
│ [·] = Toggle switch (enable/disable)                 │
│                                                      │
│ Feature Flags:                                       │
│ ☑ Dark mode                                         │
│ ☑ Onboarding flow                                   │
│ ☐ Beta features                                     │
│ ☐ Maintenance mode                                  │
└─────────────────────────────────────────────────────┘
```

---

## Startup Admin Panel

**Route**: `/admin/startup`
**Access**: Project owner

A lighter admin panel for per-project settings.

### Settings (`/admin/startup/settings`)

- Project name, description, category
- Currency and region preferences
- Industry selection
- Logo upload
- Delete project (with confirmation)

### Members (`/admin/startup/members`)

- Invite team members (email)
- Set member roles (editor/viewer)
- Remove members
- (Post-MVP: Transfer ownership)

---

## Security Considerations

1. **API Keys**: Encrypted at rest in Firestore, never sent to client
2. **Role checks**: Both client-side (route guards) and server-side (Cloud Functions)
3. **Audit log**: All admin actions logged with timestamp and actor
4. **Rate limiting**: Admin functions rate-limited to prevent abuse
5. **Two-factor**: Optional 2FA for superadmin accounts (post-MVP)
