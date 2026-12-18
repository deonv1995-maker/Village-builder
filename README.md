# The Village Builder · Founders

A mobile-first, single-player founding campaign on the fixed starter valley. The charter takes a player from their first cottage to a stocked village that has survived winter. The valley is 200 m across in this build.

- Drag the left half to look and the right half to move. Tap the right half to interact. On keyboard, use WASD and E. Use Make & Build to craft and equip a hammer before building.
- Journal links housing, jobs, provisions, three garden plots, trade, resting and the founding charter. Outdoor residents visually follow their workdays. Production and household consumption settle at dawn, while hunting, cooking, and manual construction still happen in the world.
- The versioned browser-local save restores inventory, hands, player pose, construction, settlement, altered resource nodes, dropped items, fires and drying racks. Wildlife restarts when the page opens. Browser profiles and URL origins keep separate saves. Sandbox mode uses a separate slot and is available with `?sandbox=1`.
- Serve this directory over HTTP. The stable GitHub Pages entry point is separate from the Founders release under `founders/`.

--- 

## Development history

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

## v0.0.3
Jump via a left-side upward touch swipe of at least 48 CSS pixels within 180 ms, predominantly vertical. Candidate upward gestures briefly defer camera movement; recognized jumps consume that touch until release. Desktop Space also jumps. Vertical controller uses gravity 9.81 m/s² and 0.65 m jump height, no double jumps, freezes in options. Horizontal movement remains available airborne. Mobile gesture tuning pending.

## v0.0.4
Left touch starts in a pending state. Hold still for 200 ms (12 CSS pixel tolerance) to activate look until release. A predominantly upward 48 pixel swipe before 200 ms triggers jump and consumes the touch. Other early drags are blocked until release if they exceed hold tolerance. Pending or consumed gestures never rotate the camera. Mouse look remains immediate. Jump physics and right movement unchanged.

## v0.0.5
Quick downward swipe toggles crouch using the same 200 ms / 48 CSS pixel gesture classifier as jump. Hold-to-look remains unchanged. Stance controller smoothly transitions eye height from 1.7 m to 1.05 m at 3 m/s; crouch walking speed is 50% of normal. C toggles on desktop. Jump is disabled while crouched; stance changes require grounded state. Options freeze stance transitions. Mobile testing pending.

## v0.0.6
Crouch recognition uses 28 CSS pixels and a 1.25 vertical-to-horizontal ratio. A downward gesture started before the 200 ms hold deadline has up to 350 ms to complete; stationary hold and upward jump retain their previous thresholds. HUD shows stance. Versioned entry and changed gameplay module imports avoid stale cached modules. Actual device failure cause not reproduced; mobile retest required.

## v0.0.7
Stationary hold-to-look activates after 100 ms. Predominantly vertical motion exceeding the 12 px hold tolerance before that deadline reserves the gesture window (200 ms upward, 350 ms downward); existing swipe distances and direction ratios remain unchanged. Mobile tuning pending.

## v0.0.8
Independent horizontal (yaw) and vertical (pitch) sensitivity sliders, 25–250% in 5% increments. Each axis persists separately; missing axis values inherit the legacy sensitivity. Gesture timing, movement and physics unchanged. Mobile testing pending.

## v0.0.9
Correct stale v0.0.7 entry module reference left in v0.0.8 HTML; refresh settings module URL, explicitly initialize menu closed, and define overlay stacking. Compact slider spacing for landscape. Actual device retest pending.

## v0.0.10
Both sensitivity sliders now support 25–500% in 5% increments. Defaults and saved values unchanged.

## v0.0.11
Right swipe on left touch zone opens inventory (40 CSS px, 1.5 horizontal ratio, starts within 100 ms and completes within 250 ms if reserved). I opens/closes on desktop; Escape or Close dismisses. Inventory model and UI separated, 24 empty slots, no item acquisition or persistence yet. Inventory and settings mutually exclusive; character input and vertical simulation paused while open. Mobile testing pending.

## v0.0.12
Left swipe opens functions wheel, sharing the right swipe's 40 px / 1.5 ratio / 250 ms reserved horizontal gesture timing. F opens/closes on desktop. Crafting, Building and Tools open separate placeholder panels with Back and Close. Character controls pause and options are disabled while open. No crafting, construction or equipment mechanics yet.

