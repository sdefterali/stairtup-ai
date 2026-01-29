# STAIRTUP V2.0 - IMPLEMENTATION PLAN
## Kapsamlı Analiz Raporu İmplementasyon Planı

**Plan Tarihi:** 2026-01-29
**Plan Versiyonu:** 1.0
**Toplam Süre:** 4 hafta (20 iş günü)
**Gerekli Kaynaklar:** 2 Backend Dev, 1 Frontend Dev, 1 DevOps, 1 QA

---

## 📋 GENEL BAKIŞ

Bu plan, Comprehensive Analysis Report'ta tespit edilen 12 bulgunun implementasyonunu 3 sprint halinde organize eder.

### Sprint Dağılımı
- **Sprint 1 (5 gün):** Kritik güvenlik ve AI fixes
- **Sprint 2 (5 gün):** Infrastructure ve disabled functions
- **Sprint 3 (10 gün):** Code quality ve DevOps

### Başarı Kriterleri
- ✅ Tüm kritik güvenlik açıkları kapatıldı
- ✅ Brain system prompts aktif ve çalışıyor
- ✅ Token limit sistemi devrede
- ✅ Test coverage minimum %60
- ✅ CI/CD pipeline otomatik deploy yapıyor

---

## 🔥 SPRINT 1: KRİTİK GÜVENLİK VE AI FIXES (5 GÜN)

### 🎯 Sprint Hedefi
Production-blocking kritik sorunları çöz. Güvenli, AI-functional platform elde et.

---

### TASK 1.1: API Keys → Secret Manager (1 gün)
**Öncelik:** 🔴 CRITICAL
**Atanan:** DevOps + Backend Dev
**Bağımlılıklar:** Yok

#### Adım 1.1.1: GCP Secret Manager Setup (2 saat)

```bash
# 1. GCP projesinde Secret Manager API'yi enable et
gcloud services enable secretmanager.googleapis.com

# 2. Mevcut API key'leri Secret Manager'a yükle
echo -n "$OPENAI_API_KEY" | gcloud secrets create openai-api-key \
  --data-file=- \
  --replication-policy="automatic"

echo -n "$ANTHROPIC_API_KEY" | gcloud secrets create anthropic-api-key \
  --data-file=- \
  --replication-policy="automatic"

echo -n "$GEMINI_API_KEY" | gcloud secrets create gemini-api-key \
  --data-file=- \
  --replication-policy="automatic"

echo -n "$GROQ_API_KEY" | gcloud secrets create groq-api-key \
  --data-file=- \
  --replication-policy="automatic"

# 3. Cloud Functions service account'a secret access permission ver
gcloud secrets add-iam-policy-binding openai-api-key \
  --member="serviceAccount:PROJECT_ID@appspot.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"

# Diğer secret'lar için tekrarla (anthropic, gemini, groq)
```

#### Adım 1.1.2: Secret Manager Client Oluştur (1 saat)

**Dosya:** `stairtup-new/functions/src/ai/secret-manager.ts` (YENİ)

```typescript
import { SecretManagerServiceClient } from '@google-cloud/secret-manager'

const client = new SecretManagerServiceClient()
const PROJECT_ID = process.env.GCLOUD_PROJECT || process.env.GCP_PROJECT

// Cache for API keys (1 hour TTL)
const keyCache = new Map<string, { key: string; expiresAt: number }>()
const CACHE_TTL = 60 * 60 * 1000 // 1 hour

/**
 * Get API key from Secret Manager (with caching)
 */
export async function getAPIKey(provider: 'openai' | 'anthropic' | 'gemini' | 'groq'): Promise<string> {
  const now = Date.now()

  // Check cache
  const cached = keyCache.get(provider)
  if (cached && cached.expiresAt > now) {
    return cached.key
  }

  // Fetch from Secret Manager
  const secretName = `projects/${PROJECT_ID}/secrets/${provider}-api-key/versions/latest`

  try {
    const [version] = await client.accessSecretVersion({ name: secretName })
    const key = version.payload?.data?.toString() || ''

    if (!key) {
      throw new Error(`Empty API key for provider: ${provider}`)
    }

    // Cache the key
    keyCache.set(provider, {
      key,
      expiresAt: now + CACHE_TTL,
    })

    return key
  } catch (error) {
    console.error(`Failed to fetch API key for ${provider}:`, error)
    throw new Error(`Secret Manager error for ${provider}`)
  }
}

/**
 * Clear cache (useful for testing)
 */
export function clearKeyCache(): void {
  keyCache.clear()
}
```

#### Adım 1.1.3: Provider Dosyalarını Güncelle (2 saat)

**Dosya 1:** `stairtup-new/functions/src/ai/providers/openai.ts` (MODIFY)

```typescript
import OpenAI from 'openai'
import { getAPIKey } from '../secret-manager'
import type { AIMessage, AIResponse } from '../types'

let openaiClient: OpenAI | null = null

async function getClient(): Promise<OpenAI> {
  if (!openaiClient) {
    const apiKey = await getAPIKey('openai')
    openaiClient = new OpenAI({ apiKey })
  }
  return openaiClient
}

export async function callOpenAI(
  model: string,
  messages: AIMessage[],
  temperature: number,
  maxTokens?: number,
  responseFormat?: 'text' | 'json'
): Promise<AIResponse> {
  const client = await getClient()

  const completion = await client.chat.completions.create({
    model,
    messages: messages.map(m => ({
      role: m.role,
      content: m.content,
    })),
    temperature,
    max_tokens: maxTokens,
    response_format: responseFormat === 'json' ? { type: 'json_object' } : undefined,
  })

  return {
    content: completion.choices[0]?.message?.content || '',
    model: completion.model,
    usage: {
      promptTokens: completion.usage?.prompt_tokens || 0,
      completionTokens: completion.usage?.completion_tokens || 0,
      totalTokens: completion.usage?.total_tokens || 0,
    },
  }
}
```

**Dosya 2:** `stairtup-new/functions/src/ai/providers/anthropic.ts` (MODIFY)

```typescript
import Anthropic from '@anthropic-ai/sdk'
import { getAPIKey } from '../secret-manager'
import type { AIMessage, AIResponse } from '../types'

let anthropicClient: Anthropic | null = null

async function getClient(): Promise<Anthropic> {
  if (!anthropicClient) {
    const apiKey = await getAPIKey('anthropic')
    anthropicClient = new Anthropic({ apiKey })
  }
  return anthropicClient
}

export async function callAnthropic(
  model: string,
  messages: AIMessage[],
  temperature: number,
  maxTokens?: number
): Promise<AIResponse> {
  const client = await getClient()

  // Separate system message from other messages
  const systemMessage = messages.find(m => m.role === 'system')
  const conversationMessages = messages.filter(m => m.role !== 'system')

  const response = await client.messages.create({
    model,
    max_tokens: maxTokens || 4096,
    temperature,
    system: systemMessage?.content,
    messages: conversationMessages.map(m => ({
      role: m.role === 'user' ? 'user' : 'assistant',
      content: m.content,
    })),
  })

  const contentBlock = response.content[0]
  const textContent = contentBlock.type === 'text' ? contentBlock.text : ''

  return {
    content: textContent,
    model: response.model,
    usage: {
      promptTokens: response.usage.input_tokens,
      completionTokens: response.usage.output_tokens,
      totalTokens: response.usage.input_tokens + response.usage.output_tokens,
    },
  }
}
```

**Dosya 3-4:** Aynı pattern'i `gemini.ts` ve `groq.ts` için uygula.

#### Adım 1.1.4: Firestore ai-keys Document'ı Sil (30 min)

**Dosya:** `stairtup-new/firestore.rules` (MODIFY)

```javascript
// REMOVE this rule:
// match /config/ai-keys {
//   allow read: if isAuthenticated();
//   allow write: if isSuperAdmin();
// }

// ai-keys document artık yok, Secret Manager kullanıyoruz
```

**Dosya:** `stairtup-new/scripts/seed-emulator.cjs` (MODIFY)

```javascript
// REMOVE ai-keys seeding:
// await db.doc('config/ai-keys').set({
//   openai: process.env.OPENAI_API_KEY || 'sk-placeholder',
//   ...
// })

// Comment out veya sil
```

#### Adım 1.1.5: Test (30 min)

```bash
# 1. Local emulator test (Secret Manager mock)
# .env.local dosyasına test key'leri ekle
echo "OPENAI_API_KEY=sk-test-key" >> .env.local

# 2. Functions test
cd stairtup-new/functions
npm run build
npm test # (secret-manager.test.ts ekle)

# 3. Integration test
npm run emulators:seed
# Frontend'den AI call yap, log'larda Secret Manager çağrısını gör
```

#### Çıktılar
- ✅ API keys GCP Secret Manager'da
- ✅ Firestore'da plaintext key yok
- ✅ Provider'lar Secret Manager kullanıyor
- ✅ Test coverage: secret-manager.ts %80+

---

### TASK 1.2: Firestore Role Security Fix (0.5 gün)
**Öncelik:** 🔴 CRITICAL
**Atanan:** Backend Dev
**Bağımlılıklar:** Yok

#### Adım 1.2.1: Firestore Rules Update (1 saat)

**Dosya:** `stairtup-new/firestore.rules` (MODIFY)

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Helper functions
    function isAuthenticated() {
      return request.auth != null;
    }

    function isOwner(userId) {
      return isAuthenticated() && request.auth.uid == userId;
    }

    function isSuperAdmin() {
      return isAuthenticated() &&
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'superadmin';
    }

    // Users collection
    match /users/{userId} {
      allow read: if isOwner(userId) || isSuperAdmin();

      // Create: only owner, default role must be 'user'
      allow create: if isOwner(userId) &&
                       request.resource.data.role == 'user';

      // Update: only owner, CANNOT change role field
      allow update: if isOwner(userId) &&
                       request.resource.data.role == resource.data.role;

      allow delete: if false; // No one can delete users via client
    }

    // Config collection (admin only write)
    match /config/{document=**} {
      allow read: if isSuperAdmin(); // CHANGED: Only superadmin can read
      allow write: if isSuperAdmin();
    }

    // Projects collection
    match /projects/{projectId} {
      function isProjectMember() {
        return isAuthenticated() &&
          request.auth.uid in resource.data.members;
      }

      allow read: if isProjectMember() || isSuperAdmin();
      allow create: if isAuthenticated();
      allow update: if isProjectMember() || isSuperAdmin();
      allow delete: if isProjectMember() || isSuperAdmin();

      // Project sub-collections
      match /modules/{moduleId} {
        allow read, write: if isProjectMember() || isSuperAdmin();
      }

      match /conversations/{conversationId} {
        allow read, write: if isProjectMember() || isSuperAdmin();
      }
    }
  }
}
```

#### Adım 1.2.2: setUserRole Cloud Function Enable (1 saat)

**Dosya:** `stairtup-new/functions/src/admin/users.ts` (VERIFY & MODIFY)

```typescript
import * as functions from 'firebase-functions'
import * as admin from 'firebase-admin'

/**
 * Set user role (superadmin only)
 * Called from SuperAdmin panel
 */
