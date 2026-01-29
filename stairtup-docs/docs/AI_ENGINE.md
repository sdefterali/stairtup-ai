# STAIRTUP V2.0 - AI Engine Design

## Overview

The AI Engine is the central intelligence layer of Stairtup. It provides a unified interface for all AI operations across the platform, supporting multiple providers and configurable per-module behavior.

---

## Architecture

```
┌──────────────────────────────────────────────────────────┐
│                     AI ENGINE                             │
│                                                           │
│  ┌─────────────┐    ┌──────────────┐    ┌─────────────┐ │
│  │   Request    │───▶│  Orchestrator │───▶│  Provider   │ │
│  │   Builder    │    │              │    │  Router     │ │
│  └─────────────┘    └──────┬───────┘    └──────┬──────┘ │
│                            │                    │        │
│                     ┌──────┴───────┐    ┌──────┴──────┐ │
│                     │   Context    │    │  Provider   │ │
│                     │   Assembler  │    │  Adapters   │ │
│                     └──────────────┘    └─────────────┘ │
│                                                           │
│  Providers:  ┌─────────┐ ┌──────────┐ ┌───────┐ ┌────┐ │
│              │ OpenAI  │ │Anthropic │ │Gemini │ │Groq│ │
│              └─────────┘ └──────────┘ └───────┘ └────┘ │
└──────────────────────────────────────────────────────────┘
```

---

## Request Flow

```
1. Module triggers AI request
   → e.g., "Analyze my problem statement"

2. Request Builder constructs payload
   → moduleId, action, userInput, projectContext

3. Context Assembler enriches request
   → Pulls relevant project data from Firestore
   → Adds system prompt for the module
   → Includes conversation history if chat-based

4. Provider Router selects AI provider
   → Reads module assignment from /admin/ai-config
   → Falls back to default provider if not configured

5. Provider Adapter calls external API
   → Formats request per provider's API spec
   → Handles auth, rate limits, retries

6. Response processed and stored
   → Structured response extracted
   → Stored in Firestore under module data
   → Returned to UI component
```

---

## Provider Adapters

Each provider implements a common interface:

```typescript
interface AIProvider {
  id: string;
  name: string;

  chat(params: ChatParams): Promise<ChatResponse>;
  complete(params: CompletionParams): Promise<CompletionResponse>;

  // Provider-specific capabilities
  supportsStreaming: boolean;
  supportsJSON: boolean;
  maxTokens: number;
}

interface ChatParams {
  messages: Message[];
  model: string;
  temperature?: number;
  maxTokens?: number;
  responseFormat?: 'text' | 'json';
  stream?: boolean;
}

interface ChatResponse {
  content: string;
  usage: { promptTokens: number; completionTokens: number; totalTokens: number };
  model: string;
  finishReason: string;
}
```

### Provider Details

| Provider | Models | Best For | Streaming |
|----------|--------|----------|-----------|
| OpenAI | gpt-4o, gpt-4o-mini, gpt-4.1, gpt-4.1-mini | General analysis, structured output | Yes |
| Anthropic | claude-sonnet-4-20250514, claude-3.5-haiku | Deep analysis, nuanced feedback | Yes |
| Gemini | gemini-2.0-flash, gemini-2.5-pro | Fast responses, multimodal | Yes |
| Groq | llama-3.3-70b, mixtral-8x7b | Ultra-fast inference, cost-effective | Yes |

---

## Module AI Configuration

Each module can have a specific AI configuration set from SuperAdmin:

```typescript
interface ModuleAIConfig {
  moduleId: string;
  provider: string;          // e.g., "openai"
  model: string;             // e.g., "gpt-4o"
  temperature: number;       // 0.0 - 2.0
  maxTokens: number;         // Response limit
  systemPrompt: string;      // Module-specific system prompt
  responseFormat: 'text' | 'json';
}
```

### Firestore Location
```
/admin/ai-config
{
  providers: {
    openai: {
      apiKey: "encrypted",
      enabled: true,
      models: ["gpt-4o", "gpt-4o-mini", "gpt-4.1", "gpt-4.1-mini"]
    },
    anthropic: {
      apiKey: "encrypted",
      enabled: true,
      models: ["claude-sonnet-4-20250514", "claude-3.5-haiku"]
    },
    gemini: {
      apiKey: "encrypted",
      enabled: true,
      models: ["gemini-2.0-flash", "gemini-2.5-pro"]
    },
    groq: {
      apiKey: "encrypted",
      enabled: true,
      models: ["llama-3.3-70b", "mixtral-8x7b"]
    }
  },
  defaultProvider: "openai",
  defaultModel: "gpt-4o-mini",
  moduleAssignments: {
    "idea-forge": {
      provider: "openai",
      model: "gpt-4o",
      temperature: 0.7,
      maxTokens: 2000,
      systemPrompt: "You are a startup advisor..."
    },
    "mentor": {
      provider: "anthropic",
      model: "claude-sonnet-4-20250514",
      temperature: 0.8,
      maxTokens: 4000,
      systemPrompt: "You are Spark, an AI startup mentor..."
    }
  }
}
```

