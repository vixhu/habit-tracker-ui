# Habit Tracker — Design System

## 1. Design Direction

The Habit Tracker should feel like a **calm, focused productivity workspace**.

The visual language is inspired by tools like **Notion**:

* Minimal
* Clean
* Spacious
* Content-first
* Functional
* Quiet
* Professional
* Easy to scan

The interface should **never feel like a gamified fitness app**.

Avoid:

* Heavy gradients
* Glassmorphism
* Large shadows
* Excessive rounded cards
* Bright colors everywhere
* Huge illustrations
* Overly animated interfaces
* Decorative UI that doesn't provide value

The design principle is:

> **The user's habits are the interface. Everything else stays out of the way.**

---

# 2. Design Principles

### Content First

The most important information should always be immediately visible.

For the dashboard:

**Habit → completion → streak**

Everything else is secondary.

### Minimal Chrome

Use as little UI framing as possible.

Prefer:

```text
Text
Icon
Divider
Whitespace
```

over:

```text
Card
Card
Card
Card
```

### Visual Hierarchy

Users should instantly understand:

1. Where they are
2. What they need to do
3. What they've already completed
4. How they're progressing

### Consistency

Buttons, typography, spacing, icons and controls should behave consistently across the entire application.

---

# 3. Color System

The default theme is **light mode**.

## Primary

```css
--background: #ffffff;
--foreground: #191919;
```

## Secondary

```css
--text-secondary: #787878;
--text-muted: #9b9b9b;
```

## Surfaces

```css
--surface: #f7f7f5;
--surface-hover: #f1f1ef;
```

## Borders

```css
--border: #e9e9e7;
--border-strong: #dcdcd9;
```

## Semantic colors

Use semantic colors very sparingly.

```css
--success: #4d8b5f;
--warning: #b8893d;
--danger: #c65b5b;
```

The application should not become colorful simply because semantic colors exist.

## Habit Colors

Users may assign a color to a habit.

Recommended palette:

```text
Gray
Red
Orange
Yellow
Green
Blue
Purple
Pink
```

Habit colors should be muted rather than neon.

---

# 4. Typography

Use a clean modern sans-serif.

Preferred stack:

```css
font-family:
  Inter,
  ui-sans-serif,
  system-ui,
  -apple-system,
  BlinkMacSystemFont,
  "Segoe UI",
  sans-serif;
```

## Type Scale

### Page Title

```text
28px
font-weight: 600
line-height: 1.2
```

### Section Title

```text
18px
font-weight: 600
```

### Habit Name

```text
15px
font-weight: 500
```

### Body

```text
14px
font-weight: 400
```

### Secondary Text

```text
13px
color: var(--text-secondary)
```

### Small Metadata

```text
12px
color: var(--text-muted)
```

Avoid excessively large typography inside the application.

---

# 5. Spacing

Use a consistent spacing system based on 4px.

```text
4px
8px
12px
16px
20px
24px
32px
40px
48px
64px
```

Primary content should generally use:

```text
16px — compact spacing
24px — normal spacing
32px — section spacing
48px — major section spacing
```

Whitespace is an important part of the visual design.

---

# 6. Border Radius

Keep corners subtle.

```text
Small controls: 6px
Buttons:        6px
Inputs:         6px
Cards:          8px
Dialogs:        10px
```

Avoid highly rounded pill-shaped interfaces unless the component specifically requires it.

---

# 7. Shadows

The interface should use very little shadow.

Default:

```css
box-shadow: none;
```

For floating elements:

```css
box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
```

Shadows should communicate elevation, not decoration.

---

# 8. Layout

Desktop layout:

```text
┌─────────────────────────────────────────────────────────┐
│ Sidebar             │ Main Content                       │
│                     │                                    │
│ Habit Tracker       │ Page title                         │
│                     │ Description                        │
│ Today               │                                    │
│ Habits              │ Content                            │
│ Calendar            │                                    │
│ Statistics          │                                    │
│                     │                                    │
│                     │                                    │
│ Settings            │                                    │
└─────────────────────────────────────────────────────────┘
```

Recommended dimensions:

```text
Sidebar width: 240px
Main max-width: 900px
Main horizontal padding: 32px
```

On very wide screens, keep the content constrained instead of stretching it across the entire viewport.

---

# 9. Sidebar

The sidebar should be quiet and functional.

```text
Habit Tracker

Today
Habits
Calendar
Statistics

──────────────

Categories

Health
Fitness
Learning
Personal

──────────────

Settings
```

## Sidebar behavior

Active navigation item:

```text
background: #f1f1ef
color: #191919
```

Inactive:

```text
background: transparent
color: #787878
```

Hover:

