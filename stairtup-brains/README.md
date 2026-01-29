# STAIRTUP BRAINS 🧠

Bu klasör, Stairtup platformunun **AI-powered analiz ve karar sistemlerini** dokümante eder. Her "brain", yapay zeka kullanarak veri analizi yapan, öneriler üreten veya karar veren bir motor/sistemi temsil eder.

---

## 🎯 Brain Nedir?

**Brain (Beyin)**, platformda yapay zeka kullanarak:
- 📊 **Veri analizi** yapan
- 💡 **Öneriler** üreten
- 🎯 **Scoring/rating** yapan
- 🤖 **Karar veren**
- ✨ **İçerik üreten**

sistemlerdir.

### Brain ÖRNEKLERİ ✅
- Onboarding verilerini analiz edip startup'a puan veren AI
- Market research yapıp competitor landscape oluşturan AI
- Pivot önerileri yapan AI
- Customer interview soruları üreten AI
- Pitch deck için copy yazan AI

### Brain DEĞİL ❌
- Project switching logic (regular code)
- CRUD operations (database işlemleri)
- UI state management (Zustand stores)
- Routing logic (React Router)
- Form validation (client-side logic)

**Kısaca:** Eğer AI/LLM kullanıyorsa → **BRAIN** 🧠

---

## 📋 Mevcut Brains

| Brain | AI Provider | Modül | Status |
|-------|-------------|-------|--------|
| [onboarding-analyzer](./onboarding-analyzer-brain.md) | OpenAI GPT-4o-mini | Onboarding | ✅ Active |
| [idea-scorer](./idea-scorer-brain.md) | OpenAI GPT-4o-mini | Idea Forge | ✅ Active |
| [market-intel-generator](./market-intel-brain.md) | OpenAI GPT-4o | Market Intel | 🚧 Planned |
| [pivot-suggester](./pivot-suggester-brain.md) | Claude Sonnet 4 | Pivot Lab | 🚧 Planned |
| [interview-script-generator](./interview-script-brain.md) | OpenAI GPT-4o-mini | Validation | 🚧 Planned |

---

## 🏗️ Yeni Brain Oluşturma Rehberi

### 1. Ne Zaman Brain Oluşturulmalı?

Aşağıdaki durumlarda yeni bir brain dokümantasyonu oluşturun:

✅ **AI/LLM kullanılıyor**
- Örnek: GPT-4 ile idea analysis, Claude ile market research

✅ **Prompt engineering içeriyor**
- Örnek: System prompt + user context + structured output

✅ **Scoring/rating algoritması AI-powered**
- Örnek: 0-100 score hesaplama, strength/weakness extraction

✅ **İçerik üretimi yapıyor**
- Örnek: Interview questions, pitch deck copy, email templates

✅ **Karar verici sistem AI-powered**
- Örnek: "Bu pivot önerilir mi?" decision logic

❌ **Ne Zaman Oluşturulmamali:**
- Regular backend logic (API calls, database queries)
- Frontend state management (Zustand, React state)
- CRUD operations (createProject, updateUser)
- UI/UX logic (button states, form validation)

---

## 📝 Brain Dosyası Template

Her brain dosyası şu yapıyı takip etmelidir:

```markdown
# [BRAIN ADI] Brain 🧠

## Genel Bakış
[Bu brain ne analiz ediyor/üretiyor?]

## AI Configuration
- **Provider:** OpenAI / Anthropic / Gemini / Groq
- **Model:** gpt-4o-mini / claude-sonnet-4 / etc.
- **Temperature:** 0.7
- **Max Tokens:** 500
- **Response Format:** JSON / Text

## Trigger Points
[Ne zaman tetikleniyor? Hangi user action'da?]

## Input Context
[AI'ya ne gönderiliyor? Hangi veriler context olarak ekleniyor?]

## System Prompt
```
[Actual system prompt veya prompt template]
```

## User Prompt Template
```
[Dynamic user prompt template]
```

## Output Schema
[AI'dan ne dönüyor? JSON schema veya expected format]

## Post-Processing
[AI response'u nasıl işliyoruz? Parse, validation, storage]

## Firestore Storage
[Sonuç nereye yazılıyor?]

## Cost Analysis
- **Average Input Tokens:** X
- **Average Output Tokens:** Y
- **Cost per Request:** $Z
- **Monthly Volume:** W requests
- **Monthly Cost:** $A

## Performance
- **Response Time:** Xms
- **Success Rate:** Y%
- **Fallback Strategy:** [Eğer AI fail ederse ne oluyor?]

## Example Request/Response
[Gerçek örnek]

## Testing
[Bu brain'i nasıl test ediyoruz?]

## Related Brains
[Hangi diğer brains ile etkileşiyor?]
```

---

## 🎨 Brain Kategorileri

### 1. **Analyzer Brains** 📊
Veri analiz edip insight çıkarır

**Örnekler:**
- `onboarding-analyzer-brain.md` - Startup fikri analizi
- `validation-analyzer-brain.md` - Customer interview sonuçları analizi
- `traction-analyzer-brain.md` - Growth metrics analizi

