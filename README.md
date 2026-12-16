# Village Builder
Independent mobile-first browser game. v0.0.1: first-person movement foundation.

- Left screen half: drag to look; right half: floating movement joystick. Simultaneous touch supported.
- Desktop: WASD and left-half mouse drag.
- Flat 200 m square bounded plane, 1.7 m eye height, 4 m/s walking.
- Native ES modules, pinned Three.js CDN dependency. No build step required for this milestone.
- Serve repository root over HTTP; for GitHub Pages select main / root in Settings > Pages.
- Input is isolated in src/input.js; scene and movement bootstrap in src/main.js. Future systems should be separated as complexity grows.
- First-person camera is the initial player representation; no visible avatar yet.
- Acceptance checks: load without errors, walk all directions, look horizontally/vertically, simultaneous touches, release/cancel stops movement, resize, boundaries. Physical mobile testing pending.

## v0.0.2
Top-right options menu with live look sensitivity (25–250%, default 100% preserves original speed). Settings persist locally when storage is available. Movement and look input are suspended while options are open. Settings controller is isolated in src/settings.js. Mobile menu testing pending.
