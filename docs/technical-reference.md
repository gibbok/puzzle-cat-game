# Puzzle Cat — Part 2: Technical reference

[Part 1: Architecture overview](architecture.md) · [Project README](../README.md)

## 1. Development and build

The application lives in [game/](../game/). Use Node.js 24 to match CI. Dependencies are locked in `package-lock.json`. The current toolchain is TypeScript 6 and Vite 8, with strict TypeScript checking, ES2022 target and ES modules.

```sh
cd game
npm ci
npm run dev
npm run build
npm run preview
```

Open the development server with `?level=3` (levels 1–10) to bypass the title screen. Invalid or missing values leave the splash screen; the production build ignores this parameter.

The build runs `tsc && vite build`. To reproduce the Pages build, use `npm run build -- --base=./`. Formatting scripts are present (`format:check`, `format:fix`), but Prettier is not declared in the project's package manifest; do not assume these work after a clean install.

## 2. Source map

Paths are relative to [game/src/](../game/src/).

| Module | Responsibility |
| --- | --- |
| [main.ts](../game/src/main.ts) | DOM bootstrap, canvas initialization, frame loop, system order |
| [config.ts](../game/src/config.ts), [types.ts](../game/src/types.ts) | Constants and component contracts |
| [components.ts](../game/src/components.ts) | Shared entity-indexed maps and level reset |
| [ecs.ts](../game/src/ecs.ts) | Input, collision, movement, rotation, progression and fades |
| [keyboard.ts](../game/src/keyboard.ts) | Normalized keyboard state |
| [rotatable-l.ts](../game/src/rotatable-l.ts) | Grid geometry and compound shape construction |
| [levels/](../game/src/levels/) | Ten level initializers, registry and rectangular shape helper |
| [assets.ts](../game/src/assets.ts) | Image manifest, asynchronous loading and progress |
| [draw.ts](../game/src/draw.ts), [render.ts](../game/src/render.ts), [render-systems.ts](../game/src/render-systems.ts) | Background, tile atlas, rotating objects and layered drawing |
| [splash.ts](../game/src/splash.ts) | Animated title, victory and defeat scenes |
| [audio.ts](../game/src/audio.ts) | Web Audio synthesis, scheduling and effects |
| [style.css](../game/src/style.css) | Responsive canvas and sound control |

## 3. Entity and component model

`Id` is a string. There is no entity class, generic ECS framework or event bus. Entity identity is implicit in the keys of the component maps.

| Component | Key fields / meaning |
| --- | --- |
| Spatial | Pixel x/y, bounding width/height, relative rectangular shapes, type |
| Grid | Current and target tile coordinates, moving flag, speed in px/s |
| Rotation | Fixed pivot tile, orientation 0–3, arm length |
| RotationAnimation | Previous/next orientation, direction ±1, progress 0–1, speed |
| GameStatus | Status, level number, collected/total targets, asset counters |
| Transition | Fade-in type, alpha and speed |
| CollisionInfo | Declared collision map; not used by current collision resolution |

```mermaid
flowchart LR
    H["hero"] --> S[Spatial]
    H --> G[Grid]
    C["cargo"] --> S
    C -. "on first push" .-> G
    L["L-shaped turntable"] --> S
    L --> R[Rotation]
    L -. "while rotating" .-> A[RotationAnimation]
    GS["game-state"] --> Status[GameStatus]
    T["transition"] --> Fade[Transition]
```

The hero is tagged in `playerTags` and has spatial type `static`; systems distinguish it by ID/tag. Spatial types are `static`, `movable`, `hole` and `target`. A level's `clearComponents()` clears spatial, grid, game-state, rotation and rotation-animation maps; it does not clear transitions, player tags or the currently unused collision map.

### Coordinates and invariants

- Grid origin is top-left; x increases right, y increases down. Tile coordinates are integers; world positions are pixels.
- Grid size is 32 px; logical canvas is 960 × 640. Pixel positions may be fractional while moving.
- The grid's current coordinates change only when movement reaches its target. Spatial position is snapped to the exact target at completion.
- Compound shape parts use pixel offsets relative to their enclosing spatial origin. Keep their bounding rectangle consistent with the actual parts; use unique entity IDs.
- The rotation component is authoritative for L-shaped occupancy; its spatial representation must be synchronized when initialized.