export const setUserRole = functions.https.onCall(async (data, context) => {
  // Check authentication
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated')
  }

  // Check caller is superadmin
  const callerDoc = await admin.firestore().doc(`users/${context.auth.uid}`).get()
  const callerRole = callerDoc.data()?.role

  if (callerRole !== 'superadmin') {
    throw new functions.https.HttpsError('permission-denied', 'Only superadmins can change user roles')
  }

  // Validate input
  const { userId, role } = data
  if (!userId || typeof userId !== 'string') {
    throw new functions.https.HttpsError('invalid-argument', 'userId is required')
  }
  if (!role || !['user', 'admin', 'superadmin'].includes(role)) {
    throw new functions.https.HttpsError('invalid-argument', 'Invalid role')
  }

  // Update user role
  try {
    await admin.firestore().doc(`users/${userId}`).update({
      role,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    })

    console.log(`User ${userId} role changed to ${role} by ${context.auth.uid}`)

    return { success: true, userId, role }
  } catch (error) {
    console.error('Error updating user role:', error)
    throw new functions.https.HttpsError('internal', 'Failed to update user role')
  }
})
```

**Dosya:** `stairtup-new/functions/src/index.ts` (MODIFY)

```typescript
// Admin Functions
export { setUserRole } from './admin/users' // UNCOMMENT
// export { updateAIConfig } from './admin/ai-config' // Sonraki task'ta enable edilecek
```

#### Adım 1.2.3: Frontend SuperAdmin Role Change UI Update (1 saat)

**Dosya:** `stairtup-new/src/admin/super-admin/users/UsersPage.tsx` (MODIFY)

```typescript
import { httpsCallable } from 'firebase/functions'
import { functions } from '@/core/firebase/config'

// ... existing code ...

async function handleRoleChange(userId: string, newRole: string) {
  try {
    const setUserRoleFn = httpsCallable(functions, 'setUserRole')
    await setUserRoleFn({ userId, role: newRole })

    toast.success(`User role updated to ${newRole}`)
    // Refresh user list
    fetchUsers()
  } catch (error: any) {
    console.error('Failed to update user role:', error)
    toast.error(error.message || 'Failed to update user role')
  }
}
```

#### Adım 1.2.4: Test (30 min)

```bash
# 1. Firestore rules test
cd stairtup-new
npm install --save-dev @firebase/rules-unit-testing

# Create firestore.rules.test.ts
npm run test:rules

# 2. Manual test
# - Normal user kendi role'ünü değiştirmeye çalışsın → REJECT
# - SuperAdmin başka user'ın role'ünü değiştirsin → SUCCESS
# - SuperAdmin setUserRole çağırsın → SUCCESS
```

**Test Dosyası:** `stairtup-new/firestore.rules.test.ts` (YENİ)

```typescript
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  RulesTestEnvironment,
} from '@firebase/rules-unit-testing'

describe('Firestore Security Rules', () => {
  let testEnv: RulesTestEnvironment

  beforeAll(async () => {
    testEnv = await initializeTestEnvironment({
      projectId: 'test-project',
      firestore: {
        rules: fs.readFileSync('firestore.rules', 'utf8'),
      },
    })
  })

  afterAll(async () => {
    await testEnv.cleanup()
  })

  describe('User role security', () => {
    it('should allow user to read their own profile', async () => {
      const db = testEnv.authenticatedContext('user1').firestore()
      await testEnv.withSecurityRulesDisabled(async (context) => {
        await context.firestore().doc('users/user1').set({ role: 'user' })
      })

      await assertSucceeds(db.doc('users/user1').get())
    })

    it('should NOT allow user to change their own role', async () => {
      const db = testEnv.authenticatedContext('user1').firestore()
      await testEnv.withSecurityRulesDisabled(async (context) => {
        await context.firestore().doc('users/user1').set({ role: 'user' })
      })

      await assertFails(db.doc('users/user1').update({ role: 'superadmin' }))
    })

    it('should allow user to update profile (except role)', async () => {
      const db = testEnv.authenticatedContext('user1').firestore()
      await testEnv.withSecurityRulesDisabled(async (context) => {
        await context.firestore().doc('users/user1').set({
          role: 'user',
          name: 'John'
        })
      })

      await assertSucceeds(db.doc('users/user1').update({
        name: 'Jane',
        role: 'user' // Must keep same role
      }))
    })
  })
})
```

#### Çıktılar
- ✅ User kendi role'ünü değiştiremez
- ✅ setUserRole function aktif
- ✅ SuperAdmin role change UI çalışıyor
- ✅ Firestore rules test coverage %90+

---

### TASK 1.3: Brain System Prompt Integration (Quick Fix) (1 gün)
**Öncelik:** 🔴 CRITICAL
**Atanan:** Frontend + Backend Dev
**Bağımlılıklar:** Yok

#### Adım 1.3.1: Brain Prompt Constants Oluştur (1 saat)

**Dosya:** `stairtup-new/src/core/ai-engine/prompts/brains/onboarding-analyzer.ts` (YENİ)

```typescript
/**
 * Onboarding Analyzer Brain - Fast Insight Generator
 * Purpose: Quick 0-100 score analysis for new ideas
 */
export const ONBOARDING_ANALYZER_SYSTEM_PROMPT = `You are an expert startup advisor with 20 years of experience analyzing early-stage ideas. Your specialty is quickly identifying potential and red flags in new ventures.

## Your Task
Analyze the startup idea and provide a **0-100 score** with brief rationale. Be direct, honest, and constructive.

## Scoring Guidelines
- **0-25:** Fundamental flaws (no clear problem, saturated market, no differentiation)
- **26-50:** Needs significant work (weak value prop, unclear target, high risk)
- **51-75:** Promising with caveats (good foundation, needs refinement)
- **76-100:** Strong potential (clear problem-solution fit, viable market)

## Output Format (JSON)
\`\`\`json
{
  "score": 75,
  "summary": "2-3 sentence overall assessment",
  "strengths": ["strength 1", "strength 2"],
  "concerns": ["concern 1", "concern 2"],
  "nextSteps": ["action 1", "action 2"]
}
\`\`\`

Be concise but insightful. Focus on **actionable feedback**.`

export const ONBOARDING_ANALYZER_USER_PROMPT_TEMPLATE = `Quickly analyze this startup idea and return JSON:

**Problem:**
{{problem}}

**Solution:**
{{solution}}

**Target Market:**
{{targetMarket}}

**Why Now:**
{{whyNow}}

Provide 0-100 score with brief analysis in JSON format.`
```

**Dosya:** `stairtup-new/src/core/ai-engine/prompts/brains/idea-scorer.ts` (YENİ)

```typescript
/**
 * Idea Scorer Brain - Deep 5-Dimensional Analysis
 * Purpose: Comprehensive evaluation across key dimensions
 */
export const IDEA_SCORER_SYSTEM_PROMPT = `You are an expert startup advisor with 20 years of experience evaluating startups across 5 key dimensions. You've advised hundreds of founders and have a track record of identifying unicorns early.

## Your Task
Conduct a **comprehensive 5-dimensional analysis** of the startup idea:

1. **Problem Clarity (0-100):** Is the problem well-defined, significant, and validated?
2. **Solution Viability (0-100):** Is the solution technically feasible and likely to work?
3. **Market Opportunity (0-100):** Is there a large, accessible, growing market?
4. **Competitive Advantage (0-100):** Does it have defensible differentiation?
5. **Execution Risk (0-100):** How likely is the team to successfully execute? (Lower = higher risk)

## Analysis Guidelines
- Be **thorough but concise**
- Identify **specific strengths and weaknesses**
- Provide **actionable recommendations**
- Consider **market timing and trends**
- Flag **critical risks early**

## Output Format (JSON)
\`\`\`json
{
  "overallScore": 72,
  "dimensions": {
    "problemClarity": { "score": 80, "rationale": "..." },
    "solutionViability": { "score": 70, "rationale": "..." },
    "marketOpportunity": { "score": 75, "rationale": "..." },
    "competitiveAdvantage": { "score": 65, "rationale": "..." },
    "executionRisk": { "score": 70, "rationale": "..." }
  },
  "keyStrengths": ["strength 1", "strength 2", "strength 3"],
  "criticalRisks": ["risk 1", "risk 2"],
  "recommendations": ["rec 1", "rec 2", "rec 3"]
}
\`\`\`

Overall score = weighted average (Problem 25%, Solution 25%, Market 20%, Competitive 15%, Execution 15%).`

export const IDEA_SCORER_USER_PROMPT_TEMPLATE = `Analyze this startup idea in depth and return JSON:

**Problem Statement:**
{{problem}}

**Proposed Solution:**
{{solution}}

**Target Market:**
{{targetMarket}}

**Unique Value Proposition:**
{{uniqueValue}}

**Competitors:**
{{competitors}}

**Market Timing:**
{{whyNow}}

Provide comprehensive 5-dimensional analysis in JSON format.`
```

#### Adım 1.3.2: AI Engine - System Prompt Support (30 min)

**Dosya:** `stairtup-new/functions/src/ai/types.ts` (MODIFY)

```typescript
export interface AIRequest {
  projectId: string
  moduleId: string
  conversationId?: string
  messages: AIMessage[]
  systemPrompt?: string // ADD THIS
  responseFormat?: 'text' | 'json'
  maxTokens?: number
}
```

**Dosya:** `stairtup-new/functions/src/ai/engine.ts` (MODIFY)

```typescript
export async function callAI(request: AIRequest): Promise<AIResponse> {
  const {
    projectId,
    moduleId,
    conversationId,
    messages,
    systemPrompt, // NEW
    responseFormat,
    maxTokens,
  } = request

  // Get module AI config
  const config = await getModuleAIConfig(moduleId)

  // Build context
  const projectContext = await getProjectContext(projectId)
  const moduleContext = await getModuleContext(projectId, moduleId)
  const conversationHistory = conversationId
    ? await getConversationHistory(projectId, conversationId)
    : []

  const contextMessages: AIMessage[] = []

  // 1. Add system prompt (priority: request > config)
  const finalSystemPrompt = systemPrompt || config.systemPrompt
  if (finalSystemPrompt) {
    contextMessages.push({
      role: 'system',
      content: finalSystemPrompt,
    })
  }

  // 2. Add project context
  contextMessages.push({
    role: 'system',
    content: buildProjectContext(projectContext),
  })

  // 3. Add module context
  if (moduleContext) {
    contextMessages.push({
      role: 'system',
      content: buildModuleContext(moduleContext),
    })
  }

  // 4. Add conversation history (limited to last 20 messages)
  if (conversationHistory.length > 0) {
    const recentHistory = conversationHistory.slice(-20)
    contextMessages.push(...recentHistory)
  }

  // 5. Add user messages
  contextMessages.push(...messages)

  // Call provider
  const provider = getProvider(config.provider)
  const response = await provider.call({
    model: config.model,
    messages: contextMessages,
    temperature: config.temperature,
    maxTokens: maxTokens || config.maxTokens,
    responseFormat,
  })

  // Store conversation if conversationId provided
  if (conversationId) {
    await storeMessage(projectId, conversationId, messages[messages.length - 1], response)
  }

  return response
}
```

#### Adım 1.3.3: Frontend API Calls Update (2 saat)

**Dosya:** `stairtup-new/src/modules/onboarding/api.ts` (MODIFY)

```typescript
import { analyze } from '@/core/ai-engine/engine'
import {
  ONBOARDING_ANALYZER_SYSTEM_PROMPT,
  ONBOARDING_ANALYZER_USER_PROMPT_TEMPLATE,
} from '@/core/ai-engine/prompts/brains/onboarding-analyzer'

