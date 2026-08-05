# Habits — Full Design System & Multi-Page Layout Document

> A habit tracker built to sell. Visual language derived from the Operator UI panel.  
> Audience: adults 22–40 who want to build lasting routines. Goal: convert visitors to paid subscribers.

---

## 1. Brand Identity

**Product name:** Habits  
**Tagline:** *Build the life you keep.*  
**Voice:** Direct, warm, evidence-aware. Never preachy. Talks like a sharp friend, not a wellness app.  
**Aesthetic:** Clean data-forward UI — the Operator panel's precision and white-on-dark confidence, extended into a full product identity.

**Signature element:** A live "streak ring" — a circular progress arc that animates on scroll, used as the hero visual, favicon, and loading state. It's the one thing this site will be remembered for.

---

## 2. Color System

### Base Palette

| Token | Hex | Usage |
|---|---|---|
| `--color-bg` | `#F7F6F3` | Page background (warm off-white, NOT the AI-default cream) |
| `--color-surface` | `#FFFFFF` | Cards, panels, modals |
| `--color-surface-raised` | `#F0EFF C` | Hover states, subtle depth |
| `--color-ink` | `#0F0F0F` | Primary text, headings |
| `--color-ink-secondary` | `#6B6B6B` | Sub-labels, captions, muted copy |
| `--color-ink-tertiary` | `#ADADAD` | Placeholders, disabled states |
| `--color-border` | `#E5E4E0` | Dividers, card borders |
| `--color-border-strong` | `#C8C7C2` | Input borders, emphasis dividers |

### Brand Accent (derived from Operator panel)

| Token | Hex | Usage |
|---|---|---|
| `--color-accent` | `#F5A623` | Primary CTA, streak ring fill, active states |
| `--color-accent-light` | `#FEF3DC` | Accent tint backgrounds, badges |
| `--color-accent-dark` | `#C27D0E` | Hover state on accent buttons |

### Habit Category Colors (from Operator channel palette)

| Token | Hex | Category |
|---|---|---|
| `--habit-health` | `#22C49A` | Health & fitness |
| `--habit-mind` | `#29C6E0` | Learning & mindfulness |
| `--habit-work` | `#E8522A` | Work & focus |
| `--habit-social` | `#E91E8C` | Relationships |
| `--habit-custom` | `#7C5CFC` | User-defined (new, not in Operator) |

### Semantic Colors

| Token | Hex | Usage |
|---|---|---|
| `--color-success` | `#22C49A` | Completed streaks, positive states |
| `--color-warning` | `#F5A623` | At-risk streaks (reuses accent) |
| `--color-error` | `#E8522A` | Broken streaks, error states |
| `--color-info` | `#29C6E0` | Tooltips, informational banners |

---

## 3. Typography

**Design decision:** Pair a geometric display face with a humanist body. The data-heavy UI needs a third utility face for numbers and labels.

| Role | Family | Weight | Size (desktop) | Size (mobile) | Line Height |
|---|---|---|---|---|---|
| Display / Hero | `Syne` (Google Fonts) | 800 | 64–80 px | 40–48 px | 1.05 |
| H1 | `Syne` | 700 | 48 px | 32 px | 1.1 |
| H2 | `Syne` | 700 | 36 px | 26 px | 1.15 |
| H3 | `Syne` | 600 | 24 px | 20 px | 1.2 |
| H4 | `Syne` | 600 | 18 px | 17 px | 1.3 |
| Body large | `Inter` | 400 | 18 px | 16 px | 1.65 |
| Body | `Inter` | 400 | 15–16 px | 14–15 px | 1.6 |
| Body small | `Inter` | 400 | 13 px | 13 px | 1.5 |
| Data / Labels | `JetBrains Mono` | 500 | 13–15 px | 12–13 px | 1.4 |
| Button | `Inter` | 600 | 14 px | 14 px | 1 |
| Caption | `Inter` | 400 | 12 px | 11 px | 1.4 |