```text
background: #f7f7f5
```

Navigation items:

```text
height: 34px
padding: 6px 10px
border-radius: 6px
```

Icons should be subtle and small.

---

# 10. Dashboard

The dashboard is the primary screen.

## Header

```text
Wednesday, August 12

2 of 5 habits completed
```

The title should be prominent but not oversized.

Example:

```text
Today
Wednesday, August 12

2 of 5 completed
```

---

# 11. Habit List

The default presentation should be a **simple list**, not a grid of cards.

Example:

```text
TODAY

○  Drink Water                    🔥 7
☑  Read 20 minutes               🔥 12
○  Workout                       🔥 4
☑  Journal                       🔥 18
○  Study Java                    🔥 3
```

Each row:

```text
min-height: 48px
padding: 10px 8px
border-radius: 6px
```

Hover:

```text
background: #f7f7f5
```

---

# 12. Completion Interaction

The completion control should be extremely simple.

Unchecked:

```text
○
```

Checked:

```text
✓
```

The transition may have a subtle animation.

Do not use large animated checkmarks.

When completed:

* Checkbox becomes selected
* Habit name becomes slightly muted or struck through
* Completion remains visually recognizable
* Streak remains visible

Example:

```text
✓  Read 20 minutes        🔥 12
```

---

# 13. Habit Row Information

Primary:

```text
Habit name
```

Secondary:

```text
Schedule
```

Optional metadata:

```text
🔥 Current streak
```

Example:

```text
○  Read 20 minutes
   Every day                         🔥 12
```

Keep secondary information visually quiet.

---

# 14. Add Habit

Primary CTA:

```text
+ New habit
```

It should be a simple text/button rather than a giant colorful CTA.

Habit creation modal/page:

```text
New habit

Name
[ Read 20 minutes ]

Description
[ ... ]

Icon
[ 📚 ]

Color
[ ● ● ● ● ● ]

Schedule
[ Every day ]

             Cancel    Create habit
```

---

# 15. Habit Detail Page

Example:

```text
← Habits

📚 Read 20 minutes

Every day

🔥 12 day streak

────────────────────────────

Current streak
12 days

Best streak
37 days

Completion rate
86%

────────────────────────────

History

August 2026

● ● ● ○ ● ● ●
● ● ● ● ○ ● ●

────────────────────────────

Edit habit
```

Statistics should use whitespace and typography rather than excessive cards.

---

# 16. Calendar

The calendar should be minimal.

```text
August 2026

MON TUE WED THU FRI SAT SUN

        1   2
3   4   5   6   7   8   9
10  11  12  13  14  15  16
17  18  19  20  21  22  23
24  25  26  27  28  29  30
31
```

Daily completion can be represented using subtle background states:

```text
Complete
Partial
Missed
No activity
```

Avoid turning the calendar into a colorful heatmap.

---

# 17. Statistics

Statistics should feel analytical but simple.

Example:

```text
Statistics

Overall completion
82%

This week
86%

This month
82%

Best streak
31 days
```

Charts should be:

* Minimal
* Thin
* Easy to read
* Properly labeled

Do not overload the page with graphs.

---

# 18. Empty States

Empty states should be simple and useful.

Example:

```text
No habits yet

Start building your routine by creating
your first habit.

+ Create your first habit
```

Avoid giant illustrations.

---

# 19. Loading States

Prefer skeletons or subtle placeholders.

Example:

```text
Habit Tracker

Today

████████████████
████████████████
████████████
```

Avoid full-screen loading spinners wherever possible.

---

# 20. Dialogs

Dialogs should be compact and focused.

Example:

```text
Delete habit?

This will remove the habit from your
active list. Your historical completions
will remain available.

Cancel        Delete
```

Destructive actions should require deliberate confirmation.

---

# 21. Buttons

## Primary

```text
background: #191919
color: #ffffff
```

Example:

```text
Create habit
```

## Secondary

```text
background: #f7f7f5
color: #191919
border: 1px solid #e9e9e7
```

## Ghost

```text
background: transparent
color: #787878
```

Buttons should generally be:

```text
Height: 36px
Padding: 0 14px
Radius: 6px
Font size: 14px
```

---

# 22. Inputs

Inputs should be understated.

```text
height: 38px
padding: 0 12px
border: 1px solid #dededb
border-radius: 6px
```

Focus:

```text
border: #191919
```

Avoid heavy glowing focus states.

---

# 23. Icons

Use a consistent icon library.

Recommended:

**Lucide**

Icons should generally be:

```text
16px
18px
20px
```

Avoid mixing multiple icon styles.

Emoji may be used for habit identities.

Example:

```text
📚 Read
💪 Workout
💧 Water
🧘 Meditation
```

