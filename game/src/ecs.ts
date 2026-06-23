import { config } from './config'
import { initShapeComponents } from './data'
import type { CollisionData, CompoundShape, Grid, Id } from './types'

// Tags (used to query specific entity types)
export const playerTags = new Set<Id>([config.heroId])

// ==========================================
// 1. COMPONENT STORAGE (Parallel Map System)
// ==========================================
export const positionComponents = new Map<Id, { x: number; y: number }>()
export const shapeComponents = new Map<Id, Omit<CompoundShape, 'x' | 'y'>>() // Stripped x/y
export const collisionComponents = new Map<Id, CollisionData>()

// Grid components handling destination and locking logic
export const gridComponents = new Map<Id, Grid>()

// Initialize your basic shapes map data
initShapeComponents()

// Keyboard tracking state for active inputs
const keysPressed: Record<string, boolean> = {
    ArrowUp: false,
    ArrowDown: false,
    ArrowLeft: false,
    ArrowRight: false,
}

const keyMap: Record<string, string> = {
    ArrowUp: 'ArrowUp',
    ArrowDown: 'ArrowDown',
    ArrowLeft: 'ArrowLeft',
    ArrowRight: 'ArrowRight',
    KeyW: 'ArrowUp',
    KeyS: 'ArrowDown',
    KeyA: 'ArrowLeft',
    KeyD: 'ArrowRight',
    w: 'ArrowUp',
    s: 'ArrowDown',
    a: 'ArrowLeft',
    d: 'ArrowRight',
    W: 'ArrowUp',
    S: 'ArrowDown',
    A: 'ArrowLeft',
    D: 'ArrowRight',
}

window.addEventListener('keydown', (e) => {
    const mappedKey = keyMap[e.key] || keyMap[e.code]
    if (mappedKey && mappedKey in keysPressed) {
        keysPressed[mappedKey] = true
        e.preventDefault()
    }
})
window.addEventListener('keyup', (e) => {
    const mappedKey = keyMap[e.key] || keyMap[e.code]
    if (mappedKey && mappedKey in keysPressed) {
        keysPressed[mappedKey] = false
    }
})

// ==========================================
// 2. MOVEMENT SYSTEMS
// ==========================================

export function gridInputSystem() {
    console.log(gridComponents.get('hero'))
    for (const [entity, grid] of gridComponents.entries()) {
        // Only drive entities tagged as players that aren't already sliding
        if (!playerTags.has(entity) || grid.isMoving) {
            continue
        }

        let nextGridX = grid.gridX
        let nextGridY = grid.gridY

        if (keysPressed.ArrowUp) {
            nextGridY--
        } else if (keysPressed.ArrowDown) {
            nextGridY++
        } else if (keysPressed.ArrowLeft) {
            nextGridX--
        } else if (keysPressed.ArrowRight) {
            nextGridX++
        }

        // Hard bounds checks against configuration columns/rows
        // (Assuming config exposes grid width/height constraints, or update dynamically)
        if (
            nextGridX >= 0 &&
            nextGridX < config.canvasWidth / config.gridSize &&
            nextGridY >= 0 &&
            nextGridY < config.canvasHeight / config.gridSize
        ) {
            if (nextGridX !== grid.gridX || nextGridY !== grid.gridY) {
                // Pre-check if next grid position results in a collision with obstacles
                let isBlocked = false
                const playerShape = shapeComponents.get(entity)
                if (playerShape) {
                    const nextX = nextGridX * config.gridSize
                    const nextY = nextGridY * config.gridSize

                    for (const [
                        otherEntity,
                        otherShape,
                    ] of shapeComponents.entries()) {
                        if (otherEntity === entity) {
                            continue
                        }

                        const otherPos = positionComponents.get(otherEntity)
                        if (!otherPos) {
                            continue
                        }

                        // Check AABB overlap of outer bounds
                        const hasCollision = detectAABBOverlap(
                            nextX,
                            nextY,
                            playerShape.width,
                            playerShape.height,
                            otherPos.x,
                            otherPos.y,
                            otherShape.width,
                            otherShape.height
                        )

                        if (hasCollision) {
                            // Check inner shapes for exact overlap resolution
                            for (const innerShape of otherShape.shapes) {
                                const hasCollisionInner = detectAABBOverlap(
                                    nextX,
                                    nextY,
                                    playerShape.width,
                                    playerShape.height,
                                    otherPos.x + innerShape.relX,
                                    otherPos.y + innerShape.relY,
                                    innerShape.width,
                                    innerShape.height
                                )

                                if (hasCollisionInner) {
                                    isBlocked = true
                                    break
                                }
                            }
                        }
                        if (isBlocked) break
                    }
                }

                if (!isBlocked) {
                    grid.targetGridX = nextGridX
                    grid.targetGridY = nextGridY
                    grid.isMoving = true
                }
            }
        }
    }
}

