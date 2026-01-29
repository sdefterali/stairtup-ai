# AI Debugger 🧠

## Genel Bakış

AI Debugger, geliştirme sürecinde AI brain'leri test etmek için oluşturulmuş bir debug konsoludur. Kullanıcının doldurduğu bilgilerin AI'ya nasıl gönderildiğini, AI'dan ne cevap alındığını ve tüm request/response detaylarını gösterir.

**Kategori:** Development Tool 🛠️
**Kullanım:** Sadece Admin/Superadmin
**Durum:** ✅ Active (Development)

---

## Özellikler

### Core Features
- ✅ Real-time AI request/response logging
- ✅ Admin-only visibility (role-based access)
- ✅ Draggable floating panel (istediğin yere taşı)
- ✅ Accordion-style log expansion
- ✅ Token usage tracking (cost analysis)
- ✅ Error handling & logging
- ✅ Last 50 logs retention
- ✅ Response time tracking (ms)
- ✅ Model/config info display
- ✅ Clear logs functionality

### Display Components
1. **Floating Button** - Sağ alt köşede sabit buton (her zaman görünür)
2. **Debug Panel** - Açılır/kapanır konsol (600px width, 80vh max height)
3. **Log Items** - Her AI çağrısı için expandable card

---

## Teknik Detaylar

### Architecture

```
┌─────────────────────────────────────────────────────┐
│                   AI Engine                         │
│              (callAI function)                      │
└──────────────────┬──────────────────────────────────┘
                   │
                   │ Log to debugStore
                   ▼
┌─────────────────────────────────────────────────────┐
│              AI Debug Store                         │
│          (Zustand + Local State)                    │
│                                                      │
│  - logs: AIDebugLog[]                               │
│  - isEnabled: boolean                               │
│  - addLog()                                         │
│  - clearLogs()                                      │
└──────────────────┬──────────────────────────────────┘
                   │
                   │ Consume logs
                   ▼
┌─────────────────────────────────────────────────────┐
│            AIDebugPanel.tsx                         │
│        (Floating UI Component)                      │
│                                                      │
│  - Admin-only rendering                             │
│  - Draggable position                               │
│  - Log expansion UI                                 │
└─────────────────────────────────────────────────────┘
```

### File Structure

```
src/
├── core/
│   └── ai-engine/
│       ├── engine.ts                 # AI calls + debug logging
│       ├── debugStore.ts             # Log storage (Zustand)
│       └── types.ts                  # AI types
└── shared/
    └── layout/
        ├── AIDebugPanel.tsx          # Debug UI component
        └── MainLayout.tsx            # Panel mounting point
```

---

## Implementation Details

### 1. Debug Store (`debugStore.ts`)

```typescript
export interface AIDebugLog {
  id: string
  timestamp: Date
  moduleId: string                    // idea-forge, mentor, etc.
  action: 'chat' | 'analyze' | 'generate' | 'suggest'
  request: {
    prompt: string                    // User prompt
    systemPrompt?: string             // System instructions
    context?: Record<string, unknown> // Additional context
    config?: {
      model?: string
      temperature?: number
      maxTokens?: number
      responseFormat?: string
    }
  }
  response: {
    content: string                   // AI response
    usage?: {
      promptTokens: number
      completionTokens: number
      totalTokens: number
    }
    model?: string
    finishReason?: string
  }
  duration: number                    // ms
  success: boolean
  error?: string
}

interface AIDebugState {
  logs: AIDebugLog[]                  // Last 50 logs
  isEnabled: boolean                  // Toggle logging
  addLog: (log) => void
  clearLogs: () => void
  toggleEnabled: () => void
}
```

**Key Points:**
- Stores last 50 logs (performance optimization)
- Each log has unique ID (timestamp + random)
- Tracks both successful and failed AI calls
- Token usage for cost analysis

---

### 2. AI Engine Integration (`engine.ts`)

```typescript
export async function callAI(params: AIRequestParams): Promise<AIResponse> {
  const startTime = Date.now()
  const fn = ACTION_MAP[params.action]

  try {
    const result = await fn(params)
    const duration = Date.now() - startTime

    // Debug logging (admin only, checked in UI)
    if (useAIDebugStore.getState().isEnabled) {
      useAIDebugStore.getState().addLog({
        moduleId: params.moduleId,
        action: params.action,
        request: {
          prompt: params.messages[params.messages.length - 1]?.content || '',
          systemPrompt: params.messages[0]?.role === 'system' ? params.messages[0].content : undefined,
          context: params.context,
          config: { /* model, temperature, maxTokens, responseFormat */ }
        },
        response: {
          content: result.data.content,
          usage: result.data.usage,
          model: result.data.model,
          finishReason: result.data.finishReason,
        },
        duration,
        success: true,
      })
    }

    return result.data
  } catch (error) {
    // Log errors too
    if (useAIDebugStore.getState().isEnabled) {
      useAIDebugStore.getState().addLog({
        /* ... */
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      })
    }
    throw error
  }
}
```