### 2. **Scorer Brains** 🎯
Scoring/rating yapar

**Örnekler:**
- `idea-scorer-brain.md` - Startup fikri scoring (0-100)
- `market-fit-scorer-brain.md` - Product-market fit scoring
- `pitch-readiness-scorer-brain.md` - Pitch deck readiness

### 3. **Generator Brains** ✨
İçerik üretir

**Örnekler:**
- `interview-script-generator-brain.md` - Customer interview soruları
- `competitor-generator-brain.md` - Competitor list + analysis
- `pitch-copy-generator-brain.md` - Pitch deck slide copy

### 4. **Suggester Brains** 💡
Öneriler yapar

**Örnekler:**
- `pivot-suggester-brain.md` - Pivot strategy önerileri
- `channel-suggester-brain.md` - Marketing channel önerileri
- `pricing-suggester-brain.md` - Pricing strategy önerileri

### 5. **Predictor Brains** 🔮
Tahmin/forecast yapar

**Örnekler:**
- `tam-estimator-brain.md` - TAM/SAM/SOM estimation
- `runway-predictor-brain.md` - Cash runway prediction
- `growth-predictor-brain.md` - Growth trajectory forecast

---

## 📚 Brain Kullanım Örnekleri

### Senaryo 1: Yeni Kullanıcı Onboarding Tamamladı

```typescript
// 1. Onboarding tamamlandı
await completeOnboarding({ ... })

// 2. AI Brain tetiklenir
const insight = await OnboardingAnalyzerBrain.analyze({
  problem: "Students struggle...",
  solution: "AI-powered tutoring...",
  targetAudience: "High school students...",
  valueProp: "Affordable 24/7..."
})

// 3. Brain output
{
  score: 75,
  observations: [
    "Strong problem definition with clear pain point",
    "Large addressable market in education sector"
  ],
  strengths: ["Clear target audience", "Scalable solution"],
  weaknesses: ["High competition from Khan Academy"],
  recommendations: ["Focus on test prep niche first"]
}

// 4. UI'da göster
<AIInsights score={75} observations={...} />
```

### Senaryo 2: Kullanıcı Market Intel İstiyor

```typescript
// 1. User clicks "Generate Competitor Analysis"
const competitors = await MarketIntelBrain.generateCompetitors({
  industry: "Edtech",
  problem: "Affordable tutoring",
  solution: "AI platform"
})

// 2. Brain uses GPT-4 to research
// System Prompt: "You are a market research expert..."
// User Prompt: "Find 5 competitors for an AI tutoring platform..."

// 3. Brain output
[
  {
    name: "Khan Academy",
    strength: "Free, massive library",
    weakness: "Not personalized"
  },
  // ... 4 more
]

// 4. UI'da göster + user can edit
```

### Senaryo 3: Pivot Önerisi

```typescript
// 1. User completes validation interviews
// 2. Pivot Suggester Brain triggers automatically

const pivots = await PivotSuggesterBrain.suggest({
  coreProfile: { ... },
  validationData: {
    interviews: 15,
    positiveSignals: 3,
    negativeSignals: 12
  },
  marketIntel: { ... }
})

// 3. Brain output (using Claude Sonnet 4)
[
  {
    type: "customer",
    from: "High school students",
    to: "College students preparing for grad school",
    reasoning: "Interviews showed college students have 10x willingness to pay..."
  },
  // ... 2 more pivot options
]
```

---

## 🔄 Brain Güncelleme Süreci

### Bir brain ne zaman güncellenmeli?

1. **Prompt değiştiğinde**
   - System prompt optimize edilirse
   - User prompt template değişirse

2. **Model değiştiğinde**
   - gpt-4o-mini → gpt-4o upgrade
   - OpenAI → Anthropic switch

3. **Output schema değiştiğinde**
   - Yeni field eklenirse
   - JSON structure değişirse

4. **Performance iyileştirme**
   - Token optimization
   - Response time improvements

### Güncelleme Workflow

```bash
# 1. İlgili brain dosyasını bul
cd stairtup-brains

# 2. Güncelle
# - System Prompt section
# - Cost Analysis (new token counts)
# - Example Request/Response

# 3. Changelog ekle
# "### 2026-01-29 - Optimized prompt, reduced tokens by 30%"

# 4. Commit
git commit -m "[BRAIN] Optimize onboarding-analyzer prompt"
```

---

## 🎯 Brain Yazma Best Practices

### ✅ DO

1. **Actual prompts ekle**
   ```
   System Prompt:
   "You are an expert startup advisor with 20 years of experience..."
   ```

2. **Token counts göster**
   ```
   Input: ~350 tokens
   Output: ~200 tokens
   Cost: $0.00033 per request
   ```

3. **Real examples ver**
   ```json
   Request: { problem: "Students struggle...", ... }
   Response: { score: 75, observations: [...] }
   ```

