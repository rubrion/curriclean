# Environment Variables

## Backend (`curriclean-api/`)

Secrets are set via `wrangler secret put <NAME>`. Non-sensitive vars live in `wrangler.jsonc → vars` and can be committed.

### Secrets

| Key | Required | Notes |
|-----|----------|-------|
| `JWT_SECRET` | yes | HS256 signing secret for access tokens |
| `AUTH_SHARED_SECRET` | yes (if OAuth) | Server-to-server secret for `/auth/oauth-upsert`; must match the frontend |
| `STRIPE_SECRET_KEY` | no | Stripe API key; checkout is disabled unless all three Stripe values are set |
| `STRIPE_WEBHOOK_SECRET` | no | Signing secret of the `/stripe/webhook` endpoint |

### Vars (non-sensitive, in `wrangler.jsonc`)

| Key | Default | Notes |
|-----|---------|-------|
| `DAILY_TOKEN_BUDGET` | `50000` | Per-user daily token safety cap across all LLM calls |
| `CV_PDF_MAX_BYTES` | `5242880` | Max PDF upload size (5 MB) |
| `FRONTEND_URL` | `http://localhost:3000` | Origin used in verify/reset email links and CORS |
| `EMAIL_FROM` | `no-reply@curriclean.com` | Sender for verify/reset emails; its domain must be onboarded for Cloudflare Email Sending |
| `UNLIMITED_FOR` | `samuel@rubrion.ai` | Comma-separated emails whose AI runs never spend credits |
| `FREE_DAILY_CREDITS` | `3` | Free credit per account per UTC day, spent before the prepaid wallet |
| `STRIPE_PUBLISHABLE_KEY` | `""` | Stripe publishable key (sent to the browser for embedded Checkout) |

### Cloudflare Bindings (in `wrangler.jsonc`)

| Binding | Type | Purpose |
|---------|------|---------|
| `DB` | D1 | Primary SQLite database (`curriclean`) |
| `BUDGET_KV` | KV | Daily token budget cache (`curriclean-budget-kv`) |
| `AI` | Workers AI | LLM inference — no key needed |
| `EMAIL` | send_email | Cloudflare Email Service — verification and reset emails from `EMAIL_FROM` |

---

## Frontend

| Key | Required | Where | Notes |
|-----|----------|-------|-------|
| `NEXT_PUBLIC_API_URL` | yes | build-time | Backend Worker URL |
| `NEXT_PUBLIC_AUTH_GOOGLE_ENABLED` | no | build-time | `1` to show Google button |
| `NEXT_PUBLIC_AUTH_GITHUB_ENABLED` | no | build-time | `1` to show GitHub button |
| `NEXT_PUBLIC_AUTH_MICROSOFT_ENABLED` | no | build-time | `1` to show Microsoft button |
| `AUTH_SECRET` | yes | wrangler secret | Auth.js session encryption |
| `AUTH_SHARED_SECRET` | yes (if OAuth) | wrangler secret | Same value as backend `AUTH_SHARED_SECRET` |
| `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` | no | wrangler secret | Google OAuth |
| `AUTH_GITHUB_ID` / `AUTH_GITHUB_SECRET` | no | wrangler secret | GitHub OAuth |
| `AUTH_MICROSOFT_ENTRA_ID_ID` / `AUTH_MICROSOFT_ENTRA_ID_SECRET` | no | wrangler secret | Microsoft sign-in (Entra app "CurriClean", redirect `/api/auth/callback/microsoft-entra-id`) |
