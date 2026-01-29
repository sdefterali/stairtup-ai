# STAIRTUP V2.0 - UI/UX Design Guide

## Design Philosophy

Stairtup's interface should feel like a smart co-founder, not a form-filling exercise. Every interaction should feel purposeful, guided, and rewarding.

### Core Principles

1. **Visual-first** - Icons, cards, progress rings over text paragraphs
2. **Smart forms** - One question at a time, conversational style, AI suggestions inline
3. **Guided flow** - Spark suggests next action, breadcrumbs show position
4. **Minimal input** - Dropdowns, toggles, chips over free text where possible
5. **Instant feedback** - AI processes input immediately, shows insights in real-time
6. **Mobile-ready** - Responsive from day one, bottom nav on mobile
7. **Dark/Light mode** - Theme toggle with CSS variables

---

## Color Palette

### Light Mode

| Token | Color | Usage |
|-------|-------|-------|
| `--primary` | `#6366F1` (Indigo 500) | Primary actions, links, active states |
| `--primary-dark` | `#4F46E5` (Indigo 600) | Hover states, emphasis |
| `--primary-light` | `#A5B4FC` (Indigo 300) | Backgrounds, subtle highlights |
| `--secondary` | `#8B5CF6` (Violet 500) | Secondary actions, Spark accent |
| `--success` | `#10B981` (Emerald 500) | Completed states, positive |
| `--warning` | `#F59E0B` (Amber 500) | Warnings, in-progress |
| `--danger` | `#EF4444` (Red 500) | Errors, destructive actions |
| `--bg-primary` | `#FFFFFF` | Main background |
| `--bg-secondary` | `#F9FAFB` (Gray 50) | Cards, sidebar |
| `--bg-tertiary` | `#F3F4F6` (Gray 100) | Input backgrounds |
| `--text-primary` | `#111827` (Gray 900) | Headings, body text |
| `--text-secondary` | `#6B7280` (Gray 500) | Descriptions, labels |
| `--text-muted` | `#9CA3AF` (Gray 400) | Placeholders, disabled |
| `--border` | `#E5E7EB` (Gray 200) | Borders, dividers |

### Dark Mode

| Token | Color | Usage |
|-------|-------|-------|
| `--bg-primary` | `#0F172A` (Slate 900) | Main background |
| `--bg-secondary` | `#1E293B` (Slate 800) | Cards, sidebar |
| `--bg-tertiary` | `#334155` (Slate 700) | Input backgrounds |
| `--text-primary` | `#F1F5F9` (Slate 100) | Headings, body text |
| `--text-secondary` | `#94A3B8` (Slate 400) | Descriptions, labels |
| `--border` | `#334155` (Slate 700) | Borders, dividers |

---

## Typography

| Element | Font | Size | Weight | Line Height |
|---------|------|------|--------|-------------|
| H1 | Inter | 30px / 1.875rem | 700 (Bold) | 1.2 |
| H2 | Inter | 24px / 1.5rem | 600 (Semibold) | 1.3 |
| H3 | Inter | 20px / 1.25rem | 600 (Semibold) | 1.4 |
| H4 | Inter | 16px / 1rem | 600 (Semibold) | 1.4 |
| Body | Inter | 14px / 0.875rem | 400 (Regular) | 1.5 |
| Body Small | Inter | 12px / 0.75rem | 400 (Regular) | 1.5 |
| Label | Inter | 12px / 0.75rem | 500 (Medium) | 1.4 |
| Button | Inter | 14px / 0.875rem | 500 (Medium) | 1 |

---

## Spacing System

Based on 4px grid:

| Token | Value | Usage |
|-------|-------|-------|
| `xs` | 4px | Tight spacing, icon gaps |
| `sm` | 8px | Compact padding, small gaps |
| `md` | 16px | Standard padding, card gaps |
| `lg` | 24px | Section padding, large gaps |
| `xl` | 32px | Page padding, major sections |
| `2xl` | 48px | Page top padding |
| `3xl` | 64px | Hero sections |

