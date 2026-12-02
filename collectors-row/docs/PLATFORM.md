# Playing on iPhone and preparing a native release

Guidance reviewed December 2, 2026.

## Safari and the Home Screen

Open the game in Safari, tap Share, choose Add to Home Screen, enable Open as Web App when offered, and tap Add. For a new store, launch the icon online before playing. For an existing store, export a backup from the Safari tab, open the icon and import the backup there. WebKit copies certain cookies at installation and keeps the installed app's other website data separate. [Apple installation instructions](https://support.apple.com/guide/iphone/iphea86e5236/ios) · [WebKit installation behavior](https://webkit.org/blog/14787/webkit-features-in-safari-17-2/)

A backup downloaded to Files provides a recovery path after clearing website data, changing devices or storage eviction. Rotating saves inside the same origin help recover a damaged record. The system can remove an entire origin together under storage pressure. Catch write failures, keep the current game in memory and give the player access to export. A persistence request can be declined. [WebKit storage policy](https://webkit.org/blog/14403/updates-to-storage-policy/)

## Offline releases

Keep the service worker, manifest start URL and scope under `/coil-rush/collectors-row/`. Cache names must include a unique game prefix since sibling games use the same origin. Precache each release's required HTML, modules, styles and illustrations as one compatible set. A failed download must leave the prior version available. An update check should distinguish offline, current, downloading and ready. Save before activating an update in a running session, then reload once. If multiple sessions are active, coordinate their saves or let the waiting worker activate after they close. [Service worker lifecycle](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers)

## Physical device acceptance

Record iPhone model, iOS version, game build, launch context and observed result. These checks await physical hardware.

| Scenario | Acceptance check |
| --- | --- |
| Install and move a save | Start in Safari, acquire a card, export to Files and import in the installed game. Compare cash, inventory, employee and card ownership. |
| Cold offline launch | Launch the installed build online until offline assets are ready. Switch on Airplane Mode, quit and reopen. Enter every screen, inspect a previously unopened card, make a sale and relaunch. |
| Upgrade across releases | Keep the earlier installed game open during deployment. Check for updates, apply once and reopen offline. Verify the displayed version and compare saved holdings. Interrupt a separate update mid-download and confirm playable recovery. |
| Resume and lock | Put a staffed, stocked shop in the background, lock and unlock the phone. Confirm at most one catch-up award for the interval. Switch apps during a pack reveal and verify the pack is consumed once. |
| Controls and accessibility | On a small iPhone and a recent notched model, exercise checkout, purchasing, album inspection, export/import and Settings. Check safe-area controls, text enlargement, VoiceOver names, scrolling and Reduce Motion. |
| Sustained play | Record frame pacing and memory during a 20-minute run, a large album inspection and repeated reveals. Verify pause/background suspends scene animation and audio. Try sound after a touch gesture and after returning from another app. |

## Future App Store build

Bundle the playable game and art locally. Keep simulation, platform storage, file sharing and app lifecycle behind replaceable boundaries. Demonstrate complete offline gameplay, resume, backup sharing and accessible native controls on real hardware. Guideline 4.2 examines functionality and lasting value. A packaging choice alone cannot establish eligibility. [Apple App Review Guidelines, 4.2](https://developer.apple.com/app-store/review/guidelines/#minimum-functionality)

Keep packs funded exclusively with earned game currency. Show actual per-slot and finish odds before opening. Document the acquisition path, absence of cash-out and card illustrations in the review notes. At submission time, answer the age-rating questionnaire for the shipped mechanics and imagery. Apple's paid randomized-item rule and its regional age-rating descriptors warrant separate review. [Apple payment rules, 3.1.1](https://developer.apple.com/app-store/review/guidelines/#in-app-purchase) · [Age rating definitions](https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions/)

Before submission, review title and artwork rights, retain provenance for generated and supplied assets, and inventory each native dependency and network request. Prepare a privacy policy and App Store privacy answers based on the shipped app, including third-party behavior. Apple distinguishes on-device processing from off-device collection. Recheck current SDK and submission requirements at packaging time. [Apple intellectual property requirements](https://developer.apple.com/app-store/review/guidelines/#intellectual-property) · [Apple privacy details](https://developer.apple.com/app-store/app-privacy-details/) · [Upcoming submission requirements](https://developer.apple.com/news/upcoming-requirements/)