**Why Syne:** Geometric but with personality — the wide, confident letterforms read as "built for data people" without being cold. Not a default choice.  
**Why JetBrains Mono for data:** Monospaced numerals keep streak counts, percentages, and stats vertically aligned. Signals precision.

### Type Scale (CSS)

```css
--text-display: clamp(48px, 6vw, 80px);
--text-h1: clamp(32px, 4vw, 48px);
--text-h2: clamp(26px, 3vw, 36px);
--text-h3: clamp(20px, 2.5vw, 24px);
--text-h4: 18px;
--text-body-lg: 18px;
--text-body: 15px;
--text-body-sm: 13px;
--text-mono: 14px;
--text-caption: 12px;
```

---

## 4. Spacing System

8-point grid throughout.

```
--space-1:  4px
--space-2:  8px
--space-3:  12px
--space-4:  16px
--space-5:  20px
--space-6:  24px
--space-8:  32px
--space-10: 40px
--space-12: 48px
--space-16: 64px
--space-20: 80px
--space-24: 96px
--space-32: 128px
```

**Section vertical padding:** `--space-24` (96px) desktop, `--space-16` (64px) mobile.  
**Container max-width:** `1160px`, centered, `--space-6` horizontal padding on mobile.  
**Column gutter:** `--space-6` (24px).

---

## 5. Border Radius

```
--radius-sm:   6px   → Tags, badges, inputs
--radius-md:   10px  → Buttons, small cards
--radius-lg:   16px  → Feature cards, modals
--radius-xl:   24px  → Hero cards, large panels
--radius-full: 999px → Pill buttons, avatars, streak rings
```

---

## 6. Shadows

```
--shadow-sm:  0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04);
--shadow-md:  0 4px 12px rgba(0,0,0,0.08), 0 2px 6px rgba(0,0,0,0.04);
--shadow-lg:  0 12px 32px rgba(0,0,0,0.10), 0 4px 12px rgba(0,0,0,0.06);
--shadow-xl:  0 24px 48px rgba(0,0,0,0.12), 0 8px 16px rgba(0,0,0,0.06);
```

---

## 7. Component Library

### 7.1 Buttons

**Primary (filled)**
```
background: var(--color-ink)
color: #FFFFFF
border-radius: var(--radius-full)
padding: 12px 24px
font: 600 14px Inter
hover: background var(--color-accent), color var(--color-ink)
transition: 200ms ease
```

**Accent (CTA)**
```
background: var(--color-accent)
color: var(--color-ink)
border-radius: var(--radius-full)
padding: 12px 24px
font: 600 14px Inter
hover: background var(--color-accent-dark)
```

**Ghost**
```
background: transparent
border: 1.5px solid var(--color-border-strong)
color: var(--color-ink)
border-radius: var(--radius-full)
hover: border-color var(--color-ink)
```

**Sizes:** `sm` (8px 16px), `md` (12px 24px), `lg` (16px 32px)

---

### 7.2 Input Fields

```
height: 44px
border: 1.5px solid var(--color-border)
border-radius: var(--radius-md)
padding: 0 14px
font: 400 15px Inter, color var(--color-ink)
background: var(--color-surface)
focus: border-color var(--color-ink), box-shadow 0 0 0 3px rgba(245,166,35,0.15)
placeholder: var(--color-ink-tertiary)
```

---

### 7.3 Streak Ring

The signature component. A circular SVG arc:

```
Outer diameter:  120px (hero: 200px)
Track color:     var(--color-border)
Fill color:      var(--color-accent)
Stroke width:    8px (hero: 12px)
Cap:             round
Animation:       stroke-dashoffset 800ms cubic-bezier(0.34,1.56,0.64,1)
Center label:    streak count in JetBrains Mono 700
Sub-label:       "day streak" in Inter 400 12px muted
```

Used in: hero section, dashboard preview, pricing cards, habit card.

---

### 7.4 Habit Card

Derived directly from the Operator data card:

