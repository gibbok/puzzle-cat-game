import { config } from './config'
import { levels } from './data'
import { keysPressed } from './keyboard'
import type {
    CollisionData,
    GameStatus,
    Grid,
    Id,
    SpatialComponent,
} from './types'

// Tags (used to query specific entity types)
export const playerTags = new Set<Id>([config.heroId])

// ==========================================
// 1. COMPONENT STORAGE (Unified Spatial Map System)
// ==========================================
export const spatialComponents = new Map<Id, SpatialComponent>()
export const collisionComponents = new Map<Id, CollisionData>()
export const gameStateComponents = new Map<Id, GameStatus>()

// Grid components handling destination and locking logic
export const gridComponents = new Map<Id, Grid>()

// Initialize your basic shapes map data
levels.level1()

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
        const spatial = spatialComponents.get(entity)
        const gridX = spatial ? Math.round(spatial.x / config.gridSize) : 0
        const gridY = spatial ? Math.round(spatial.y / config.gridSize) : 0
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
    const movableSpatial = spatialComponents.get(movableId)
    if (!movableSpatial) {
        return {
            success: false,
            targetGridX: 0,
            targetGridY: 0,
        }
    }

    const movableGrid = getOrCreateGridComponent(movableId, defaultSpeed)
    const targetGridX = movableGrid.gridX + dx
    const targetGridY = movableGrid.gridY + dy

    // 1. Boundary check using the width and height of the compound shape
    if (
        !isWithinBounds(
            targetGridX,
            targetGridY,
            movableSpatial.width,
            movableSpatial.height
        )
    ) {
        return {
            success: false,
            targetGridX: 0,
            targetGridY: 0,
        }
    }

    // 2. Obstacle collision check
    const nextPos = {
        x: targetGridX * config.gridSize,
        y: targetGridY * config.gridSize,
    }

    for (const [otherId, otherSpatial] of spatialComponents.entries()) {
        if (otherId === movableId || otherId === playerEntity) {
            continue
        }

        if (detectCollision(nextPos, movableSpatial, otherSpatial)) {
            return {
                success: false,
                targetGridX: 0,
                targetGridY: 0,
            }
        }
    }

    return {
        success: true,
        targetGridX,
        targetGridY,
    }
}

function evaluateMovement(
    entity: Id,
    grid: Grid,
    nextGridX: number,
    nextGridY: number
): {
    isTarget: boolean
    isBlocked: boolean
    isHole: boolean
    pushedItems: Map<Id, { targetGridX: number; targetGridY: number }>
} {
    const pushedItems = new Map<
        Id,
        { targetGridX: number; targetGridY: number }
    >()
    const playerSpatial = spatialComponents.get(entity)
    if (!playerSpatial) {
        return {
            isTarget: false,
            isBlocked: true,
            isHole: false,
            pushedItems,
        }
    }

    const playerNextPos = {
        x: nextGridX * config.gridSize,
        y: nextGridY * config.gridSize,
    }
    const dx = nextGridX - grid.gridX
    const dy = nextGridY - grid.gridY

    for (const [nextId, nextSpatial] of spatialComponents.entries()) {
        if (nextId === entity) {
            continue
        }

        const hasCollision = detectCollision(
            playerNextPos,
            playerSpatial,
            nextSpatial
        )

        if (hasCollision) {
            if (nextSpatial.type === 'static') {
                return {
                    isTarget: false,
                    isBlocked: true,
                    isHole: false,
                    pushedItems,
                }
            }
            if (nextSpatial.type === 'hole') {
                return {
                    isTarget: false,
                    isBlocked: true,
                    isHole: true,
                    pushedItems,
                }
            }
            if (nextSpatial.type === 'target') {
                return {
                    isTarget: true,
                    isBlocked: false,
                    isHole: false,
                    pushedItems,
                }
            }
            if (nextSpatial.type === 'movable') {
                const pushResult = canPushMovableItem(
                    nextId,
                    dx,
                    dy,
                    entity,
                    grid.speed
                )

                if (!pushResult.success) {
                    return {
                        isTarget: false,
                        isBlocked: true,
                        isHole: false,
                        pushedItems,
                    }
                }

                pushedItems.set(nextId, {
                    targetGridX: pushResult.targetGridX,
                    targetGridY: pushResult.targetGridY,
                })
            }
        }
    }

    return {
        isTarget: false,
        isBlocked: false,
        isHole: false,
        pushedItems,
    }
}

