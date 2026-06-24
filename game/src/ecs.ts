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

function isWithinBounds(
    gridX: number,
    gridY: number,
    width: number,
    height: number
): boolean {
    const x = gridX * config.gridSize
    const y = gridY * config.gridSize
    return (
        x >= 0 &&
        x + width <= config.canvasWidth &&
        y >= 0 &&
        y + height <= config.canvasHeight
    )
}

function getOrCreateGridComponent(entity: Id, defaultSpeed: number): Grid {
    let grid = gridComponents.get(entity)
    if (!grid) {
        const pos = positionComponents.get(entity)
        const gridX = pos ? Math.round(pos.x / config.gridSize) : 0
        const gridY = pos ? Math.round(pos.y / config.gridSize) : 0
        grid = {
            gridX,
            gridY,
            targetGridX: gridX,
            targetGridY: gridY,
            isMoving: false,
            speed: defaultSpeed,
        }
        gridComponents.set(entity, grid)
    }
    return grid
}

function canPushMovableItem(
    movableId: Id,
    dx: number,
    dy: number,
    playerEntity: Id,
    defaultSpeed: number
): { success: boolean; targetGridX: number; targetGridY: number } {
    const movableShape = compoundShapeComponents.get(movableId)
    if (!movableShape) {
        return { success: false, targetGridX: 0, targetGridY: 0 }
    }

    const movableGrid = getOrCreateGridComponent(movableId, defaultSpeed)
    const targetGridX = movableGrid.gridX + dx
    const targetGridY = movableGrid.gridY + dy

    // 1. Boundary check using the width and height of the compound shape
    if (
        !isWithinBounds(
            targetGridX,
            targetGridY,
            movableShape.width,
            movableShape.height
        )
    ) {
        return { success: false, targetGridX: 0, targetGridY: 0 }
    }

    // 2. Obstacle collision check
    const nextPos = {
        x: targetGridX * config.gridSize,
        y: targetGridY * config.gridSize,
    }

    for (const [otherId, otherShape] of compoundShapeComponents.entries()) {
        if (otherId === movableId || otherId === playerEntity) {
            continue
        }

        const otherPos = positionComponents.get(otherId)
        if (!otherPos) {
            continue
        }

        if (
            detectTwoCompoundCollision(
                nextPos,
                movableShape,
                otherPos,
                otherShape
            )
        ) {
            return { success: false, targetGridX: 0, targetGridY: 0 }
        }
    }

    return { success: true, targetGridX, targetGridY }
}

function evaluateMovement(
    entity: Id,
    grid: Grid,
    nextGridX: number,
    nextGridY: number
): {
    isBlocked: boolean
    pushedItems: Map<Id, { targetGridX: number; targetGridY: number }>
} {
    const pushedItems = new Map<
        Id,
        { targetGridX: number; targetGridY: number }
    >()
    const playerShape = compoundShapeComponents.get(entity)
    if (!playerShape) {
        return { isBlocked: true, pushedItems }
    }

    const playerNextPos = {
        x: nextGridX * config.gridSize,
        y: nextGridY * config.gridSize,
    }
    const dx = nextGridX - grid.gridX
    const dy = nextGridY - grid.gridY

    for (const [nextId, nextShape] of compoundShapeComponents.entries()) {
        if (nextId === entity) {
            continue
        }

        const position = positionComponents.get(nextId)
        if (!position) {
            continue
        }

        const hasCollision = detectTwoCompoundCollision(
            playerNextPos,
            playerShape,
            position,
            nextShape
        )

        if (hasCollision) {
            if (nextShape.type !== 'movable') {
                return { isBlocked: true, pushedItems }
            }

            const pushResult = canPushMovableItem(
                nextId,
                dx,
                dy,
                entity,
                grid.speed
            )
            if (!pushResult.success) {
                return { isBlocked: true, pushedItems }
            }

            pushedItems.set(nextId, {
                targetGridX: pushResult.targetGridX,
                targetGridY: pushResult.targetGridY,
            })
        }
    }

    return { isBlocked: false, pushedItems }
}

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

        // Only handle valid shifts that are within canvas bounds
        const playerShape = compoundShapeComponents.get(entity)
        if (
            playerShape &&
            (nextGridX !== grid.gridX || nextGridY !== grid.gridY) &&
            isWithinBounds(
                nextGridX,
                nextGridY,
                playerShape.width,
                playerShape.height
            )
        ) {
            const { isBlocked, pushedItems } = evaluateMovement(
                entity,
                grid,
                nextGridX,
                nextGridY
            )

            if (!isBlocked) {
                grid.targetGridX = nextGridX
                grid.targetGridY = nextGridY
                grid.isMoving = true

                // Move all pushed blocks in lockstep
                for (const [movableId, targetGrid] of pushedItems.entries()) {
                    const mGrid = gridComponents.get(movableId)!
                    mGrid.targetGridX = targetGrid.targetGridX
                    mGrid.targetGridY = targetGrid.targetGridY
                    mGrid.isMoving = true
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