## 4. Simulation and movement

[main.ts](../game/src/main.ts) calls the following functions once per animation frame in this exact order:

```mermaid
sequenceDiagram
    participant F as Frame loop
    participant E as Gameplay systems
    participant A as Audio
    participant R as Render systems
    F->>E: gridInputSystem()
    F->>E: gridMovementSystem(dt)
    F->>E: rotationAnimationSystem(dt)
    F->>E: gameStateSystem()
    F->>E: transitionSystem(dt)
    F->>A: updateMusic(splash or play)
    F->>R: drawBackground()
    F->>R: shapeRenderSystem()
    F->>R: gameStateRenderSystem()
    F->>R: transitionRenderSystem()
```

Delta time is measured in seconds, clamped to 0.1; the first frame uses zero. At a speed of 300 px/s, one 32 px step takes about 107 ms. The clamp limits large jumps after a stalled frame rather than catching up all lost simulation time.

### 4.1 Input and collision pipeline

The collision system in [ecs.ts](../game/src/ecs.ts) is a discrete, grid-driven movement validator, not a physics engine. It answers two questions separately: **do these shapes overlap?** and **what should happen if they do?** Geometry is independent of gameplay type.

`keyboard.ts` maps WASD and arrows to direction flags. Key repeat events are ignored, but holding a key permits repeated moves on successive completed steps. Direction priority is up, down, left, right. The grid input system skips a moving hero, requires the hero's grid/spatial components and game state, and blocks directional input during an active fade.

```mermaid
flowchart TD
    A["Idle hero + direction"] --> B["Propose one cardinal tile"]
    B --> C{Entire hero inside canvas?}
    C -->|No| Stop[No move]
    C -->|Yes| D["evaluateMovement: scan spatial entities"]
    D --> E{Actual shape overlap?}
    E -->|No| Next[Continue scan]
    Next --> D
    E -->|Yes| T{Spatial type}
    T -->|Static| Stop
    T -->|Hole| Fall["Move into hole + defeat"]
    T -->|Target| Collect["Remove target, increment count, move"]
    T -->|Movable| R{Has rotation component?}
    R -->|No| P{Cargo destination clear?}
    P -->|No| Stop
    P -->|Yes| Q["Queue cargo target; continue scan"]
    Q --> D
    R -->|Yes| V{Rotation and hero destination valid?}
    V -->|No| Stop
    V -->|Yes| Rotate["Commit orientation and animate"]
    D -->|Scan exhausted| Move["Set hero and queued cargo targets"]
```

The proposed tile is calculated from the hero's settled grid coordinates. `isWithinBounds()` converts its coordinates into pixels and checks the **full bounding box** against the 960 × 640 canvas, including width and height. For a one-tile hero, valid origins are x = 0–29 and y = 0–19. No diagonal move is generated.

### 4.2 Collision geometry: broad and narrow phases

The shared [SpatialComponent](../game/src/types.ts) represents both a bounding rectangle and the actual occupied rectangles:

| Field | Meaning |
| --- | --- |
| `x, y` | World-space pixel origin of the enclosing box |
| `width, height` | Size of the enclosing box in pixels |
| `shapes[]` | Occupied axis-aligned rectangles, each with `relX, relY, width, height` |
| `type` | Gameplay classification, not part of the geometric overlap test |

`setRect()` creates a single inner rectangle at relative offset (0, 0). Compound pieces can contain several rectangles or one 32 × 32 rectangle per occupied grid cell. This is how the L-shaped piece represents empty corners without making them solid. Sprite pixels, transparency and the canvas renderer do not participate in detection.

#### AABB primitive

`detectAABBOverlap(ax, ay, aw, ah, bx, by, bw, bh)` returns true only when the intervals overlap with positive area on both axes:

```ts
return ax < bx + bw &&
       ax + aw > bx &&
       ay < by + bh &&
       ay + ah > by
```