## v0.0.13
Collectible stones, sticks and grass use shared item definitions, deterministic resource placement, center ray targeting within 2.5 m, yellow outline and pickup prompt. Right tap (250 ms, <=10 CSS px movement) collects; drag walks; E collects on desktop. Inventory stacks up to 50 per slot, rejects pickup when full. Resources and inventory reset on reload; no respawn or persistence yet. Mobile testing pending.

## v0.0.14
Data-driven stone axe recipe (1 stone + 1 stick), atomic inventory exchanges, unique tool instances with durability, equipment selection via Tools, HUD equipped tool status. Trees have 100 health; axe deals 20 damage, wears 1 per accepted chop, 300 ms cooldown. Felling adds 3 logs atomically and removes tree; full inventory blocks final chop without wear. Axe breaks at zero and unequips. Trees are static low-poly models without collision or falling animation. No persistence yet.

## v0.0.15
Independent first-person viewmodel render pass: low-poly arms, held stone axe, walking bob and accepted-chop swing. Tree health bar; depleted trees become non-interactable and rotate away from player over 1.1 s, then spawn three individual collectible logs along the fall direction. Logs are not random starter resources or automatically awarded. Existing pickup range, tool durability and recipe unchanged. Falling animation pauses with menus; no physics collision or persistence yet.

## v0.0.16
Accepted chops trigger a damped 240 ms upper-trunk shake (2 degree maximum), final chop blends impact into fall. Tree trunk pivots above a 0.32 m fixed stump. After felling, stump retains a cut surface and growth rings; targeting ignores stumps, which remain non-harvestable. Three physical logs still spawn once per felled tree. No stump collision, removal, regrowth or persistence yet.

## v0.0.17
Correct first-person axe orientation: stone head offset and resting handle tilt face inward toward screen center. Grip origin and gameplay unchanged.

## v0.0.18
Wooden shovel recipe: 1 stick + 1 log. Unique tool, 100 durability, 1 wear per successful dig. Shared excavation definitions: clay deposits provide one clay per dig for five digs; stumps take three digs and yield one log on removal. Rewards go directly to inventory; full inventory blocks reward-producing digs without consuming durability or progress. Clay deposits are deterministic reddish-brown patches; shovel has a separate held model and dig animation. Shared targeting and progress bar; existing axe mechanics unchanged. No regeneration or persistence yet.

## v0.0.19
Wooden hammer (1 stick + 1 log, 100 durability). Building menu selects small house; green/red placement preview follows view heading 5 m ahead, snaps to metre grid and cardinal rotations, rejects overlapping world resources/buildings and bounds. Right tap confirms; cancel button exits. Data-driven 4×5 m house sections: floor 8 stone, frame 6 logs, four walls each 2 logs + 3 sticks, two roof halves each 2 logs + 6 grass. Aim at a blueprint section and hammer to consume its full material cost atomically; floor then frame then walls then roof. Completed house spawns two beds, chest and unlit fireplace as visual props. No collision, furniture interactions or persistence yet.

## v0.0.20
Placed construction ghosts are visible only with a hammer equipped, and only for the earliest incomplete stage. Built sections remain visible; hidden sections are excluded from targeting but retain their reserved footprint. Stage order is defined in building definitions and shared by visibility and construction validation. Explicit pre-placement preview remains available from Building mode without a hammer. Progress survives equipment changes within the current session.

## v0.0.21
Continuous left-swipe radial menu: captured touch survives gameplay pause, inner category ring opens outer item ring, highlighted item commits on release. Center/outside release cancels. Crafting, building and individual tool instances use shared radial choices; unavailable recipes are dimmed. More pages when over six choices; releasing More opens next page for tap selection. Desktop F and click remain supported. No changes to gameplay systems.

## v0.0.22
Replaces concentric continuous selection with separate gestures: left swipe release opens main wheel; directional swipe release selects category; fresh directional swipe release selects item. Direction measured from each touch origin, 24 CSS px dead zone. Overlay owns pointer capture, cancels interrupted gestures, supports taps and center back/cancel. Gameplay remains paused between gestures.

## v0.0.23
Tap outside either radial wheel to dismiss the entire menu. Outside taps are resolved on release, after directional swipe and button selection checks, so swipes starting outside and edge buttons still work. No gameplay action is dispatched by dismissal.

## v0.0.24
Woody shoots spawn as deterministic clusters of five leafy stems, less common than loose sticks. Bare-hand collection grants five existing stick items atomically; insufficient inventory space leaves the shoot intact. Existing loose sticks remain unchanged. Shoots are removed on harvest and do not yet regrow.

