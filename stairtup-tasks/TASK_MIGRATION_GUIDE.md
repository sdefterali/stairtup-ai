# Task Sistemi Geçiş Kılavuzu

**Tarih:** 2026-01-29
**Eski Sistem:** Tek dosya (tasks.json)
**Yeni Sistem:** Klasör tabanlı organizasyon

---

## 🔄 Değişiklik Özeti

### Eski Yapı
```
stairtup-tasks/
├── tasks.json           # Tüm tasklar tek dosyada
├── CHANGELOG.md
├── WORKFLOW.md
├── AGENTS.md
└── costs.md
```

### Yeni Yapı
```
stairtup-tasks/
├── mvp/
│   ├── completed/       # 20 tamamlanmış task
│   └── pending/         # 4 bekleyen task
├── post-mvp/
│   ├── critical/        # 1 kritik task
│   ├── high/            # 4 yüksek öncelikli task
│   ├── medium/          # 2 orta öncelikli task
│   └── low/             # 2 düşük öncelikli task
├── phase-2/
│   └── backlog/         # 8 gelecek modül
├── tasks.json           # Orijinal (korundu)
├── new-tasks.json       # Yeni tasklar (TASK-025+)
├── task-index.json      # Master index
├── README.md            # Ana dokümantasyon
├── ANALYSIS.md          # Kod analiz raporu
├── CHANGELOG.md         # (Değişmedi)
├── WORKFLOW.md          # (Değişmedi)
├── AGENTS.md            # (Değişmedi)
└── costs.md             # (Değişmedi)
```

---

## 📊 Mevcut Durum

### Tamamlanan Tasklar (20)
- **Foundation:** TASK-001 to TASK-006 (6 task)
- **AI Engine:** TASK-007 to TASK-009, TASK-023 (4 task)
- **Phase 1:** TASK-010 to TASK-013 (4 task)
- **Progress:** TASK-014, TASK-015 (2 task)
- **Admin:** TASK-016, TASK-017, TASK-018 (3 task)
- **Special:** TASK-024 (1 task)

### Bekleyen MVP Taskları (4)
- **TASK-019:** Responsive UI Polish (medium, 3h)
- **TASK-020:** Firebase Security Rules & Testing (high, 4h)
- **TASK-021:** Local Testing & QA (high, 6h)
- **TASK-022:** GCP/Firebase Deployment (high, 4h)

### Yeni Tasklar (16)
- **TASK-025 to TASK-032:** Post-MVP taskları (9 task)
- **TASK-033 to TASK-040:** Phase 2 modülleri (8 task)

---

## 🎯 Yeni Tasklar Detayı

### Post-MVP (9 task - 26 saat)

#### Critical (1 task - 2 saat)
- **TASK-025:** Firebase Auth Triggers
  - onCreate/onDelete triggers
  - User doc creation server-side
  - Güvenlik açığını kapatır

#### High Priority (4 task - 13 saat)
- **TASK-026:** Progress Update Functions (3h)
  - XP/level/badge server-side
  - Streak tracking
  - Transaction-based updates

- **TASK-027:** Vitest + RTL Setup (4h)
  - Unit test framework
  - Component test examples
  - Coverage reporting

- **TASK-029:** Sentry + Monitoring (3h)
  - Error tracking
  - Performance monitoring
  - User feedback widget

#### Medium Priority (2 task - 11 saat)
- **TASK-028:** Playwright E2E Tests (6h)
  - E2E test framework
  - Auth, project, Idea Forge flows
  - CI integration

- **TASK-031:** Accessibility (WCAG AA) (5h)
  - ARIA labels
  - Keyboard navigation
  - Screen reader support

#### Low Priority (2 task - 3 saat)
- **TASK-030:** OpenAPI/Swagger Docs (3h)
  - API documentation
  - Interactive explorer

- **TASK-032:** ✅ Onboarding Admin Panel (0h)
  - Zaten tamamlanmış (kod analizinde bulundu)

### Phase 2 Backlog (8 task - 147 saat)
- **TASK-033:** Growth Engine (20h)
- **TASK-034:** Product Roadmap (15h)
- **TASK-035:** Business Simulator (25h)
- **TASK-036:** Cap Table (18h)
- **TASK-037:** Pitch Deck Builder (22h)
- **TASK-038:** Investor Hub (20h)
- **TASK-039:** Legal & Docs (15h)
- **TASK-040:** Team Management (12h)

---

## 📁 Dosya Organizasyonu

### task-index.json
Master index dosyası - tüm taskların metadatası:
- Durum özeti (tamamlanma oranları)
- Faz bazında gruplama
- Öncelik dağılımı
- Bağımlılık grafiği
- Agent atamaları
- Tag'ler
- Milestone'lar
- Sonraki adımlar

