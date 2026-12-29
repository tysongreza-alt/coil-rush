# Coil Rush shared web portfolio | runbook

Start with AGENTS.md and PROJECT_STATE.md. Confirm exact target branch and scope. Commands below are for a future authorized task, not this review.

- Identify exact game subdirectory. Read only local state docs. Use `node --test wildkin/tests/*.test.cjs`, `node wildkin/tests/campaign.cjs` or `node --test collectors-row/tests/game.test.mjs` when that game's scope warrants; follow game-specific runbook for browser QA.
- Preserve storage keys, version monotonicity, service worker cache isolation and backup/import. Use a disposable browser profile for testing; never clear real saves.
- Pages serves main; do not merge or push main unless publication authorized. Change only target game folder. Native Glimwinks changes go in its separate repository.