The strict comparisons are significant: touching an edge or corner is **not** a collision. Adjacent grid-aligned pieces can therefore rest next to each other without blocking movement. The formula assumes positive rectangle dimensions.

#### Two-stage shape comparison

`detectCollision(posA, shapeA, shapeB)` evaluates A at a proposed world position, while B remains at its current spatial position. It does not mutate either object.

```mermaid
flowchart TD
    A["Proposed A position + current B"] --> B{Outer AABBs overlap?}
    B -->|No| N[Return false]
    B -->|Yes| C["Iterate every inner rectangle pair"]
    C --> D["Add each relative offset to its world origin"]
    D --> E{Inner AABBs overlap?}
    E -->|Yes| Y[Return true immediately]
    E -->|No, pairs remain| C
    E -->|No, last pair| N
```

1. **Broad phase (per entity pair):** compare the enclosing boxes; return false immediately if disjoint.
2. **Narrow phase:** for each pair of inner rectangles, translate the local offsets into world coordinates and apply the same AABB primitive.
3. Return true at the first positive overlap, otherwise false after all pairs have been checked.

There is no global broad-phase index: the outer box is a cheap rejection test inside a linear entity scan.

#### Worked example: an empty L-shaped corner

A 3 × 3 tile L in orientation 0 has five occupied cells. The outer box covers all nine cells, but the four empty cells are traversable unless another entity occupies them.

```text
    x →  5 6 7 8
y = 5    P # # .
y = 6    # . H .
y = 7    # . . .
         └───┘
         L bounding box spans x=5..7, y=5..7

P = pivot   # = occupied arm   H = proposed hero   . = empty
```

| Proposed hero tile | Outer overlap | Inner overlap | Collision |
| --- | --- | --- | --- |
| (7, 6), the empty corner | Yes | No | No |
| (7, 5), on the arm | Yes | Yes | Yes |
| (8, 5), adjacent to the arm | No | Not evaluated | No |

At (7, 6), the hero's pixel box is (224, 192, 32, 32), while the L's outer box is (160, 160, 96, 96). The outer boxes overlap, but no occupied L cell overlaps the hero. This is the false positive eliminated by the narrow phase.

### 4.3 Gameplay resolution and cargo pushing

`evaluateMovement()` scans `spatialComponents` in Map iteration order, skipping the hero itself. It compares the proposed hero shape with each entity's current spatial geometry, then dispatches according to the first relevant overlap:

| Overlapping type | Hero movement | Other state change |
| --- | --- | --- |
| None | Accept | None |
| `static` | Reject | None |
| `hole` | Accept movement into hazard despite blocked result | Set status to `end`, play fall effect, start fade |
| `target` | Accept | Delete target, increment counter, play collect effect |
| `movable` without rotation | Accept only if push is valid | Queue cargo destination |
| `movable` with rotation | Accept only if rotation is valid | Commit orientation and create animation |

Static, hole, target and rotation outcomes return immediately; successful ordinary pushes accumulate in a map and the scan continues. This is not a general contact-priority solver. Level authors should avoid overlapping entities that would make Map insertion order determine the outcome.

#### Push validation

`canPushMovableItem()` checks the same one-tile displacement as the hero:

```mermaid
flowchart TD
    A[Contact ordinary cargo] --> B["Get or lazily create Grid component"]
    B --> C["Cargo target = current grid + hero displacement"]
    C --> D{Entire cargo inside canvas?}
    D -->|No| F[Reject]
    D -->|Yes| E["Scan all other spatial entities except hero and cargo"]
    E --> G{Destination overlaps any actual shape?}
    G -->|Yes| F
    G -->|No| H["Return cargo target; queue movement"]
    H --> I["On accepted input: set hero and cargo isMoving"]
```

- Cargo uses its entire bounding box for the board check, and its actual inner rectangles for overlap checks.
- Every other spatial type blocks a cargo destination, including holes and targets. Cargo cannot collect a target or fall into a hole; chain pushing into another cargo is not supported.
- The hero and the cargo itself are excluded from that cargo's destination scan.
- Lazy creation of a cargo grid uses rounded spatial coordinates and the hero's speed. Even a rejected first push can create this component; it does not move the cargo.
- Once accepted, hero and cargo target coordinates are set together. The input system does not mark queued cargo as moving on a blocked outcome.

