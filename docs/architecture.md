# Puzzle Cat — Part 1: Architecture overview

[Part 2: Technical reference](technical-reference.md) · [Project README](../README.md)

Puzzle Cat is a single-player pixel-art puzzle game set in Night Quay. The courier cat navigates ten tile-based levels, pushes cargo, rotates dock machinery and collects lanterns. Everything runs in the browser.

## 1. System at a glance

```mermaid
flowchart LR
    Player[Player] --> Input[Keyboard / sound button]
    Input --> Game[TypeScript game runtime]
    Game --> Canvas[Canvas 2D]
    Game --> Audio[Web Audio]
    Levels[10 level definitions] --> Game
    Assets[PNG sprite sheets and scenes] --> Canvas
    Canvas --> Player
    Audio --> Player
```

- **Runtime:** TypeScript, browser APIs, no game engine or UI framework.
- **World:** 30 × 20 tiles, 32 pixels each (960 × 640 logical canvas).
- **Architecture:** a lightweight entity-component-system (ECS) using shared maps.
- **Hosting:** static Vite build on GitHub Pages; no backend, database or account system.

## 2. Internal architecture

```mermaid
flowchart TD
    Main["main.ts — frame orchestration"]
    Keyboard["keyboard.ts — input"]
    ECS["ecs.ts — gameplay systems"]
    Levels["levels/ — world setup"]
    Geometry["rotatable-l.ts — geometry"]
    State["components.ts — shared component maps"]
    Render["render-systems.ts / render.ts / draw.ts"]
    Assets["assets.ts — image loading"]
    Audio["audio.ts — music and effects"]
    Canvas["Canvas 2D"]
    Main --> ECS
    Main --> Render
    Main --> Audio
    Main --> Assets
    Keyboard --> ECS
    ECS --> State
    ECS --> Levels
    ECS --> Geometry
    ECS --> Audio
    Levels --> State
    Geometry --> State
    Assets --> State
    State --> Render
    Assets --> Render
    Render --> Canvas
```

Entities are string IDs. Components describe their data; systems read and mutate that data. Levels populate the component maps directly rather than going through a scene graph.

## 3. One frame

```mermaid
flowchart TD
    A["requestAnimationFrame"] --> B["Calculate delta time (max 100 ms)"]
    B --> C["Read input and resolve collisions"]
    C --> D["Advance movement and rotation"]
    D --> E["Update game state and fade"]
    E --> F["Schedule music"]
    F --> G["Draw floor, entities, scene and fade"]
    G --> A
```

The simulation uses grid coordinates for movement decisions and interpolated pixel positions for rendering. The frame loop runs continuously.

### Collision detection at a glance

Movement is proposed one tile at a time. The game checks the destination before starting the animation.

```mermaid
flowchart LR
    Input[Proposed move] --> Bounds{Inside board?}
    Bounds -->|No| Reject[Reject]
    Bounds -->|Yes| Outer{Bounding boxes overlap?}
    Outer -->|Yes| Inner{Occupied rectangles overlap?}
    Inner -->|Yes| Rule[Apply wall / cargo / hazard / target rules]
    Outer -->|No| Next[Continue entity scan]
    Inner -->|No| Next
    Next -->|No blockers| Accept[Accept movement]
    Rule -->|Valid| Accept
    Rule -->|Blocked| Reject
```

The game distinguishes the enclosing rectangle from actual occupied space:

```text
L-shaped cargo (outer box)     Hero in empty corner
+-------+                      +-------+
| P # # |                      | P # # |
| # . . |                      | # . H |
| # . . |                      | # . . |
+-------+                      +-------+
  P = pivot, # = solid, . = empty, H = hero
```

The outer boxes overlap, but the hero does not touch any solid rectangle: the move is allowed if no other entity blocks it. Adjacent edges are not collisions.

Ordinary cargo must have a clear one-tile destination. Rotatable cargo additionally requires a tangential push, a valid final shape, a clear rectangular approximation of its turning area and a valid hero destination. The game animates accepted moves rather than performing continuous physics simulation.

See [Part 2: collision geometry and algorithms](technical-reference.md#42-collision-geometry-broad-and-narrow-phases) for the AABB formula, worked examples, cargo and rotation rules, complexity and limitations.

## 4. Player journey

```mermaid
stateDiagram-v2
    [*] --> Loading
    Loading --> Splash: All images loaded
    Loading --> Playing: Valid dev-only level override
    Splash --> Playing: Space / level 1
    Playing --> Playing: R / reload current level
    Playing --> Playing: All lanterns / next level exists
    Playing --> Defeat: Enter hole
    Playing --> Victory: All lanterns / no next level
    Defeat --> Playing: Space / level 1
    Victory --> Playing: Space / level 1
```

Arrow keys or WASD move the cat; R restarts the current level; M toggles sound. Space starts or restarts the campaign. Level changes and end screens use fades.

## 5. From source to player

```mermaid
flowchart LR
    PR[Pull request to main] --> Build[npm ci and TypeScript / Vite build]
    Main[Push or manual run on main] --> Build
    Build --> Output[Verify dist/index.html]
    Output --> Gate{Non-PR on main?}
    Gate -->|No| Check[Build validation only]
    Gate -->|Yes| Artifact[GitHub Pages artifact]
    Artifact --> Deploy[GitHub Pages deployment]
    Deploy --> Browser[Browser]
```

The workflow builds in the `game/` directory and publishes only `game/dist/`. The relative Vite base supports the repository's Pages subpath.

For file-level responsibilities, algorithms, development commands and known limitations, see [Part 2](technical-reference.md).