---

## Spark AI Mentor

Spark is the platform's AI mentor -- an always-available guide that knows the founder's project context.

### Personality & Behavior
- **Name**: Spark
- **Role**: AI startup mentor and guide
- **Tone**: Encouraging but honest, concise, action-oriented
- **Capabilities**:
  - Answer startup questions in context
  - Suggest next steps based on progress
  - Analyze and improve module outputs
  - Provide industry insights
  - Challenge assumptions constructively

### Context Awareness
When a user chats with Spark, the engine automatically includes:
1. **Project context** - Name, description, stage, overall progress
2. **Current module** - Which module/page the user is on
3. **Module data** - Relevant data from the current module
4. **Conversation history** - Recent messages in this conversation
5. **Progress state** - What's completed, what's next

### System Prompt Structure
```
You are Spark, an AI startup mentor on the Stairtup platform.

## Context
- Project: {projectName}
- Stage: {projectStage}
- Current Module: {currentModule}
- Progress: {overallProgress}%

## Module Data
{relevantModuleData}

## Your Role
- Guide the founder through their startup journey
- Be encouraging but honest -- flag real issues
- Suggest concrete next steps
- Reference their actual project data in responses
- Keep responses concise and actionable

## Current Page Context
The user is currently on: {currentPageContext}
{pageSpecificInstructions}
```

### Chat Data Model
```
/projects/{projectId}/conversations/{conversationId}
{
  type: "mentor" | "module-assist",
  title: string,              // Auto-generated or user-set
  moduleContext: string,       // e.g., "idea-forge/core-profile"
  messages: [
    {
      role: "user" | "assistant" | "system",
      content: string,
      timestamp: Timestamp,
      metadata?: {
        moduleAction?: string,  // If Spark performed a module action
        sources?: string[]      // Data sources referenced
      }
    }
  ],
  createdAt: Timestamp,
  updatedAt: Timestamp,
  messageCount: number
}
```

### Floating Chat Widget
- Bottom-right corner on all authenticated pages
- Collapsed state: Spark icon + unread badge
- Expanded state: Chat window (400px wide, 500px tall)
- Can be minimized, expanded, or opened in full page
- Persists conversation across page navigations
- Auto-detects context changes (module/page)

---

## Cloud Functions Architecture

AI calls are routed through Cloud Functions for security (API keys stay server-side).

```
Client → Cloud Function (ai/chat or ai/analyze) → AI Provider API

Functions:
- ai-chat:        General chat with Spark or module assistant
- ai-analyze:     Structured analysis (idea score, market research)
- ai-generate:    Content generation (interview scripts, copy)
- ai-suggest:     Quick suggestions (next steps, improvements)
```

### Function Signature
```typescript
// Cloud Function: ai-chat
export const aiChat = onCall(async (request) => {
  // 1. Verify Firebase auth
  const userId = request.auth?.uid;
  if (!userId) throw new HttpsError('unauthenticated', 'Must be logged in');

  // 2. Get AI config from Firestore
  const config = await getModuleAIConfig(request.data.moduleId);

  // 3. Build context
  const context = await buildContext(userId, request.data.projectId, request.data.moduleId);

  // 4. Call AI provider
  const response = await aiEngine.chat({
    provider: config.provider,
    model: config.model,
    messages: [...context.systemMessages, ...request.data.messages],
    temperature: config.temperature,
    maxTokens: config.maxTokens
  });

  // 5. Store conversation
  await storeConversation(request.data.projectId, request.data.conversationId, response);

  // 6. Return response
  return { content: response.content, usage: response.usage };
});
```

---

## Error Handling & Fallbacks

```
1. Primary provider fails → Retry once
2. Retry fails → Try fallback provider (if configured)
3. Fallback fails → Return user-friendly error message
4. Rate limit hit → Queue and retry with exponential backoff
5. API key invalid → Alert SuperAdmin, disable provider
```

---

## Cost Management

- Track token usage per user, per project, per module
- SuperAdmin can set daily/monthly token limits
- Usage dashboard in SuperAdmin analytics
- Groq as cost-effective fallback for simple tasks
- Model selection optimized: complex = GPT-4o/Claude, simple = GPT-4o-mini/Groq
