# Coil Rush shared web portfolio | project state

Reviewed 2026-12-28. Source baseline: `2fe76c973ba50d8630b65d8f5262a31ac600e4b3`. Documentation-only review; no tests, live services or builds checked.

- Public multi-game static repository, main HEAD adds Glimwinks support/privacy page. Games use separate directories (collectors-row, wildkin, one-more-move, loopsprig and others); do not confuse with private native Glimwinks repo.
- Collector's Row/Mythborn: collectors-row/MASTER_PROJECT_STATE.md, DEVELOPMENT_ROADMAP.md, TESTING_REPORT.md, TECHNICAL_ARCHITECTURE.md. Documented v0.4.0, device QA pending.
- Wildkin: wildkin/docs/DEVELOPMENT_STATUS.md and RELEASE_AND_ROLLBACK.md, plus RELEASE_SPEC_3_0.md and ROADMAP.md; historical docs may not match current release, reconcile when assigned.
- One More Move and other games: keep independent. Existing Wildkin regression workflow, Node tests and Collector's Row test files. No live state checked.