```
background: var(--color-surface)
border: 1px solid var(--color-border)
border-radius: var(--radius-lg)
padding: var(--space-6)
shadow: var(--shadow-sm)

Structure:
┌─────────────────────────────────┐
│  ● [Category dot]  Habit name   │  ← Header row
│                      [⋯ menu]  │
│                                 │
│  [Progress bar — full width]    │  ← 6px tall, rounded
│                                 │
│  🔥 12 day streak               │  ← Mono font, accent color
│  Last done: Today               │  ← Muted caption
│                                 │
│  [Check in]          [Stats →] │  ← Footer actions
└─────────────────────────────────┘
```

---

### 7.5 Navigation Bar

```
height: 60px
background: rgba(255,255,255,0.85)
backdrop-filter: blur(12px)
border-bottom: 1px solid var(--color-border)
position: sticky, top: 0
z-index: 100

Left:   Logo (Syne 700, 18px) + wordmark
Center: Nav links (Inter 500 14px, 5 items max)
Right:  Ghost button "Sign in" + Accent button "Start free"
```

Mobile: Hamburger → full-screen slide-in drawer.

---

### 7.6 Footer

```
background: var(--color-ink)
color: #FFFFFF
padding: var(--space-16) 0 var(--space-8)

4-column grid:
Col 1: Logo + tagline + social icons
Col 2: Product links
Col 3: Company links
Col 4: Newsletter signup (input + button inline)

Bottom bar: copyright + legal links, border-top: 1px solid rgba(255,255,255,0.1)
```

---

### 7.7 Badge / Tag

```
display: inline-flex, align-items: center, gap: 4px
padding: 4px 10px
border-radius: var(--radius-sm)
font: 500 12px Inter
background: var(--color-accent-light)
color: var(--color-accent-dark)

Variants: success (--habit-health tint), info (--habit-mind tint), error (--color-error tint)
```

---

### 7.8 Pricing Card

```
border: 1px solid var(--color-border)
border-radius: var(--radius-xl)
padding: var(--space-8)

Featured card:
  border: 2px solid var(--color-accent)
  shadow: var(--shadow-lg)
  badge: "Most popular" — top-right, accent background

Structure:
  Plan name (H4)
  Price (Display size, Syne 800) + /mo label
  One-line description
  Divider
  Feature list (checkmarks in --color-success)
  Streak ring (small, decorative) showing example data
  CTA button (full width)
```

---

### 7.9 Testimonial Card

```
background: var(--color-surface)
border: 1px solid var(--color-border)
border-radius: var(--radius-lg)
padding: var(--space-6)

Structure:
  Star rating (5 stars, amber)
  Quote body (Body 15px, italic)
  Author row: Avatar (40px circle) + Name (500) + handle (muted)
  Habit badge: "127 day streak 🔥" in mono
```

---

### 7.10 Toast / Notification

```
background: var(--color-ink)
color: #FFFFFF
border-radius: var(--radius-md)
padding: 12px 16px
shadow: var(--shadow-lg)
max-width: 320px
position: fixed, bottom-right

Left icon: colored dot (semantic color)
Message: Inter 400 14px
Action link: Inter 600 14px, accent color
Dismiss: × icon
Animation: slide up + fade in 250ms, auto-dismiss 4s
```

---

## 8. Motion Tokens

```
--ease-default:  cubic-bezier(0.4, 0, 0.2, 1)
--ease-out:      cubic-bezier(0, 0, 0.2, 1)
--ease-spring:   cubic-bezier(0.34, 1.56, 0.64, 1)
--ease-in:       cubic-bezier(0.4, 0, 1, 1)

--duration-fast:   150ms
--duration-base:   250ms
--duration-slow:   400ms
--duration-crawl:  700ms
```

**Scroll animations:** Fade + translate Y(16px) → Y(0), triggered at 20% viewport entry. Stagger sibling elements by 60ms.  
**Streak ring fill:** Spring easing on mount, 800ms.  
**Page transitions:** Opacity fade 200ms (Next.js route change).  
**Reduced motion:** All animations off when `prefers-reduced-motion: reduce`.