---

## Component Library

### Buttons

```
Primary:    [████████ Submit ████████]   bg-primary, text-white, rounded-lg
Secondary:  [──────── Cancel ────────]   border-primary, text-primary, rounded-lg
Ghost:      [        Learn More       ]   text-primary, hover:bg-gray-100
Danger:     [████████ Delete ████████]   bg-danger, text-white, rounded-lg
Icon:       [ ⚙ ]                        icon-only, rounded-full
```

Sizes: `sm` (32px), `md` (40px), `lg` (48px)

### Cards

```
┌─────────────────────────────────┐
│ 💡 Core Profile                  │  ← Icon + Title (H4)
│                                  │
│ Define your problem, solution,   │  ← Description (Body, text-secondary)
│ and target audience.             │
│                                  │
│ ████████░░ 80%                   │  ← Progress bar
│                                  │
│ [Continue →]                     │  ← Action button
└─────────────────────────────────┘

Properties:
- Padding: md (16px)
- Border: 1px solid var(--border)
- Border-radius: 12px
- Shadow: sm (0 1px 2px rgba(0,0,0,0.05))
- Hover: shadow-md, slight translate-y(-1px)
```

### Smart Form (Conversational Style)

Each question appears one at a time with Spark's guidance:

```
┌─────────────────────────────────────────┐
│                                          │
│  🧠 Spark asks:                          │
│  "What problem does your startup solve?" │
│                                          │
│  ┌──────────────────────────────────┐   │
│  │ Enter your answer...              │   │
│  │                                    │   │
│  │                                    │   │
│  └──────────────────────────────────┘   │
│                                          │
│  💡 Tip: Be specific about WHO has      │
│     this problem and HOW OFTEN.          │
│                                          │
│  [← Back]              [Next →]          │
│                                          │
│  ●●●○○ Step 3 of 5                      │
│                                          │
└─────────────────────────────────────────┘
```

### Modal

```
┌─────────────────────────────────────────┐
│ ✕                                        │
│                                          │
│  🎉 Level Up!                            │
│                                          │
│  You've reached Builder (Level 3)        │
│                                          │
│  New unlocks:                            │
│  ✅ Advanced AI Analysis                 │
│  ✅ Export to PDF                        │
│                                          │
│  [Awesome! →]                            │
│                                          │
└─────────────────────────────────────────┘

Properties:
- Backdrop: rgba(0,0,0,0.5) with blur(4px)
- Max-width: 480px
- Border-radius: 16px
- Padding: xl (32px)
- Animation: fade-in + scale(0.95 → 1)
```

### Sidebar Navigation

```
┌──────────────────────┐
│ STAIRTUP              │  ← Logo
│ ──────────────────── │
│                       │
│ 🟢 Mission Control    │  ← Active state: bg-primary-light
│                       │
│ 🏗️ BUILD              │  ← Section header
│   💡 Idea Forge  ●    │  ← Sub-item, ● = in progress
│   🚀 Growth Engine 🔒 │  ← 🔒 = locked/post-MVP
│   📦 Product Road  🔒 │
│                       │
│ 💰 FINANCE            │
│   💸 Business Sim  🔒 │
│   🍰 Cap Table     🔒 │
│                       │
│ 🤝 FUNDRAISE          │
│   🎤 Pitch Deck    🔒 │
│   💼 Investor Hub  🔒 │
│                       │
│ 🏛️ COMPANY            │
│   ⚖️ Legal         🔒 │
│   👥 Team          🔒 │
│                       │
│ 🛠️ TOOLS          🔒  │
│ 🧠 MENTOR             │
│                       │
│ ──────────────────── │
│ 👤 Profile / Logout   │
│ ⚙️ Settings           │
└──────────────────────┘

Properties:
- Width: 260px (desktop), full overlay (mobile)
- Background: var(--bg-secondary)
- Active item: bg-primary/10, text-primary, font-medium
- Hover: bg-gray-100 (light) / bg-slate-700 (dark)
- Section headers: uppercase, text-xs, text-muted, tracking-wider
- Collapse on mobile (hamburger menu)
```

