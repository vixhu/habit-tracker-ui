# Design System: Cal Sans Editorial Specimen

## 1. Visual Identity & Aesthetic Direction
- **Theme:** Bold, editorial Swiss-inspired typographic showcase.
- **Mood:** Warm, confident, modern, and minimalist. Heavy emphasis on negative space, crisp typographic hierarchy, and monochromatic tonal depth.
- **Primary Surface Strategy:** High-saturation warm terracotta (`#D86043`) serves as the primary canvas rather than an accent, paired with pure white (`#FFFFFF`) typography and an anchored monochromatic light-to-dark scale at the base.

---

## 2. Color Palette

### Core Brand & Surface Colors
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--color-canvas` | `#D86043` | Primary page background (Terracotta / Burnt Coral) |
| `--color-ink-primary` | `#FFFFFF` | Primary display text, headings, glyphs, and key values |
| `--color-ink-muted` | `rgba(255, 255, 255, 0.65)` | Micro-labels, metadata keys, section headers, dividers |
| `--color-border-subtle` | `rgba(255, 255, 255, 0.25)` | Horizontal hairlines and pill badge outlines |
| `--color-surface-light` | `#FFFFFF` | Light mode contrast preview card |
| `--color-surface-dark` | `#141414` | Dark mode contrast preview card |

### Tonal Ramp (Type Scale Bands)
A 10-step warm monochromatic progression used for the bottom type-scale stack:

| Step | Size | Background Hex | Text Color | Role |
| :--- | :--- | :--- | :--- | :--- |
| `50` | `12px` | `#F4F0EF` | `#1A1412` | Caption / Micro |
| `100` | `14px` | `#EEDCD7` | `#1A1412` | Small Body |
| `200` | `16px` | `#E6BEB3` | `#1A1412` | **Base Body** (marked with `•`) |
| `300` | `18px` | `#DF9E8D` | `#1A1412` | Lead Paragraph |
| `400` | `20px` | `#DC7E67` | `#FFFFFF` | Subheading / H5 |
| `500` | `24px` | `#D86043` | `#FFFFFF` | Brand Base / H4 |
| `600` | `28px` | `#A94B34` | `#FFFFFF` | Section Heading / H3 |
| `700` | `32px` | `#783525` | `#FFFFFF` | Display Small / H2 |
| `800` | `36px` | `#481F16` | `#FFFFFF` | Display Medium / H1 |
| `900` | `48px` | `#210E0A` | `#FFFFFF` | Display Large / Hero |

---

## 3. Typography

### Font Families
- **Display & Headings:** `Cal Sans`, sans-serif (Weight: `600` SemiBold; Designer: Mark Davis; License: OFL 1.1)
- **Body Copy:** Clean geometric/neo-grotesque sans-serif (e.g., `Inter`, `Plus Jakarta Sans`, or system sans) at `400`–`500` weight for optimal legibility at small sizes.
- **Metadata & Labels:** Monospace (`JetBrains Mono`, `SF Mono`, or `ui-monospace`) for indices (`05 / 08`), CSS tokens (`.font-cal`), tabular numbers, and scale labels.

### Type Hierarchy
| Role | Font | Size | Weight | Line Height | Tracking |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Hero Specimen (`Aa`)** | Cal Sans | `120px`–`144px` | `600` | `0.95` | `-0.04em` |
| **Page Title (`Cal Sans`)** | Cal Sans | `40px`–`48px` | `600` | `1.05` | `-0.02em` |
| **Headline Sample** | Cal Sans | `28px`–`32px` | `600` | `1.15` | `-0.02em` |
| **Glyph Showcase** | Cal Sans | `20px`–`24px` | `600` | `1.35` | `0.01em` |
| **Body Sample** | Sans-serif | `14px`–`16px` | `400` | `1.55` | `0em` |
| **Micro Section Label** | Monospace | `10px`–`11px` | `500` | `1.2` | `0.12em` (UPPERCASE) |

---

## 4. Layout & Spacing

- **Container:** Single-column mobile-first vertical layout (`max-width: 420px` centered on desktop, or fluid full-width on mobile).
- **Horizontal Padding:** `24px` (`1.5rem`) on main content sections; `0px` (full-bleed) on the bottom tonal scale bands.
- **Section Rhythm:** Generous vertical breathing room (`40px`–`56px`) between major editorial blocks (`Hero`, `Glyphs`, `Headline`, `Body`, `Metadata`).
- **Grid Alignment:**
  - Top bar uses `space-between` alignment (index left, pill badge right).
  - Metadata list uses a 2-column `space-between` key-value layout.
  - Surface contrast cards use a 2-column equal grid (`grid-template-columns: 1fr 1fr; gap: 12px`).

---

## 5. Component Specifications

### 1. Category Pill Badge (`DISPLAY`)
- **Shape:** `border-radius: 9999px`
- **Border:** `1px solid rgba(255, 255, 255, 0.55)`
- **Padding:** `4px 12px`
- **Text:** `10px`, uppercase, `letter-spacing: 0.1em`, `#FFFFFF`

### 2. Metadata Key-Value Rows
- **Divider:** Subtle top hairline (`1px solid rgba(255, 255, 255, 0.2)`) separating body copy from specs.
- **Left Key:** Uppercase monospace micro-label (`DESIGNER`, `STYLES`, `LICENSE`), muted white.
- **Right Value:** Clean right-aligned text (`Mark Davis`, `1 · SemiBold`, `OFL 1.1`), pure white.

### 3. Theme Contrast Preview Cards
- **Dimensions:** Equal-width cards, `padding: 16px`, `border-radius: 10px`.
- **Light Card:** Background `#FFFFFF`, `Aa` in `#D86043`, weight label `600` in `#333333`, theme label `LIGHT` in `#999999`.
- **Dark Card:** Background `#141414`, `Aa` in `#D86043`, weight label `600` in `#E5E5E5`, theme label `DARK` in `#777777`.

### 4. Full-Bleed Type Scale Rows
- **Layout:** Flex row (`justify-content: space-between; align-items: baseline`), horizontal padding `24px`, vertical padding `14px`–`18px`.
- **Left Indicator:** Pixel size in `11px` monospace. Active base size (`16`) includes a leading dot (`• 16`).
- **Right Preview:** The word `Typeface` rendered in `Cal Sans` at the exact pixel size of that row.

---

## 6. CSS Custom Properties (Starter Tokens)

```css
:root {
  /* Fonts */
  --font-cal: "Cal Sans", -apple-system, BlinkMacSystemFont, sans-serif;
  --font-body: "Inter", system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, monospace;

  /* Core Colors */
  --bg-primary: #d86043;
  --text-primary: #ffffff;
  --text-muted: rgba(255, 255, 255, 0.65);
  --border-subtle: rgba(255, 255, 255, 0.25);

  /* Contrast Surfaces */
  --surface-light: #ffffff;
  --surface-dark: #141414;

  /* Tonal Ramp */
  --ramp-50: #f4f0ef;
  --ramp-100: #eedcd7;
  --ramp-200: #e6beb3;
  --ramp-300: #df9e8d;
  --ramp-400: #dc7e67;
  --ramp-500: #d86043;
  --ramp-600: #a94b34;
  --ramp-700: #783525;
  --ramp-800: #481f16;
  --ramp-900: #210e0a;

  /* Radii & Spacing */
  --radius-card: 10px;
  --radius-pill: 9999px;
  --space-page-x: 24px;
}
```