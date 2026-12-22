#!/usr/bin/env bash
# Rebuilds the friend-ready copy of LearnLoop in try-it/site.
# Run from anywhere: ./scripts/build-try-it.sh
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
pnpm --filter @learnloop/web build
rm -rf try-it/site
cp -R apps/web/out try-it/site
echo "Done. Open try-it/README.md or double-click the launcher in try-it/."
