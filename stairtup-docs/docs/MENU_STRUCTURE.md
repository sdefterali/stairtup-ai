# STAIRTUP V2.0 - Full Menu Structure

## Navigation Tree

Source: `newMenu.html`

```
STAIRTUP OS
│
├── MISSION CONTROL (Dashboard)
│   ├── Daily Pulse          (Active Sprint / Tasks)
│   ├── North Star           (Main Traction Graph)
│   └── Notifications        (System Alerts)
│
├── BUILD (The Product)
│   ├── Idea Forge           [Phase 1] ★ MVP
│   │   ├── Core Profile     (Problem/Solution)
│   │   ├── Market Intel     (TAM/Competitors)
│   │   ├── Validation       (Interviews/Surveys)
│   │   └── Pivot Lab        (Change Strategy)
│   │
│   ├── Growth Engine        [Phase 2]
│   │   ├── Sprint Board     (Active Mission)
│   │   ├── Experiments      (A/B Testing Logs)
│   │   ├── Channels         (Social/Email/Ads)
│   │   └── User CRM        (Waitlist/Early Adopters)
│   │
│   └── Product Roadmap
│       ├── Feature Map      (What to build)
│       └── User Feedback    (Feature Requests)
│
├── FINANCE (The Business)
│   ├── Business Simulator   [Phase 3]
│   │   ├── Pricing Lab      (Simulator)
│   │   ├── Unit Economics   (CAC/LTV)
│   │   └── Burn & Runway    (Cashflow)
│   │
│   └── Cap Table
│       ├── Equity Slicer    (Co-founder Split)
│       └── Option Pool      (Employee Shares)
│
├── FUNDRAISE (The Capital)
│   ├── Pitch Deck           [Phase 4]
│   │   ├── Slide Builder
│   │   ├── Script Writer
│   │   └── Rehearsal Room
│   │
│   └── Investor Hub
│       ├── Pipeline         (CRM: Who to pitch)
│       ├── Data Room        (Docs for Due Diligence)
│       └── Updates          (Monthly Investor Update Writer)
│
├── COMPANY (The Operations)
│   ├── Legal
│   │   ├── Contract Decoder
│   │   └── Doc Generator    (NDA/Advisor Agreements)
│   │
│   └── Team
│       ├── Co-founders
│       └── Hiring           (Job Post Writer)
│
├── TOOLS (Standalone Utilities)
│   │
│   ├── MARKETING TOOLS
│   │   ├── Landing Page Creator    [Featured]
│   │   ├── Copy Generator          (Ads, Emails, Social)
│   │   ├── Email Sequences         (Drip campaigns)
│   │   ├── Social Post Writer      (X, LinkedIn, etc.)
│   │   └── Ad Creative Helper      (Headlines + CTAs)
│   │
│   ├── IDEATION TOOLS
│   │   ├── Name Generator          (Startup/Product names)
│   │   ├── Tagline Generator
│   │   ├── Domain Checker          (Availability + suggestions)
│   │   └── Positioning Statement   (One-liner generator)
│   │
│   ├── RESEARCH TOOLS
│   │   ├── Interview Kit           (Customer interview scripts)
│   │   ├── Survey Builder          (Validation surveys)
│   │   ├── Competitor Tracker      (Watchlist + alerts)
│   │   └── Market Sizer            (Quick TAM/SAM/SOM)
│   │
│   ├── FINANCE TOOLS
│   │   ├── Valuation Estimator     (Quick startup valuation)
│   │   ├── CAC Calculator          (Cost per customer)
│   │   ├── LTV Calculator          (Customer lifetime value)
│   │   └── Runway Calculator       (Cash burn rate)
│   │
│   ├── PITCH TOOLS
│   │   ├── Deck Reviewer           [Featured] (Upload + critique)
│   │   ├── Executive Summary       (One-page generator)
│   │   ├── One-Pager               (Visual summary)
│   │   └── Objection Handler       (Tough Q&A prep)
│   │
│   └── TEMPLATES
│       ├── Email Templates         (Investor outreach, cold emails)
│       ├── Document Templates      (NDAs, Advisor agreements)
│       ├── Spreadsheet Templates   (Financial models, trackers)
│       └── Design Templates        (Slide decks, one-pagers)
│
└── MENTOR
    ├── New Chat
    ├── Chat History
    └── Persona Settings
```

---

## Route Mapping

