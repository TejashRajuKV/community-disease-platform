# HealthGuard backend

The shared Prisma schema is in `../prisma/schema.prisma`. From the backend directory:

```powershell
npm ci
npx prisma generate
npm start
```

For an existing database created with the earlier schema and no Prisma migration history,
apply the additive upgrade once before starting the updated API:

```powershell
npx prisma db execute --schema ../prisma/schema.prisma --file ../prisma/migrations/20261201000000_priority_workflows/migration.sql
```

For a new local database, use `npx prisma db push` instead of running the upgrade SQL.

For offline reopening, serve the frontend production build over HTTPS or localhost with
SPA routing enabled. Sign in and open Symptom Reports online once on each device so the
reporting page and village list can be cached. Drafts and pending aggregate reports are
stored on that device for the signed-in account. Send pending reports from the outbox after
reconnecting.
