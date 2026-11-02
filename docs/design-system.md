# Habit tracker design system

Editorial, warm, dense — not a generic SaaS dashboard.

## Palette

| Token | Value | Use |
|-------|-------|-----|
| `--color-bg` | `#efece4` | Page background |
| `--color-surface` | `#f7f5ef` | Cards, rows |
| `--color-surface-2` | `#e6e1d4` | Tracks, skeletons |
| `--color-text` | `#1a1a1a` | Body |
| `--color-text-muted` | `#6b6a65` | Meta |
| `--color-accent` | `#e8501a` | Streaks, progress fill |
| `--color-primary` | `#111111` | Buttons, nav active |

Radius: **2px** everywhere. No glass blur stacks, no purple gradients.

## Typography

- **DM Sans** (`--font-sans`) for UI
- Display numbers: 32px, weight 400, tracking `-0.02em`
- Body: 14px, line-height ~1.55
- Labels: 12px muted

## Layout patterns

- **Grid borders:** `border-l border-t border-border` on lists; cells `border-b border-r`
- **PageHeader** + **SectionLabel** for hierarchy
- **AppShell** top bar; primary nav: Today, Habits, Stats, Settings
- **GlassCard** / **GlassPanel** for side summaries (flat surface, not frosted glass)

## Components

| Component | Role |
|-----------|------|
| `AppShell` | Shell + nav |
| `HabitRow` | Today check-in row |
| `WeekGrid` | 7-day matrix |
| `HabitMark` | Initials block (hash title color) |
| `HabitRings` | Canvas hero (auth, optional stats) |
| `AuthSplit` | Login/register split layout |

## Motion

- Row stagger `--stagger: 40ms`
- Progress bars: `--duration-bar: 700ms`
- Respect `prefers-reduced-motion` (globals)

## Wireframes (ASCII)

**Today**

```
[ greeting + due count                    ] [ progress % ]
[ Section: Today — bordered habit rows      ]
[ Section: This week — WeekGrid             ]
[ optional: at-risk strip                   ]
```

**Stats**

```
[ weekly aggregate + day bars (mono dates)  ]
[ habit cards: title + rate + streak        ]
[ recent activity list                      ]
```

## Banned patterns

- Inter/Geist-only “AI dashboard” look
- Three equal stat cards with stock icons as the entire page
- Emoji as primary habit identity
- shadcn sidebar + breadcrumbs clone
