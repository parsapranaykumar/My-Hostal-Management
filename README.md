# My Hostel Management

Initial monorepo scaffold for a web application for hostel, PG, and co-living operators. This repository currently contains the project foundation only; product features are intentionally not implemented.

## Technology stack

- **Workspace:** pnpm workspaces, Node.js 24 LTS, TypeScript
- **Web:** React, Vite, React Router, Tailwind CSS, shadcn/ui component conventions, TanStack Query, React Hook Form, Zod, Vitest
- **API:** NestJS modular monolith, REST, Mongoose, MongoDB Atlas, class-validator, class-transformer, Swagger, Jest
- **Shared:** TypeScript constants and foundational types

## Prerequisites

- Node.js 24 LTS
- pnpm 10 (the repository pins `pnpm@10.14.0` through Corepack)

Enable Corepack if `pnpm` is not available, then activate the package manager pinned in `package.json`:

```sh
corepack enable
corepack pnpm --version
```

## Installation

```sh
pnpm install
Copy-Item apps/web/.env.example apps/web/.env.local
Copy-Item apps/api/.env.example apps/api/.env.local
```

On macOS or Linux, use `cp` in place of `Copy-Item`.

The API requires `MONGODB_URI` and a strong `SESSION_SECRET` at startup. Copy `apps/api/.env.example` to `apps/api/.env.local`, then set those values and the optional trusted CA bundle path when your network requires it. Public owner registration and cookie-based sign-in are implemented; manager invitations, password recovery, and dashboards are not.

## Development commands

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Build shared package and start web and API in parallel |
| `pnpm dev:web` | Start the Vite frontend |
| `pnpm dev:api` | Start the NestJS API |
| `pnpm build` | Build all workspace packages in dependency order |
| `pnpm lint` | Lint all workspaces |
| `pnpm test` | Run Vitest and Jest suites |
| `pnpm typecheck` | Run strict TypeScript checks |
| `pnpm format` | Format supported repository files |
| `pnpm format:check` | Check formatting without writing files |

The web app runs at `http://localhost:5173`. The API health endpoint is `http://localhost:3000/api/v1/health`; Swagger UI is at `http://localhost:3000/api/v1/docs`.

## Repository structure

```text
apps/
  api/       NestJS API and modular monolith foundation
  web/       React application shell and feature-based folders
packages/
  shared/    Shared constants and TypeScript types
docs/        Product requirements and design documents
```

See [architecture](docs/architecture.md), [folder structure](docs/folder-structure.md), and [development setup](docs/development-setup.md). The existing PRD, SDAD, DBDD, and API design documents in `docs/` remain the product source of truth.