export function gridInputSystem() {
    for (const entity of playerTags) {
        const gameState = gameStateComponents.get(config.gameStateId)
        const playerSpatial = spatialComponents.get(entity)
        if (!gameState || !playerSpatial) {
            continue
        }
        const grid = gridComponents.get(entity)
        if (!grid || grid.isMoving) {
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
        if (
            (nextGridX !== grid.gridX || nextGridY !== grid.gridY) &&
            isWithinBounds(
                nextGridX,
                nextGridY,
                playerSpatial.width,
                playerSpatial.height
            )
        ) {
            const { isTarget, isBlocked, isHole, pushedItems } =
                evaluateMovement(entity, grid, nextGridX, nextGridY)

            if (isTarget) {
                gameState.collectedTarget++
            }

            // if (isTarget) {
            //     if (gameState.level > gameState.finalLevel) {
            //         console.log('player win game!!')
            //         gameState.status = 'win'
            //     }
            //     if (gameState.collectedTarget < gameState.totalTarget) {
            //         gameState.collectedTarget++
            //     }
            //     if (gameState.collectedTarget === gameState.totalTarget) {
            //         console.log('player win level!!')
            //         gameState.level++
            //         const propsName = `level${gameState.level}`

            //         if (propsName in levels) {
            //             levels[propsName]()
            //         }
            //     }
            // }

            if (isHole) {
                grid.targetGridX = nextGridX
                grid.targetGridY = nextGridY
                grid.isMoving = true

                if (gameState) {
                    gameState.status = 'end'
                }
            } else if (!isBlocked) {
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

        const spatial = spatialComponents.get(entity)
        if (!spatial) {
            continue
        }

        // Convert grid coordinate values directly to true screen pixels
        const targetPixelX = grid.targetGridX * config.gridSize
        const targetPixelY = grid.targetGridY * config.gridSize

        // Smoothly slide visual positions across the frame rate window
        if (spatial.x < targetPixelX) {
            spatial.x += grid.speed
        }
        if (spatial.x > targetPixelX) {
            spatial.x -= grid.speed
        }
        if (spatial.y < targetPixelY) {
            spatial.y += grid.speed
        }
        if (spatial.y > targetPixelY) {
            spatial.y -= grid.speed
        }

        // Snapping and lock resolution once alignment completes
        if (spatial.x === targetPixelX && spatial.y === targetPixelY) {
            grid.gridX = grid.targetGridX
            grid.gridY = grid.targetGridY
            grid.isMoving = false
        }
    }
}

export function gameStateSystem() {
    for (const [entity, gameState] of gameStateComponents.entries()) {
        if (entity !== config.gameStateId) {
            continue
        }
        if (gameState.status === 'end' && keysPressed.Space) {
            gameState.status = 'play'
            levels.level1()
        }

        if (gameState.status === 'win' && keysPressed.Space) {
            gameState.status = 'play'
            levels.level1()
        }
        if (gameState.collectedTarget === gameState.totalTarget) {
            const levelNumber = gameState.level + 1
            const key = `level${levelNumber}`
            if (key in levels) {
                levels[key]()
            } else {
                gameState.status = 'win'
            }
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

export function detectCollision(
    posA: { x: number; y: number },
    shapeA: SpatialComponent,
    shapeB: SpatialComponent
): boolean {
    const outerOverlap = detectAABBOverlap(
        posA.x,
        posA.y,
        shapeA.width,
        shapeA.height,
        shapeB.x,
        shapeB.y,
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
                shapeB.x + innerB.relX,
                shapeB.y + innerB.relY,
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
        if (spatialComponents.has(entity)) {
            playerEntity = entity
            break
        }
    }

    if (!playerEntity) {
        return
    }

    const playerSpatial = spatialComponents.get(playerEntity)
    if (!playerSpatial) {
        return
    }

    for (const [entity, otherSpatial] of spatialComponents.entries()) {
        if (entity === playerEntity) {
            continue
        }

        // Bounding Box and compound shape overlap calculation matching spatial + geometry offsets
        if (detectCollision(playerSpatial, playerSpatial, otherSpatial)) {
            // Register the collision maps safely for evaluation layers
            collisionComponents.set(playerEntity, {
                collidedWith: entity,
            })
            collisionComponents.set(entity, {
                collidedWith: playerEntity,
            })

            break
        }
    }
}

// ==========================================
// RENDERING SYSTEM
// ==========================================

export function shapeRenderSystem(context: CanvasRenderingContext2D) {
    for (const [entity, spatial] of spatialComponents.entries()) {
        const isColliding = collisionComponents.has(entity)

        context.strokeStyle = 'green'
        context.strokeRect(spatial.x, spatial.y, spatial.width, spatial.height)

        const shapes = spatial.shapes
        for (const shape of shapes) {
            if (entity === config.heroId) {
                context.fillStyle = 'peru'
                context.fillRect(
                    spatial.x + shape.relX,
                    spatial.y + shape.relY,
                    shape.width,
                    shape.height
                )
            } else {
                if (spatial.type === 'movable') {
                    context.fillStyle = 'rgba(0, 255, 255, 0.5)'
                    context.fillRect(
                        spatial.x + shape.relX,
                        spatial.y + shape.relY,
                        shape.width,
                        shape.height
                    )
                } else if (spatial.type === 'hole') {
                    context.fillStyle = 'rgba(255, 255, 255, 0.5)'
                    context.fillRect(
                        spatial.x + shape.relX,
                        spatial.y + shape.relY,
                        shape.width,
                        shape.height
                    )
                } else if (spatial.type === 'static') {
                    context.fillStyle = 'rgba(0, 0, 255, 0.5)'
                    context.fillRect(
                        spatial.x + shape.relX,
                        spatial.y + shape.relY,
                        shape.width,
                        shape.height
                    )
                } else if (spatial.type === 'target') {
                    context.fillStyle = 'yellow'
                    context.fillRect(
                        spatial.x + shape.relX,
                        spatial.y + shape.relY,
                        shape.width,
                        shape.height
                    )
                }
            }

            if (isColliding) {
                context.fillStyle = 'rgba(255, 0, 0, 0.4)'
                context.fillRect(
                    spatial.x + shape.relX,
                    spatial.y + shape.relY,
                    shape.width,
                    shape.height
                )
            }
        }
    }
}

export function gameStateRenderSystem(context: CanvasRenderingContext2D) {
    for (const [entity, gameState] of gameStateComponents.entries()) {
        if (entity !== config.gameStateId) {
            continue
        }
        if (gameState.status === 'end') {
            context.clearRect(0, 0, config.canvasWidth, config.canvasHeight)
            context.fillStyle = '#000000'
            context.fillRect(0, 0, config.canvasWidth, config.canvasHeight)

            context.textAlign = 'center'
            const centerX = config.canvasWidth / 2
            // Line 1: Game Over
            context.fillStyle = '#ffffff'
            context.font = '48px serif'
            context.fillText('Game Over', centerX, 200)
            // Line 2: Press to Restart
            context.fillStyle = '#aaaaaa'
            context.font = '24px serif'
            context.fillText('Press Spacebar to Re-start', centerX, 260)
        }

        if (gameState.status === 'win') {
            context.clearRect(0, 0, config.canvasWidth, config.canvasHeight)
            context.fillStyle = '#000000'
            context.fillRect(0, 0, config.canvasWidth, config.canvasHeight)

            context.textAlign = 'center'
            const centerX = config.canvasWidth / 2
            // Line 1: Game Over
            context.fillStyle = '#ffffff'
            context.font = '48px serif'
            context.fillText('You win the game!!!', centerX, 200)
            // Line 2: Press to Restart
            context.fillStyle = '#aaaaaa'
            context.font = '24px serif'
            context.fillText('Press Spacebar to Re-start', centerX, 260)
        }
    }
}
