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
Copy-Item apps/api/.env.example apps/api/.env
```

On macOS or Linux, use `cp`. The web file contains only the public API URL. The API file has `PORT`, `NODE_ENV`, `FRONTEND_URL`, optional `MONGODB_URI`, and a reserved placeholder `SESSION_SECRET`. Never commit local `.env` files or use the placeholder as a real secret.

When `MONGODB_URI` is blank, the API logs that database integration is disabled and starts without registering a Mongoose connection. Add an actual local or Atlas connection string only when needed for database work.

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

Vitest covers the frontend shell and shared package. Jest covers the API health controller. Add tests alongside future feature modules and components.