---

# 24. Motion

Animations should be subtle.

Use animation for:

* Checkbox completion
* Modal open/close
* Sidebar transitions
* Hover states
* Page transitions

Avoid:

* Confetti
* Large streak animations
* Bouncing buttons
* Excessive entrance animations

Suggested timing:

```text
100ms — micro interaction
150ms — hover
200ms — component transition
250ms — modal
```

Use ease-out transitions.

---

# 25. Responsive Design

The application must be mobile-first.

## Desktop

```text
Sidebar + content
```

## Tablet

Sidebar becomes narrower.

## Mobile

Use:

```text
Top header
Main content
Bottom navigation
```

Example:

```text
┌──────────────────────┐
│ Today                │
│ Aug 12               │
│                      │
│ ○ Drink Water        │
│ ✓ Read               │
│ ○ Workout            │
│ ✓ Journal            │
│                      │
│ + New habit          │
│                      │
├──────────────────────┤
│ Today  Habits  Stats │
└──────────────────────┘
```

Touch targets should be at least approximately 44px.

---

# 26. Dark Mode

Dark mode should be supported after the initial light-mode implementation.

Suggested palette:

```css
--background: #191919;
--foreground: #ffffff;

--surface: #232323;
--surface-hover: #2a2a2a;

--border: #333333;

--text-secondary: #a5a5a5;
--text-muted: #777777;
```

Do not simply invert the light theme.

---

# 27. Accessibility

The application should support:

* Keyboard navigation
* Visible focus states
* Semantic HTML
* Accessible labels
* Screen-reader friendly controls
* Sufficient text contrast
* Large enough touch targets
* Reduced-motion preference

Checkboxes and icon-only buttons must always have accessible labels.

---

# 28. Design Tokens

Centralize design values.

Example:

```css
:root {
  --background: #ffffff;
  --foreground: #191919;

  --text-secondary: #787878;
  --text-muted: #9b9b9b;

  --surface: #f7f7f5;
  --surface-hover: #f1f1ef;

  --border: #e9e9e7;
  --border-strong: #dcdcd9;

  --success: #4d8b5f;
  --warning: #b8893d;
  --danger: #c65b5b;

  --radius-sm: 6px;
  --radius-md: 8px;
  --radius-lg: 10px;

  --sidebar-width: 240px;
  --content-width: 900px;
}
```

---

# 29. Component Architecture

Suggested component structure:

```text
components/

├── layout/
│   ├── Sidebar
│   ├── MobileNav
│   ├── PageContainer
│   └── Header
│
├── habits/
│   ├── HabitList
│   ├── HabitRow
│   ├── HabitCheckbox
│   ├── HabitForm
│   ├── HabitMenu
│   └── StreakBadge
│
├── calendar/
│   ├── Calendar
│   ├── CalendarDay
│   └── CalendarHeader
│
├── statistics/
│   ├── Stat
│   ├── CompletionChart
│   └── HabitStats
│
└── ui/
    ├── Button
    ├── Input
    ├── Modal
    ├── Dropdown
    ├── Tooltip
    └── EmptyState
```

Components should remain reusable and composable.

---

# 30. Dashboard Layout Specification

The default desktop dashboard should follow this structure:

```text
Sidebar
│
├── Today
├── Habits
├── Calendar
├── Statistics
│
└── Settings


Main
│
├── Page header
│   ├── Today
│   └── Date / completion summary
│
├── Habit section
│   ├── Habit row
│   ├── Habit row
│   ├── Habit row
│   └── Habit row
│
└── New habit button
```

The dashboard should feel **closer to a Notion page than a traditional SaaS dashboard**.

---

# 31. UX Rules

### Rule 1

A user should be able to mark a habit complete with **one tap/click**.

### Rule 2

Creating a habit should take **less than 30 seconds**.

### Rule 3

The dashboard should be understandable without a tutorial.

### Rule 4

Do not hide important actions behind unnecessary menus.

### Rule 5

Never sacrifice usability to make the interface look "minimal."

### Rule 6

Use color as a signal, not decoration.

### Rule 7

Whitespace is part of the interface.

---

# 32. Product Personality

The product should feel:

```text
Calm
Focused
Reliable
Personal
Minimal
Intelligent
```

It should **not** feel:

```text
Corporate
Gamified
Noisy
Over-designed
Childish
Competitive
```

The overall emotional goal is:

> **"Open the app and immediately know what I need to do today."**

---

# 33. Visual Reference

The design language should sit somewhere between:

```text
Notion
+
Linear
+
Apple Reminders
```

But with its own identity.

The final interface should feel like a **small, beautifully designed personal workspace**, not a generic habit-tracking template.
