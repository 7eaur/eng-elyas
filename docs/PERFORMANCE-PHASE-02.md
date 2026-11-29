# Phase 02 — nonvisual performance pass

Baseline production: 1a096023. Preview only until visual and functional QA. Four preloaded portfolio rooms previously requested a new animation frame while __live=false. Now start/stop their animation loop explicitly when entering/exiting and on document visibility changes. Preserve room preloading, SPEED, REST, easing, transitions, all HTML markup, CSS, image URLs and SEO metadata. Reduced-motion visitors do not start the room RAF loop. Includes Node VM lifecycle regression tests; run node --test tests/room-motion-lifecycle.test.mjs. Static checks verified unchanged non-script markup and JSON-LD. Actual browser, mobile and before/after metrics remain to verify.

## Local resource audit

- No third-party runtime resource URLs in the reviewed active HTML/CSS and JS sources; WhatsApp is user-triggered navigation, canonical/schema URLs are metadata. Noto Arabic and Onest Latin files exist under public/fonts; Lenis is bundled by Vite.
- Removed four @font-face declarations for the missing onest-latin-ext.woff2; existing fallback behavior stays intact. Removed the unused initial WebGL capability probe from the personal card code (the active card is CSS-based).
- Build now runs existing motion regression tests and a static local asset guard before Vite. No new dependencies or runtime network restrictions introduced. Static checks are not a substitute for network waterfall, visual, or real-device tests.

## Offscreen scroll scheduling pass

- Gate About/Workflow scroll callbacks by their existing cached visibility boundaries; allow the final exit frame to reset workflow state. Existing transforms, thresholds, timing, mobile/desktop easing and layout are unchanged.
- Stop scheduling door snap timers outside the pinned mobile door section and skip redundant endpoint animation frames. Keep the same easing, distance, swipe rules, door transitions and preload strategy. Added pure regression tests for offscreen scheduling and endpoint behavior.
- All changes remain in preview; physical-device smoothness and before/after Core Web Vitals require browser verification.

## Overlay lifecycle and audit pass

- Duplicate open/close events no longer create extra scroll locks; closing before the entrance RAF cannot reopen a dialog. Modal viewport and focus handling are preserved, and delayed form reset cannot overwrite a freshly reopened form. Lenis initialization respects actual lock count. Personal card loader timers are cancelled on close and stale async callbacks cannot mutate a later opening.
- Added VM regression tests for duplicate open/close and immediate close during entrance. Existing visual transitions and durations are unchanged.
- CrUX field measurement blocked: GSC Wizard has no CrUX API key. Direct browser network access is unavailable in this session. A one-time preview npm audit report identifies affected dependencies; do not apply forced updates without review. No production promotion until QA.

### Audit report / release gate

Preview build 4ccd422: 23 tests passed, 0 failed, Vite build passed. npm audit reported 6 vulnerabilities (5 high, 1 moderate), including baseline-browser-mapping, browserslist, nanoid, postcss and source-map-js. These are dependency advisories, not evidence of exploitation; the site is static and no runtime exposure is established. The audit output was truncated before the last package. Do not use npm audit fix --force. Remove the temporary audit hook from normal builds; dependency resolution and browser QA remain separate gates.
