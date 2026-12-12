# reward-ui

Admin portal for [reward-management](https://github.com/pramot5525/reward-management): sign in, then create, edit and delete rewards, choose who may redeem them (by tier or by user ID), and load reward codes.

Next.js (App Router), React Hook Form + Zod, SWR, Tailwind.

## How it fits together

The browser never talks to reward-management directly. It calls this app's own routes under `/api` (a backend-for-frontend), which forward to reward-management with a short-lived service token signed with `APP_JWT_SECRET`.

```
src/proxy.ts                  requires a session for the admin pages and the /api/reward, /api/loyalty routes
src/app/api/auth              sign-in, sign-out, current user (session cookie)
src/app/api/reward, loyalty   BFF routes that forward to reward-management
src/app/(protected)           the admin pages
src/features/reward-management  form schema, payload builders, hooks, components
src/core                      API clients, session, auth state
```

## Run locally

Start reward-management first (see its README), then:

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open http://localhost:3000 and sign in with `AUTH_USERNAME` / `AUTH_PASSWORD` (`admin` / `admin` in development).

## Configuration

| Variable | Purpose |
| --- | --- |
| `REWARD_SERVICE_BASE_URL` | reward-management base URL |
| `APP_JWT_SECRET` | Must equal reward-management's `APP_JWT_SECRET` |
| `AUTH_USERNAME`, `AUTH_PASSWORD` | Admin sign-in |
| `AUTH_SECRET` | Signs the session cookie; use a long random value |

The four secrets have development fallbacks. In production (`next start`) the app refuses to handle requests until each is set.

## Checks

```bash
npm run lint
npm run typecheck
npm test
npm run build
```