---

## 9. Grid System

```
Columns:  12
Gutter:   24px
Margin:   auto (max-width 1160px)

Breakpoints:
  --bp-sm:  480px   (mobile landscape)
  --bp-md:  768px   (tablet)
  --bp-lg:  1024px  (desktop)
  --bp-xl:  1280px  (large desktop)

Column spans by breakpoint:
  Hero text:       7 cols lg / 12 cols md / 12 cols sm
  Feature card:    4 cols lg / 6 cols md / 12 cols sm
  Pricing card:    4 cols lg / 12 cols md / 12 cols sm
  Testimonial:     4 cols lg / 6 cols md / 12 cols sm
  Blog card:       4 cols lg / 6 cols md / 12 cols sm
```

---

## 10. Page Inventory (10+ Pages)

### Page 01 — Home (Marketing)
**Goal:** Convert cold visitors → free trial signup.

```
┌────────────────────────────────────────────┐
│  NAV: Logo | Links | Sign in | Start free  │
├────────────────────────────────────────────┤
│  HERO                                      │
│  ┌──────────────────┐  ┌────────────────┐  │
│  │ H1: Build the   │  │  Streak Ring   │  │
│  │ life you keep.  │  │  (200px, anim) │  │
│  │                 │  │                │  │
│  │ Body copy       │  │  Dashboard     │  │
│  │ (2 lines max)   │  │  preview card  │  │
│  │                 │  │                │  │
│  │ [Start free]    │  │                │  │
│  │ [Watch demo ▷]  │  │                │  │
│  └──────────────────┘  └────────────────┘  │
├────────────────────────────────────────────┤
│  SOCIAL PROOF BAR                          │
│  "Trusted by 50,000+ people" + logos/stats │
├────────────────────────────────────────────┤
│  FEATURES (3-col grid)                     │
│  Icon + H3 + body, alternating layout      │
├────────────────────────────────────────────┤
│  PRODUCT PREVIEW                           │
│  Full-width dashboard screenshot / mockup  │
├────────────────────────────────────────────┤
│  HOW IT WORKS (3 steps, horizontal)        │
│  Step → habit input → streak ring → insight│
├────────────────────────────────────────────┤
│  TESTIMONIALS (3-col carousel)             │
├────────────────────────────────────────────┤
│  PRICING (teaser — 3 cards)                │
│  CTA: "See full pricing →"                 │
├────────────────────────────────────────────┤
│  FINAL CTA BANNER                          │
│  Dark background, big H2, one button       │
├────────────────────────────────────────────┤
│  FOOTER                                    │
└────────────────────────────────────────────┘
```

---

### Page 02 — Features
**Goal:** Help evaluators understand every capability.

```
HERO: H1 + sub + category tab bar (Health / Mind / Work / Social)
FEATURE GRID: 2-col alternating image + copy blocks per category
COMPARISON TABLE: Habits vs. competitors (feature matrix)
CTA BANNER
FOOTER
```

---

### Page 03 — Pricing
**Goal:** Remove friction from the purchase decision.

```
HERO: H1 "Simple pricing, serious results" + toggle (Monthly / Annual)
PRICING CARDS: 3 plans (Free / Pro / Team)
  Each card: streak ring showing example streak data
FAQ ACCORDION: 8 most common pricing questions
TESTIMONIAL ROW: 3 cards (subscription-specific)
ENTERPRISE CTA: Dark card, "Need 50+ seats? Talk to us"
FOOTER
```

**Plan structure:**

| | Free | Pro ($9/mo) | Team ($6/seat/mo) |
|---|---|---|---|
| Habits | 3 | Unlimited | Unlimited |
| Streak analytics | Basic | Advanced | Advanced + shared |
| AI suggestions | — | ✓ | ✓ |
| Export | — | CSV / PDF | CSV / PDF / API |
| Team boards | — | — | ✓ |

---

