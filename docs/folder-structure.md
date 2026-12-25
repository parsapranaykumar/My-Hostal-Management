# Folder structure

```text
apps/
  api/
    src/
      common/filters/        Cross-cutting HTTP error handling
      database/              Mongoose connection configuration
      modules/health/        Initial health endpoint
      app.module.ts          Root Nest module and environment schema
      main.ts                HTTP bootstrap, pipes, CORS, Swagger
    test/                    Jest tests
  web/
    src/
      app/providers/         Application-wide React providers
      app/                   Root application and centralized router
      components/layout/     Shared page shell
      components/ui/         shadcn-style reusable UI components
      features/              Future feature-owned components and logic
      lib/                   Shared frontend helpers and environment access
      pages/                 Route-level pages
      styles/                Global Tailwind and design tokens
      test/                  Vitest setup
packages/
  shared/
    src/                     Shared constants and TypeScript types
docs/                        Product and developer documentation
```

Workspace manifests, TypeScript configurations, ESLint configurations, `.npmrc`, and Prettier settings live beside the relevant package. The root package owns cross-workspace commands. Each app can still be built and operated independently after the shared package has been built.
