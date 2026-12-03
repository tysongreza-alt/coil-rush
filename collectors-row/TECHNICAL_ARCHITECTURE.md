# Technical architecture

The prototype placed rendering, global simulation, persistence and content in a single page. The 0.2.0 refactor retains existing product identifiers, staff roles, shelf assignments and save migration. A buildless JavaScript module structure keeps the simulation executable in Node and the client directly deployable to the existing Pages subdirectory. There are no runtime package dependencies.

| File | Responsibility |
| --- | --- |
| src/cards.mjs, src/content.mjs | Card identities, art paths, rarity pools, product and employee data, pricing |
| src/sim.mjs | Seeded draws, stock movements, listings, sales, wages, equipment, progression and offline settlement |
| src/saves.mjs | Schema validation, v1 migration, slot resolution and recovery |
| src/floor.mjs | Orthographic Canvas 2D room, cached environment, state-bound fixtures, customer motion, hit testing and sale feedback |
| src/view.mjs | Shop scene, product views, album and office |
| src/app.mjs | Controls, dialogs, storage transactions, backup handling and application lifecycle |
| src/audio.mjs | Gesture-initiated original synthesized music and feedback |
| sw.js, release.js | Scoped offline cache, manifest and staged activation |

On a transaction the client loads the latest valid slot into an isolated object, advances the elapsed simulation, applies the action, validates the result and persists it. The visible state changes after a successful write. Web Locks serializes same-slot actions across supported tabs. Use one tab on older browsers without Web Locks. Incorrect imports are rejected before replacement. Recovery tries the primary, both backups and then the original prototype key in slot one. Storage eviction still requires an external export. The four original guardian proof series remain distinguishable by set and finish.

## Build and test

From collectors-row/ run:

```sh
node --test tests/game.test.mjs
python3 tools/release.py
```

Serve the folder through HTTP on localhost or HTTPS. The app must have web module MIME support. For the optional browser regression suite, install Playwright for Python and provide an existing Chromium binary. Run `BROWSER_BIN=/path/to/chromium python3 tests/browser.py http://localhost:8000/`. Use disposable browser profiles.

Deploy the changed collectors-row/ subtree to main and compare the live release.js hash to the generated value. An active worker retains its cache until update activation. The first successful online install caches every playable illustration and the runtime shell together. Keep game save keys stable and scope cache cleanup to collectors-row-. Future native packaging can reuse the simulation, assets and data. Replace browser backup and lifecycle operations with platform adapters.