## v0.0.25
Temporary developer starting inventory enabled in src/dev-inventory.js. New sessions receive 100 of each non-tool item from the item registry (currently stone, stick, log, clay, grass). Tools are excluded and must be crafted. Normal stack limits and consumption remain active. Disable DEV_STARTING_INVENTORY.enabled for normal survival starts.

## v0.0.26
Shared horizontal collision solver caches world-space bounds of completed structural meshes and furniture. Player radius 0.28 m, movement substeps at most 0.08 m with axis sliding. Floor and unbuilt ghosts do not block movement; doorway remains open. Construction refuses sections or final furnishings overlapping the player before consuming resources. Horizontal obstacles remain solid while jumping; vertical floor elevation and general physics are not implemented.

## v0.0.27
Touch gestures reserve direction tracking after 5 CSS px movement within a 120 ms hold window; dominant-axis gestures trigger at 22 px within 320 ms. Stationary hold activates look, and expired gestures fall back to look instead of blocking the touch. Menus open on release. Radial selection highlights pressed buttons immediately and directional movement at 12 px. Existing controls and outside dismissal retained.

## v0.0.28
Camera-first touch tuning: slow or diagonal drags lock into look at 8 CSS px; only a straight fast flick (42 px, 110 ms maximum, 0.65 px/ms average, 1.8 axis ratio) triggers directional actions. Pending camera displacement is applied on look lock. Radial menu sensitivity unchanged.

## v0.0.29
Left touch immediately controls camera. A short stationary tap followed within 320 ms and 48 CSS px by a second touch arms directional selection for that touch only. Hold the second touch, drag at least 22 px and release: left functions, right inventory, up jump, down crouch. No swipe speed requirement. Cancellation, pause and blur clear activation; right joystick and radial menus unchanged.

## v0.0.30
Deterministic rolling terrain with shared heightAt, vertex colour variation and no grid. Central 14 m radius remains flat for starter construction. Player and resources follow elevation; dropped logs use shared height. Building footprints require at most 0.15 m sampled elevation variation and collision bounds are relative to house elevation. No terrain editing or vertical floor physics yet.

## v0.0.31
Level foundations follow the highest sampled footprint, with stone fill and procedural entrance stairs. Floor construction includes foundation and stairs at existing cost. Walkable surfaces and step-height checks allow stair access and prevent climbing tall foundation sides. Placement rejects unsupported entrance slopes, foundations over 3 m and occupied footprints including stairs. No terrain deformation or fall damage.

## v0.0.32
Wooden spear costs one log, equipped via Tools and thrown with right tap/E. Single-use projectile follows gravity (9.81 m/s²), launch speed 18 m/s; impacts terrain, built structures, trees or rabbits. 24 rabbits roam and flee nearby players, following terrain and collision. A hit drops two raw meat for manual pickup. No spear recovery, animal respawn or cooking yet. Developer inventory excludes meat to test hunting.

## v0.0.33
Spears have 100 durability and lose 10 per throw; surviving instances land as recoverable tools with retained durability. Equipment automatically replaces removed or broken tools with the next identical item in slot order. Tools wheel supports Drop equipped; deliberate unequip does not replace. Ground tool pickup preserves instance identity and fails safely if inventory is full. Collectible targets take priority over throwing.

## v0.0.34
Spear projectile origin is its tip; swept impacts select the earliest terrain or object intersection and preserve the instantaneous flight angle with 10 cm penetration. Surviving projectile meshes become recoverable world tools without changing durability or identity. Embedded spears remain at world-space impact poses (not attached to moving/falling targets); rabbits still disappear on kill. Boundary exits use ground-drop fallback. Manual drops remain flat.

## v0.0.35
Shared deterministic water layout: meandering river, stream, pond and reservoir basin. Terrain is carved with banks, water surfaces rendered separately. Starter clearing retained. Water slows walking to 55%, dry building footprints and stair landings required, initial resources and rabbits avoid water. No swimming, drinking, fishing, flow simulation or constructed dam wall yet.

## v0.0.36
Fix suspended water: channel and basin beds are set to their designed elevation instead of only lowering existing terrain. Banks rise above water and blend into surrounding terrain; wet intersections prioritize the shared water level. Terrain grid uses 0.5 m spacing, water surface is slightly inset and writes depth. All terrain consumers use the same revision.