4. **Fallback strategy belirt**
   ```
   If AI fails:
   → Return default score: 50
   → Show "Analysis pending" message
   → Retry after 5s (max 3 times)
   ```

5. **Test scenarios ekle**
   ```
   Test 1: Valid startup idea → Score 70-90
   Test 2: Vague idea → Score 30-50
   Test 3: Invalid input → Fallback response
   ```

### ❌ DON'T

1. **Implementation details koyma**
   - Nasıl call edildiği (o code'da)
   - UI logic (o component'te)

2. **Her AI call'u brain yapma**
   - Spark chat → Brain değil (general conversation)
   - Translation → Brain değil (simple API call)

3. **Prompt'u gizleme**
   - Brain'in değeri prompt'ta
   - Komple paylaş ki optimize edilebilsin

4. **Cost analysis atlama**
   - AI calls pahalı olabilir
   - Her brain'in maliyeti bilinmeli

---

## 🔍 Brain Arama Rehberi

### Problem: "Startup fikrim için AI feedback almak istiyorum"
→ `onboarding-analyzer-brain.md`

### Problem: "Market research yapmam lazım"
→ `market-intel-brain.md`

### Problem: "Pivot yapmalı mıyım?"
→ `pivot-suggester-brain.md`

### Problem: "Customer interview soruları oluşturmak istiyorum"
→ `interview-script-generator-brain.md`

### Problem: "Pitch deck için copy'e ihtiyacım var"
→ `pitch-copy-generator-brain.md`

---

## 💰 Cost Management

### Brain Maliyet Takibi

Her brain için monthly cost estimate:

| Brain | Requests/Month | Cost/Request | Monthly Cost |
|-------|----------------|--------------|--------------|
| Onboarding Analyzer | 100 | $0.0001 | $0.01 |
| Idea Scorer | 200 | $0.0004 | $0.08 |
| Market Intel | 50 | $0.0025 | $0.13 |
| Pivot Suggester | 20 | $0.0015 | $0.03 |
| **Total** | - | - | **$0.25** |

### Budget Alerts

```yaml
# Budget thresholds
warning: $50/month    # 50% of budget
critical: $80/month   # 80% of budget
maximum: $100/month   # Auto-disable AI features
```

---

## 🧪 Testing Strategy

### Unit Tests (Prompt Testing)
```typescript
describe('OnboardingAnalyzerBrain', () => {
  it('should return score between 0-100', async () => {
    const result = await brain.analyze(mockInput)
    expect(result.score).toBeGreaterThanOrEqual(0)
    expect(result.score).toBeLessThanOrEqual(100)
  })

  it('should return 2 observations', async () => {
    const result = await brain.analyze(mockInput)
    expect(result.observations).toHaveLength(2)
  })
})
```

### Integration Tests (with AI)
```typescript
// Use test API key
process.env.OPENAI_API_KEY = 'test-key'

const result = await OnboardingAnalyzerBrain.analyze({
  problem: 'Real problem statement...',
  solution: 'Real solution...'
})

expect(result.score).toBeDefined()
```

### Manual Testing
```bash
# 1. Test with real data
# 2. Check token usage in OpenAI dashboard
# 3. Verify cost matches estimate
# 4. Test fallback scenarios
```

---

## 🚀 Quick Start

Yeni bir brain oluşturmak için:

```bash
# 1. Template'i kopyala
cp stairtup-brains/TEMPLATE-BRAIN.md stairtup-brains/my-new-brain.md

# 2. Sections doldur
# - AI Configuration (provider, model, temperature)
# - System Prompt (actual prompt)
# - Cost Analysis (token estimates)

# 3. README.md'ye ekle
# | my-new-brain | OpenAI GPT-4o | Module | Status |

# 4. Test et
npm run test:brain my-new-brain

# 5. Commit
git commit -m "[BRAIN] Add my-new-brain for X analysis"
```

---

## 🔗 İlişkili Dokümantasyon

```
stairtup-brains/          ← AI sistemleri (Brains)
    └─ onboarding-analyzer-brain.md

stairtup-docs/            ← Mimari & modüller
    └─ AI_ENGINE.md       ← AI engine infrastructure
    └─ MODULES.md

stairtup-tasks/           ← Task history
    └─ CHANGELOG.md
    └─ costs.md           ← Overall costs (brains included)
```

---

## 📞 İletişim

Brain dokümantasyonu ile ilgili:
- ❓ Sorular: GitHub Discussions
- 🐛 Hata/eksiklik: GitHub Issues
- 💡 Prompt optimization: Pull Request

---

## 📊 Metrics

**Current Status:**
- Total Brains: 1 (5 planned)
- Total Monthly Cost: ~$5 (100 users)
- Average Response Time: 3-5s
- Success Rate: 98%

**Goals:**
- 5 production brains by MVP
- <$50/month for 1000 users
- <5s response time
- >95% success rate

---

**Son Güncelleme:** 2026-01-29
**Toplam Brain Sayısı:** 1 (5 planned)
**AI Powered:** 100% 🤖
**Versiyon:** 2.0.0
