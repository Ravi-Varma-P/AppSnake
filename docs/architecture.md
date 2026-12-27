# AppSnake architecture

The app uses browser-native rendering and TypeScript. Vite builds static files. No application backend is needed for the first release.

| Area | Responsibility |
| --- | --- |
| index.html, src/game.ts, src/game.css | Game entry point and layout |
| src/valley.js, src/art.js | Canvas renderer, art, local icon extraction and Web Audio |
| src/engine.ts | Movement, collision, random placement and scoring |
| controls.html, src/main.ts, src/style.css | Accessible app shell and preview navigation |
| public | Original vector mascot and sample icons |
| src/config/rules.ts | V4 constants and record key format |
| src/ui/input.ts | Key and swipe direction mapping |
| tests/unit, tests/e2e | Pure logic and browser scenarios |
| scripts/preview.mjs | Package the single-entry Phase 3 control preview |

## Endless playtest

The demo supersedes the finite-board assumptions below. It uses one pickup, a shuffled repeating set, a three-step combo allowance and no clear bonus. Free mode wraps on both axes, including for path distance. The body caps at 239 cells to leave one pickup space. Wall and self collisions trigger distinct reactions. The renderer adds no preview cells.

## Original V4 plans for future review

1. Import an image in a lazy-loaded module. Keep data on-device. Decode upright, reduce the long edge to 1,600 pixels and release the full-size source. Estimate row and column pitch, then filter candidate squares using alignment, contrast and shape. Keep only selected crops for overlap checks.
2. Offer a draggable four-corner grid with row and column steppers and a manual crop tool. Select 5–60 icons. Disable Add a crop at capacity. Convert to 128-pixel square sprites. The demo can supply the same sprite interface without importing the detector.
3. The engine owns integer grid positions and tick timing. Canvas 2D only renders snapshots. Keep one head and clear its four neighbours at spawn. Validate turns against the last queued direction. Process one of two queued turns per tick. The tail cell is legal if vacated on that tick.
4. Move at 4 cells/s, rising by 1 every five pickups up to 8. After a pickup measure the nearest open path using breadth-first search. Add 2 steps with at least 25 icons left and 3 otherwise. Use Manhattan distance if all routes are blocked. Test the final allowed step before expiring the chain.
5. Score 10 per pickup and 5 for each chain extension. Add 25 every fifth and 50 every tenth within a chain. Both apply on the tenth. A clear adds 25 times the starting count.
6. Preserve position and timers on pause. Latch one valid turn during a three-second countdown and show a chevron. Freeze for 450 ms on impact. Respect reduced motion. Keep occupied cells identical for all six shapes.
7. Retry keeps the layout. New board reshuffles the same sprites. Release sprites on Home or image replacement. Store only preferences and separate demo/custom records locally. Render score cards from numeric data on a fresh canvas. Exclude personal images from shares and caches.

## Browser constraints

Use dynamic viewport height and safe-area padding. Reserve room for 48-pixel touch targets. Fine pointers without touch default to keyboard. Start sound on a trusted user gesture. Test Safari and Android with real devices before release.