## v0.0.37
Broader 10–16 m shoreline transitions blend the original landscape into waterways using continuous distance weights instead of last-body overwrite. All water bodies share a level to avoid discontinuities at overlaps. Submerged depth blends at intersections using maximum depth. Terrain vertex colours transition gradually from wet soil to grass. Terrain mesh resolution unchanged.

## v0.0.38
Broader 18–24 m valleys, reduced hill amplitudes, smooth shallow bed profiles and variable channel widths and bends. Dry terrain remains above common water level. Surface geometry matches channel shape. Existing mesh density retained.

## v0.0.39
Tools wheel groups identical item IDs with quantity, retaining active instance or selecting first in slot order. Inventory remains individual. Wooden torch costs 1 stick and 3 grass, lights automatically when equipped, burns for 300 active gameplay seconds, extinguishes when unequipped or dropped, and auto-replaces when exhausted. Local point light and first-person flame; no fire spread or day/night yet.

## v0.0.40
Independent left and right equipment slots. Torch selection toggles left-hand light and fuel consumption; right-hand actions, wear and replacement remain independent. Separate drop options; exhausted torches auto-replace in the left hand. HUD shows both durability values.

## v0.0.41
Firewood crafted from one log (one unit), included in developer inventory. Completed house fireplace consumes one firewood per 300 active seconds, with flame and nearest-fire shared point light. Crosshair interaction respects building occlusion. Woodcutting lodge uses existing 4×5 m staged building model with open front, chopping block and log rack; no production or NPC jobs yet.

## v0.0.42
Completed buildings receive a front-facing editable wooden nameplate (32 characters, session only). Aim and tap to open a modal name editor; blank resets default. Lodge chopping block converts one log into four firewood with one axe durability per action, atomically using inventory exchange. Existing hand crafting remains one firewood per log. No NPC production yet.

## v0.0.43
Open-sided lean-to woodcutting lodge with rear wall, outdoor terrain-grounded stump and reserved work area. Place one log, then two axe hits (one wear each); four separate firewood pickups fall under gravity. Hand crafting unchanged. Lodge costs reduced by removing side walls.

## v0.0.44
Lodge rear half covered, front half exposed stone floor. Covered log rack and decorative chest; outdoor firewood stump unchanged. Open-floor sawhorse processes one log into two manually collected planks with two axe strikes. Chest storage and plank construction recipes not implemented yet.

## v0.0.45
Hunter's hut: 4×5 m stone foundation, timber walls, open doorway and thatched roof. Dedicated hunter-model module provides deer skull with branched antlers above entrance, drying rack with empty hooks, crafting table and chest. Editable sign beside doorway uses shared naming system. Furniture is decorative pending processing and storage mechanics. Construction costs match small house.

## Visual Foundation V1 (development branch)
Art direction: stylized realism, natural medieval materials, warm daylight and mobile-first rendering. Shared rendering-only module src/visuals.js adds deterministic mipmapped ground detail over existing terrain vertex colors and warmer atmospheric lighting. Terrain heights, water layout, construction and gameplay remain unchanged. No new external assets or dependencies. Building textures, vegetation geometry and dynamic shadows are future work. Browser startup, shoreline appearance, interactions and physical mobile frame rate must be verified before merging. Parallel gameplay changes must be reconciled before integration.

## Visual V2
Shared procedural timber, plank, stone and thatch maps applied to existing building shells, furnishings and foundations. Texture maps are cached per Three.js namespace; foundation materials remain independent for placement preview disposal. Geometry and gameplay unchanged. Clay plaster deferred because current walls are timber. Browser and device testing pending.

## v0.0.47 — Natural terrain pass
Replace periodic terrain color waves and striped detail with deterministic multi-scale spatial noise and fine stochastic texture. Increase directional-to-ambient light contrast. Terrain height and gameplay unchanged. Real shadows and irregular building geometry remain pending; mobile runtime verification pending.

## v0.0.48 — Fieldstone
Replace rectangular stone grid with warped irregular cells, variable stone colors and shaded mortar edges. Shared texture applies to floors, foundations and stairs; geometry/collision unchanged. Surface relief is baked color, not physical stones. Runtime appearance pending verification.

## v0.0.49 — Pebble flooring
Independent randomized rounded stone silhouettes with exposed earth, edge shading and varied orientations replace interlocking cells. Shared material only; collision unchanged. Runtime verification pending.