### Page 04 — Dashboard (App — logged in)
**Goal:** Primary app surface. Show streak health at a glance.

```
LEFT SIDEBAR (240px):
  Logo + user avatar
  Nav: Today / Habits / Insights / Goals / Settings
  Streak ring (small) for each active habit

MAIN CONTENT:
  ┌─────────────────────────────────────────┐
  │  Good morning, Vichu.  Today: Aug 5     │
  │  3 habits due today                     │
  ├─────────────────────────────────────────┤
  │  HABIT CARDS (grid, 3 col)              │
  │  Each: progress bar + streak ring + CTA │
  ├─────────────────────────────────────────┤
  │  WEEKLY OVERVIEW                        │
  │  Stacked bar chart (Operator style)     │
  │  by category: Health / Mind / Work etc. │
  ├─────────────────────────────────────────┤
  │  STREAK AT RISK                         │
  │  Warning card: amber border, 1 habit    │
  └─────────────────────────────────────────┘

RIGHT PANEL (320px, collapsible):
  AI Operator panel (from screenshot)
  Ask: "Show me my performance this week"
```

---

### Page 05 — Habit Detail
**Goal:** Deep view of one habit's history and trends.

```
BREADCRUMB: Dashboard / Habits / Morning Run
HEADER: Habit name + category badge + streak ring (large) + edit button

TABS: Overview | Calendar | Insights | Settings

Overview tab:
  Stats row: Current streak | Longest | Completion rate | Total check-ins
  Completion calendar (GitHub-style heatmap, amber fill)
  Line chart: streak over last 30 days
  Notes / journal (last 5 entries)

Calendar tab:
  Full month grid, each day: ✓ or ✗, tap for note

Insights tab:
  Best day of week (bar chart)
  Best time of day (filled clock chart)
  Correlation: "You complete this habit 89% more on days you also complete Meditation"
```

---

### Page 06 — Onboarding (Multi-step)
**Goal:** Get a new user to their first check-in.

```
Progress bar at top (4 steps)

Step 1: "What do you want to build?"
  Category tiles (Health / Mind / Work / Social / Custom)

Step 2: "Pick your first habit"
  Suggested habits per category + "Create custom" input

Step 3: "When will you do it?"
  Time picker + day-of-week toggles + reminder toggle

Step 4: "You're ready."
  Streak ring (0/1) + first check-in button + "Add another habit" link
```

---

### Page 07 — Insights / Analytics
**Goal:** Show users the value of their data (upgrade hook for Free users).

```
HEADER: "Your habits at a glance" + date range picker
SUMMARY STATS ROW: Total streaks | Best week | Habits active | Days logged
CATEGORY BREAKDOWN: Stacked bar (Operator-style) by category
CALENDAR HEATMAP: Full year view
BEST HABITS TABLE: Sortable — name | streak | completion % | category
UPGRADE PROMPT (Free users): Blurred data below fold + "Unlock full insights"
```

---

### Page 08 — Blog / Resources
**Goal:** SEO + authority building.

```
HEADER: H1 "Build better habits" + search bar + category filter pills
FEATURED POST: Large card, full-width, image + title + excerpt
ARTICLE GRID: 3-col, each: category badge + title + excerpt + reading time + author
SIDEBAR (desktop only): Popular posts + newsletter signup
PAGINATION
FOOTER
```

---

### Page 09 — Blog Post (Article)
**Goal:** Deliver value, build trust, soft CTA.

```
BREADCRUMB
ARTICLE HEADER: Category badge | H1 | Author + date + reading time
HERO IMAGE
ARTICLE BODY: Max-width 680px, centered
  Drop cap on first paragraph
  Pull quotes in accent color
  In-article habit card (interactive demo)
RELATED POSTS: 3-col grid
BOTTOM CTA: "Try Habits free for 14 days"
FOOTER
```

---

### Page 10 — About
**Goal:** Build trust and brand connection.