Example (one-dimensional slice):

```text
Before:   [H][C][ ][W]
Push 1:   [ ][H][C][W]  accepted
Push 2:   [ ][H][C][W]  rejected: cargo would overlap W
```

Targets are removed and counted at move acceptance, before visual movement completes. `gameStateSystem()` may therefore advance or win in the same frame; it does not wait for arrival animation.

### 4.4 L-shaped rotation

[rotatable-l.ts](../game/src/rotatable-l.ts) builds an L from a fixed pivot and two perpendicular arms; arm length L includes the pivot, giving 2L − 1 occupied cells for L ≥ 1.

```text
Orientation 0   Orientation 1   Orientation 2   Orientation 3
P # #           # # P           . . #           # . .
# . .           . . #           . . #           # . .
# . .           . . #           # # P           P # #
```

Positive orientation increments rotate clockwise in screen coordinates (positive y points down). `createSpatialFromCells()` derives the world-space bounding box and a local tile rectangle for each occupied cell.

```mermaid
flowchart TD
    A[Push against L arm] --> Z{Already animating?}
    Z -->|Yes| X[Reject]
    Z -->|No| B{Tangential and not pivot?}
    B -->|No| X
    B -->|Yes| C["Compute next orientation modulo 4"]
    C --> D{Final shape fits?}
    D -->|No| X
    D -->|Yes| E{Clearance rectangle fits?}
    E -->|No| X
    E -->|Yes| F{Hero destination valid?}
    F -->|No| X
    F -->|Yes| G[Commit rotation and spatial geometry]
    G --> H[Animate quarter turn and hero displacement]
```

#### 1. Determine direction

`getRotationDirection()` subtracts the pivot coordinates from the contact tile. Pivot pushes and radial pushes (along the contacted arm) are rejected. Only pushes perpendicular to a horizontal or vertical arm can turn it. For valid cardinal tangential pushes, the direction is equivalent to the sign of the 2D cross product of the pivot-to-contact vector and the push vector:

```ts
// Equivalent explanation of the implemented direction branches:
const cross = relativeGridX * deltaGridY - relativeGridY * deltaGridX
const direction = Math.sign(cross) // +1 clockwise, -1 counterclockwise
const nextOrientation = (orientation + direction + 4) % 4
```

For example, pushing down on the right arm of orientation 0 produces orientation 1. Pushing along that right arm produces no rotation.

#### 2. Validate the final shape and clearance

`tryRotateMovableItem()` builds the new occupied cells and calls `canPlaceSpatial()`. It then constructs a second spatial shape by filling **every tile** in the bounding rectangle of the combined old and new occupied cells, and checks that rectangle as well. Both checks exclude the rotating entity and hero, but reject overlap with any other spatial entity or out-of-bounds placement.

For arm length 3, a clockwise turn from orientation 0 to 1 creates this clearance rectangle (centered horizontally on the pivot):

```text
Old (0)   New (1)   Clearance (5 × 3)
..P##     ##P..     ccPcc
..#..     ..#..     ccccc
..#..     ..#..     ccccc
```

The clearance test can reject an obstacle in a cell occupied by neither endpoint. It is a deliberately restrictive approximation of the swept region, **not** an exact swept-volume test: intermediate rotated corners or outer arm extremities can extend beyond the endpoint bounding rectangle. Do not treat it as a mathematical guarantee of continuous collision-free rotation.

#### 3. Resolve hero clearance

`getHeroTargetAfterRotatingL()` calculates the current hero center, pivot center and old L cell centers in pixels. It samples 13 angles (0 through 12 inclusive, spaced 7.5° apart) across the signed quarter turn. Each source center is rotated with the usual 2D sine/cosine transform. A sample is flagged if both absolute coordinate differences from the stationary hero center are less than 16 px.

This is a center-based approximation, not an oriented-rectangle intersection test. The actual extra-step rule is narrower: the proposed hero destination starts at the contact tile; if that tile overlaps the final L, the hero target advances one more tile in the original push direction. The sampled hit flag alone does **not** alter the destination or reject a turn in the current implementation.

