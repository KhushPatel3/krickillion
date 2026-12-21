# Krickillion

Mobile-first cricket rarity trivia game built with Next.js App Router, TypeScript, Supabase/Postgres, and Stripe.

## Run

Install Node.js 20+, then `npm install` and `npm run dev`. Configure `.env.local` from `.env.example`. Apply `supabase/migrations/001_init.sql`; run `npm run seed` to print the 30-prompt seed SQL and `npm test` for resolver and rarity tests.

## Architecture

The deterministic entity index normalizes diacritics, casing, punctuation, titles, aliases, nicknames and initials. Prompt-scoped ground-truth IDs determine validity; ambiguous aliases return choices and unsupported/tautological answers score zero. Unknown answers can be appealed with raw and normalized input and the judge audit field. LLM fallback is deliberately not enabled until a provider, evidence policy and persistent day-scoped cache are configured.

Rarity uses Laplace smoothing `(count+1)/(total+2)`, blended with a curated prior by `min(1,total/50)`. Tiers map to Six (<4%), Boundary (<12%), Single (<32%) and Dot (otherwise); invalid answers are wickets. Stripe checkout uses the configured Crease Pass price; `/api/stripe/webhook` validates signatures and updates entitlements. Never expose service role or Stripe secrets in the client.

Configure Supabase RLS and server-owned innings/timer enforcement, rate limits, auth and abuse monitoring before public launch.