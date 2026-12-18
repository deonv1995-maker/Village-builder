# Village Builder 2.0 — mobile-first rebuild

## Preservation and baseline
- V47 (v0.0.91) remains on the default branch; this branch is isolated.
- Existing gameplay includes first-person movement, inventory, resources, harvesting, tools, hunting, wildlife, building, water, terrain, UI and graphics settings. Feature behavior requires a complete acceptance inventory before replacement.
- Previous phone observations: V46.2 dense view 41 FPS / 1,551 calls / 1.54M triangles; V46.1 lighter view 86 FPS / 442 calls / 540k triangles. Different views; not direct A/B benchmarks.
- Preserve the approved rounded low-poly foliage and original soft semi-realistic visual identity. Avoid Minecraft block geometry.
- Root cause lessons: tree collar UVs, normals, winding, geometry joins, versioned imports and startup regressions need automated validation.

## Architecture boundaries
- World: deterministic chunk coordinates, seed and biome definitions; world generation independent of rendering.
- Rendering: reusable geometries/materials, chunk activation, instancing, frustum and distance culling, LOD budgets.
- Simulation: near-player active agents and distant lightweight state; deterministic state independent of frame rate.
- Gameplay: shared item/resource/building definitions and interactions; player and NPC controllers remain separate.
- Presentation: mobile touch UI and camera separate from gameplay; PC keyboard/mouse adapter later.
- Persistence: schema-versioned world/chunk/player save state with migrations.

## Rebuild gates
1. Minimal mobile playable vertical slice, stable startup, input and terrain, benchmark HUD.
2. Tree and resource harvesting with consistent materials, stump and falling state.
3. Inventory, crafting, construction, wildlife and survival parity with V47.
4. Chunk streaming and simulation budgets, repeatable same-location performance comparisons.
5. Mobile acceptance and parity sign-off before switching the default branch.

## Required automated checks
- Parse every JavaScript module; resolve imports and version references.
- Browser smoke test on the actual served page: startup, no console errors, movement and input.
- Deterministic world/chunk tests, resource lifecycle tests and save/load round-trip.
- Geometry checks for UV attribute presence, triangle winding, NaNs and seam continuity.
- Mobile benchmark at saved seed/position/camera, including turning and dense forest.
- Keep main playable until parity and user approval.

## Current state
Planning/review baseline only. This branch is **not yet a completed replacement game** and no mobile performance is verified.