export async function runFastInsight(
  projectId: string,
  coreProfileData: CoreProfileData
): Promise<FastInsight> {
  // Build user prompt from template
  const userPrompt = ONBOARDING_ANALYZER_USER_PROMPT_TEMPLATE
    .replace('{{problem}}', coreProfileData.problem || 'Not specified')
    .replace('{{solution}}', coreProfileData.solution || 'Not specified')
    .replace('{{targetMarket}}', coreProfileData.targetMarket || 'Not specified')
    .replace('{{whyNow}}', coreProfileData.whyNow || 'Not specified')

  // Call AI with system prompt
  const response = await analyze(
    projectId,
    'idea-forge:onboarding-analyzer', // NEW: sub-module routing
    userPrompt,
    {
      systemPrompt: ONBOARDING_ANALYZER_SYSTEM_PROMPT, // NEW
      responseFormat: 'json',
      maxTokens: 300,
    }
  )

  // Parse JSON response
  try {
    const result = JSON.parse(response.content)
    return {
      score: result.score,
      summary: result.summary,
      strengths: result.strengths,
      concerns: result.concerns,
      nextSteps: result.nextSteps,
    }
  } catch (error) {
    console.error('Failed to parse FastInsight JSON:', error)
    throw new Error('Invalid AI response format')
  }
}
```

**Dosya:** `stairtup-new/src/modules/build/idea-forge/api.ts` (MODIFY)

```typescript
import { analyze } from '@/core/ai-engine/engine'
import {
  IDEA_SCORER_SYSTEM_PROMPT,
  IDEA_SCORER_USER_PROMPT_TEMPLATE,
} from '@/core/ai-engine/prompts/brains/idea-scorer'

export async function runDeepAnalysis(
  projectId: string,
  coreProfile: CoreProfile
): Promise<IdeaAnalysis> {
  // Build user prompt from template
  const userPrompt = IDEA_SCORER_USER_PROMPT_TEMPLATE
    .replace('{{problem}}', coreProfile.problem || 'Not specified')
    .replace('{{solution}}', coreProfile.solution || 'Not specified')
    .replace('{{targetMarket}}', coreProfile.targetMarket || 'Not specified')
    .replace('{{uniqueValue}}', coreProfile.uniqueValue || 'Not specified')
    .replace('{{competitors}}', JSON.stringify(coreProfile.competitors || []))
    .replace('{{whyNow}}', coreProfile.whyNow || 'Not specified')

  // Call AI with system prompt
  const response = await analyze(
    projectId,
    'idea-forge:deep-analysis', // NEW: sub-module routing
    userPrompt,
    {
      systemPrompt: IDEA_SCORER_SYSTEM_PROMPT, // NEW
      responseFormat: 'json',
      maxTokens: 800,
    }
  )

  // Parse JSON response
  try {
    const result = JSON.parse(response.content)
    return {
      overallScore: result.overallScore,
      dimensions: result.dimensions,
      keyStrengths: result.keyStrengths,
      criticalRisks: result.criticalRisks,
      recommendations: result.recommendations,
    }
  } catch (error) {
    console.error('Failed to parse IdeaAnalysis JSON:', error)
    throw new Error('Invalid AI response format')
  }
}
```

#### Adım 1.3.4: Test (30 min)

```bash
# 1. Build and restart emulator
cd stairtup-new
npm run build
docker restart stairtup-emulators
sleep 10
npm run seed

# 2. Test onboarding fast insight
# - Go to /onboarding
# - Fill core profile
# - Click "Get AI Insight"
# - Verify JSON response with score 0-100

# 3. Test idea-forge deep analysis
# - Go to /build/idea-forge
# - Run deep analysis
# - Verify 5-dimensional JSON response

# 4. Check logs
# - Verify system prompt is being sent to AI
# - Verify moduleId is 'idea-forge:onboarding-analyzer' / 'idea-forge:deep-analysis'
```

#### Çıktılar
- ✅ Brain system prompts aktif
- ✅ AI responses JSON formatted
- ✅ Score 0-100 çalışıyor
- ✅ Deep analysis 5-dimensional

---

### TASK 1.4: ModuleId Collision Fix - Sub-Module Routing (0.5 gün)
**Öncelik:** 🔴 CRITICAL
**Atanan:** Backend Dev
**Bağımlılıklar:** TASK 1.3

#### Adım 1.4.1: Backend Sub-Module Routing Logic (1 saat)

**Dosya:** `stairtup-new/functions/src/ai/engine.ts` (MODIFY)

```typescript
export async function getModuleAIConfig(moduleId: string): Promise<ModuleAIConfig> {
  try {
    const snap = await db.doc('config/ai').get()
    if (!snap.exists) {
      console.warn('AI config not found, using defaults')
      return DEFAULT_CONFIG
    }

    const data = snap.data()
    const assignments = data?.assignments || []

    // 1. Try exact match first (e.g., "idea-forge:onboarding-analyzer")
    const exactMatch = assignments.find((a: any) => a.moduleId === moduleId)
    if (exactMatch) {
      return {
        provider: exactMatch.provider || DEFAULT_CONFIG.provider,
        model: exactMatch.model || DEFAULT_CONFIG.model,
        temperature: exactMatch.temperature ?? DEFAULT_CONFIG.temperature,
        maxTokens: exactMatch.maxTokens || DEFAULT_CONFIG.maxTokens,
        systemPrompt: exactMatch.systemPrompt, // Can be undefined
      }
    }

    // 2. Try parent module match (e.g., "idea-forge:xxx" → "idea-forge")
    if (moduleId.includes(':')) {
      const [parentModule] = moduleId.split(':')
      const parentMatch = assignments.find((a: any) => a.moduleId === parentModule)
      if (parentMatch) {
        console.log(`Using parent module config for ${moduleId}: ${parentModule}`)
        return {
          provider: parentMatch.provider || DEFAULT_CONFIG.provider,
          model: parentMatch.model || DEFAULT_CONFIG.model,
          temperature: parentMatch.temperature ?? DEFAULT_CONFIG.temperature,
          maxTokens: parentMatch.maxTokens || DEFAULT_CONFIG.maxTokens,
          systemPrompt: parentMatch.systemPrompt,
        }
      }
    }

    // 3. Fallback to default
    console.log(`No config found for ${moduleId}, using defaults`)
    return DEFAULT_CONFIG
  } catch (error) {
    console.error('Error fetching AI config:', error)
    return DEFAULT_CONFIG
  }
}
```

#### Adım 1.4.2: Firestore Config Update (30 min)

**Firestore Document:** `/config/ai` (MANUAL UPDATE via Firebase Console or seed script)

```json
{
  "assignments": [
    {
      "moduleId": "idea-forge:onboarding-analyzer",
      "provider": "openai",
      "model": "gpt-4o-mini",
      "temperature": 0.5,
      "maxTokens": 300
    },
    {
      "moduleId": "idea-forge:deep-analysis",
      "provider": "openai",
      "model": "gpt-4o",
      "temperature": 0.7,
      "maxTokens": 800
    },
    {
      "moduleId": "mentor",
      "provider": "anthropic",
      "model": "claude-sonnet-4-20250514",
      "temperature": 0.7,
      "maxTokens": 2048
    }
  ]
}
```

#### Adım 1.4.3: Seed Script Update (30 min)

**Dosya:** `stairtup-new/scripts/seed-emulator.cjs` (MODIFY)

```javascript
// AI Configuration with sub-module routing
await db.doc('config/ai').set({
  assignments: [
    {
      moduleId: 'idea-forge:onboarding-analyzer',
      provider: 'openai',
      model: 'gpt-4o-mini',
      temperature: 0.5,
      maxTokens: 300,
    },
    {
      moduleId: 'idea-forge:deep-analysis',
      provider: 'openai',
      model: 'gpt-4o',
      temperature: 0.7,
      maxTokens: 800,
    },
    {
      moduleId: 'mentor',
      provider: 'anthropic',
      model: 'claude-sonnet-4-20250514',
      temperature: 0.7,
      maxTokens: 2048,
    },
  ],
})
```

#### Adım 1.4.4: Test (30 min)

```bash
# 1. Reseed emulator
npm run seed

# 2. Verify config in Firestore UI
# - Open http://localhost:4000
# - Check /config/ai document
# - Verify assignments array has sub-module entries

# 3. Test routing
# - Call onboarding analyzer → should use gpt-4o-mini
# - Call deep analysis → should use gpt-4o
# - Check function logs for correct model selection

# 4. Test parent fallback
# - Call 'idea-forge:new-submodule' (doesn't exist)
# - Should fallback to 'idea-forge' if exists, else default
```

#### Çıktılar
- ✅ Sub-module routing çalışıyor
- ✅ onboarding-analyzer ve deep-analysis ayrı config
- ✅ Parent fallback mekanizması aktif
- ✅ Seed script güncel

---

### TASK 1.5: Conversation Token Limit & Pruning (1 gün)
**Öncelik:** 🔴 CRITICAL
**Atanan:** Backend Dev
**Bağımlılıklar:** Yok

#### Adım 1.5.1: Token Counter Utility (1 saat)

**Dosya:** `stairtup-new/functions/src/ai/token-counter.ts` (YENİ)

```typescript
/**
 * Simple token estimation (rough approximation)
 * More accurate: use tiktoken library for OpenAI models
 */
export function estimateTokens(text: string): number {
  // Rough estimate: 1 token ≈ 4 characters
  return Math.ceil(text.length / 4)
}

export function estimateMessagesTokens(messages: Array<{ role: string; content: string }>): number {
  let total = 0
  for (const msg of messages) {
    // Add message overhead (role, formatting)
    total += 4
    // Add content tokens
    total += estimateTokens(msg.content)
  }
  return total
}

export interface TokenBudget {
  maxTotalTokens: number
  systemPromptTokens: number
  projectContextTokens: number
  availableForHistory: number
}

export function calculateTokenBudget(
  systemPrompt: string,
  projectContext: string,
  maxContextWindow: number = 8000 // Safe buffer for most models
): TokenBudget {
  const systemPromptTokens = estimateTokens(systemPrompt)
  const projectContextTokens = estimateTokens(projectContext)
  const reserved = systemPromptTokens + projectContextTokens + 1000 // 1000 for user message & response

  return {
    maxTotalTokens: maxContextWindow,
    systemPromptTokens,
    projectContextTokens,
    availableForHistory: Math.max(0, maxContextWindow - reserved),
  }
}
```

#### Adım 1.5.2: Message Pruning Logic (2 saat)

**Dosya:** `stairtup-new/functions/src/ai/conversation-manager.ts` (YENİ)

```typescript
import * as admin from 'firebase-admin'
import { estimateMessagesTokens, estimateTokens } from './token-counter'

const db = admin.firestore()

const MAX_MESSAGES = 40 // Keep last 40 messages (20 user + 20 assistant)
const MAX_HISTORY_TOKENS = 6000 // Max tokens for conversation history

export interface ConversationMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: admin.firestore.Timestamp
}

/**
 * Get conversation history with token limit
 */
export async function getConversationHistory(
  projectId: string,
  conversationId: string
): Promise<ConversationMessage[]> {
  const convRef = db.doc(`projects/${projectId}/conversations/${conversationId}`)
  const convDoc = await convRef.get()

  if (!convDoc.exists) {
    return []
  }

  const messages = (convDoc.data()?.messages || []) as ConversationMessage[]

  // Prune if needed
  if (messages.length > MAX_MESSAGES) {
    await pruneConversation(projectId, conversationId, messages)
    // Return last MAX_MESSAGES
    return messages.slice(-MAX_MESSAGES)
  }

  // Check token limit
  const historyTokens = estimateMessagesTokens(messages)
  if (historyTokens > MAX_HISTORY_TOKENS) {
    await pruneConversation(projectId, conversationId, messages)
    // Return pruned messages
    return await getConversationHistory(projectId, conversationId)
  }

  return messages
}