### Floating Spark Chat Widget

```
                                    ┌──────────────────────┐
                                    │ 🧠 Spark              │
                                    │ ─────────────────── │
                                    │                      │
                                    │ 💬 Hey! I see you're │
                                    │ working on your      │
                                    │ problem statement.   │
                                    │ Need help?           │
                                    │                      │
                                    │ ┌──────────────────┐ │
                                    │ │ Type a message... │ │
                                    │ └──────────────────┘ │
                                    └──────────────────────┘
                                                    [🧠]  ← Collapsed state (FAB)

Properties:
- Position: fixed, bottom-right (24px margin)
- Collapsed: 56px circle, shadow-lg
- Expanded: 400px wide, 500px tall
- Animation: slide-up + fade-in
- Z-index: 50
```

---

## Layout Structure

### Desktop Layout

```
┌──────┬───────────────────────────────────────────┐
│      │  Header (breadcrumbs + search + avatar)    │
│      ├───────────────────────────────────────────┤
│ Side │                                            │
│ bar  │              Main Content                  │
│      │                                            │
│ 260px│              (max-width: 1200px)           │
│      │              (padding: xl)                 │
│      │                                            │
│      │                                    [🧠]    │
└──────┴───────────────────────────────────────────┘
```

### Mobile Layout (< 768px)

```
┌───────────────────────────────────┐
│ ☰  STAIRTUP           👤  🔔     │  ← Top bar
├───────────────────────────────────┤
│                                    │
│           Main Content             │
│                                    │
│           (padding: md)            │
│                                    │
│                            [🧠]    │
├───────────────────────────────────┤
│ 🟢    🏗️    💰    🛠️    🧠       │  ← Bottom nav
└───────────────────────────────────┘
```

---

## Animation & Transitions

| Element | Animation | Duration | Easing |
|---------|-----------|----------|--------|
| Page transitions | Fade + slide-up | 200ms | ease-out |
| Card hover | Shadow + translateY | 150ms | ease-in-out |
| Modal open | Fade + scale | 200ms | ease-out |
| Modal close | Fade + scale | 150ms | ease-in |
| Progress bar fill | Width expansion | 500ms | ease-out |
| Badge unlock | Scale bounce | 400ms | spring |
| Toast notification | Slide-in from right | 300ms | ease-out |
| Sidebar toggle | Width collapse | 200ms | ease-in-out |
| Spark widget open | Slide-up + fade | 250ms | ease-out |

---

## Responsive Breakpoints

| Breakpoint | Width | Layout |
|------------|-------|--------|
| `sm` | 640px | Single column |
| `md` | 768px | Sidebar appears |
| `lg` | 1024px | Full layout |
| `xl` | 1280px | Wider content area |

---

## Accessibility

- All interactive elements have focus states (ring-2 ring-primary)
- Color contrast ratio minimum 4.5:1 (WCAG AA)
- Keyboard navigation for all features
- Screen reader labels on icon-only buttons
- Reduced motion preference respected
- Form labels always visible (no placeholder-only labels)

---

## Tailwind CSS Configuration

Key Tailwind customizations:

```javascript
// tailwind.config.ts
{
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#6366F1', dark: '#4F46E5', light: '#A5B4FC' },
        secondary: '#8B5CF6',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        'card': '12px',
        'button': '8px',
        'input': '8px',
      },
      boxShadow: {
        'card': '0 1px 3px rgba(0,0,0,0.1), 0 1px 2px rgba(0,0,0,0.06)',
        'card-hover': '0 4px 6px rgba(0,0,0,0.1), 0 2px 4px rgba(0,0,0,0.06)',
      }
    }
  }
}
```