**Logging Points:**
- ✅ Before AI call (request logged)
- ✅ After AI call (response + duration logged)
- ✅ On error (error message logged)

---

### 3. Debug Panel UI (`AIDebugPanel.tsx`)

#### Component Structure

```tsx
<AIDebugPanel>
  {/* Floating Button (always visible) */}
  <button onClick={togglePanel}>
    🧠 AI Debug ({logs.length})
  </button>

  {/* Debug Panel (conditionally rendered) */}
  {isOpen && (
    <DraggablePanel>
      {/* Header */}
      <Header>
        <Title>🧠 AI Debug Console</Title>
        <Actions>
          <ClearButton />
          <CloseButton />
        </Actions>
      </Header>

      {/* Logs */}
      <LogList>
        {logs.map(log => (
          <LogItem>
            {/* Summary */}
            <LogHeader onClick={toggleExpand}>
              ✓/✗ action • moduleId • duration • timestamp
            </LogHeader>

            {/* Details (expanded) */}
            {isExpanded && (
              <LogDetails>
                <Request>
                  System Prompt: {...}
                  User Prompt: {...}
                  Context: {...}
                  Config: model, temp, maxTokens
                </Request>
                <Response>
                  Content: {...}
                  Usage: promptTokens, completionTokens, totalTokens
                </Response>
              </LogDetails>
            )}
          </LogItem>
        ))}
      </LogList>
    </DraggablePanel>
  )}
</AIDebugPanel>
```

#### Styling

**Colors:**
- 🟡 Request section: `text-yellow-400`
- 🟢 Response section: `text-green-400`
- 🔴 Error: `text-red-400`
- 🟣 Action/Module: `text-purple-400` / `text-blue-400`

**Layout:**
- Fixed position: `bottom-4 right-4`
- Panel width: `600px`
- Max height: `80vh`
- Background: `bg-slate-900`
- Border: `border-slate-700`

---

### 4. Admin Access Control (`MainLayout.tsx`)

```tsx
import { useAuth } from '@/core/auth/useAuth'
import AIDebugPanel from './AIDebugPanel'

export default function MainLayout() {
  const { isAdmin } = useAuth()

  return (
    <div>
      {/* ... other layout components ... */}

      {/* AI Debug Panel (admin only) */}
      {isAdmin && <AIDebugPanel />}
    </div>
  )
}
```

**Access Rules:**
- ✅ `role: 'admin'` → Can see panel
- ✅ `role: 'superadmin'` → Can see panel
- ❌ `role: 'user'` → Hidden
- ❌ Unauthenticated → Hidden

---

## Usage Guide

### 1. Admin Login

```bash
# Login with admin or superadmin account
# Panel will appear in bottom-right corner
```

### 2. Trigger AI Actions

Debugger tracks ALL AI calls across the platform:

**Onboarding:**
- Complete onboarding → Fast Insight triggers
- Log shows: problem, solution, audience, valueProp → score + observations

**Idea Forge:**
- Click "Deep Analyze" → Deep Analysis triggers
- Log shows: comprehensive analysis prompt → JSON with scores/strengths/weaknesses

**Mentor Chat:**
- Chat with Spark → Chat action triggers
- Log shows: conversation context + user message → AI response

**Market Intel:**
- Generate competitors → Generate action triggers
- Log shows: industry/problem/solution → competitor list

**Validation:**
- Generate interview scripts → Generate action triggers
- Log shows: target audience + goals → interview questions

### 3. View Debug Panel

**Open Panel:**
- Click "🧠 AI Debug (N)" button in bottom-right

**Navigate Logs:**
- Each log shows: ✓/✗ status, action, module, duration, timestamp
- Click log header to expand/collapse details

**View Details:**
- **REQUEST section:**
  - System Prompt (AI instructions)
  - User Prompt (actual data)
  - Context (additional parameters)
  - Config (model, temperature, maxTokens)

