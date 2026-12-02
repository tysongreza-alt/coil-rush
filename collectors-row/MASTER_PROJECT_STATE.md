# Collector’s Row: Mythborn

Development build 0.2.0, December 2, 2026. Milestone: illustrated family playtest. The illustrated release is live on the existing GitHub Pages address. Commit c7c7356 and release hash fa6c07cf0d92 were verified in production. Each browser owns a separate local shop. [Play](https://tysongreza-alt.github.io/coil-rush/collectors-row/) · [Source](https://github.com/tysongreza-alt/coil-rush/tree/main/collectors-row)

## Playable systems

An opening shop has $500 in fictional cash, 36 reserve Origins boosters, 12 on display and two racks. The register, case, shelves and league table are interactive. Buy stock, select shelf assignments, change prices, move and rotate racks, open packs individually or in batches, protect a collection and operate a singles counter. A dealer exchange supplies singles independently of booster luck. Three roles automate checkout, stocking and replenishment. Equipment unlocks batch opening and automatic opening from inventory. League nights consume earned registrations and prize packs.

The album contains 42 distinct illustrations across four sets, with 126 collectible subject/finish combinations. Ancient Origins has 24 subjects. Frostbound Wilds, Emberfall and Beyond the Veil have six apiece. Founders’ proofs preserve the earlier cross-set printings and remain obtainable. They do not increase the illustration count.

## Engineering and saves

Static ES modules separate content, finance, simulation, storage, UI and audio. Assets ship from the same repository with the game. The service worker precaches a release and serves its local files offline. Significant actions commit a validated local save and rotate two backups. The importer preserves original inventory, all 72 prior collection IDs, staff, shelf assignments, prices and balances. Shop 1 automatically checks the legacy storage key. Three independent slots have JSON export/import.

## Current priorities

1. Test the installed game on an actual iPhone, including physical device storage isolation, Home Screen upgrades, Airplane Mode, Files import/export and sustained play. Use docs/PLATFORM.md.
2. Observe the first 30 minutes with a family player. Record time to hire Mara, whether shelf assignment is discoverable, how quickly singles become understandable and how often players return to the opening room.
3. Add depth where play evidence supports it. The next content and operations milestones are in DEVELOPMENT_ROADMAP.md.

Physical iPhone performance, 300–500 hours of engagement, eight full sets, multi-location play and native distribution remain open. More rooms currently reuse the original background. Staff animation currently represents the cashier. The market is a bounded index. The full-length regional economy, grading and museum are future work.

## Operation

Use the existing Pages publication on main. Restrict changes to collectors-row/. Run the commands in TECHNICAL_ARCHITECTURE.md, regenerate release.js after runtime edits, then verify the production release hash and family URL. Playtest details and limitations are in TESTING_REPORT.md. Apple packaging and submission require a separate milestone.
