import { config } from './config'
import { initShapeComponents } from './data'
import { keysPressed } from './keyboard'
import type {
    CollisionData,
    Grid,
    Id,
    MovableCompoundShape,
    Position,
    StaticCompoundShape,
} from './types'

// Tags (used to query specific entity types)
export const playerTags = new Set<Id>([config.heroId])

// ==========================================
// 1. COMPONENT STORAGE (Parallel Map System)
// ==========================================
export const positionComponents = new Map<Id, Position>()
export const compoundShapeComponents = new Map<
    Id,
    StaticCompoundShape | MovableCompoundShape
>()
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
                const compoundShape = compoundShapeComponents.get(entity)
                if (compoundShape) {
                    const nextX = nextGridX * config.gridSize
                    const nextY = nextGridY * config.gridSize
                    const dx = nextGridX - grid.gridX
                    const dy = nextGridY - grid.gridY

                    const playerNextPos = { x: nextX, y: nextY }
                    const pushedMovableItems = new Map<
                        Id,
                        { targetGridX: number; targetGridY: number }
                    >()

                    for (const [
                        nextId,
                        nextCompoundShape,
                    ] of compoundShapeComponents.entries()) {
                        if (nextId === entity) {
                            continue
                        }

                        const position = positionComponents.get(nextId)
                        if (!position) {
                            continue
                        }

                        // Check collision of player at next position with the obstacle
                        const hasCollision = detectTwoCompoundCollision(
                            playerNextPos,
                            compoundShape,
                            position,
                            nextCompoundShape
                        )

                        if (hasCollision) {
                            if (nextCompoundShape.type !== 'movable') {
                                isBlocked = true
                                break
                            }

                            // Try to push the movable item
                            let movableGrid = gridComponents.get(nextId)
                            if (!movableGrid) {
                                const gridX = Math.round(
                                    position.x / config.gridSize
                                )
                                const gridY = Math.round(
                                    position.y / config.gridSize
                                )
                                movableGrid = {
                                    gridX,
                                    gridY,
                                    targetGridX: gridX,
                                    targetGridY: gridY,
                                    isMoving: false,
                                    speed: grid.speed,
                                }
                                gridComponents.set(nextId, movableGrid)
                            }

                            const targetMovableGridX = movableGrid.gridX + dx
                            const targetMovableGridY = movableGrid.gridY + dy

                            // Check out of bounds for the movable item
                            if (
                                targetMovableGridX < 0 ||
                                targetMovableGridX >=
                                    config.canvasWidth / config.gridSize ||
                                targetMovableGridY < 0 ||
                                targetMovableGridY >=
                                    config.canvasHeight / config.gridSize
                            ) {
                                isBlocked = true
                                break
                            }

                            // Check collision of movable item at its next position with other obstacles
                            let isMovableBlocked = false
                            const movableNextPos = {
                                x: targetMovableGridX * config.gridSize,
                                y: targetMovableGridY * config.gridSize,
                            }

                            for (const [
                                otherId,
                                otherCompoundShape,
                            ] of compoundShapeComponents.entries()) {
                                if (otherId === nextId || otherId === entity) {
                                    continue
                                }

                                const otherPos = positionComponents.get(otherId)
                                if (!otherPos) {
                                    continue
                                }

                                if (
                                    detectTwoCompoundCollision(
                                        movableNextPos,
                                        nextCompoundShape,
                                        otherPos,
                                        otherCompoundShape
                                    )
                                ) {
                                    isMovableBlocked = true
                                    break
                                }
                            }

                            if (isMovableBlocked) {
                                isBlocked = true
                                break
                            } else {
                                pushedMovableItems.set(nextId, {
                                    targetGridX: targetMovableGridX,
                                    targetGridY: targetMovableGridY,
                                })
                            }
                        }
                    }

                    if (!isBlocked) {
                        grid.targetGridX = nextGridX
                        grid.targetGridY = nextGridY
                        grid.isMoving = true

                        // Apply movement to all successfully pushed movable items
                        for (const [
                            movableId,
                            targetGrid,
                        ] of pushedMovableItems.entries()) {
                            const mGrid = gridComponents.get(movableId)!
                            mGrid.targetGridX = targetGrid.targetGridX
                            mGrid.targetGridY = targetGrid.targetGridY
                            mGrid.isMoving = true
                        }
                    }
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
    compoundShape: StaticCompoundShape | MovableCompoundShape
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

export function detectTwoCompoundCollision(
    posA: Position,
    shapeA: StaticCompoundShape | MovableCompoundShape,
    posB: Position,
    shapeB: StaticCompoundShape | MovableCompoundShape
): boolean {
    const outerOverlap = detectAABBOverlap(
        posA.x,
        posA.y,
        shapeA.width,
        shapeA.height,
        posB.x,
        posB.y,
        shapeB.width,
        shapeB.height
    )

    if (!outerOverlap) {
        return false
    }

    for (const innerA of shapeA.shapes) {
        for (const innerB of shapeB.shapes) {
            const innerOverlap = detectAABBOverlap(
                posA.x + innerA.relX,
                posA.y + innerA.relY,
                innerA.width,
                innerA.height,
                posB.x + innerB.relX,
                posB.y + innerB.relY,
                innerB.width,
                innerB.height
            )
            if (innerOverlap) {
                return true
            }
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
                if (compoundShape.type === 'movable') {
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