- **RESPONSE section:**
  - Content (AI output)
  - Usage (token counts)
  - Model (actual model used)
  - Finish reason (stop, length, etc.)

**Clear Logs:**
- Click "Clear" button in panel header

**Close Panel:**
- Click "×" button in panel header

### 4. Drag to Reposition

- Click and drag panel header to move panel
- Position persists during session
- Resets to bottom-right on page refresh

---

## Test Scenarios

### Test 1: Fast Insight (Onboarding)

```
1. Admin login
2. Start fresh onboarding
3. Complete all 10 questions:
   - Problem: "Students struggle to find affordable tutoring..."
   - Solution: "AI-powered tutoring platform..."
   - Audience: "High school students (14-18)..."
   - Value Prop: "Affordable AI tutor 24/7..."
4. Click "Let's Start!"
5. Navigate to dashboard
6. Debug panel shows "(1)" log count
7. Open panel
8. Expand log:

   REQUEST:
   User Prompt:
   Quickly analyze this startup idea and return JSON:
   Problem: Students struggle...
   Solution: AI-powered tutoring...
   Target Audience: High school students...
   Value Prop: Affordable AI tutor...

   Return this exact JSON structure:
   { "score": <0-100>, "observations": [...] }

   Config: gpt-4o-mini, temp: 0.5, maxTokens: 200

   RESPONSE:
   {"score": 75, "observations": [
     "Strong problem definition with clear target audience",
     "Large addressable market in education sector"
   ]}

   Usage: In: 580  Out: 93  Total: 673 tokens
   Duration: 3200ms
```

**Expected Cost:** ~$0.00014 per request

---

### Test 2: Deep Analysis (Idea Forge)

```
1. Navigate to /build/idea-forge/core-profile
2. Click "Deep Analyze" button
3. Wait 8-12 seconds
4. Debug panel shows "(2)" log count
5. Expand new log:

   REQUEST:
   User Prompt:
   Analyze this startup idea and return a JSON response:
   Problem: ...
   Solution: ...
   Target Audience: ...
   Value Proposition: ...

   Return JSON with this exact structure:
   {
     "overallScore": <0-100>,
     "scores": { problemClarity, solutionViability, ... },
     "strengths": [...],
     "weaknesses": [...],
     "suggestions": [...]
   }

   Config: gpt-4o-mini, temp: 0.5, maxTokens: 1000

   RESPONSE:
   {
     "overallScore": 78,
     "scores": {
       "problemClarity": 85,
       "solutionViability": 75,
       ...
     },
     "strengths": [
       "Clear problem definition",
       "Large addressable market",
       "Cost-effective solution"
     ],
     "weaknesses": [
       "High competition from Khan Academy",
       "Technical complexity of adaptive AI"
     ],
     "suggestions": [
       "Start with test prep niche",
       "Build MVP with one subject",
       "Interview 20 students"
     ]
   }

   Usage: In: 1050  Out: 400  Total: 1450 tokens
   Duration: 8500ms
```

**Expected Cost:** ~$0.0004 per request

---

### Test 3: Chat (Spark Mentor)

```
1. Open Spark chat widget
2. Ask: "What should I focus on first?"
3. Debug panel shows "(3)" log count
4. Expand chat log:

   REQUEST:
   System Prompt:
   You are Spark, an AI mentor helping founders build successful startups...

   User Prompt:
   What should I focus on first?

   Context:
   {
     "projectId": "proj_123",
     "moduleId": "mentor",
     "conversationId": "conv_456",
     "userProfile": { ... },
     "projectData": { ... }
   }

   Config: gpt-4o-mini, temp: 0.7, maxTokens: 2000

   RESPONSE:
   Great question! Based on your current stage (idea validation),
   I recommend focusing on:

   1. Customer Interviews (Validation module)
      - Target: 15-20 interviews in 2 weeks
      - Goal: Validate problem-solution fit

   2. Core Profile Refinement (Idea Forge)
      - Sharpen your value proposition
      - Identify 1-2 key differentiators

   3. Build Simple Landing Page
      - Collect early interest
      - Test messaging

   Let's start with customer interviews. Want help creating
   an interview script?

   Usage: In: 850  Out: 180  Total: 1030 tokens
   Duration: 2100ms
```

---

### Test 4: Error Handling

```
1. Simulate network timeout (throttle to Offline in DevTools)
2. Trigger AI action (e.g., Deep Analyze)
3. Debug panel shows error log:

   ✗ analyze • idea-forge • 8000ms

   REQUEST:
   (same as above)

   RESPONSE:
   Error: Network timeout after 8000ms

   Duration: 8000ms
```

