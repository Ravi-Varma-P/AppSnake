# Phase checklist

Track each phase in a separate review. Check a phase when its deliverable is ready for review. Device verification and merging are separate steps.

- [x] 01 · Define rules and requirements in Design V4.
- [x] 02 · Review V4 screens and input states.
- [x] 03 · Prepare the project shell, control check, GitHub workflow and test harness.
- [ ] 04 · Validate local screenshot extraction. Compare hand-labelled crops across 20 synthetic images and five consented samples per platform family. Target 90% precision and recall per family. Offer grid alignment, manual correction, overflow and retry.
- [ ] 05 · Endless demo with synthetic icons, Free mode, single pickups and repeating sets. Queue, collision, pause and repeat tests included. Chain expiry and score balance still need review.
- [ ] 06 · Integrate approved sprites. Complete a round from a screenshot. Retry and reshuffle without decoding again.
- [ ] 07 · Complete the remaining screens, controls and six shapes. Check keyboard and touch parity.
- [ ] 08 · Test feedback, audio, haptics, motion preferences and impact timing.
- [ ] 09 · Save settings and personal bests, then verify offline relaunch without caching images.
- [ ] 10 · Share an icon-free PNG and verify copy and download fallbacks.
- [ ] 11 · Verify small-screen Safari, Android Chrome and desktop. Check memory, image privacy and input timing. Compare both combo allowances with players.
- [ ] 12 · Release the free PWA over HTTPS after review.
- [ ] 13 · Reassess demand for accounts and leaderboards.
- [ ] 14 · Explore challenges and optional cosmetics after measuring replay interest.

## Sunset Valley playtest

Screenshot review, sample and custom boards, bite and collision animations, and separate music and effect controls are ready for review. Browser tests use a synthetic grid. Real phone testing, extraction accuracy, haptics and offline support remain open.

## Manual Phase 3 verification

| Device | Check | Status |
| --- | --- | --- |
| Windows desktop | Arrow keys, WASD, Escape and focus return | Pending |
| Android phone | Taps and four swipe directions with browser bars visible | Pending |
| Compact iPhone | All buttons visible, no horizontal scrolling | Pending |

Record OS, browser, viewport and result. Use a synthetic image for any public bug report.
