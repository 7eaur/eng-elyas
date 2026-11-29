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
