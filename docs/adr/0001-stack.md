# 0001: Core stack

## Status
Accepted

## Context
LearnLoop needs a mobile-first app, a thin web companion, shared business logic, and a build that
stays fast as more waves of work land in parallel.

## Decision
- **Monorepo:** pnpm workspaces + Turborepo, TypeScript strict everywhere.
- **Mobile:** Expo + Expo Router + Reanimated + Rive, so one codebase ships iOS/Android and most
  logic is shared with web through `packages/*`.
- **Web:** Next.js + Tailwind + Motion, as a companion app, not the primary surface.
- **Testing:** Vitest for unit/integration tests across all packages.
- **Lint/format:** ESLint (flat config) + Prettier.
- **CI:** GitHub Actions running install, lint, and test on push/PR.

## Consequences
- Shared packages (`schema`, `content`, `ai`, `learner`, `ui`) must stay framework-agnostic
  TypeScript so both apps can use them.
- Turborepo caching keeps CI fast as the number of packages grows across waves.