---

## Performance Considerations

### Memory Management
- **Last 50 logs:** Automatically truncates older logs
- **No localStorage:** Logs cleared on page refresh
- **Lazy rendering:** Only expanded logs render full details

### Impact on App Performance
- **Minimal overhead:** Logging adds ~1-2ms per AI call
- **No blocking:** Logs added asynchronously
- **Admin-only:** Zero impact for regular users

### Token Tracking
All token counts are logged for cost analysis:
```
Fast Insight:   ~673 tokens  × $0.000213/1K = $0.00014
Deep Analysis: ~1450 tokens  × $0.000275/1K = $0.00040
Chat:          ~1030 tokens  × $0.000242/1K = $0.00025
```

---

## Future Enhancements

### Planned Features
- [ ] Export logs to JSON/CSV
- [ ] Filter logs by module/action
- [ ] Search logs by prompt content
- [ ] Cost calculator (total tokens → total cost)
- [ ] Real-time streaming indicator
- [ ] Logs persistence (optional localStorage)
- [ ] Copy prompt/response buttons
- [ ] Syntax highlighting for JSON responses
- [ ] Diff view (compare requests)
- [ ] Performance graphs (response time over time)

### Configuration Options
- [ ] Toggle debug mode per module
- [ ] Adjust max log retention (50 → custom)
- [ ] Choose which fields to log
- [ ] Enable/disable for specific users

---

## Troubleshooting

### Problem: Panel not visible
**Solution:**
1. Check user role: `useAuth().isAdmin` should be `true`
2. Verify in Firestore: `/users/{uid}` → `role: 'admin'` or `'superadmin'`
3. Refresh page after role change

### Problem: No logs appearing
**Solution:**
1. Check `useAIDebugStore.getState().isEnabled === true`
2. Verify AI calls are actually happening (check network tab)
3. Check console for errors in `callAI` function

### Problem: Logs cleared unexpectedly
**Solution:**
- Logs are not persisted (by design)
- Page refresh clears all logs
- Use "Export logs" feature (future) if persistence needed

### Problem: Panel overlaps with chat widget
**Solution:**
- Drag panel to different position
- Chat widget is bottom-right, panel defaults to same
- Move panel to bottom-left or top-right

---

## Development Notes

### Adding New AI Action Types

```typescript
// 1. Update types
type AIAction = 'chat' | 'analyze' | 'generate' | 'suggest' | 'YOUR_NEW_ACTION'

// 2. Update engine.ts
const aiYourActionFn = httpsCallable<AIRequestParams, AIResponse>(functions, 'aiYourAction')
const ACTION_MAP = {
  // ... existing
  yourAction: aiYourActionFn,
}

// 3. Logging works automatically
```

### Custom Log Fields

```typescript
// Add to AIDebugLog interface
export interface AIDebugLog {
  // ... existing fields
  customField?: string // Your custom data
}

// Add when logging
useAIDebugStore.getState().addLog({
  // ... existing
  customField: 'your data',
})
```

---

## Security Considerations

### Data Privacy
- ✅ Admin-only access (role-based)
- ✅ No sensitive data exposure (prompts may contain user data)
- ✅ Logs not persisted (cleared on refresh)
- ⚠️ Be careful when sharing screenshots (may contain user data)

### Production Usage
- **Recommended:** Disable for production users
- **Alternative:** Add feature flag in platform config
- **Best practice:** Use only in staging/dev environments

```typescript
// Disable in production
const isEnabled = process.env.NODE_ENV === 'development'

export const useAIDebugStore = create<AIDebugState>((set) => ({
  isEnabled,
  // ...
}))
```

---

## Summary

### What It Does
✅ Logs all AI requests/responses in real-time
✅ Shows prompts, configs, tokens, and timings
✅ Admin-only visibility for security
✅ Draggable panel for flexible positioning
✅ Helps debug AI brain behavior
✅ Tracks costs via token usage

### What It Doesn't Do
❌ Persist logs across sessions
❌ Modify AI behavior
❌ Impact regular user experience
❌ Send data to external services

### When to Use
- 🛠️ Developing new AI brains
- 🧪 Testing prompt engineering
- 💰 Analyzing token usage/costs
- 🐛 Debugging AI failures
- 📊 Validating AI responses

---

**Status:** ✅ Active (Development)
**Last Updated:** 2026-01-29
**Version:** 1.0
**Maintainer:** Development Team