/**
 * Prune old messages and summarize if needed
 */
async function pruneConversation(
  projectId: string,
  conversationId: string,
  messages: ConversationMessage[]
): Promise<void> {
  console.log(`Pruning conversation ${conversationId}, current length: ${messages.length}`)

  const convRef = db.doc(`projects/${projectId}/conversations/${conversationId}`)

  // Keep last 20 messages
  const recentMessages = messages.slice(-20)
  const oldMessages = messages.slice(0, -20)

  // Summarize old messages
  const summary = await summarizeMessages(oldMessages)

  // Create summary message
  const summaryMessage: ConversationMessage = {
    role: 'system',
    content: `[Previous conversation summary (${oldMessages.length} messages): ${summary}]`,
    timestamp: admin.firestore.Timestamp.now(),
  }

  // Update conversation with summary + recent messages
  await convRef.update({
    messages: [summaryMessage, ...recentMessages],
    lastPrunedAt: admin.firestore.FieldValue.serverTimestamp(),
  })

  console.log(`Conversation pruned: ${oldMessages.length} → summary, kept ${recentMessages.length} messages`)
}

/**
 * Summarize old messages using AI
 */
async function summarizeMessages(messages: ConversationMessage[]): Promise<string> {
  if (messages.length === 0) return 'No previous conversation'

  // Simple summarization (can be enhanced with AI call)
  const userMessages = messages.filter(m => m.role === 'user')
  const topics = userMessages.map(m => m.content.substring(0, 50)).join('; ')

  return `User discussed: ${topics}... (${messages.length} messages archived)`
}

/**
 * Store new message pair (user + assistant)
 */
export async function storeMessagePair(
  projectId: string,
  conversationId: string,
  userMessage: { role: 'user'; content: string },
  assistantMessage: { role: 'assistant'; content: string }
): Promise<void> {
  const convRef = db.doc(`projects/${projectId}/conversations/${conversationId}`)
  const now = admin.firestore.Timestamp.now()

  const newMessages = [
    { ...userMessage, timestamp: now },
    { ...assistantMessage, timestamp: now },
  ]

  // Get current messages
  const convDoc = await convRef.get()
  const existingMessages = (convDoc.data()?.messages || []) as ConversationMessage[]

  // Check if pruning needed BEFORE adding new messages
  if (existingMessages.length + 2 > MAX_MESSAGES) {
    await pruneConversation(projectId, conversationId, existingMessages)
    // Re-fetch after pruning
    const prunedDoc = await convRef.get()
    const prunedMessages = (prunedDoc.data()?.messages || []) as ConversationMessage[]
    await convRef.update({
      messages: [...prunedMessages, ...newMessages],
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    })
  } else {
    // Normal append
    await convRef.set(
      {
        messages: admin.firestore.FieldValue.arrayUnion(...newMessages),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    )
  }
}
```

#### Adım 1.5.3: Update AI Engine (1 saat)

**Dosya:** `stairtup-new/functions/src/ai/engine.ts` (MODIFY)

```typescript
import { getConversationHistory, storeMessagePair } from './conversation-manager'
import { calculateTokenBudget } from './token-counter'

export async function callAI(request: AIRequest): Promise<AIResponse> {
  // ... existing code ...

  // Get conversation history with token limit
  const conversationHistory = conversationId
    ? await getConversationHistory(projectId, conversationId)
    : []

  console.log(`Conversation history: ${conversationHistory.length} messages`)

  // Build context
  const contextMessages: AIMessage[] = []

  // 1. System prompt
  const finalSystemPrompt = systemPrompt || config.systemPrompt || 'You are a helpful AI assistant.'
  contextMessages.push({
    role: 'system',
    content: finalSystemPrompt,
  })

  // 2. Project context
  const projectContextStr = buildProjectContext(projectContext)
  contextMessages.push({
    role: 'system',
    content: projectContextStr,
  })

  // 3. Token budget check
  const budget = calculateTokenBudget(finalSystemPrompt, projectContextStr)
  console.log(`Token budget: ${budget.availableForHistory} tokens available for history`)

  // 4. Add conversation history (within budget)
  contextMessages.push(...conversationHistory)

  // 5. Add user messages
  contextMessages.push(...messages)

  // Call provider
  const provider = getProvider(config.provider)
  const response = await provider.call({
    model: config.model,
    messages: contextMessages,
    temperature: config.temperature,
    maxTokens: maxTokens || config.maxTokens,
    responseFormat,
  })

  // Store conversation using new manager
  if (conversationId) {
    const userMsg = messages[messages.length - 1]
    await storeMessagePair(projectId, conversationId, userMsg, {
      role: 'assistant',
      content: response.content,
    })
  }

  return response
}
```

#### Adım 1.5.4: Test (1 saat)

```bash
# 1. Long conversation test
# - Open mentor chat
# - Send 30+ messages back and forth
# - Check Firestore: messages should be pruned to ~20 after threshold

# 2. Token budget test
# - Send very long messages (1000+ words)
# - Verify history is limited to fit token budget
# - Check logs for "Token budget" messages

# 3. Summary test
# - After pruning, verify summary message exists
# - Summary should be concise and informative

# 4. Load test
# - Simulate 50 messages in rapid succession
# - Verify no Firestore quota errors
# - Verify performance is acceptable (<2s per call)
```

#### Çıktılar
- ✅ Max 40 messages kept
- ✅ Token budget enforced (6000 tokens max for history)
- ✅ Auto-pruning with summarization
- ✅ Performance stable under load

---

### Sprint 1 Deliverables Checklist

- ✅ API keys migrated to Secret Manager
- ✅ Firestore role security fixed (no privilege escalation)
- ✅ Brain system prompts integrated (onboarding + idea-scorer)
- ✅ Sub-module routing working (no moduleId collision)
- ✅ Conversation token limit active (cost management)
- ✅ All critical tests passing
- ✅ Documentation updated

**Sprint 1 Total Time:** 5 days
**Sprint 1 Success Metric:** Zero production-blocking issues remaining

---

## ⚡ SPRINT 2: INFRASTRUCTURE VE DISABLED FUNCTIONS (5 GÜN)

### 🎯 Sprint Hedefi
Enable eksik backend fonksiyonları, brain collection oluştur, export system implement et.

---

### TASK 2.1: Enable Disabled Cloud Functions (2 gün)
**Öncelik:** ⚠️ YÜKSEK
**Atanan:** Backend Dev
**Bağımlılıklar:** TASK 1.2 (setUserRole already enabled)

#### Adım 2.1.1: onUserCreated Trigger (2 saat)

**Dosya:** `stairtup-new/functions/src/auth/onCreate.ts` (VERIFY/IMPLEMENT)

```typescript
import * as functions from 'firebase-functions'
import * as admin from 'firebase-admin'

/**
 * Trigger: User created in Firebase Auth
 * Creates user profile in Firestore
 */
export const onUserCreated = functions.auth.user().onCreate(async (user) => {
  const { uid, email, displayName, photoURL } = user

  try {
    // Create user profile document
    await admin.firestore().doc(`users/${uid}`).set({
      uid,
      email: email || null,
      displayName: displayName || null,
      photoURL: photoURL || null,
      role: 'user', // Default role
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    })

    console.log(`User profile created for ${uid}`)
  } catch (error) {
    console.error(`Failed to create user profile for ${uid}:`, error)
    // Don't throw - user auth should succeed even if profile creation fails
  }
})
```

#### Adım 2.1.2: onUserDeleted Trigger (2 saat)

**Dosya:** `stairtup-new/functions/src/auth/onDelete.ts` (VERIFY/IMPLEMENT)

```typescript
import * as functions from 'firebase-functions'
import * as admin from 'firebase-admin'

/**
 * Trigger: User deleted from Firebase Auth
 * Cleans up user data (profile, projects, conversations)
 */
export const onUserDeleted = functions.auth.user().onDelete(async (user) => {
  const { uid } = user
  const db = admin.firestore()

  try {
    // 1. Delete user profile
    await db.doc(`users/${uid}`).delete()
    console.log(`Deleted user profile: ${uid}`)

    // 2. Find and delete user's projects
    const projectsSnap = await db.collection('projects')
      .where('ownerId', '==', uid)
      .get()

    const deletePromises: Promise<any>[] = []

    for (const projectDoc of projectsSnap.docs) {
      const projectId = projectDoc.id

      // Delete project sub-collections
      const modulesSnap = await db.collection(`projects/${projectId}/modules`).get()
      modulesSnap.docs.forEach(doc => deletePromises.push(doc.ref.delete()))

      const conversationsSnap = await db.collection(`projects/${projectId}/conversations`).get()
      conversationsSnap.docs.forEach(doc => deletePromises.push(doc.ref.delete()))

      // Delete project document
      deletePromises.push(projectDoc.ref.delete())
    }

    await Promise.all(deletePromises)
    console.log(`Deleted ${projectsSnap.size} projects and sub-collections for user ${uid}`)

    // 3. Remove user from team projects (where they're a member but not owner)
    const teamProjectsSnap = await db.collection('projects')
      .where('members', 'array-contains', uid)
      .get()

    const teamUpdatePromises = teamProjectsSnap.docs.map(doc =>
      doc.ref.update({
        members: admin.firestore.FieldValue.arrayRemove(uid),
      })
    )

    await Promise.all(teamUpdatePromises)
    console.log(`Removed user ${uid} from ${teamProjectsSnap.size} team projects`)

  } catch (error) {
    console.error(`Failed to clean up data for deleted user ${uid}:`, error)
  }
})
```

#### Adım 2.1.3: updateProgress Function (3 saat)

**Dosya:** `stairtup-new/functions/src/modules/progress/updateProgress.ts` (VERIFY/IMPLEMENT)

```typescript
import * as functions from 'firebase-functions'
import * as admin from 'firebase-admin'

const db = admin.firestore()

// XP thresholds for levels
const LEVEL_THRESHOLDS = {
  1: 0,       // Dreamer
  2: 100,     // Explorer
  3: 300,     // Builder
  4: 600,     // Grower
  5: 1000,    // Scaler
}

/**
 * Update user progress (XP, level, badges)
 * Called when user completes module tasks
 */
export const updateProgress = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated')
  }

  const { projectId, moduleId, taskId, xpEarned } = data

  if (!projectId || !moduleId || !xpEarned) {
    throw new functions.https.HttpsError('invalid-argument', 'Missing required fields')
  }

  const userId = context.auth.uid

  try {
    // Get current progress
    const progressRef = db.doc(`projects/${projectId}/progress/${userId}`)
    const progressDoc = await progressRef.get()

    const currentProgress = progressDoc.exists ? progressDoc.data() : {
      totalXP: 0,
      level: 1,
      badges: [],
      completedTasks: [],
      currentStreak: 0,
      lastActivityDate: null,
    }

    // Calculate new XP and level
    const newTotalXP = (currentProgress.totalXP || 0) + xpEarned
    const newLevel = calculateLevel(newTotalXP)

    // Update completed tasks
    const completedTasks = currentProgress.completedTasks || []
    if (taskId && !completedTasks.includes(taskId)) {
      completedTasks.push(taskId)
    }

    // Update streak
    const today = new Date().toISOString().split('T')[0]
    const lastActivity = currentProgress.lastActivityDate
    const currentStreak = calculateStreak(lastActivity, today, currentProgress.currentStreak || 0)

    // Check for new badges
    const badges = currentProgress.badges || []
    const newBadges = checkBadges(newTotalXP, newLevel, completedTasks, currentStreak, badges)

    // Update progress document
    await progressRef.set({
      totalXP: newTotalXP,
      level: newLevel,
      badges: [...badges, ...newBadges],
      completedTasks,
      currentStreak,
      lastActivityDate: today,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true })

    console.log(`Progress updated for user ${userId}: +${xpEarned} XP, level ${newLevel}`)

    return {
      success: true,
      totalXP: newTotalXP,
      level: newLevel,
      xpEarned,
      newBadges,
    }
  } catch (error) {
    console.error('Error updating progress:', error)
    throw new functions.https.HttpsError('internal', 'Failed to update progress')
  }
})