export function gridMovementSystem() {
    for (const [entity, grid] of gridComponents.entries()) {
        if (!grid.isMoving) {
            continue
        }

        const pos = positionComponents.get(entity)
        if (!pos) {
            continue
        }

        // Convert grid coordinate values directly to true screen pixels
        const targetPixelX = grid.targetGridX * config.gridSize
        const targetPixelY = grid.targetGridY * config.gridSize

        // Smoothly slide visual positions across the frame rate window
        if (pos.x < targetPixelX) {
            pos.x += grid.speed
        }
        if (pos.x > targetPixelX) {
            pos.x -= grid.speed
        }
        if (pos.y < targetPixelY) {
            pos.y += grid.speed
        }
        if (pos.y > targetPixelY) {
            pos.y -= grid.speed
        }

        // Snapping and lock resolution once alignment completes
        if (pos.x === targetPixelX && pos.y === targetPixelY) {
            grid.gridX = grid.targetGridX
            grid.gridY = grid.targetGridY
            grid.isMoving = false
        }
    }
}

// ==========================================
// 3. COLLISION MANAGEMENT SYSTEM
// ==========================================

export function collisionSystem() {
    // Clear previous frame's collisions
    collisionComponents.clear()

    // Find player entity dynamically
    let playerEntity: Id | undefined = undefined
    for (const entity of playerTags) {
        if (positionComponents.has(entity) && shapeComponents.has(entity)) {
            playerEntity = entity
            break
        }
    }

    if (!playerEntity) {
        return
    }

    const playerPos = positionComponents.get(playerEntity)
    const playerShape = shapeComponents.get(playerEntity)
    if (!playerPos || !playerShape) {
        return
    }

    let hasAnyCollision = false

    for (const [entity, otherShape] of shapeComponents.entries()) {
        if (entity === playerEntity) continue

        const otherPos = positionComponents.get(entity)
        if (!otherPos) continue

        // Bounding Box overlap calculation matching spatial + geometry offsets
        const hasCollision = detectAABBOverlap(
            playerPos.x,
            playerPos.y,
            playerShape.width,
            playerShape.height,
            otherPos.x,
            otherPos.y,
            otherShape.width,
            otherShape.height
        )

        if (hasCollision) {
            // Inner multi-shape precise bounds resolution
            const innerShapes = otherShape.shapes
            for (const innerShape of innerShapes) {
                const hasCollisionInner = detectAABBOverlap(
                    playerPos.x,
                    playerPos.y,
                    playerShape.width,
                    playerShape.height,
                    otherPos.x + innerShape.relX,
                    otherPos.y + innerShape.relY,
                    innerShape.width,
                    innerShape.height
                )

                if (hasCollisionInner) {
                    // Register the collision maps safely for evaluation layers
                    collisionComponents.set(playerEntity, {
                        collidedWith: entity,
                    })
                    collisionComponents.set(entity, {
                        collidedWith: playerEntity,
                    })

                    hasAnyCollision = true
                    break
                }
            }
        }
        if (hasAnyCollision) break
    }
}

// ==========================================
// 4. RENDERING SYSTEM
// ==========================================

export function shapeRenderSystem(context: CanvasRenderingContext2D) {
    for (const [entity, compoundShape] of shapeComponents.entries()) {
        const pos = positionComponents.get(entity)
        if (!pos) continue // Completely skip draw executions if no spatial data exists

        const isColliding = collisionComponents.has(entity)

        context.strokeStyle = 'green'
        context.strokeRect(
            pos.x,
            pos.y,
            compoundShape.width,
            compoundShape.height
        )

        const shapes = compoundShape.shapes
        for (const shape of shapes) {
            if (isColliding) {
                context.fillStyle = 'rgba(255, 0, 0, 0.4)'
                context.fillRect(
                    pos.x + shape.relX,
                    pos.y + shape.relY,
                    shape.width,
                    shape.height
                )
            }
            context.strokeStyle = 'orange'
            context.strokeRect(
                pos.x + shape.relX,
                pos.y + shape.relY,
                shape.width,
                shape.height
            )
        }
    }
}

// ==========================================
// 5. MATH HELPERS
// ==========================================

export function detectAABBOverlap(
    ax: number,
    ay: number,
    aw: number,
    ah: number,
    bx: number,
    by: number,
    bw: number,
    bh: number
) {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by
}
