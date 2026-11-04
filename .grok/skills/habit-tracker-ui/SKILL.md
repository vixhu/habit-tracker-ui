---
name: habit-tracker-ui
description: Wire habit-tracker-ui to habit-tracker-api and evolve the editorial UI. Use when editing this repo's pages, api-client, or design tokens.
---

# Habit tracker UI skill

## Before coding

1. Read [docs/api-contract.md](../../docs/api-contract.md)
2. Read [.grok/rules/habit-tracker.md](../../.grok/rules/habit-tracker.md)
3. Read [docs/design-system.md](../../docs/design-system.md)

Backend reference: sibling repo `habit-tracker-api` or Swagger at `https://habit-tracker-api-beta.vercel.app/docs`.

## Workflow

1. Update [src/lib/api/types.ts](../../src/lib/api/types.ts) if schemas changed
2. Add or adjust [src/lib/api-client/](../../src/lib/api-client/) functions
3. Map API → UI in [src/lib/view-models/](../../src/lib/view-models/) when shapes differ
4. Touch **one** route or feature per task
5. Run `npm run lint`

## Do not

- Call `/mood`, `/routines`, `/habits/today`, or `/auth/me`
- Add Inter-only dashboard templates or emoji-first habit lists
