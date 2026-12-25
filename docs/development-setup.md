# Development setup

## Requirements

Install Node.js 24 LTS and pnpm 10. `package.json` declares the Corepack package manager version. From the repository root:

```sh
corepack enable
pnpm install
```

## Environment files

Create local files from the examples:

```powershell
Copy-Item apps/web/.env.example apps/web/.env.local
Copy-Item apps/api/.env.example apps/api/.env.local
```

On macOS or Linux, use `cp`. The web file contains only the public API URL. The API file has `PORT`, `NODE_ENV`, `FRONTEND_URL`, required `MONGODB_URI`, and required `SESSION_SECRET`. Replace the session-secret placeholder with a randomly generated secret of at least 64 characters. `NODE_EXTRA_CA_CERTS` is optional and should point to a trusted CA bundle only when your network requires it; TLS certificate verification stays enabled. Never commit local `.env` files or use the placeholder as a real secret.

The API loads `.env.local` before `.env` from `apps/api`. It validates the MongoDB URI and session secret at startup and connects through Mongoose. Owner registration, login, server-side sessions, logout, and session-protected routes are implemented. Google authentication, password recovery, manager invitations, and dashboards remain out of scope.

## Run locally

```sh
pnpm dev
```

The web app is served at `http://localhost:5173`; the API is served at `http://localhost:3000`. Check `GET /api/v1/health` or open `/api/v1/docs` for Swagger. Use `pnpm dev:web` or `pnpm dev:api` to run one app.

## Quality commands

```sh
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm format:check
```

Vitest covers the Home Page and frontend authentication provider. Jest covers owner authentication, the API health controller, and the exception filter.
