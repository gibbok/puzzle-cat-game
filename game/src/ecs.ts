import { config } from './config'
import { initShapeComponents } from './data'
import { keysPressed } from './keyboard'
import type { CollisionData, CompoundShape, Grid, Id, Position } from './types'

// Tags (used to query specific entity types)
export const playerTags = new Set<Id>([config.heroId])

// ==========================================
// 1. COMPONENT STORAGE (Parallel Map System)
// ==========================================
export const positionComponents = new Map<Id, Position>()
export const compoundShapeComponents = new Map<Id, CompoundShape>()
export const collisionComponents = new Map<Id, CollisionData>()

// Grid components handling destination and locking logic
export const gridComponents = new Map<Id, Grid>()

// Initialize your basic shapes map data
initShapeComponents()

// ==========================================
// MOVEMENT SYSTEMS
// ==========================================

export function gridInputSystem() {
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
        if (
            nextGridX >= 0 &&
            nextGridX < config.canvasWidth / config.gridSize &&
            nextGridY >= 0 &&
            nextGridY < config.canvasHeight / config.gridSize
        ) {
            if (nextGridX !== grid.gridX || nextGridY !== grid.gridY) {
                // Pre-check if next grid position results in a collision with obstacles
                let isBlocked = false
                const activeCompoundShape = compoundShapeComponents.get(entity)
                if (activeCompoundShape) {
                    const nextX = nextGridX * config.gridSize
                    const nextY = nextGridY * config.gridSize

                    for (const [
                        id,
                        compoundShape,
                    ] of compoundShapeComponents.entries()) {
                        const isMovable = compoundShape.shapes.every(
                            (x) => x.type === 'movable'
                        )

                        console.log('isMovable', isMovable)

                        console.log(id, compoundShape)
                        console.log('xxxxx')
                        const position = positionComponents.get(id)
                        if (!position) {
                            continue
                        }

                        // Check AABB and compound shape overlap of bounds
                        if (
                            detectCompoundCollision(
                                nextX,
                                nextY,
                                activeCompoundShape.width,
                                activeCompoundShape.height,
                                position,
                                compoundShape
                            )
                        ) {
                            isBlocked = true
                        }
                        if (isBlocked) {
                            break
                        }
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
// COLLISION MANAGEMENT SYSTEM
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

export function detectCompoundCollision(
    rectX: number,
    rectY: number,
    rectW: number,
    rectH: number,
    position: Position,
    compoundShape: CompoundShape
): boolean {
    const hasOuterCollision = detectAABBOverlap(
        rectX,
        rectY,
        rectW,
        rectH,
        position.x,
        position.y,
        compoundShape.width,
        compoundShape.height
    )

    if (!hasOuterCollision) {
        return false
    }

    for (const innerShape of compoundShape.shapes) {
        const hasCollisionInner = detectAABBOverlap(
            rectX,
            rectY,
            rectW,
            rectH,
            position.x + innerShape.relX,
            position.y + innerShape.relY,
            innerShape.width,
            innerShape.height
        )

        if (hasCollisionInner) {
            return true
        }
    }

    return false
}

export function collisionSystem() {
    // Clear previous frame's collisions
    collisionComponents.clear()

    // Find player entity dynamically
    let playerEntity: Id | undefined = undefined
    for (const entity of playerTags) {
        if (
            positionComponents.has(entity) &&
            compoundShapeComponents.has(entity)
        ) {
            playerEntity = entity
            break
        }
    }

    if (!playerEntity) {
        return
    }

    const playerPos = positionComponents.get(playerEntity)
    const playerShape = compoundShapeComponents.get(playerEntity)
    if (!playerPos || !playerShape) {
        return
    }

    let hasAnyCollision = false

    for (const [entity, otherShape] of compoundShapeComponents.entries()) {
        if (entity === playerEntity) {
            continue
        }

        const otherPos = positionComponents.get(entity)
        if (!otherPos) {
            continue
        }

        // Bounding Box and compound shape overlap calculation matching spatial + geometry offsets
        if (
            detectCompoundCollision(
                playerPos.x,
                playerPos.y,
                playerShape.width,
                playerShape.height,
                otherPos,
                otherShape
            )
        ) {
            // Register the collision maps safely for evaluation layers
            collisionComponents.set(playerEntity, {
                collidedWith: entity,
            })
            collisionComponents.set(entity, {
                collidedWith: playerEntity,
            })

            hasAnyCollision = true
        }
        if (hasAnyCollision) {
            break
        }
    }
}

// ==========================================
// RENDERING SYSTEM
// ==========================================

export function shapeRenderSystem(context: CanvasRenderingContext2D) {
    for (const [entity, compoundShape] of compoundShapeComponents.entries()) {
        const pos = positionComponents.get(entity)
        if (!pos) {
            continue
        }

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
            if (entity === config.heroId) {
                context.fillStyle = 'peru'
                context.fillRect(
                    pos.x + shape.relX,
                    pos.y + shape.relY,
                    shape.width,
                    shape.height
                )
            } else {
                if (shape.type === 'movable') {
                    context.fillStyle = 'rgba(0, 255, 255, 0.5)'
                    context.fillRect(
                        pos.x + shape.relX,
                        pos.y + shape.relY,
                        shape.width,
                        shape.height
                    )
                } else {
                    context.fillStyle = 'rgba(0, 0, 255, 0.5)'
                    context.fillRect(
                        pos.x + shape.relX,
                        pos.y + shape.relY,
                        shape.width,
                        shape.height
                    )
                }
            }

            if (isColliding) {
                context.fillStyle = 'rgba(255, 0, 0, 0.4)'
                context.fillRect(
                    pos.x + shape.relX,
                    pos.y + shape.relY,
                    shape.width,
                    shape.height
                )
            }
        }
    }
}