The resulting hero destination must be inside the board, must not overlap the final L and must not overlap any other spatial entity. This includes holes and targets, which therefore block that rotation destination rather than triggering their ordinary movement behavior. The full hero trajectory is not tested continuously.

#### 4. Commit and animate

Only after all checks pass, the system stores a `RotationAnimation` (old/new orientation, signed direction, progress 0, speed 2.5/s), changes the logical orientation and replaces the spatial geometry with the new occupied cells. The renderer interpolates the angle with smoothstep easing for the approximately 400 ms quarter turn. The hero's movement speed is adjusted to synchronize its one- or two-tile displacement with the rotation.

### 4.5 Simulation timing, complexity and trade-offs

Collision checks occur when directional input proposes a new move, not on every interpolated pixel step. `gridMovementSystem()` advances positions toward accepted target tiles, clamps each axis at the target, then snaps and updates settled grid coordinates. It does not re-run collision detection during movement. `rotationAnimationSystem()` advances progress and removes completed animations. The collision geometry of a rotating L is already in its final orientation during the visual animation.

Let N be the number of spatial entities, a and b the inner rectangle counts of a compared pair, and L the turntable arm length:

| Operation | Cost / behavior |
| --- | --- |
| One AABB comparison | O(1), four scalar comparisons |
| One `detectCollision()` | O(1) if outer boxes miss; worst-case O(a × b) |
| Hero scan | Linear in N outer checks, plus inner-pair checks for overlapping boxes |
| One cargo validation | Another linear entity scan with the same pairwise costs |
| Rotation | Three placement/hero scans (if reached); final L has 2L − 1 rectangles, clearance has O(L²) rectangles |
| Hero center sampling | At most 13 × (2L − 1) center comparisons; may stop early |

The outer bounds provide cheap early exits; no spatial hash, quadtree, tile occupancy cache, physics integration, continuous collision detection or collision-event queue is implemented. `collisionComponents` exists but is unused. This favors a small, understandable runtime for 30 × 20 puzzle boards. A tile occupancy index could reduce candidate scans if levels become much denser, but is not part of the current code.

#### Suggested regression scenarios

These are proposed checks, not existing automated tests.

| Scenario | Expected result |
| --- | --- |
| Boxes share an edge or corner | No geometric overlap |
| Boxes overlap but only in a compound shape's empty corner | No geometric overlap |
| Any occupied inner rectangles overlap | Collision |
| Hero/cargo destination extends beyond a canvas edge | Reject |
| Cargo destination overlaps wall, cargo, hole or target | Reject push; no cargo displacement |
| Hero enters an ordinary target / hole | Collect / defeat respectively |
| Push against pivot or along an arm | Reject rotation |
| Tangential push with clear geometry and valid hero target | Rotate exactly 90° |
| Obstacle inside rotation clearance, outside final L | Reject rotation |
| Contact tile remains occupied by final L | Try one additional tile; reject if invalid |
| Only a sampled center hits current hero; contact tile is clear | No extra displacement from that flag alone |
| Hold a key during movement / rotation | No new hero move until current movement completes |