| Menu Item | Route | Module ID | MVP |
|-----------|-------|-----------|-----|
| Mission Control | `/dashboard` | `dashboard` | Yes |
| Daily Pulse | `/dashboard` | `dashboard` | Yes |
| North Star | `/dashboard/north-star` | `dashboard` | Yes |
| Notifications | `/dashboard/notifications` | `dashboard` | Yes |
| Idea Forge | `/build/idea-forge` | `idea-forge` | Yes |
| Core Profile | `/build/idea-forge/core-profile` | `idea-forge` | Yes |
| Market Intel | `/build/idea-forge/market-intel` | `idea-forge` | Yes |
| Validation | `/build/idea-forge/validation` | `idea-forge` | Yes |
| Pivot Lab | `/build/idea-forge/pivot-lab` | `idea-forge` | Yes |
| Growth Engine | `/build/growth-engine` | `growth-engine` | No |
| Sprint Board | `/build/growth-engine/sprint` | `growth-engine` | No |
| Experiments | `/build/growth-engine/experiments` | `growth-engine` | No |
| Channels | `/build/growth-engine/channels` | `growth-engine` | No |
| User CRM | `/build/growth-engine/crm` | `growth-engine` | No |
| Product Roadmap | `/build/product-roadmap` | `product-roadmap` | No |
| Feature Map | `/build/product-roadmap/features` | `product-roadmap` | No |
| User Feedback | `/build/product-roadmap/feedback` | `product-roadmap` | No |
| Business Simulator | `/finance/business-sim` | `business-sim` | No |
| Pricing Lab | `/finance/business-sim/pricing` | `business-sim` | No |
| Unit Economics | `/finance/business-sim/unit-economics` | `business-sim` | No |
| Burn & Runway | `/finance/business-sim/burn-runway` | `business-sim` | No |
| Cap Table | `/finance/cap-table` | `cap-table` | No |
| Equity Slicer | `/finance/cap-table/equity` | `cap-table` | No |
| Option Pool | `/finance/cap-table/options` | `cap-table` | No |
| Pitch Deck | `/fundraise/pitch-deck` | `pitch-deck` | No |
| Slide Builder | `/fundraise/pitch-deck/slides` | `pitch-deck` | No |
| Script Writer | `/fundraise/pitch-deck/script` | `pitch-deck` | No |
| Rehearsal Room | `/fundraise/pitch-deck/rehearsal` | `pitch-deck` | No |
| Investor Hub | `/fundraise/investor-hub` | `investor-hub` | No |
| Pipeline | `/fundraise/investor-hub/pipeline` | `investor-hub` | No |
| Data Room | `/fundraise/investor-hub/data-room` | `investor-hub` | No |
| Updates | `/fundraise/investor-hub/updates` | `investor-hub` | No |
| Legal | `/company/legal` | `legal` | No |
| Contract Decoder | `/company/legal/decoder` | `legal` | No |
| Doc Generator | `/company/legal/generator` | `legal` | No |
| Team | `/company/team` | `team` | No |
| Co-founders | `/company/team/cofounders` | `team` | No |
| Hiring | `/company/team/hiring` | `team` | No |
| Marketing Tools | `/tools/marketing` | `tools` | No |
| Ideation Tools | `/tools/ideation` | `tools` | No |
| Research Tools | `/tools/research` | `tools` | No |
| Finance Tools | `/tools/finance` | `tools` | No |
| Pitch Tools | `/tools/pitch` | `tools` | No |
| Templates | `/tools/templates` | `tools` | No |
| Mentor - New Chat | `/mentor` | `mentor` | Yes |
| Chat History | `/mentor/history` | `mentor` | Yes |
| Persona Settings | `/mentor/settings` | `mentor` | Yes |

---

## Sidebar Sections

The sidebar groups menu items into collapsible sections:

| Section | Icon | Items | Collapsible |
|---------|------|-------|-------------|
| Mission Control | green circle | 3 sub-items | No (always visible) |
| BUILD | construction | Idea Forge, Growth Engine, Product Roadmap | Yes |
| FINANCE | money bag | Business Simulator, Cap Table | Yes |
| FUNDRAISE | handshake | Pitch Deck, Investor Hub | Yes |
| COMPANY | building | Legal, Team | Yes |
| TOOLS | wrench | 6 tool categories | Yes |
| MENTOR | brain | New Chat, History, Settings | No (always visible) |

### Section Header Styling
- Uppercase text
- `text-xs` / 12px
- `text-muted` (gray-400)
- `tracking-wider` (letter-spacing)
- Left padding aligned with items

### Item States
- **Active**: `bg-primary/10`, `text-primary`, `font-medium`
- **Hover**: `bg-gray-100` (light) / `bg-slate-700` (dark)
- **Locked**: `text-muted`, lock icon, no click handler
- **In Progress**: Status dot indicator (blue)
- **Completed**: Checkmark icon (green)

---

## Mobile Bottom Navigation

On screens < 768px, bottom navigation replaces the sidebar:

| Position | Icon | Label | Route |
|----------|------|-------|-------|
| 1 | green circle | Home | `/dashboard` |
| 2 | construction | Build | `/build/idea-forge` |
| 3 | money bag | Finance | `/finance` |
| 4 | wrench | Tools | `/tools` |
| 5 | brain | Mentor | `/mentor` |

Active state: `text-primary`, `font-medium`
Inactive state: `text-muted`
