# Development contract

Keep the desktop WebGL 2 build static, original and playable without an account. Use strict TypeScript. Preserve relative asset paths and the lockfile. Record redistribution rights in docs/ASSET_LICENSES.md and ship required notices in public/licenses.

Keep simulation independent of DOM and Three.js. Update collision and visual geometry together. Route progression through advance. Extend decode and add migration fixtures before changing save version. Keep a recoverable spawn for every checkpoint.

Run npm test, npm run build and npm run smoke after gameplay changes. The campaign follows a fixed path. Inspect failures for actual obstructions before adjusting input. Inspect the rendered page separately. Maintain docs/HANDOFF.md and docs/KNOWN_ISSUES.md with verified results and revision. Never claim a Pages release without checking the workflow and live assets.
