# [Brain Name] Brain 🧠

## Genel Bakış

[1-2 cümle: Bu brain ne yapıyor? Hangi analizi/kararı/üretimi gerçekleştiriyor?]

**Kategori:** [Analyzer 📊 / Scorer 🎯 / Generator ✨ / Suggester 💡 / Predictor 🔮]
**AI Provider:** [OpenAI / Anthropic / Gemini / Groq]
**Model:** [gpt-4o-mini / claude-sonnet-4 / etc.]
**Status:** [🚧 Planned / ✅ Production / 🔴 Deprecated]

---

## AI Configuration

- **Provider:** [OpenAI / Anthropic / Gemini / Groq]
- **Model:** `[exact-model-name]`
- **Temperature:** [0.0-2.0] ([deterministic / balanced / creative])
- **Max Tokens:** [number] ([fast / comprehensive])
- **Response Format:** [JSON / Text / Markdown]
- **Timeout:** [seconds]

---

## Trigger Points

### [Automatic / Manual] Trigger
**When:** [User action veya system event açıklaması]

**Location:** `src/path/to/file.ts:123-456`

```typescript
// Trigger code snippet
async function triggerBrain() {
  // ...
}
```

**Characteristics:**
- [✅ / ❌] Non-blocking
- [✅ / ❌] Runs in background
- [✅ / ❌] User sees loading state
- [✅ / ❌] Results saved to Firestore

---

## Input Context

### Input Data Structure
```typescript
interface BrainInput {
  field1: string
  field2: number
  field3?: boolean
}
```

### Example Input
```typescript
{
  field1: "example value",
  field2: 100,
  field3: true
}
```

### Context Size
- **Average Input:** ~[X] tokens
- **Variables:** [N] fields
- **Character Limit:** [if applicable]

---

## System Prompt

```
[Actual system prompt - full text]

Be specific, include:
- Role definition ("You are an expert...")
- Task description
- Output format requirements
- Quality guidelines
```

---

## User Prompt Template

```typescript
const prompt = `[Dynamic prompt template with ${variables}]

[Instructions for AI]

[Output format specification]
`
```

---

## Output Schema

### [JSON / Text] Structure
```typescript
interface BrainOutput {
  field1: type
  field2: type
}
```

### Example Output
```json
{
  "field1": "value1",
  "field2": 123
}
```

### [Score Ranges / Content Types / Decision Logic]
[Eğer scoring brain ise: score ranges açıklaması]
[Eğer generator ise: content types açıklaması]
[Eğer suggester ise: suggestion logic açıklaması]

---

## Post-Processing

### Location
`src/path/to/file.ts:lines`

### Steps

**1. Parse Response**
```typescript
// Parsing logic
```

**2. Validation**
```typescript
// Validation rules
```

**3. Storage**
```typescript
// Firestore write
```

### Fallback Strategy
```typescript
// What happens if AI fails?
return {
  // Fallback response
}
```

---

## Firestore Storage

### Path
`/collection/{id}/subcollection/{docId}`

### Field Added/Updated
```json
{
  "existingField": "...",
  "newFieldFromBrain": {
    "data": "...",
    "analyzedAt": "2026-01-29T..."
  }
}
```

### Merge Strategy
[How data is written: merge / overwrite / append]

---

## Cost Analysis

### Token Usage
**Input:**
- System prompt: ~[X] tokens
- User prompt template: ~[X] tokens
- Actual data: ~[X] tokens
- **Total Input:** ~[X] tokens

**Output:**
- Expected response: ~[X] tokens
- **Total Output:** ~[X] tokens

### Cost Calculation
**Model:** [model-name]
- Input: $[X] per 1M tokens
- Output: $[X] per 1M tokens

**Per Request:**
```
Input:  [X] tokens × $[X] / 1M = $[X]
Output: [X] tokens × $[X] / 1M = $[X]
───────────────────────────────────────
Total: $[X] per request
```

### Monthly Volume
**Assumptions:**
- [X] new requests/month
- [Additional assumptions]
- **Monthly Requests:** [X]

**Monthly Cost:**
```
[X] requests × $[X] = $[X]/month
```

### Scale Estimates
- **1,000 requests/month:** $[X]
- **10,000 requests/month:** $[X]
- **100,000 requests/month:** $[X]

---

## Performance

### Response Time
**Measured:**
- p50 (median): [X]s
- p90: [X]s
- p99: [X]s
- Max (timeout): [X]s

**Target:** <[X]s for 90% of requests

### Success Rate
**Current:** [X]%

**Failure Modes:**
- [Failure type 1]: [X]%
- [Failure type 2]: [X]%

### Fallback Strategy
```typescript
// Error handling code
```

---

## Example Request/Response

### Request
```typescript
{
  // Full AI engine request
}
```

### Response (Success)
```json
{
  // Full AI response
}
```

### Response (Fallback)
```json
{
  // Fallback response when AI fails
}
```

---

## Testing

### Unit Tests
```typescript
describe('BrainName', () => {
  it('should [test case 1]', async () => {
    // Test code
  })

  it('should [test case 2]', async () => {
    // Test code
  })
})
```

### Integration Tests
```typescript
// With Firebase Emulators + real AI
describe('BrainName E2E', () => {
  it('should [end-to-end scenario]', async () => {
    // E2E test
  })
})
```

### Manual Testing Checklist
- [ ] Test with [scenario 1]
- [ ] Test with [scenario 2]
- [ ] Verify cost in AI provider dashboard
- [ ] Test failure scenarios

---

## Related Brains

### [Related Brain Name]
**Relationship:** [How they interact]

### Context Sharing
[What data/context is shared between brains]

---

## Changelog

### YYYY-MM-DD - vX.Y [✅ / 🚧]
- Change 1
- Change 2

### Future Optimizations
- [ ] Optimization 1
- [ ] Optimization 2

---

## Metrics Dashboard

### Current Performance
```
[Status] Success Rate: X%
[Status] Avg Response Time: Xs
[Status] Cost per Request: $X
[Status] Monthly Cost (100 users): $X
```

### Monitoring
- [Monitoring source 1]
- [Monitoring source 2]

---

**Brain Type:** [Analyzer 📊 / Scorer 🎯 / Generator ✨ / Suggester 💡 / Predictor 🔮]
**Status:** [🚧 Planned / ✅ Production / 🔴 Deprecated]
**Last Updated:** YYYY-MM-DD
**Version:** X.Y
**Monthly Cost:** ~$X ([Y] users)