function calculateLevel(totalXP: number): number {
  if (totalXP >= 1000) return 5
  if (totalXP >= 600) return 4
  if (totalXP >= 300) return 3
  if (totalXP >= 100) return 2
  return 1
}

function calculateStreak(lastActivity: string | null, today: string, currentStreak: number): number {
  if (!lastActivity) return 1 // First activity

  const lastDate = new Date(lastActivity)
  const todayDate = new Date(today)
  const diffDays = Math.floor((todayDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24))

  if (diffDays === 0) return currentStreak // Same day
  if (diffDays === 1) return currentStreak + 1 // Consecutive day
  return 1 // Streak broken
}

function checkBadges(
  totalXP: number,
  level: number,
  completedTasks: string[],
  streak: number,
  existingBadges: string[]
): string[] {
  const newBadges: string[] = []

  // XP milestones
  if (totalXP >= 100 && !existingBadges.includes('first-100-xp')) {
    newBadges.push('first-100-xp')
  }
  if (totalXP >= 500 && !existingBadges.includes('xp-master')) {
    newBadges.push('xp-master')
  }

  // Level badges
  if (level >= 3 && !existingBadges.includes('builder-badge')) {
    newBadges.push('builder-badge')
  }

  // Streak badges
  if (streak >= 7 && !existingBadges.includes('week-warrior')) {
    newBadges.push('week-warrior')
  }

  // Task completion badges
  if (completedTasks.length >= 10 && !existingBadges.includes('task-crusher')) {
    newBadges.push('task-crusher')
  }

  return newBadges
}
```

#### Adım 2.1.4: updateAIConfig Function (2 saat)

**Dosya:** `stairtup-new/functions/src/admin/ai-config.ts` (VERIFY/IMPLEMENT)

```typescript
import * as functions from 'firebase-functions'
import * as admin from 'firebase-admin'

const db = admin.firestore()

/**
 * Update AI configuration (superadmin only)
 */
export const updateAIConfig = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated')
  }

  // Check superadmin
  const callerDoc = await db.doc(`users/${context.auth.uid}`).get()
  if (callerDoc.data()?.role !== 'superadmin') {
    throw new functions.https.HttpsError('permission-denied', 'Only superadmins can update AI config')
  }

  const { assignments } = data

  if (!assignments || !Array.isArray(assignments)) {
    throw new functions.https.HttpsError('invalid-argument', 'Invalid assignments array')
  }

  // Validate assignments
  for (const assignment of assignments) {
    if (!assignment.moduleId || !assignment.provider || !assignment.model) {
      throw new functions.https.HttpsError('invalid-argument', 'Each assignment must have moduleId, provider, and model')
    }
  }

  try {
    await db.doc('config/ai').set(
      {
        assignments,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedBy: context.auth.uid,
      },
      { merge: true }
    )

    console.log(`AI config updated by ${context.auth.uid}`)

    return { success: true }
  } catch (error) {
    console.error('Error updating AI config:', error)
    throw new functions.https.HttpsError('internal', 'Failed to update AI config')
  }
})
```

#### Adım 2.1.5: Export Functions (30 min)

**Dosya:** `stairtup-new/functions/src/index.ts` (MODIFY)

```typescript
// Auth Triggers
export { onUserCreated } from './auth/onCreate'
export { onUserDeleted } from './auth/onDelete'

// Module Functions
export { updateProgress } from './modules/progress/updateProgress'

// Admin Functions
export { setUserRole } from './admin/users' // Already enabled in Sprint 1
export { updateAIConfig } from './admin/ai-config'

// AI Functions (already exported)
export { aiChat, aiAnalyze, aiGenerate } from './ai/index'
```

#### Adım 2.1.6: Deploy & Test (1 saat)

```bash
# 1. Build functions
cd stairtup-new/functions
npm run build

# 2. Test locally with emulator
firebase emulators:start

# 3. Test triggers
# - Create new user → check Firestore for profile
# - Delete user → check Firestore for cleanup
# - Call updateProgress → check XP/level update
# - Call updateAIConfig → check config/ai document

# 4. Deploy to staging (if available)
firebase deploy --only functions --project staging

# 5. Verify deployment
firebase functions:log --project staging
```

#### Çıktılar
- ✅ onUserCreated aktif (auto-create profile)
- ✅ onUserDeleted aktif (data cleanup)
- ✅ updateProgress aktif (XP/badges)
- ✅ updateAIConfig aktif (SuperAdmin)
- ✅ Tüm functions deployed

---

### TASK 2.2: Brain Collection & Loader System (2 gün)
**Öncelik:** ⚠️ YÜKSEK
**Atanan:** Backend Dev + DevOps
**Bağımlılıklar:** Yok

#### Adım 2.2.1: Brain Collection Schema (1 saat)

**Firestore Collection:** `/brains/{brainId}`

```typescript
// Brain document interface
interface BrainDocument {
  id: string
  name: string
  description: string
  category: 'analyzer' | 'scorer' | 'generator' | 'advisor'
  moduleId: string // e.g., 'idea-forge:onboarding-analyzer'
  provider: 'openai' | 'anthropic' | 'gemini' | 'groq'
  model: string
  temperature: number
  maxTokens: number
  systemPrompt: string
  userPromptTemplate?: string
  responseFormat: 'text' | 'json'
  outputSchema?: object
  status: 'active' | 'testing' | 'deprecated'
  version: string
  createdAt: Timestamp
  updatedAt: Timestamp
  createdBy?: string
}
```

#### Adım 2.2.2: Brain Seed Script (3 saat)

**Dosya:** `stairtup-new/scripts/seed-brains.ts` (YENİ)

```typescript
import * as admin from 'firebase-admin'
import * as fs from 'fs'
import * as path from 'path'

// Initialize Firebase Admin
if (!admin.apps.length) {
  admin.initializeApp()
}

const db = admin.firestore()

// Brain definitions from documentation
const BRAINS = [
  {
    id: 'onboarding-analyzer',
    name: 'Onboarding Idea Analyzer',
    description: 'Quick 0-100 score analysis for new startup ideas during onboarding',
    category: 'analyzer',
    moduleId: 'idea-forge:onboarding-analyzer',
    provider: 'openai',
    model: 'gpt-4o-mini',
    temperature: 0.5,
    maxTokens: 300,
    systemPrompt: `You are an expert startup advisor with 20 years of experience analyzing early-stage ideas. Your specialty is quickly identifying potential and red flags in new ventures.

## Your Task
Analyze the startup idea and provide a **0-100 score** with brief rationale. Be direct, honest, and constructive.

## Scoring Guidelines
- **0-25:** Fundamental flaws (no clear problem, saturated market, no differentiation)
- **26-50:** Needs significant work (weak value prop, unclear target, high risk)
- **51-75:** Promising with caveats (good foundation, needs refinement)
- **76-100:** Strong potential (clear problem-solution fit, viable market)

## Output Format (JSON)
\`\`\`json
{
  "score": 75,
  "summary": "2-3 sentence overall assessment",
  "strengths": ["strength 1", "strength 2"],
  "concerns": ["concern 1", "concern 2"],
  "nextSteps": ["action 1", "action 2"]
}
\`\`\`

Be concise but insightful. Focus on **actionable feedback**.`,
    userPromptTemplate: `Quickly analyze this startup idea and return JSON:

**Problem:** {{problem}}
**Solution:** {{solution}}
**Target Market:** {{targetMarket}}
**Why Now:** {{whyNow}}

Provide 0-100 score with brief analysis in JSON format.`,
    responseFormat: 'json',
    outputSchema: {
      score: 'number',
      summary: 'string',
      strengths: 'string[]',
      concerns: 'string[]',
      nextSteps: 'string[]',
    },
    status: 'active',
    version: '1.0.0',
  },
  {
    id: 'idea-scorer',
    name: 'Idea Deep Scorer',
    description: 'Comprehensive 5-dimensional analysis for validated startup ideas',
    category: 'scorer',
    moduleId: 'idea-forge:deep-analysis',
    provider: 'openai',
    model: 'gpt-4o',
    temperature: 0.7,
    maxTokens: 800,
    systemPrompt: `You are an expert startup advisor with 20 years of experience evaluating startups across 5 key dimensions. You've advised hundreds of founders and have a track record of identifying unicorns early.

## Your Task
Conduct a **comprehensive 5-dimensional analysis** of the startup idea:

1. **Problem Clarity (0-100):** Is the problem well-defined, significant, and validated?
2. **Solution Viability (0-100):** Is the solution technically feasible and likely to work?
3. **Market Opportunity (0-100):** Is there a large, accessible, growing market?
4. **Competitive Advantage (0-100):** Does it have defensible differentiation?
5. **Execution Risk (0-100):** How likely is the team to successfully execute? (Lower = higher risk)

## Output Format (JSON)
\`\`\`json
{
  "overallScore": 72,
  "dimensions": {
    "problemClarity": { "score": 80, "rationale": "..." },
    "solutionViability": { "score": 70, "rationale": "..." },
    "marketOpportunity": { "score": 75, "rationale": "..." },
    "competitiveAdvantage": { "score": 65, "rationale": "..." },
    "executionRisk": { "score": 70, "rationale": "..." }
  },
  "keyStrengths": ["strength 1", "strength 2", "strength 3"],
  "criticalRisks": ["risk 1", "risk 2"],
  "recommendations": ["rec 1", "rec 2", "rec 3"]
}
\`\`\`

Overall score = weighted average (Problem 25%, Solution 25%, Market 20%, Competitive 15%, Execution 15%).`,
    userPromptTemplate: `Analyze this startup idea in depth and return JSON:

**Problem:** {{problem}}
**Solution:** {{solution}}
**Target Market:** {{targetMarket}}
**Unique Value:** {{uniqueValue}}
**Competitors:** {{competitors}}
**Why Now:** {{whyNow}}

Provide comprehensive 5-dimensional analysis in JSON format.`,
    responseFormat: 'json',
    outputSchema: {
      overallScore: 'number',
      dimensions: 'object',
      keyStrengths: 'string[]',
      criticalRisks: 'string[]',
      recommendations: 'string[]',
    },
    status: 'active',
    version: '1.0.0',
  },
]

async function seedBrains() {
  console.log('Seeding brain collection...')

  const batch = db.batch()

  for (const brain of BRAINS) {
    const brainRef = db.doc(`brains/${brain.id}`)
    batch.set(brainRef, {
      ...brain,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    })
    console.log(`- ${brain.name}`)
  }

  await batch.commit()
  console.log(`✅ Seeded ${BRAINS.length} brains`)
}

// Run seed
seedBrains()
  .then(() => {
    console.log('Brain seeding complete')
    process.exit(0)
  })
  .catch((error) => {
    console.error('Error seeding brains:', error)
    process.exit(1)
  })
```

**Package.json script:**
```json
{
  "scripts": {
    "seed:brains": "ts-node scripts/seed-brains.ts"
  }
}
```

#### Adım 2.2.3: Brain Loader (2 saat)

**Dosya:** `stairtup-new/functions/src/ai/brain-loader.ts` (YENİ)

```typescript
import * as admin from 'firebase-admin'

