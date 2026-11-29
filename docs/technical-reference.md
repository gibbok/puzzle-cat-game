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

### Input and collision decisions

`keyboard.ts` maps WASD and arrows to direction flags; key repeat events are ignored, but holding a key permits repeated moves on successive completed steps. Direction priority is up, down, left, right. The grid input system skips a moving hero and blocks directional input during an active fade.

```mermaid
flowchart TD
    A["Idle hero + direction"] --> B{Inside canvas?}
    B -->|No| Stop[No move]
    B -->|Yes| C{Collision type}
    C -->|None| Move[Set hero target]
    C -->|Static| Stop
    C -->|Hole| End[Defeat + fall effect + fade]
    C -->|Target| Collect[Remove target and increment counter]
    Collect --> Move
    C -->|Movable| D{Has rotation component?}
    D -->|No| E{Push destination clear?}
    D -->|Yes| F{Rotation and hero destination valid?}
    E -->|No| Stop
    F -->|No| Stop
    E -->|Yes| Push[Set cargo and hero targets]
    F -->|Yes| Rotate[Commit new orientation and animate]
```

`detectCollision()` first checks the outer axis-aligned bounding boxes (AABB), then every pair of inner shape rectangles. Strict inequalities mean touching edges are not overlap. This supports compound pieces without treating their empty corners as occupied.

`canPushMovableItem()` checks the entire destination bounding rectangle against canvas bounds, then checks actual shape overlap against every other spatial entity except the mover and hero. Cargo may be pushed one tile; chain pushing into another item, hole or target is not supported. The grid component for cargo is created lazily with the hero's speed. Accepted cargo and hero movements advance together. Movement clamps each axis at the target and snaps on arrival.

Targets are removed and counted at move acceptance, before visual movement completes. `gameStateSystem()` then checks whether the count equals the level's total and advances or wins; it does not wait for arrival animation.

### L-shaped rotation

[rotatable-l.ts](../game/src/rotatable-l.ts) builds an L from a pivot and two perpendicular arms; arm length includes the pivot. Orientation 0 extends right and down, 1 down and left, 2 left and up, 3 up and right.

```mermaid
flowchart TD
    A[Push against L arm] --> B{Tangential and not pivot?}
    B -->|No| X[Reject]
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

- Direction is derived from the contacted arm and tangent of the push; radial/pivot pushes are rejected.
- The clearance test uses the full bounding rectangle of the old and new occupied cells. This is intentionally conservative, not exact swept-shape collision detection.
- The hero clearance routine samples rotated cell centers at 13 points (0 through 12) during the quarter turn. If the destination contact tile overlaps the final L, the hero may move an extra tile in the push direction. The final destination must fit and avoid other entities.
- Logical orientation and collision geometry are committed immediately. The renderer interpolates the visual angle with smoothstep easing; progress advances at 2.5/s (about 400 ms). Hero movement speed is adjusted during rotation to synchronize displacement.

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
