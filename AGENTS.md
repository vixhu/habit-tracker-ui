<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Habit tracker UI

- Docs: [docs/api-contract.md](docs/api-contract.md), [docs/design-system.md](docs/design-system.md)
- API calls: [src/lib/api-client/](src/lib/api-client/) only (real `habit-tracker-api` paths)
- Dev: `npm run dev` with `NEXT_PUBLIC_API_URL=http://127.0.0.1:8000` when API runs locally
- **Dev:** `NEXT_PUBLIC_API_URL` in `.env.development.local` (direct Vercel or `http://127.0.0.1:8000`).
- **Production build:** `.env.production` sets `NEXT_PUBLIC_API_URL=/__api`; Cloudflare `worker.js` proxies to `API_UPSTREAM` in `wrangler.jsonc` (avoids CORS). Do not put `NEXT_PUBLIC_API_URL` in `.env.local` or it overrides production builds.
- Lint: `npm run lint` · Production: `npm run build` then `npm run deploy` (Cloudflare)