See [Part 1](architecture.md#collision-detection-at-a-glance) for the high-level model.

## 5. Level lifecycle and authoring

Each `initLevelN()` in [levels/](../game/src/levels/) resets world components, sets `GameStatus` to play, initializes the hero grid/spatial data, then creates walls, cargo, hazards and targets as needed.

To add a level:

1. Copy the structure of [level-1.ts](../game/src/levels/level-1.ts) into a new `level-N.ts`.
2. Initialize the correct level number, target count and hero start tile.
3. Add rectangular shapes with `setRect(id, type, gridX, gridY, gridWidth, gridHeight)`. For compound shapes, populate `spatialComponents` directly; for an L-turntable, populate `rotationComponents` and call `syncRotatableLSpatial(id)`.
4. Register the initializer under the contiguous `levelN` key in [levels.ts](../game/src/levels/levels.ts). Progression treats the first missing next key as victory.
5. Check every target is reachable, no initial unintended overlap exists, and all moveable/rotatable parts respect board boundaries. Play through from the previous level as well as via the dev override.

Example level fragment (inside an initializer, with `setRect` imported):

```ts
setRect('wall-north', 'static', 0, 0, 30, 1)
setRect('movable-1', 'movable', 5, 5, 2, 1)
setRect('target-1', 'target', 10, 5, 1, 1)
```

Keep `totalTarget` equal to the number of target entities. IDs must be unique within the level; numbered cargo IDs also determine sprite color variation. R reloads the current level; Space on defeat or victory restarts level 1. Fades start at alpha 1 and decrease at 2.4/s (roughly 417 ms). Only directional input is explicitly gated by the fade; state transitions are evaluated independently.

## 6. Rendering, assets and audio

- Canvas 2D redraws the entire logical board per frame; CSS scales it responsively with pixelated rendering. Image smoothing is disabled.
- `freight-yard.png` is the horizontal 32 px tile atlas. `drawTile()` selects a source rectangle and rounds destination positions. Floor and wall variants use deterministic coordinate patterns.
- Entities render in spatial map iteration order, with the hero last. Turntables use a separate sprite atlas and canvas transforms. Full-screen loading/title/end/win scenes then draw over the board, and the fade overlay is last.
- `assets.ts` loads eight PNG images using Vite-resolved URLs. Image onload callbacks update counters; once all complete, the state becomes splash (or a valid dev-level override is applied). The frame loop starts independently of completion.
- `splash.ts` animates clouds, water and cat sprite frames; it observes `prefers-reduced-motion` and reduces some animation effects.
- `audio.ts` synthesizes a 16-bar, 108 BPM loop using oscillators, envelopes and a noise buffer; no audio downloads are required. The scheduler uses a 100 ms lookahead and only schedules music in splash/play when audio is running, sound is enabled and the document is visible. Effects are triggered by movement, push, rotation, collection and falling. M or the sound button toggles the master gain. User gestures unlock/resume the audio context.

## 7. CI and deployment

[.github/workflows/pages.yml](../.github/workflows/pages.yml) builds on pull requests and pushes to `main`, and supports manual dispatch. The build job uses Node.js 24, caches npm dependencies by the game lockfile, runs `npm ci`, builds with relative asset paths and checks that `game/dist/index.html` is nonempty.

Only non-PR runs on `refs/heads/main` configure Pages, upload the build output and invoke the deployment job. Build permissions are read-only; the deployment job gets `pages: write` and `id-token: write` with the `github-pages` environment. Production deployment requires the repository's Pages source to be configured for GitHub Actions.

## 8. Verification and current limitations

The current repository has no configured automated unit or browser test suite. CI validates compilation, bundling and the existence of the entry point, not puzzle solvability or runtime behavior.

Recommended manual regression checklist:

- Start from the splash; test arrows/WASD, held keys, walls and board edges.
- Push single and compound cargo; verify blocked pushes leave positions unchanged.
- Rotate both directions; verify pivot/radial pushes and obstructed clearances are rejected.
- Collect targets, enter holes, restart with R and Space, and finish level 10.
- Verify frame-rate-independent motion, fades, sprite loading, sound toggle and the production Pages URL.

Known implementation boundaries:

| Area | Current behavior |
| --- | --- |
| State | Shared mutable component maps; campaign progress is in memory only. No persistence or undo. |
| Collision | Linear scan over spatial entities with nested shape checks; no spatial index or general physics engine. |
| Rotation | Conservative rectangular clearance and sampled hero clearance, not continuous physics. |
| Lifecycle | Input system has no explicit play-status guard; fade and movement checks are the existing guards. |
| Asset failure | Errors are logged, but there is no retry or error screen; a failed image can prevent the splash from becoming ready. |
| Input | Keyboard-oriented movement; no implemented touch/gamepad controls. |
| Testing | No test runner or automatic level validation; regression checklist is guidance, not a record of executed tests. |

When changing gameplay rules, update this reference and the relevant overview diagram together. Keep the docs aligned with executable code rather than documenting intended features as existing behavior.