const db = admin.firestore()

// Cache for brain configs (30 min TTL)
const brainCache = new Map<string, { config: BrainConfig; expiresAt: number }>()
const CACHE_TTL = 30 * 60 * 1000 // 30 minutes

export interface BrainConfig {
  id: string
  name: string
  moduleId: string
  provider: string
  model: string
  temperature: number
  maxTokens: number
  systemPrompt: string
  userPromptTemplate?: string
  responseFormat: 'text' | 'json'
  status: string
}

/**
 * Get brain config by ID (with caching)
 */
export async function getBrainConfig(brainId: string): Promise<BrainConfig | null> {
  const now = Date.now()

  // Check cache
  const cached = brainCache.get(brainId)
  if (cached && cached.expiresAt > now) {
    return cached.config
  }

  // Fetch from Firestore
  try {
    const brainDoc = await db.doc(`brains/${brainId}`).get()

    if (!brainDoc.exists) {
      console.warn(`Brain not found: ${brainId}`)
      return null
    }

    const data = brainDoc.data()!
    const config: BrainConfig = {
      id: data.id,
      name: data.name,
      moduleId: data.moduleId,
      provider: data.provider,
      model: data.model,
      temperature: data.temperature,
      maxTokens: data.maxTokens,
      systemPrompt: data.systemPrompt,
      userPromptTemplate: data.userPromptTemplate,
      responseFormat: data.responseFormat || 'text',
      status: data.status,
    }

    // Cache it
    brainCache.set(brainId, {
      config,
      expiresAt: now + CACHE_TTL,
    })

    return config
  } catch (error) {
    console.error(`Error loading brain ${brainId}:`, error)
    return null
  }
}

/**
 * Get brain config by moduleId
 */
export async function getBrainByModuleId(moduleId: string): Promise<BrainConfig | null> {
  try {
    const brainsSnap = await db.collection('brains')
      .where('moduleId', '==', moduleId)
      .where('status', '==', 'active')
      .limit(1)
      .get()

    if (brainsSnap.empty) {
      console.warn(`No active brain found for module: ${moduleId}`)
      return null
    }

    const brainDoc = brainsSnap.docs[0]
    return getBrainConfig(brainDoc.id)
  } catch (error) {
    console.error(`Error finding brain for module ${moduleId}:`, error)
    return null
  }
}

/**
 * Clear cache (for testing)
 */
export function clearBrainCache(): void {
  brainCache.clear()
}
```

#### Adım 2.2.4: Integrate Brain Loader into AI Engine (1 saat)

**Dosya:** `stairtup-new/functions/src/ai/engine.ts` (MODIFY)

```typescript
import { getBrainByModuleId } from './brain-loader'

export async function getModuleAIConfig(moduleId: string): Promise<ModuleAIConfig> {
  try {
    // 1. Try loading from brain collection first
    const brainConfig = await getBrainByModuleId(moduleId)
    if (brainConfig) {
      console.log(`Using brain config for ${moduleId}: ${brainConfig.name}`)
      return {
        provider: brainConfig.provider,
        model: brainConfig.model,
        temperature: brainConfig.temperature,
        maxTokens: brainConfig.maxTokens,
        systemPrompt: brainConfig.systemPrompt,
      }
    }

    // 2. Fallback to /config/ai assignments (existing logic)
    const snap = await db.doc('config/ai').get()
    if (!snap.exists) {
      return DEFAULT_CONFIG
    }

    const data = snap.data()
    const assignments = data?.assignments || []

    const exactMatch = assignments.find((a: any) => a.moduleId === moduleId)
    if (exactMatch) {
      return {
        provider: exactMatch.provider || DEFAULT_CONFIG.provider,
        model: exactMatch.model || DEFAULT_CONFIG.model,
        temperature: exactMatch.temperature ?? DEFAULT_CONFIG.temperature,
        maxTokens: exactMatch.maxTokens || DEFAULT_CONFIG.maxTokens,
        systemPrompt: exactMatch.systemPrompt,
      }
    }

    // 3. Parent module fallback (existing logic)
    if (moduleId.includes(':')) {
      const [parentModule] = moduleId.split(':')
      const parentMatch = assignments.find((a: any) => a.moduleId === parentModule)
      if (parentMatch) {
        return {
          provider: parentMatch.provider || DEFAULT_CONFIG.provider,
          model: parentMatch.model || DEFAULT_CONFIG.model,
          temperature: parentMatch.temperature ?? DEFAULT_CONFIG.temperature,
          maxTokens: parentMatch.maxTokens || DEFAULT_CONFIG.maxTokens,
          systemPrompt: parentMatch.systemPrompt,
        }
      }
    }

    // 4. Default fallback
    return DEFAULT_CONFIG
  } catch (error) {
    console.error('Error fetching AI config:', error)
    return DEFAULT_CONFIG
  }
}
```

#### Adım 2.2.5: Firestore Rules for Brains (30 min)

**Dosya:** `stairtup-new/firestore.rules` (MODIFY)

```javascript
// Brains collection
match /brains/{brainId} {
  allow read: if isSuperAdmin();
  allow write: if isSuperAdmin();
}
```

#### Adım 2.2.6: Test (1 saat)

```bash
# 1. Seed brains
npm run seed:brains

# 2. Verify in Firestore UI
# - Open http://localhost:4000
# - Check /brains collection
# - Verify onboarding-analyzer and idea-scorer

# 3. Test brain loading
# - Call idea-forge:onboarding-analyzer
# - Check logs: "Using brain config for..."
# - Verify correct system prompt and model

# 4. Test cache
# - Call same brain twice
# - Second call should use cache (faster)

# 5. Test fallback
# - Call module without brain (e.g., 'mentor')
# - Should fallback to /config/ai assignments
```

#### Çıktılar
- ✅ /brains collection created
- ✅ 2 brains seeded (onboarding-analyzer, idea-scorer)
- ✅ Brain loader functional
- ✅ AI engine uses brains first, then fallback
- ✅ Firestore rules protect brains

---

### TASK 2.3: Module Export System (1 gün)
**Öncelik:** ⚠️ YÜKSEK
**Atanan:** Backend Dev
**Bağımlılıklar:** Yok

#### Adım 2.3.1: Export Cloud Function (4 saat)

**Dosya:** `stairtup-new/functions/src/modules/export.ts` (YENİ)

```typescript
import * as functions from 'firebase-functions'
import * as admin from 'firebase-admin'

const db = admin.firestore()
const storage = admin.storage()

/**
 * Export module data to PDF/JSON/Markdown
 */
export const moduleExport = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated')
  }

  const { projectId, moduleId, format } = data

  if (!projectId || !moduleId || !format) {
    throw new functions.https.HttpsError('invalid-argument', 'Missing required fields')
  }

  if (!['json', 'pdf', 'markdown'].includes(format)) {
    throw new functions.https.HttpsError('invalid-argument', 'Invalid format')
  }

  try {
    // 1. Get module data
    const moduleRef = db.doc(`projects/${projectId}/modules/${moduleId}`)
    const moduleDoc = await moduleRef.get()

    if (!moduleDoc.exists) {
      throw new functions.https.HttpsError('not-found', 'Module not found')
    }

    const moduleData = moduleDoc.data()!

    // 2. Generate file content
    let fileContent: Buffer
    let mimeType: string
    let fileExtension: string

    if (format === 'json') {
      fileContent = Buffer.from(JSON.stringify(moduleData, null, 2))
      mimeType = 'application/json'
      fileExtension = 'json'
    } else if (format === 'markdown') {
      const markdown = generateMarkdown(moduleId, moduleData)
      fileContent = Buffer.from(markdown)
      mimeType = 'text/markdown'
      fileExtension = 'md'
    } else if (format === 'pdf') {
      // TODO: Implement PDF generation (requires puppeteer or pdfkit)
      throw new functions.https.HttpsError('unimplemented', 'PDF export coming soon')
    } else {
      throw new functions.https.HttpsError('invalid-argument', 'Unsupported format')
    }

    // 3. Upload to Storage
    const timestamp = Date.now()
    const filename = `${moduleId}_${timestamp}.${fileExtension}`
    const filePath = `exports/${projectId}/${filename}`

    const bucket = storage.bucket()
    const file = bucket.file(filePath)

    await file.save(fileContent, {
      metadata: {
        contentType: mimeType,
        metadata: {
          projectId,
          moduleId,
          format,
          exportedBy: context.auth.uid,
          exportedAt: new Date().toISOString(),
        },
      },
    })

    // 4. Generate signed URL (7 days expiration)
    const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000
    const [url] = await file.getSignedUrl({
      action: 'read',
      expires: expiresAt,
    })

    console.log(`Module exported: ${projectId}/${moduleId} as ${format}`)

    return {
      url,
      filename,
      expiresAt: new Date(expiresAt).toISOString(),
    }
  } catch (error: any) {
    console.error('Export error:', error)
    if (error instanceof functions.https.HttpsError) {
      throw error
    }
    throw new functions.https.HttpsError('internal', 'Failed to export module')
  }
})

/**
 * Generate Markdown from module data
 */
function generateMarkdown(moduleId: string, moduleData: any): string {
  const lines: string[] = []

  lines.push(`# ${moduleId.toUpperCase()} Export`)
  lines.push(`\nExported: ${new Date().toISOString()}\n`)

  // Recursive data dump
  function dumpObject(obj: any, indent = 0): void {
    const prefix = '  '.repeat(indent)
    for (const [key, value] of Object.entries(obj)) {
      if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
        lines.push(`${prefix}**${key}:**`)
        dumpObject(value, indent + 1)
      } else if (Array.isArray(value)) {
        lines.push(`${prefix}**${key}:**`)
        value.forEach((item, idx) => {
          if (typeof item === 'object') {
            lines.push(`${prefix}  ${idx + 1}.`)
            dumpObject(item, indent + 2)
          } else {
            lines.push(`${prefix}  - ${item}`)
          }
        })
      } else {
        lines.push(`${prefix}**${key}:** ${value}`)
      }
    }
  }

  dumpObject(moduleData)

  return lines.join('\n')
}
```

#### Adım 2.3.2: Scheduled Cleanup Function (2 saat)

**Dosya:** `stairtup-new/functions/src/scheduled/cleanup.ts` (YENİ)

```typescript
import * as functions from 'firebase-functions'
import * as admin from 'firebase-admin'

const storage = admin.storage()

/**
 * Cleanup expired exports (runs daily at 2 AM)
 */
export const cleanupExpiredExports = functions.pubsub
  .schedule('0 2 * * *') // Cron: Every day at 2:00 AM
  .timeZone('UTC')
  .onRun(async (context) => {
    console.log('Starting export cleanup...')

    const bucket = storage.bucket()
    const [files] = await bucket.getFiles({ prefix: 'exports/' })

    const now = Date.now()
    const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000

    let deletedCount = 0

    for (const file of files) {
      const [metadata] = await file.getMetadata()
      const createdAt = new Date(metadata.timeCreated).getTime()

      if (createdAt < sevenDaysAgo) {
        await file.delete()
        deletedCount++
        console.log(`Deleted expired export: ${file.name}`)
      }
    }

    console.log(`Cleanup complete: ${deletedCount} files deleted`)
    return null
  })
```

#### Adım 2.3.3: Export Functions & Frontend UI (2 saat)

**Dosya:** `stairtup-new/functions/src/index.ts` (MODIFY)

```typescript
// Module Functions
export { moduleExport } from './modules/export'

