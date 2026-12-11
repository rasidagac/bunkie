# Bunkie

Bunkie is a shared household expense tracker. Housemates join with an invite code, record expenses with equal splits, and log payments they make to settle balances. TRY, USD, and EUR balances are tracked independently.

## Run locally

You need Node.js 22 or newer, pnpm 10.23.0, Docker, and Supabase CLI 2.76.12 on your PATH. Install the standalone CLI from the [Supabase v2.76.12 release](https://github.com/supabase/cli/releases/tag/v2.76.12).

```sh
pnpm install --frozen-lockfile
supabase start
cp -n .env.example .env.local
```

Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `.env.local` from the Project URL and Publishable key shown by `supabase status`. Then run `pnpm dev`, open [Bunkie](http://localhost:3000), and confirm email sign-ups through [the local inbox](http://localhost:54324).

Receipt uploads require a Vercel Blob read-write token in `BLOB_READ_WRITE_TOKEN`. Receipts use public Blob URLs, so anyone with a receipt URL can view the image. GitHub sign-in requires enabling the GitHub provider in Supabase Auth. Add the app's `/auth/callback` URL to the Auth redirect allowlist.

## Verify changes

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm test:db
pnpm build
pnpm exec playwright install --with-deps chromium
CI=true pnpm test:e2e
```

Database tests use the local stack. With `CI=true`, Playwright serves the production build on port 3100 and uses the local inbox to verify real sign-up emails. Run the build and browser tests with local Supabase values in `.env.local` or exported in the shell. Set `PLAYWRIGHT_INBOX_URL` if the local stack uses a custom Mailpit port. Run `pnpm update-types` with `PROJECT_REF` unset after applying schema changes locally to regenerate the checked-in public types.

## Database setup for deployment

Link the intended Supabase project with `supabase link --project-ref <project-ref>` before running migration commands. For an empty project, run `supabase db push --dry-run` and check that it lists both migrations before applying them with `supabase db push`.

For an existing Bunkie database, verify on a staging copy first. Compare the legacy schema and migration history with `supabase/migrations/20260424000000_baseline.sql` and `supabase migration list`. If the legacy schema is already present and the baseline is missing from the remote history, record it with `supabase migration repair 20260424000000 --status applied`. Run `supabase db push --dry-run` and check that it lists only `20260425000000_complete_ledger.sql` before applying it with `supabase db push`. Coordinate the migration with the app deployment because it replaces the permissions used by the earlier app.

Configure the deployment's `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` before building. Set the Supabase Auth Site URL to the deployed app's origin and allow that origin's `/auth/callback` URL.

The ledger migration keeps one membership per user and house. It preserves existing invite codes and recorded expense shares. Shares are recalculated only when an eligible equal expense is edited.

The app creates equal splits, with leftover cents assigned by participant ID so the preview matches the stored shares. Existing custom and percentage splits remain visible. A housemate can edit or delete expenses they paid for. Recording a payment updates the ledger after money has been sent separately.

## Design system

Open [the component gallery](http://localhost:3000/design-system) locally to preview Bunkie's light and dark themes. See the [design system guide](docs/design-system.md) for token and component usage.
