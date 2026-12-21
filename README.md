# Krickillion

Krickillion is a mobile-first, seven-ball daily cricket rarity game built with Next.js App Router, TypeScript, and a Postgres/Supabase persistence layer. The dark editorial interface reserves space for its 25-second timer and score telemetry, supports keyboard submission, and gives players daily, archive, and unlimited entry points. The client keeps the live innings in memory; use the database backed innings API before enabling cross-device daily lockouts in a public deployment.

## Run locally

Install Node.js 20+, then run `npm install`, `npm run dev`, and open `http://localhost:3000`. Copy `.env.example` to `.env.local`. The game can run with the deterministic local entity index without Supabase. Apply `supabase/migrations/001_init.sql` in a Supabase project and use `npm run seed` to print seed SQL for the SQL editor. `npm run qa:over -- 2026-12-21` prints a deterministic seven-question candidate set and rejects duplicate prompts.

## Entity resolution

`src/lib/game.ts` normalizes Unicode diacritics, case, punctuation, titles, whitespace, and common aliases before exact lookup. A prompt-scoped ground-truth list decides validity. Multiple exact alias matches return an ambiguity response with choices; empty strings, generic tautologies, unindexed answers, and wrong prompt/entity pairs score zero. The seed index includes nickname, initial, married-name, and franchise/rebrand patterns where curated. Appeals store prompt ID, raw input, normalized input, and judge output in the admin queue.

The answer endpoint currently uses the deterministic index as its authoritative path. It intentionally does not call an LLM in production: the schema has an audit field for judge output, but an external judge needs a configured provider, a prompt-specific evidence source, persistent cache key, and review policy before it can safely award runs. Unknown answers are therefore appealable rather than silently accepted. If enabled later, cache by `(match_date, prompt_id, normalized_input)`, validate the exact `{valid, canonical_entity_id, confidence, reason}` schema, and never overwrite a cached daily decision.

## Rarity and scoring

For an entity with `c` selections in `n` observed submissions, the posterior estimate is `(c + 1) / (n + 2)`. The estimate is blended with each prompt’s curated prior using `w = min(1, n / 50)`: `rarity = w * posterior + (1 - w) * prior`. Thus a cold-start prompt still separates common and niche answers using its prior; observed telemetry progressively takes over. Estimated selection percentage maps to Six below 4%, Boundary below 12%, Single below 32%, and Dot otherwise. Invalid/expired submissions are wickets. The SQL function aggregates date, prompt, and canonical entity telemetry; production deployment should add per-device rate limiting, authenticated service-role-only writes, and bot dampening before exposing rarity to a large audience.

## Stripe and access

Crease Pass checkout is created by `/api/checkout` using `STRIPE_CREASE_PASS_PRICE_ID`. Configure the Stripe webhook URL as `/api/stripe/webhook` and set its signing secret. The handler validates Stripe’s signature and upserts the customer’s `crease_pass` entitlement for completed checkout and subscription lifecycle events. Never expose the service role key or Stripe secret to the browser. Set `NEXT_PUBLIC_SITE_URL` to the canonical HTTPS origin. Restore-code/account linking and authenticated magic-link/passkey flows require a Supabase Auth deployment and are not enabled in this starter configuration.

## Verification and launch notes

`npm test` covers alias normalization, prompt-scoped validity, invalid answers, rarity blending, scoring tiers, and timer expiry. The server timestamps accepted attempts; do not trust client elapsed time for final deadline decisions. Before public launch, connect authenticated innings to server-created match records, enforce unique ball submissions and a server-owned deadline, add rate limits and abuse monitoring, set Supabase RLS policies for user-scoped reads, and configure observability/error reporting. Seed prompts contain ground-truth rule descriptions; expand the entity index and source citations as the content team verifies more answers.