// Scheduled Functions
export { cleanupExpiredExports } from './scheduled/cleanup'
```

**Dosya:** `stairtup-new/src/modules/build/idea-forge/components/ExportButton.tsx` (YENİ)

```typescript
import { useState } from 'react'
import { httpsCallable } from 'firebase/functions'
import { functions } from '@/core/firebase/config'
import { Button } from '@/shared/ui/Button'
import toast from 'react-hot-toast'

interface ExportButtonProps {
  projectId: string
  moduleId: string
}

export function ExportButton({ projectId, moduleId }: ExportButtonProps) {
  const [loading, setLoading] = useState(false)

  async function handleExport(format: 'json' | 'markdown') {
    setLoading(true)
    try {
      const exportFn = httpsCallable(functions, 'moduleExport')
      const result = await exportFn({ projectId, moduleId, format })

      const { url, filename } = result.data as { url: string; filename: string }

      // Open download link
      window.open(url, '_blank')
      toast.success(`Exported as ${filename}`)
    } catch (error: any) {
      console.error('Export failed:', error)
      toast.error(error.message || 'Failed to export')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={() => handleExport('json')}
        disabled={loading}
      >
        Export JSON
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={() => handleExport('markdown')}
        disabled={loading}
      >
        Export Markdown
      </Button>
    </div>
  )
}
```

#### Adım 2.3.4: Storage Rules Verify (30 min)

**Dosya:** `stairtup-new/storage.rules` (VERIFY)

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Exports (signed URLs only, no direct access)
    match /exports/{projectId}/{filename} {
      allow read: if false; // Signed URLs bypass this
      allow write: if false; // Only functions can write
    }
  }
}
```

#### Adım 2.3.5: Test (1 saat)

```bash
# 1. Test JSON export
# - Go to idea-forge page
# - Click "Export JSON"
# - Verify download starts
# - Check JSON content

# 2. Test Markdown export
# - Click "Export Markdown"
# - Verify markdown format
# - Check readability

# 3. Test cleanup (manual trigger)
firebase functions:shell
> cleanupExpiredExports()

# 4. Verify old files deleted
# - Upload test file with old timestamp
# - Run cleanup
# - Verify file deleted from Storage
```

#### Çıktılar
- ✅ moduleExport function working
- ✅ JSON export functional
- ✅ Markdown export functional
- ✅ Scheduled cleanup deployed
- ✅ Export UI integrated

---

### Sprint 2 Deliverables Checklist

- ✅ All disabled Cloud Functions enabled
- ✅ Brain collection created and seeded
- ✅ Brain loader integrated into AI engine
- ✅ Module export system functional (JSON + Markdown)
- ✅ Scheduled cleanup running
- ✅ All tests passing

**Sprint 2 Total Time:** 5 days
**Sprint 2 Success Metric:** Feature-complete backend, brain system operational

---

## 🔧 SPRINT 3: CODE QUALITY VE DEVOPS (10 GÜN)

### 🎯 Sprint Hedefi
Dead code cleanup, test coverage 60%+, CI/CD pipeline, doc sync process.

---

### TASK 3.1: Dead Code Cleanup (0.5 gün)
**Öncelik:** 📋 ORTA
**Atanan:** Frontend Dev
**Bağımlılıklar:** Yok

#### Adım 3.1.1: Remove Unused Context Assembly (1 saat)

**Dosya:** `stairtup-new/src/core/ai-engine/context.ts` (DELETE)

```bash
# Delete the file entirely
rm src/core/ai-engine/context.ts
```

#### Adım 3.1.2: Remove Unused Prompts (30 min)

**Dosya:** `stairtup-new/src/core/ai-engine/prompts/` (CLEANUP)

```bash
# Keep only brain prompts
# Delete module-specific prompts that are unused
rm -rf src/core/ai-engine/prompts/idea-forge.ts
rm -rf src/core/ai-engine/prompts/mentor.ts
# etc.

# Keep only:
# - brains/onboarding-analyzer.ts
# - brains/idea-scorer.ts
```

#### Adım 3.1.3: Update Imports (30 min)

```bash
# Search for any imports of deleted files
grep -r "from '@/core/ai-engine/context'" src/
grep -r "from './context'" src/

# Remove or fix imports
```

#### Çıktılar
- ✅ Dead code removed
- ✅ No broken imports
- ✅ Codebase cleaner

---

### TASK 3.2: Test Coverage 60%+ (5 gün)
**Öncelik:** 📋 ORTA
**Atanan:** QA + Backend Dev + Frontend Dev
**Bağımlılıklar:** Yok

#### Adım 3.2.1: AI Engine Tests (1 gün)

**Dosya:** `stairtup-new/functions/src/ai/engine.test.ts` (YENİ)

```typescript
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import * as admin from 'firebase-admin'
import { getModuleAIConfig, callAI } from './engine'

describe('AI Engine', () => {
  beforeEach(async () => {
    // Setup test data
    await admin.firestore().doc('config/ai').set({
      assignments: [
        { moduleId: 'test-module', provider: 'openai', model: 'gpt-4o-mini', temperature: 0.5 },
      ],
    })
  })

  afterEach(async () => {
    // Cleanup
    await admin.firestore().doc('config/ai').delete()
  })

  describe('getModuleAIConfig', () => {
    it('should return exact match config', async () => {
      const config = await getModuleAIConfig('test-module')
      expect(config.provider).toBe('openai')
      expect(config.model).toBe('gpt-4o-mini')
    })

    it('should fallback to parent module', async () => {
      const config = await getModuleAIConfig('test-module:submodule')
      expect(config.provider).toBe('openai')
    })

    it('should return default config if not found', async () => {
      const config = await getModuleAIConfig('nonexistent')
      expect(config.provider).toBe('openai') // DEFAULT_CONFIG
    })
  })

  describe('callAI', () => {
    it('should call AI with system prompt', async () => {
      // Mock provider
      // Test actual AI call (integration test)
    })
  })
})
```

#### Adım 3.2.2: Firestore Rules Tests (1 gün)

**Dosya:** `stairtup-new/firestore.rules.test.ts` (EXPAND)

```typescript
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  RulesTestEnvironment,
} from '@firebase/rules-unit-testing'
import * as fs from 'fs'

describe('Firestore Security Rules', () => {
  let testEnv: RulesTestEnvironment

  beforeAll(async () => {
    testEnv = await initializeTestEnvironment({
      projectId: 'test-project',
      firestore: {
        rules: fs.readFileSync('firestore.rules', 'utf8'),
      },
    })
  })

  afterAll(async () => {
    await testEnv.cleanup()
  })

  describe('User role security', () => {
    // ... existing tests ...
  })

  describe('Project access', () => {
    it('should allow project member to read project', async () => {
      // Test
    })

    it('should NOT allow non-member to read project', async () => {
      // Test
    })
  })

  describe('Config security', () => {
    it('should allow superadmin to read config', async () => {
      // Test
    })

    it('should NOT allow normal user to read config', async () => {
      // Test
    })
  })

  describe('Brain security', () => {
    it('should allow superadmin to read/write brains', async () => {
      // Test
    })

    it('should NOT allow normal user to write brains', async () => {
      // Test
    })
  })
})
```

#### Adım 3.2.3: Module API Tests (1 gün)

**Dosya:** `stairtup-new/src/modules/onboarding/api.test.ts` (YENİ)

```typescript
import { describe, it, expect, vi } from 'vitest'
import { runFastInsight } from './api'

// Mock AI engine
vi.mock('@/core/ai-engine/engine', () => ({
  analyze: vi.fn().mockResolvedValue({
    content: JSON.stringify({
      score: 75,
      summary: 'Test summary',
      strengths: ['Good problem'],
      concerns: ['Market competition'],
      nextSteps: ['Validate'],
    }),
  }),
}))

describe('Onboarding API', () => {
  describe('runFastInsight', () => {
    it('should return FastInsight with score', async () => {
      const result = await runFastInsight('project-1', {
        problem: 'Test problem',
        solution: 'Test solution',
        targetMarket: 'Startups',
        whyNow: 'AI boom',
      })

      expect(result.score).toBe(75)
      expect(result.summary).toBe('Test summary')
      expect(result.strengths).toHaveLength(1)
    })

    it('should handle AI errors gracefully', async () => {
      // Test error handling
    })
  })
})
```

#### Adım 3.2.4: Component Tests (1 gün)

**Dosya:** `stairtup-new/src/modules/onboarding/OnboardingWizard.test.tsx` (YENİ)

```typescript
import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { OnboardingWizard } from './OnboardingWizard'

describe('OnboardingWizard', () => {
  it('should render first step', () => {
    render(<OnboardingWizard />)
    expect(screen.getByText(/What problem/i)).toBeInTheDocument()
  })

  it('should navigate to next step', async () => {
    render(<OnboardingWizard />)

    const input = screen.getByLabelText(/Problem/i)
    fireEvent.change(input, { target: { value: 'Test problem' } })

    const nextButton = screen.getByText(/Next/i)
    fireEvent.click(nextButton)

    await waitFor(() => {
      expect(screen.getByText(/Solution/i)).toBeInTheDocument()
    })
  })

  it('should show AI insight after completion', async () => {
    // Test full flow
  })
})
```

#### Adım 3.2.5: Coverage Report (1 gün)

```bash
# 1. Run all tests with coverage
npm run test:coverage

# 2. Check coverage report
open coverage/index.html

# 3. Target coverage:
# - AI Engine: 80%+
# - Security Rules: 90%+
# - Module APIs: 70%+
# - Components: 60%+
# - Overall: 60%+

# 4. Add more tests for uncovered areas
```

#### Çıktılar
- ✅ Test coverage 60%+
- ✅ All critical paths tested
- ✅ CI-ready test suite

---

### TASK 3.3: CI/CD Pipeline (2 gün)
**Öncelik:** 📋 ORTA
**Atanan:** DevOps
**Bağımlılıklar:** TASK 3.2

#### Adım 3.3.1: GitHub Actions Workflows (3 saat)

**Dosya:** `.github/workflows/test.yml` (YENİ)

```yaml
name: Test

on:
  pull_request:
    branches: [main, develop]
  push:
    branches: [main, develop]

jobs:
  test:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'

      - name: Install dependencies
        run: |
          npm ci
          cd functions && npm ci

      - name: Lint
        run: npm run lint

      - name: Type check
        run: npm run type-check

      - name: Run tests
        run: npm run test:coverage

      - name: Upload coverage
        uses: codecov/codecov-action@v3
        with:
          files: ./coverage/coverage-final.json

      - name: Build
        run: |
          npm run build
          cd functions && npm run build
```

**Dosya:** `.github/workflows/deploy.yml` (YENİ)

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'

      - name: Install dependencies
        run: |
          npm ci
          cd functions && npm ci

      - name: Run tests
        run: npm run test

      - name: Build
        run: |
          npm run build
          cd functions && npm run build

      - name: Deploy to Firebase
        uses: w9jds/firebase-action@master
        with:
          args: deploy --only hosting,functions
        env:
          FIREBASE_TOKEN: ${{ secrets.FIREBASE_TOKEN }}

      - name: Notify deployment
        run: echo "Deployed to production"
```

#### Adım 3.3.2: Pre-commit Hooks (2 saat)

**Dosya:** `.husky/pre-commit` (YENİ)

```bash
#!/bin/sh
. "$(dirname "$0")/_/husky.sh"

npm run lint-staged
```

**Package.json:**

```json
{
  "lint-staged": {
    "*.{ts,tsx}": [
      "eslint --fix",
      "prettier --write"
    ]
  },
  "scripts": {
    "prepare": "husky install"
  }
}
```

#### Adım 3.3.3: Setup Secrets (1 saat)

```bash
# 1. Generate Firebase token
firebase login:ci

# 2. Add to GitHub Secrets
# - Go to GitHub repo → Settings → Secrets
# - Add FIREBASE_TOKEN

# 3. Add other secrets if needed
# - OPENAI_API_KEY (for tests)
# - etc.
```

#### Adım 3.3.4: Test Pipeline (2 saat)

```bash
# 1. Push to test branch
git checkout -b test/ci-pipeline
git push origin test/ci-pipeline

# 2. Create PR
# - Verify test.yml runs
# - Check coverage report
# - Verify lint passes

# 3. Merge to main
# - Verify deploy.yml runs
# - Check deployment status
# - Verify site is live

# 4. Monitor logs
firebase functions:log --project production
```

#### Çıktılar
- ✅ CI/CD pipeline functional
- ✅ Auto-deploy on main push
- ✅ Pre-commit hooks active
- ✅ Test coverage enforced

---

### TASK 3.4: Documentation Sync Process (2 gün)
**Öncelik:** 📋 ORTA
**Atanan:** Tech Writer + Backend Dev
**Bağımlılıklar:** Yok

#### Adım 3.4.1: PR Template (1 saat)

**Dosya:** `.github/pull_request_template.md` (YENİ)

```markdown
## Description
<!-- Describe your changes -->

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-reviewed code
- [ ] Commented complex logic
- [ ] Updated documentation (if needed)
- [ ] Added tests
- [ ] All tests passing
- [ ] No new warnings

## Documentation Updates
- [ ] Updated CLAUDE.md (if architecture changed)
- [ ] Updated relevant docs in stairtup-docs/
- [ ] Updated brain specs (if AI changed)
- [ ] Updated CHANGELOG.md

## Testing
<!-- Describe testing done -->

## Screenshots
<!-- If UI changes -->
```

#### Adım 3.4.2: CHANGELOG Discipline (2 saat)

**Dosya:** `stairtup-tasks/CHANGELOG.md` (UPDATE)

```markdown
# CHANGELOG

All notable changes to Stairtup V2.0 will be documented here.

## [Unreleased]

### Added (Sprint 3)
- CI/CD pipeline with GitHub Actions
- Pre-commit hooks for linting
- Test coverage 60%+ achieved
- Documentation sync process

### Added (Sprint 2)
- Brain collection and loader system
- Module export system (JSON, Markdown)
- Enabled all disabled Cloud Functions
- Scheduled export cleanup

### Added (Sprint 1)
- API keys migrated to Secret Manager
- Firestore role security fixed
- Brain system prompt integration
- Sub-module routing for AI
- Conversation token limit and pruning

### Fixed
- Privilege escalation vulnerability
- ModuleId collision
- Conversation overflow
- Dead code removed

## [1.0.0] - 2026-01-15

### Initial Release
- MVP features implemented
- 24 tasks completed
```

#### Adım 3.4.3: Quarterly Doc Audit Process (2 saat)

**Dosya:** `stairtup-docs/DOC_AUDIT_CHECKLIST.md` (YENİ)

```markdown
# Documentation Audit Checklist

Run this audit every quarter to ensure docs are in sync with code.

## Architecture Alignment

- [ ] ARCHITECTURE.md matches actual tech stack
- [ ] Directory structure accurate
- [ ] Module system description current

## API Documentation

- [ ] All Cloud Functions documented in API.md
- [ ] Function signatures correct
- [ ] Request/response examples valid

## Database Schema

- [ ] All Firestore collections listed in DATABASE.md
- [ ] Schema changes reflected
- [ ] Security rules documented

## AI Engine

- [ ] Provider list current in AI_ENGINE.md
- [ ] Brain specs match /brains collection
- [ ] System prompts documented

## Code-Doc Cross-Check

```bash
# Run these checks:

# 1. Count Cloud Functions
grep -r "export const" functions/src/index.ts | wc -l
# Compare with API.md function list

# 2. List Firestore collections
# Check Firestore UI vs DATABASE.md

# 3. List brain documents
# Check /brains collection vs stairtup-brains/*.md

# 4. Check deprecated features
grep -r "deprecated" src/
# Remove from docs if not in code
```

## Update Process

1. Create branch: `docs/quarterly-audit-YYYY-QQ`
2. Run checks above
3. Update docs
4. Create PR with findings
5. Merge and publish
```

#### Adım 3.4.4: Auto-Doc Generation Setup (3 saat)

**Dosya:** `package.json` (ADD SCRIPTS)

```json
{
  "scripts": {
    "docs:generate": "typedoc --out docs/api src",
    "docs:serve": "http-server docs/api",
    "docs:check": "ts-node scripts/check-doc-sync.ts"
  }
}
```

**Dosya:** `scripts/check-doc-sync.ts` (YENİ)

```typescript
/**
 * Check if documentation is in sync with code
 */
import * as fs from 'fs'
import * as path from 'path'

interface SyncIssue {
  type: 'missing' | 'outdated' | 'deprecated'
  file: string
  message: string
}

const issues: SyncIssue[] = []

// 1. Check Cloud Functions
const indexTs = fs.readFileSync('functions/src/index.ts', 'utf8')
const exportedFunctions = indexTs.match(/export \{ \w+ \}/g) || []
console.log(`Found ${exportedFunctions.length} exported functions`)

// 2. Check API.md for function docs
const apiMd = fs.readFileSync('stairtup-docs/docs/API.md', 'utf8')
for (const fn of exportedFunctions) {
  const fnName = fn.match(/\w+/)![0]
  if (!apiMd.includes(fnName)) {
    issues.push({
      type: 'missing',
      file: 'API.md',
      message: `Function ${fnName} not documented`,
    })
  }
}

// 3. Check for commented functions
const commentedFns = indexTs.match(/\/\/ export \{ \w+ \}/g) || []
if (commentedFns.length > 0) {
  issues.push({
    type: 'outdated',
    file: 'functions/src/index.ts',
    message: `${commentedFns.length} functions are commented out`,
  })
}

// 4. Report issues
if (issues.length === 0) {
  console.log('✅ Documentation is in sync!')
  process.exit(0)
} else {
  console.log(`❌ Found ${issues.length} sync issues:\n`)
  issues.forEach(issue => {
    console.log(`[${issue.type.toUpperCase()}] ${issue.file}: ${issue.message}`)
  })
  process.exit(1)
}
```

#### Çıktılar
- ✅ PR template enforces doc updates
- ✅ CHANGELOG discipline established
- ✅ Quarterly audit checklist ready
- ✅ Auto-doc sync checks

---

### Sprint 3 Deliverables Checklist

- ✅ Dead code cleaned up
- ✅ Test coverage 60%+
- ✅ CI/CD pipeline running
- ✅ Documentation sync process established
- ✅ Production-ready codebase

**Sprint 3 Total Time:** 10 days
**Sprint 3 Success Metric:** Sustainable, maintainable codebase with automated quality checks

---

## 📊 FINAL IMPLEMENTATION SUMMARY

### Total Timeline: 4 Weeks (20 İş Günü)

| Sprint | Duration | Tasks | Priority | Status |
|--------|----------|-------|----------|--------|
| Sprint 1 | 5 gün | 5 tasks | 🔴 CRITICAL | Ready to start |
| Sprint 2 | 5 gün | 3 tasks | ⚠️ HIGH | Depends on Sprint 1 |
| Sprint 3 | 10 gün | 4 tasks | 📋 MEDIUM | Depends on Sprint 2 |

### Resource Allocation

| Role | Sprint 1 | Sprint 2 | Sprint 3 | Total |
|------|----------|----------|----------|-------|
| Backend Dev | 4 gün | 5 gün | 6 gün | 15 gün |
| Frontend Dev | 2 gün | 0 gün | 4 gün | 6 gün |
| DevOps | 1 gün | 1 gün | 3 gün | 5 gün |
| QA | 0 gün | 0 gün | 5 gün | 5 gün |
| Tech Writer | 0 gün | 0 gün | 2 gün | 2 gün |

### Success Metrics

**Sprint 1 (Critical Fixes):**
- ✅ Zero production-blocking security issues
- ✅ API keys encrypted in Secret Manager
- ✅ AI quality improved with brain prompts
- ✅ Token costs under control

**Sprint 2 (Infrastructure):**
- ✅ All Cloud Functions enabled
- ✅ Brain system fully operational
- ✅ Export functionality working

**Sprint 3 (Quality):**
- ✅ Test coverage 60%+
- ✅ CI/CD auto-deploying
- ✅ Documentation in sync

### Risk Mitigation

**High Risk Areas:**
1. **Secret Manager Migration:** Test thoroughly in staging first
2. **Firestore Rules Change:** Deploy during low-traffic hours
3. **Token Pruning:** Monitor conversation quality after implementation

**Rollback Plans:**
- Each sprint has independent deployments
- Can rollback individual Cloud Functions
- Firestore rules can be reverted instantly

### Post-Implementation Monitoring

**Week 1 After Deployment:**
- Monitor Secret Manager API calls (should be cached, low volume)
- Check Firestore rule rejections (log denied attempts)
- Monitor AI token usage (should decrease after pruning)
- Watch for AI quality issues (user feedback)

**Week 2-4:**
- Review test coverage trends
- Monitor CI/CD pipeline success rate
- Check documentation drift (run audit)

### Next Steps After Completion

1. **Production Deployment**
   - Staging deploy → Test → Production deploy
   - Smoke tests on production
   - User acceptance testing

2. **Performance Optimization**
   - Cloud Functions cold start optimization
   - Firestore query optimization
   - Frontend bundle size reduction

3. **Feature Enhancements**
   - PDF export (currently unimplemented)
   - Advanced brain management UI
   - A/B testing for prompts

---

## ✅ IMPLEMENTATION READINESS CHECKLIST

### Pre-Implementation
- [ ] Backup production Firestore data
- [ ] Setup staging environment
- [ ] Create GCP Secret Manager secrets
- [ ] Notify team of implementation schedule
- [ ] Prepare rollback scripts

### Sprint 1 Go/No-Go
- [ ] All team members available
- [ ] Staging environment ready
- [ ] GCP credentials configured
- [ ] Firebase CLI up to date

### Sprint 2 Go/No-Go
- [ ] Sprint 1 fully tested in staging
- [ ] No critical bugs from Sprint 1
- [ ] Firestore emulator tested

### Sprint 3 Go/No-Go
- [ ] Sprint 2 deployed to staging
- [ ] Test suite passing
- [ ] CI/CD pipeline configured

### Production Deployment
- [ ] All sprints completed
- [ ] Staging fully tested
- [ ] User acceptance testing passed
- [ ] Rollback plan documented
- [ ] Team on standby for monitoring

---

## 📞 SUPPORT & ESCALATION

**Implementation Lead:** Backend Dev
**Technical Support:** DevOps
**Quality Assurance:** QA Lead

**Escalation Path:**
1. Implementation issue → Implementation Lead
2. Infrastructure issue → DevOps
3. Quality concern → QA Lead
4. Critical blocker → Tech Lead

**Communication Channels:**
- Daily standups: 9:00 AM
- Slack: #stairtup-implementation
- Issues: GitHub Issues

---

**Plan Sonu**

*Bu implementation plan, Comprehensive Analysis Report'taki 12 bulguyu 3 sprint'te çözmeyi hedefler. Her task için detaylı adımlar, kod snippet'leri, ve test planları içerir.*
