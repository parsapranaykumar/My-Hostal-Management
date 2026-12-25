# Architecture

## Monorepo

pnpm workspaces keep the browser app, API, and small shared package in one repository. Each workspace has its own dependencies and build configuration. There is no task orchestrator: pnpm runs workspace commands and follows package dependencies for build ordering.

## Frontend

`apps/web` is a React and Vite single-page application. Routing is centralized in `src/app/router.tsx`; application-wide providers live under `src/app/providers`. Components and layout primitives are separate from page entry points, and product code can grow under `src/features/<feature>` as requirements are implemented. `src/lib/env.ts` centralizes public Vite configuration. The current welcome page is a scaffold check, not a product dashboard.

Tailwind CSS v4 is wired through the Vite plugin. `components.json`, the `@` alias, `cn` helper, and a small button component provide a working shadcn/ui style foundation. New UI components can be added with the shadcn CLI or maintained in `src/components/ui`.

## Backend modular monolith

`apps/api` is one NestJS process. `src/modules` contains authentication and health modules; `src/database` owns the Mongoose connection, and `src/common` holds cross-cutting foundations such as the exception filter. Owner registration creates the owner and business together in a MongoDB transaction. Authentication uses hashed passwords and server-side sessions stored in MongoDB.

The API uses `/api/v1`, a global transforming validation pipe, environment validation, CORS from configuration, and Swagger UI. Startup requires a valid `MONGODB_URI` and a non-placeholder `SESSION_SECRET`. The health endpoint reports whether the API process responds; it is not a database readiness check.

## Shared package

`packages/shared` publishes compiled TypeScript constants and types through `@mhm/shared`. It must remain framework-agnostic and must not depend on either app. Both apps depend on it through `workspace:*`; the root development scripts build it before starting applications.

## Frontend and API communication

The web app reads its API base URL from `VITE_API_URL`, with a local development fallback. Browser requests use the `/api/v1` REST API with credentialed cookie sessions. Vite variables are public and must never contain secrets. The frontend restores the owner session on page load and protects owner routes. Dashboard, manager invitation, and password-recovery features are not implemented.