## v0.0.50 — Visual depth
Shared standard PBR building materials with generated normal maps, dense rounded pebble distribution, metre-scaled stone UVs, and 1024px player-centred directional shadows for completed buildings and initial resources. Geometry bounds and gameplay unchanged. Mobile runtime and frame rate verification pending.

## v0.0.46
Hunter rack has five independent hooks, 120 active gameplay seconds per raw meat, visible raw/dried meshes, manual collection with full inventory protection. Hunting table exclusively crafts wooden bow (3 sticks, 3 grass) and five stone arrows (1 stick, 1 stone). Bow and arrows are inventory items only; shooting/equipment integration is deferred. Existing visual6 atmosphere retained. No persistence or chest storage yet.

## v0.0.47
Bow is equippable, 100 durability, one arrow and one wear per shot, .65s cooldown, 36m/s versus spear 18m/s. Shared swept projectile collisions and gravity, manual arrow recovery, HUD ammunition and first-person bow model. Existing tap controls and offhand torch preserved. No draw-strength mechanic yet.

### v0.0.51 · Visual V7
Original seamless flagstone colour and relief maps replace rounded pebbles. Irregular flat slabs, narrow recessed joints and weathered tones; shared material and metre UVs retained. No external texture dependencies or gameplay changes. Browser visual validation pending.

### v0.0.52 · Visual V8
Shared procedural surface maps expanded to bark, foliage, rock, soil and fur; timber, plaster and thatch revised. Tree crowns and collectible grass geometry updated; water uses lit material. No intended gameplay changes. Browser verification pending.

### v0.0.53 · Visual V9
Replaced periodic ground texture with seeded multiscale noise and soil/grass vertex blending. Trees use branching geometry and varied instanced foliage; harvesting unchanged. Browser validation pending.

### v0.0.54 · Visual V10
First-person hands use shaped palms, fingers, thumbs and cuffs; held tools use shared wood and stone materials, smoother handles, shaped shovel blade and axe/bow bindings. Existing equipment visibility and action animations retained. Runtime validation pending.

### v0.0.55 · Visual V11
Original SVG item icon sprite and shared renderer; inventory cards with quantity and durability, radial menu icons and equipment HUD; medieval charcoal/bronze theme. Existing controls retained. Browser validation pending.

### v0.0.56 · Visual V12
Building timber geometry, layered thatch, chest detailing, bark-covered logs and smoother hunter trophy. Construction definitions and workstation actions unchanged. Browser and collision verification pending.

### v0.0.57 · Visual V13
Rendering-only gradient sky and sun glow, warmer lower-angle sunlight, ACES tone mapping, tighter shadow coverage and animated water normal map. No day/night or water layout changes. Browser shader and mobile performance validation pending.

### v0.0.58 · Visual V14
Seeded warped multiscale water normal texture, per-body directional flow, shallow edge tint and deeper centre colour. Water layout, movement and terrain carving unchanged. Runtime validation pending.

### v0.0.59 · Visual V15
Reusable weathered timber, wall and thatch geometry variants, deterministic tone variation, staggered roof patches, diagonal braces and wooden pegs. Construction definitions and workstations retained; collision and mobile performance require runtime validation.

### v0.0.60 · Visual V16
Eight shared rock and curved twig geometry variants, denser grass, pointed shoot leaves and irregular clay deposits. Spawn positions, item IDs and harvest yields retained. Runtime validation pending.

### v0.0.61 · Visual V17
Tapered curved trunks, exposed roots, seven irregular branches, instanced folded leaf clusters and deterministic crown size variation. Tree locations, health, felling and log rewards retained. Mobile performance and appearance require runtime testing.

### v0.0.62 · Visual V18
Articulated rabbit anatomy and movement-driven hopping, shared raw/dried meat mesh with fat colouring and dried shrinkage. Hunting rules and drying duration unchanged. Runtime validation pending.

### v0.0.63 · Visual V19
Shaded original SVG item artwork, compact inventory with occupancy count, refined radial choices, unified HUD and dialogs, responsive landscape styling. Input gestures and inventory rules unchanged. Browser and mobile validation pending.

## v0.0.48
Craft campfire from 6 stone and 4 sticks; preview placement on clear dry level ground, cancel retains crafted item, Tools wheel allows later placement. Shared hearth ignition (1 firewood, 300s), one raw meat per 30 active seconds, manual cooked meat collection; extinguished fire pauses cooking. Processed wood uses substepped axis-aligned box contacts, friction and stacking on terrain/foundation. Approximate contacts, not full angular rigid-body physics. Visual19 retained.

