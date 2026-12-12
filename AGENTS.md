# AppSnake development

Use Design V4 as the starting point. Read docs/architecture.md and docs/roadmap.md to identify the phase and its acceptance checks. Keep changes on a phase branch and open a pull request for review. Leave merging to the owner unless explicitly asked.

- Use strict TypeScript, ES modules, two spaces, single quotes and named exports. Use small pure functions for rules. Keep browser APIs in adapters or UI code.
- Keep the demo independent of screenshot processing. Avoid new runtime dependencies when a platform API is sufficient.
- Never commit credentials, personal screenshots or extracted app icons. Use synthetic test fixtures. Keep device-only inputs outside the repository.
- Add unit tests for behavior and browser tests for user-visible changes. Run npm run check and describe anything that could not be tested. Distinguish emulated devices from real hardware.
- Keep generated files out of version control. Update the checklist and README when a phase changes what users can do.
