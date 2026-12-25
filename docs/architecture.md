# Architecture

## Monorepo

pnpm workspaces keep the browser app, API, and small shared package in one repository. Each workspace has its own dependencies and build configuration. There is no task orchestrator: pnpm runs workspace commands and follows package dependencies for build ordering.

## Frontend

`apps/web` is a React and Vite single-page application. Routing is centralized in `src/app/router.tsx`; application-wide providers live under `src/app/providers`. Components and layout primitives are separate from page entry points, and product code can grow under `src/features/<feature>` as requirements are implemented. `src/lib/env.ts` centralizes public Vite configuration. The current welcome page is a scaffold check, not a product dashboard.

Tailwind CSS v4 is wired through the Vite plugin. `components.json`, the `@` alias, `cn` helper, and a small button component provide a working shadcn/ui style foundation. New UI components can be added with the shadcn CLI or maintained in `src/components/ui`.

## Backend modular monolith

`apps/api` is one NestJS process. `src/modules` is reserved for business modules; the health module is the only initial API module. `src/database` owns the configurable Mongoose connection, and `src/common` holds cross-cutting foundations such as the exception filter. Controllers expose REST endpoints while future business logic belongs in module services. No business models or CRUD features are included.

The API uses `/api/v1`, a global transforming validation pipe, environment validation, CORS from configuration, and Swagger UI. When `MONGODB_URI` is blank, the API logs that database integration is disabled and starts without registering a Mongoose connection. The scaffold and health endpoint can therefore run without Atlas credentials.

## Shared package

`packages/shared` publishes compiled TypeScript constants and types through `@mhm/shared`. It must remain framework-agnostic and must not depend on either app. Both apps depend on it through `workspace:*`; the root development scripts build it before starting applications.

## Frontend and API communication

The web app reads its API base URL from `VITE_API_URL`, with a local development fallback. Browser requests will use the `/api/v1` REST API. Vite variables are public and must never contain secrets. Cookie and authentication behavior will be added when the authentication milestone begins.
