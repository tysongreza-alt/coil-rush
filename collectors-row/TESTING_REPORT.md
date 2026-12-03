# Shop floor verification · 0.3.0

All 15 Node tests passed, including two regressions for the overhead shop. A sale reports the actual merchandise source and net receipt after payroll. Refilling a selected rack leaves the other rack alone and conserves total stock. The original 100,000-sale and 100,000-draw simulations still pass.

The Chromium walkthrough covered all five views at 375, 390, 768 and 1280 CSS pixels, checkout, individual rack refills, moving and rotating racks, purchases, opening packs, staffing, save slots, recovery and elapsed-time settlement. The portrait visual review used a 390-pixel viewport. Physical iPhone Safari remains a separate acceptance check.

## Historical playtest verification · 0.2.0

On December 2, 2026 all 13 Node regression tests passed. The seeded run processed 100,000 retail transactions and reconciled cash, purchases, wholesale costs, payroll and remaining inventory. A separate 100,000-card run produced 62,866 common, 29,050 uncommon, 7,572 rare and 512 mythic cards. Finish counts were 91,086 standard, 7,918 foil and 996 gilded. Bulk liquidation recovered approximately 46.3% of purchase costs in this run after retained copies. This is a sample from the configured distribution.

Tests exercised all 72 original collectible IDs, preservation of legacy data, two rotating recovery copies, corrupt imports, interrupted writes, isolated slots, failed orders, integer balances, real prize consumption, reserve thresholds, clock rollback, an eight-hour cap, protection of first and favorite copies, display listings and a profitable singles-only dealer strategy. A regression for adding a shelf after moving an existing rack checks for unique floor positions. A completely empty shop with insufficient cash can recover through supplier consignment.

## Browser walkthrough

A real Chromium preview passed the five primary screens at viewport widths of 375, 390, 768 and 1280 CSS pixels without horizontal overflow. The walkthrough completed manual checkout, wholesale purchasing, movement, rotation, undo, individual reveals, batch opening, search, a protected favorite, enlarged artwork, dealer acquisition, display listings, bulk sale, hiring, shop naming, slot switching and reload persistence. The active worker populated its complete 68-file runtime cache. Resume settlement consumed 42 available units exactly once across two reloads. A damaged primary save recovered in the browser.

The standalone Python Playwright suite is included for environments with a local Chromium executable. This host supplied a remote Chromium preview. The separate local browser executable was unavailable. The browser walkthrough and Node suite above ran independently.

## Pending validation

A full disconnected cold launch, a staged worker upgrade with multiple tabs, iOS Files backup transfer, VoiceOver, physical touch handling, Safari Home Screen storage behavior, sustained battery use and frame pacing require further validation. The 300–500 hour target requires content expansion and actual player evidence. The walkthrough verifies a family development build.

## Production

The existing family URL rendered Lantern House from commit c7c7356. All 68 runtime resources plus sw.js and release.js matched the tested build byte for byte (4,313,575 bytes total). The JavaScript modules had valid JavaScript response types. Deployment was confined to collectors-row/.
