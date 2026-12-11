# Bunkie development guide

See [README.md](README.md) for setup, verification, and database migration steps. The [Bunkie constitution](.specify/memory/constitution.md) defines the quality gates.

Bunkie uses Next.js App Router, TypeScript, Supabase, Tailwind CSS, shadcn/ui, React Hook Form, and Zod.

- Protected routes live under `src/app/(protected)/groups`. The Supabase session proxy in `src/utils/supabase/middleware.ts` guards the `/groups` route tree. The `@modal` parallel route handles the house creation overlay.
- Server actions live under `src/actions` and use the cookie-aware client in `src/utils/supabase/server.ts`. Browser auth components use `src/utils/supabase/client.ts`.
- Database policy and ledger logic live in `supabase/migrations`. Use the recorded split rows for expense detail and the `group_currency_balances` view for current balances. Its positive balances represent debts and negative balances represent receivables.
- Database changes should include Supabase tests under `supabase/tests` and regenerated public types in `src/database.types.ts`. Browser acceptance tests live under `tests`.
