# AppSnake

A mobile-first web game where each collected app icon becomes a segment of the snake.

**Phase 3 · Controls preview** includes the home screen, instructions and a four-direction input check. It runs locally without an account or server API. Screenshot processing, movement and scoring are upcoming phases.

## Start on Windows

Install Git and Node.js 24 with npm. Run these commands in PowerShell to try this review branch.

```powershell
git clone --branch phase/03-foundation https://github.com/Ravi-Varma-P/AppSnake.git
Set-Location AppSnake
npm.cmd ci
npm.cmd run dev
```

Open the local URL printed by Vite. Choose **Test controls**. Press the four arrow keys or W, A, S, D. The page reports each direction once. Escape returns home. On macOS and Linux use `npm` in place of `npm.cmd`.

## Try a phone

- For a file that runs offline, run `npm.cmd run standalone`. Copy `dist/AppSnake-Controls.html` to the phone and open it in a browser. File previews in messaging apps may disable scripts.
- For live changes, use a trusted private Wi-Fi network. Stop the local server with Ctrl+C and run `npm.cmd run dev:phone`. On a phone on the same network, open the **Network** URL Vite prints, including port 5173. Do not use localhost on the phone. This exposes the development server to the local network. Stop it when finished.
- Tap each arrow, then swipe on the dotted grid. Check the Down button stays visible with the browser bars open. Returning home and starting again should clear the check.

## Verify a clean checkout

```powershell
npm.cmd ci
npx.cmd playwright install --only-shell chromium
npm.cmd run check
```

The combined check runs Vitest, TypeScript, a production build and Playwright against the built files. Use `npm run test` for just the unit tests. Set `CHROMIUM_PATH` to an existing Chromium executable if needed. Playwright emulates compact, phone and desktop sizes. Record physical phone results separately.

[Architecture and design decisions](docs/architecture.md) · [Phase checklist](docs/roadmap.md) · [Contributor instructions](AGENTS.md)