### v0.0.64 · Visual V20
Reusable articulated hand model with segmented fingers, thumb, nails, wrist and distinct grip poses. Existing tool anchors and gameplay retained. Runtime visual verification pending.

### Planned V23 biome expansion
Use a shared deterministic spatial biome field for forest clusters, open woodland, grassland, dry rocky areas and riverbanks. Coordinate terrain colour, tree species/size/age, vegetation and resource distribution from the same field. Preserve water layout and starter access; validate resource availability, navigation and mobile performance before release. V23 is planned, not implemented.

### v0.0.65 · Visual V21
Shared cached tool models for equipped and dropped tools: irregular tapered handles, beveled heads, spiral bindings and bow cord. Existing tool stats, anchors and interactions retained. Runtime validation pending.

## v0.0.49
Habitat-ranked rabbit spawns near woody shoots (up to nine), three deer herds of 3–5 in dry open areas, male antlers and female models, intermittent grazing/foraging and herd alarm. Rabbit HP 25, deer HP 100, spear damage 50, arrow damage 40. Carcasses remain until skinned with crafted stone knife (1 stone + 1 stick, 100 durability). Atomic meat/fur/leather rewards; full inventory preserves carcass. No respawn or persistence yet. Visual21 retained.

### v0.0.66 · Visual V22
Dedicated rabbit model with shared geometry, three deterministic coat tones, fine fur texture, revised proportions and blended hopping, grazing and ear poses. Existing rabbit habitats, deer herds, health and carcass harvesting retained. Runtime validation pending.

### v0.0.67 · Visual V23
Shared deterministic biome field drives terrain tint, clustered tree placement, oak/pine/birch/willow-inspired variants, size variation, woody shoots and collectible distribution. Tree count capped at 125; starter resources and terrain elevation retained. Runtime, wildlife habitat and mobile performance validation pending.

### v0.0.68 · Visual V24
Collectible stone silhouettes, forked twig meshes, irregular logs with contrasting cut ends, curved grass blades and biome-dependent dry grass. Existing item IDs, quantities, wood physics and starter resources retained. Runtime validation pending.

### v0.0.69 · Visual V25
Tree foliage uses three distance-dependent draw ranges (24/12/6 leaves per cluster), hysteresis and quarter-second detail updates. Nearby crowns sway subtly; distant crown shadows are disabled. Interaction raycasts use a conservative horizontal proximity filter. Gameplay definitions unchanged. Browser/mobile regression testing pending.

## v0.0.50
Biome-aware understory: clustered berry bushes, ferns, shrubs, saplings, chamomile, yarrow and wild lavender. Shared deterministic layout avoids water, steep slopes and existing resources; decorative plants use instanced geometry outside interaction root. Harvestable plants use existing manual collection and inventory capacity checks; berries yield 4, herbs 2. Plants disappear on harvest, no regrowth or potion recipes yet. Decorative plants do not obstruct construction and may visually overlap buildings. Rabbit habitat includes berry bushes. Visual25 retained. New resources excluded from developer starting stock.

## v0.0.70 / Visual V26
Curved leaf silhouettes, connected fern fronds, fuller branched shrubs, clustered smaller berries. Harvesting swaps berry bush geometry to identical fruit-free foliage and removes its collectible metadata; no repeat harvest or regrowth yet. Forest tree budget raised from 125 to 235, concentrated in high-cover biomes with closer spacing and broader deciduous crowns. Existing distance-based crown LOD retained. Mobile performance and canopy appearance require live testing.


## World atmosphere test — December 2026

The initial visibility pass uses the existing deterministic biome coverage to blend fog distances continuously as the player moves. Dense forest approaches a 40 m fog end distance, while open terrain approaches 145 m; fog start tracks 27% of the end distance. The existing world footprint, tree generation, resource systems, and gameplay remain unchanged. This is the first fog-only pass, not the planned full canopy/undergrowth refinement or world expansion. Validate mobile performance, forest visibility, and transitions before increasing foliage density. The fixed-map, future-NPC-settlement world design remains a separate expansion phase.


### v0.0.72 — Forest V30
Fixed 200 m map and biome fog unchanged. Broader asymmetric crowns, taller varied decorative saplings and shrubs, additional understory clusters; tree count cap retained at 310 and foliage shadow radius reduced to 24 m. Mobile frame rate and visual acceptance pending. Future paths and map expansion remain separate work.
