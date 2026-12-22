# LearnLoop (working name)

A free, open-source, local-first learning app. Pick a subject or paste a course from an AI chatbot, then learn in short lessons with practice and a review schedule. It runs without an account, without ads, and without needing an AI model.

## Try it (no coding needed)

See **[try-it/README.md](try-it/README.md)**. On a Mac, double-click `try-it/Start LearnLoop.command`. On Windows, double-click `try-it/Start LearnLoop.bat`. You need Python, which is free.

## For developers

- `pnpm install`, then `pnpm -w test` and `pnpm -w lint`.
- Web app: `pnpm --filter @learnloop/web dev`.
- Rebuild the friend copy in `try-it/site`: `./scripts/build-try-it.sh`.
- Plan and architecture: [docs/swarm-plan.md](docs/swarm-plan.md), [docs/prd.md](docs/prd.md), [docs/adr/](docs/adr/).
- Writing a course with a chatbot: [docs/make-a-course-prompt.md](docs/make-a-course-prompt.md).

License: MIT.