```
HERO: "We built Habits because we kept failing at habit apps."
  Founder photo + short honest paragraph
MISSION SECTION: 2-col, text + stat cards
TEAM GRID: Avatar + name + role + fun habit fact
TIMELINE: Company milestones (horizontal scroll on mobile)
VALUES: 3-col icon + text
PRESS MENTIONS: Logo bar
FOOTER
```

---

### Page 11 — Sign Up / Login
**Goal:** Frictionless account creation.

```
Split layout:
LEFT (50%): Product screenshot / animated streak ring + social proof quote
RIGHT (50%): Form panel
  Sign up: Email + Password + Name fields
  Social: "Continue with Google" button
  Toggle: "Already have an account? Sign in"
  Legal: checkbox + privacy / terms links

Error states: inline under each field, red border + message
Success: redirect to onboarding (Page 06)
```

---

### Page 12 — Settings (App)
**Goal:** Give users control without confusion.

```
SIDEBAR: Profile | Notifications | Habits | Billing | Integrations | Danger zone

Profile tab:
  Avatar upload + name + email + timezone

Notifications tab:
  Toggle list per habit (time + days)
  Email digest toggle

Billing tab:
  Current plan card + streak ring (usage visual)
  Upgrade / downgrade buttons
  Invoice history table

Integrations tab:
  Connect tiles: Apple Health, Google Fit, Notion, Zapier
```

---

### Page 13 — 404 / Error
**Goal:** Recover the visitor, not embarrass the product.

```
CENTER LAYOUT:
  Broken streak ring (animated, arc incomplete)
  H2: "This page broke its streak."
  Body: "Looks like this page doesn't exist."
  Buttons: [Go home] [View your habits]
```

---

## 11. Responsive Behaviour Summary

| Element | Desktop | Tablet | Mobile |
|---|---|---|---|
| Nav | Full links | Full links | Hamburger drawer |
| Hero | 2-col split | 2-col split | 1-col, ring below text |
| Feature grid | 3-col | 2-col | 1-col |
| Pricing cards | 3-col | 1-col scroll | 1-col scroll |
| Dashboard | Sidebar + main + right panel | Sidebar collapsed + main | Bottom tab nav + full-width main |
| Habit cards | 3-col | 2-col | 1-col |
| Blog grid | 3-col | 2-col | 1-col |
| Footer | 4-col | 2-col | 1-col stacked |

---

## 12. Accessibility Checklist

- All text: minimum 4.5:1 contrast on background
- Focus rings: 3px solid `var(--color-accent)`, visible on all interactive elements
- Streak ring: `role="img"` + `aria-label="X day streak"` always present
- Color never the sole differentiator — always paired with label or icon
- Habit category colors paired with text labels throughout
- Form inputs: `<label>` elements always present (not just placeholder text)
- Keyboard navigation: full tab order, no focus traps except modals
- Modals: `role="dialog"`, `aria-modal="true"`, focus locked inside, `Escape` closes
- Charts: table fallback for screen readers
- Animations: all respect `prefers-reduced-motion`
- Images: meaningful `alt` text; decorative images `alt=""`

---

## 13. Tech Stack Recommendations

| Layer | Recommendation | Why |
|---|---|---|
| Framework | Next.js 14 (App Router) | SSR for SEO, fast page transitions |
| Styling | Tailwind CSS + CSS variables | Matches your existing stack |
| Animation | Framer Motion | Spring physics for streak ring; matches your stack |
| Charts | Recharts or Nivo | Operator-style stacked bars |
| Icons | Lucide React | Clean, consistent |
| Fonts | `next/font` (Google Fonts) | Syne + Inter + JetBrains Mono |
| Auth | NextAuth.js | Google OAuth + email |
| Backend | FastAPI + MySQL on AWS EC2 | Your existing stack |
| Payments | Stripe | Pricing page + billing settings |

---

*Design system v1.0 — expanded from Operator UI panel screenshot.*  
*Ready to implement page by page. Start with Home → Sign Up → Onboarding → Dashboard.*