### Markdown Task Dosyaları
Her task için detaylı markdown dosyası:
- `TASK-XXX.md` formatında
- Status, priority, phase, dependencies
- Acceptance criteria (checklist)
- Files to create/modify
- Notes (implementation details)
- Changelog (per task)

---

## 🚀 Önerilen Çalışma Sırası

### Hemen (Week 1 - 22 saat)
1. **TASK-025** - Auth Triggers (2h) ← Backend kritik
2. **TASK-026** - Progress Functions (3h) ← Backend kritik
3. **TASK-019** - Responsive UI (3h) ← Frontend polish
4. **TASK-020** - Security Rules (4h) ← Security kritik
5. **TASK-021** - QA Testing (6h) ← Full validation
6. **TASK-022** - Deployment (4h) ← Production launch

### Sonra (Week 2 - 18 saat)
7. **TASK-027** - Test Framework (4h) ← Testing infrastructure
8. **TASK-029** - Monitoring (3h) ← Error tracking
9. **TASK-028** - E2E Tests (6h) ← Automated testing
10. **TASK-031** - Accessibility (5h) ← WCAG compliance

### Gelecek (Week 3+)
11. **TASK-030** - API Docs (3h) ← Documentation
12. Phase 2 modüller (kullanıcı geri bildirimine göre)

---

## 📋 Task Durum Güncelleme

### Bir Task Başlatırken
```bash
# task-index.json'da status'u güncelle
# Markdown dosyasına changelog ekle
```

### Bir Task Tamamlandığında
1. `task-index.json` - status: "completed"
2. Markdown dosyası - Changelog güncelle
3. `CHANGELOG.md` - En üste yeni entry ekle
4. Git commit: `[TASK-XXX] Brief description`

---

## 🔍 Task Arama ve Filtreleme

### Klasöre Göre
```bash
# Bekleyen MVP taskları
ls mvp/pending/

# Kritik post-MVP tasklar
ls post-mvp/critical/

# Tüm yüksek öncelikli tasklar
ls post-mvp/high/

# Phase 2 backlog
ls phase-2/backlog/
```

### JSON Index ile (Programatic)
```javascript
// task-index.json oku
const index = require('./task-index.json')

// Tüm bekleyen yüksek öncelikli tasklar
const highPriority = index.tasks.postMvp.high

// Sonraki 3 task
const next = index.nextSteps.slice(0, 3)

// Bağımlılık kontrolü
const blocked = index.dependencies.blockedBy['TASK-021']
```

---

## 📈 İlerleme Takibi

### MVP İlerlemesi
```
Tamamlanan: 20/24 (83%)
Kalan Saat: 17 saat (~2 gün)
```

### Production Hazırlık
```
Frontend:    95% ✅
Backend:     70% ⚠
Testing:      0% ❌
Deploy:      50% ⚠
Monitoring:   0% ❌

Overall:     63%
```

### Toplam Proje
```
Tamamlanan: 20/40 (50%)
Kalan Saat: 190 saat
MVP Kalan: 17 saat
Post-MVP: 26 saat
Phase 2: 147 saat
```

---

## 🎖️ Milestone'lar

- ✅ Foundation Complete (2026-01-29)
- ✅ AI Engine Complete (2026-01-29)
- ✅ Phase 1 Complete (2026-01-29)
- ✅ Progress System Complete (2026-01-29)
- ✅ Admin Panels Complete (2026-01-29)
- ⏳ MVP Polish (0/3) - In Progress
- ⏳ Production Launch (0/1) - Pending
- 🔜 Test Coverage - Planned
- 🔜 Phase 2 Modules - Planned

---

## 💡 Kullanım Örnekleri

### Yeni Task Eklemek
1. `new-tasks.json`'a yeni task objesi ekle
2. `task-index.json`'ı güncelle
3. İlgili klasöre `TASK-XXX.md` oluştur
4. Bağımlılıkları güncelle

### Task Durumunu Değiştirmek
```bash
# Pending → In Progress
# Markdown dosyasında status güncelle
# task-index.json'da ilgili array güncelle

# In Progress → Completed
# Markdown dosyasına completion changelog ekle
# CHANGELOG.md'ye entry ekle
# task-index.json'da completed array'e taşı
```

### Sonraki Task Bulmak
1. `README.md` - "Recommended Execution Order" bölümüne bak
2. `task-index.json` - "nextSteps" array'ine bak
3. Bağımlılıkları kontrol et
4. Öncelik sırasına göre seç

---

## 📞 Yardım

- **Task workflow:** `WORKFLOW.md`
- **Agent kullanımı:** `AGENTS.md`
- **Maliyet tahmini:** `costs.md`
- **Kod analizi:** `ANALYSIS.md`
- **Task geçmişi:** `CHANGELOG.md`
- **Genel bilgi:** `README.md`

---

**Oluşturulma:** 2026-01-29
**Geçiş Durumu:** Tamamlandı ✅
**Yeni Sistem:** Aktif
**Eski Dosyalar:** Korundu (backward compatibility)
