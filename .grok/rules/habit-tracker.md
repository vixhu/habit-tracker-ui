# Habit tracker UI rules

- Stack: Next.js 16 App Router, React 19, Tailwind 4, CSS modules. No new UI libraries without explicit approval.
- **API:** Only endpoints in [docs/api-contract.md](../docs/api-contract.md). Use [src/lib/api-client/](../src/lib/api-client/) — never invent paths in pages.
- **Design:** Follow [docs/design-system.md](../docs/design-system.md). No purple gradients, glassmorphism stacks, or generic three-stat-card homepages.
- **Env:** `NEXT_PUBLIC_API_URL` for API base (see [src/lib/api.ts](../src/lib/api.ts)).
- After changes: `npm run lint` and keep `npm run build` green.

Legacy [design.md](../design.md) is deprecated; use `docs/design-system.md` instead.
