import { config } from './config'
import { levels } from './levels/levels'
import { keysPressed } from './keyboard'
import type {
    CollisionInfo,
    GameStatus,
    Grid,
    Id,
    Rotation,
    RotationAnimation,
    SpatialComponent,
    Transition,
} from './types'
import { loadedAssets } from './assets'

export function setGameStateComponentOnSpash() {
    gameStateComponents.set(config.gameStateId, {
        status: 'splash',
        totalTarget: 0,
        collectedTarget: 0,
        level: 0,
        totalAssetsLoaded: 0,
        totalAssetsToBeLoaded: 0,
    })
}

export function setGameStateComponentOnLoading() {
    gameStateComponents.set(config.gameStateId, {
        status: 'loading',
        totalTarget: 0,
        collectedTarget: 0,
        level: 0,
        totalAssetsLoaded: 0,
        totalAssetsToBeLoaded: 0,
    })
}

export function clearComponents() {
    spatialComponents.clear()
    gridComponents.clear()
    gameStateComponents.clear()
    rotationComponents.clear()
    rotationAnimationComponents.clear()
}

// Tags used by systems to query specific entity groups.
export const playerTags = new Set<Id>([config.heroId])

// ==========================================
// 1. COMPONENT STORAGE (Unified Spatial Map System)
// ==========================================
export const spatialComponents = new Map<Id, SpatialComponent>()
export const collisionComponents = new Map<Id, CollisionInfo>()
export const gameStateComponents = new Map<Id, GameStatus>()
export const transitionComponents = new Map<Id, Transition>()
export const rotationComponents = new Map<Id, Rotation>()
export const rotationAnimationComponents = new Map<Id, RotationAnimation>()

// Grid components track tile positions plus in-flight movement targets.
export const gridComponents = new Map<Id, Grid>()

// Load the first level after component stores exist.
// levels.level1()

function hasActiveTransition(): boolean {
    for (const transition of transitionComponents.values()) {
        if (transition.type === 'fade-in') {
            return true
        }
    }

    return false
}

function startFadeInTransition() {
    transitionComponents.set(config.transitionId, {
        type: 'fade-in',
        alpha: 1,
        speed: config.levelFadeSpeed,
    })
}

function loadLevelWithFade(levelLoader: () => void) {
    levelLoader()
    startFadeInTransition()
}

type GridCell = {
    gridX: number
    gridY: number
}

type Point = {
    x: number
    y: number
}

function getRotatableLCells(rotation: Rotation): GridCell[] {
    const cells: GridCell[] = [
        {
            gridX: rotation.pivotGridX,
            gridY: rotation.pivotGridY,
        },
    ]

    const armDirections = {
        0: [
            { gridX: 1, gridY: 0 },
            { gridX: 0, gridY: 1 },
        ],
        1: [
            { gridX: 0, gridY: 1 },
            { gridX: -1, gridY: 0 },
        ],
        2: [
            { gridX: -1, gridY: 0 },
            { gridX: 0, gridY: -1 },
        ],
        3: [
            { gridX: 0, gridY: -1 },
            { gridX: 1, gridY: 0 },
        ],
    }[rotation.orientation]

    for (const direction of armDirections) {
        for (let distance = 1; distance < rotation.armLength; distance++) {
            cells.push({
                gridX: rotation.pivotGridX + direction.gridX * distance,
                gridY: rotation.pivotGridY + direction.gridY * distance,
            })
        }
    }

    return cells
}

function createSpatialFromCells(cells: GridCell[]): SpatialComponent {
    const minGridX = Math.min(...cells.map((cell) => cell.gridX))
    const maxGridX = Math.max(...cells.map((cell) => cell.gridX))
    const minGridY = Math.min(...cells.map((cell) => cell.gridY))
    const maxGridY = Math.max(...cells.map((cell) => cell.gridY))

    return {
        x: minGridX * config.gridSize,
        y: minGridY * config.gridSize,
        type: 'movable',
        width: (maxGridX - minGridX + 1) * config.gridSize,
        height: (maxGridY - minGridY + 1) * config.gridSize,
        shapes: cells.map((cell) => ({
            relX: (cell.gridX - minGridX) * config.gridSize,
            relY: (cell.gridY - minGridY) * config.gridSize,
            width: config.gridSize,
            height: config.gridSize,
        })),
    }
}

function getRotatableLCellCenters(rotation: Rotation): Point[] {
    return getRotatableLCells(rotation).map((cell) => ({
        x: cell.gridX * config.gridSize + config.gridSize / 2,
        y: cell.gridY * config.gridSize + config.gridSize / 2,
    }))
}

export function syncRotatableLSpatial(entity: Id) {
    const rotation = rotationComponents.get(entity)

    if (!rotation) {
        return
    }

    spatialComponents.set(
        entity,
        createSpatialFromCells(getRotatableLCells(rotation))
    )
}

function getRotationDirection(
    rotation: Rotation,
    contactGridX: number,
    contactGridY: number,
    deltaGridX: number,
    deltaGridY: number
): -1 | 1 | null {
    const relativeGridX = contactGridX - rotation.pivotGridX
    const relativeGridY = contactGridY - rotation.pivotGridY

    if (relativeGridX === 0 && relativeGridY === 0) {
        return null
    }

    const isHorizontalArm = relativeGridY === 0
    const isVerticalArm = relativeGridX === 0
    const isTangentPush =
        (isHorizontalArm && deltaGridY !== 0) ||
        (isVerticalArm && deltaGridX !== 0)

    if (!isTangentPush) {
        return null
    }

    if (isHorizontalArm) {
        if (deltaGridY > 0) {
            return relativeGridX > 0 ? 1 : -1
        }

        return relativeGridX > 0 ? -1 : 1
    }

    if (deltaGridX > 0) {
        return relativeGridY < 0 ? 1 : -1
    }

    return relativeGridY < 0 ? -1 : 1
}

function isWithinCanvas(spatial: SpatialComponent): boolean {
    return (
        spatial.x >= 0 &&
        spatial.x + spatial.width <= config.canvasWidth &&
        spatial.y >= 0 &&
        spatial.y + spatial.height <= config.canvasHeight
    )
}

function canPlaceSpatial(
    entity: Id,
    playerEntity: Id,
    proposedSpatial: SpatialComponent
): boolean {
    if (!isWithinCanvas(proposedSpatial)) {
        return false
    }

    for (const [otherId, otherSpatial] of spatialComponents.entries()) {
        if (otherId === entity || otherId === playerEntity) {
            continue
        }

        if (
            detectCollision(
                { x: proposedSpatial.x, y: proposedSpatial.y },
                proposedSpatial,
                otherSpatial
            )
        ) {
            return false
        }
    }

    return true
}

function tryRotateMovableItem(
    entity: Id,
    playerEntity: Id,
    contactGridX: number,
    contactGridY: number,
    deltaGridX: number,
    deltaGridY: number
): boolean {
    const rotation = rotationComponents.get(entity)

    if (!rotation) {
        return false
    }

    const rotationDirection = getRotationDirection(
        rotation,
        contactGridX,
        contactGridY,
        deltaGridX,
        deltaGridY
    )

    if (!rotationDirection) {
        return false
    }

    const nextOrientation = ((rotation.orientation + rotationDirection + 4) %
        4) as Rotation['orientation']

    const nextRotation: Rotation = {
        ...rotation,
        orientation: nextOrientation,
    }

    const nextSpatial = createSpatialFromCells(getRotatableLCells(nextRotation))

    if (!canPlaceSpatial(entity, playerEntity, nextSpatial)) {
        return false
    }

    if (
        !tryMoveHeroOffRotatingL(
            playerEntity,
            rotation,
            rotationDirection,
            deltaGridX,
            deltaGridY,
            entity
        )
    ) {
        return false
    }

    rotationAnimationComponents.set(entity, {
        fromOrientation: rotation.orientation,
        toOrientation: nextOrientation,
        direction: rotationDirection,
        progress: 0,
        speed: config.rotationAnimationSpeed,
    })

    rotation.orientation = nextOrientation
    spatialComponents.set(entity, nextSpatial)

    return true
}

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
    deltaGridX: number,
    deltaGridY: number,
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
    const targetGridX = movableGrid.gridX + deltaGridX
    const targetGridY = movableGrid.gridY + deltaGridY

    // The movable's full bounding box must stay inside the canvas.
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

    const targetPixelPosition = {
        x: targetGridX * config.gridSize,
        y: targetGridY * config.gridSize,
    }

    for (const [otherId, otherSpatial] of spatialComponents.entries()) {
        if (otherId === movableId || otherId === playerEntity) {
            continue
        }

        if (
            detectCollision(targetPixelPosition, movableSpatial, otherSpatial)
        ) {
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
    collectedTargetId: string | null
    isBlocked: boolean
    enteredHole: boolean
    pushedMovables: Map<Id, { targetGridX: number; targetGridY: number }>
} {
    const pushedMovables = new Map<
        Id,
        { targetGridX: number; targetGridY: number }
    >()
    const playerSpatial = spatialComponents.get(entity)

    if (!playerSpatial) {
        return {
            collectedTargetId: null,
            isBlocked: true,
            enteredHole: false,
            pushedMovables,
        }
    }

    const playerNextPos = {
        x: nextGridX * config.gridSize,
        y: nextGridY * config.gridSize,
    }
    const deltaGridX = nextGridX - grid.gridX
    const deltaGridY = nextGridY - grid.gridY

    for (const [otherEntityId, otherSpatial] of spatialComponents.entries()) {
        if (otherEntityId === entity) {
            continue
        }

        const hasCollision = detectCollision(
            playerNextPos,
            playerSpatial,
            otherSpatial
        )

        if (hasCollision) {
            if (otherSpatial.type === 'static') {
                return {
                    collectedTargetId: null,
                    isBlocked: true,
                    enteredHole: false,
                    pushedMovables,
                }
            }
            if (otherSpatial.type === 'hole') {
                return {
                    collectedTargetId: null,
                    isBlocked: true,
                    enteredHole: true,
                    pushedMovables,
                }
            }
            if (otherSpatial.type === 'target') {
                return {
                    collectedTargetId: otherEntityId,
                    isBlocked: false,
                    enteredHole: false,
                    pushedMovables,
                }
            }
            if (otherSpatial.type === 'movable') {
                if (rotationComponents.has(otherEntityId)) {
                    const rotated = tryRotateMovableItem(
                        otherEntityId,
                        entity,
                        nextGridX,
                        nextGridY,
                        deltaGridX,
                        deltaGridY
                    )

                    if (rotated) {
                        continue
                    }

                    return {
                        collectedTargetId: null,
                        isBlocked: true,
                        enteredHole: false,
                        pushedMovables,
                    }
                }

                const pushResult = canPushMovableItem(
                    otherEntityId,
                    deltaGridX,
                    deltaGridY,
                    entity,
                    grid.speed
                )

                if (!pushResult.success) {
                    return {
                        collectedTargetId: null,
                        isBlocked: true,
                        enteredHole: false,
                        pushedMovables,
                    }
                }

                pushedMovables.set(otherEntityId, {
                    targetGridX: pushResult.targetGridX,
                    targetGridY: pushResult.targetGridY,
                })
            }
        }
    }

    return {
        collectedTargetId: null,
        isBlocked: false,
        enteredHole: false,
        pushedMovables,
    }
}

export function gridInputSystem() {
    if (hasActiveTransition()) {
        return
    }

    for (const entity of playerTags) {
        const gameState = gameStateComponents.get(config.gameStateId)
        const playerSpatial = spatialComponents.get(entity)
        const grid = gridComponents.get(entity)

        if (!gameState || !playerSpatial || !grid || grid.isMoving) {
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
            const {
                collectedTargetId,
                isBlocked,
                enteredHole,
                pushedMovables,
            } = evaluateMovement(entity, grid, nextGridX, nextGridY)

            if (collectedTargetId) {
                gameState.collectedTarget++
                spatialComponents.delete(collectedTargetId)
            }

            if (enteredHole) {
                grid.targetGridX = nextGridX
                grid.targetGridY = nextGridY
                grid.isMoving = true

                if (gameState) {
                    gameState.status = 'end'
                    startFadeInTransition()
                }
            } else if (!isBlocked) {
                grid.targetGridX = nextGridX
                grid.targetGridY = nextGridY
                grid.isMoving = true

                // Move all pushed blocks in lockstep
                for (const [
                    movableId,
                    targetGrid,
                ] of pushedMovables.entries()) {
                    const movableGrid = gridComponents.get(movableId)!
                    movableGrid.targetGridX = targetGrid.targetGridX
                    movableGrid.targetGridY = targetGrid.targetGridY
                    movableGrid.isMoving = true
                }
            }
        }
    }
}

export function gridMovementSystem() {
    for (const [entity, grid] of gridComponents.entries()) {
        const spatial = spatialComponents.get(entity)

        if (!spatial || !grid.isMoving) {
            continue
        }

        // Convert grid coordinates to the pixel position that movement eases toward.
        const targetPixelX = grid.targetGridX * config.gridSize
        const targetPixelY = grid.targetGridY * config.gridSize

        // Move towards the target without overshooting
        if (spatial.x < targetPixelX) {
            spatial.x = Math.min(spatial.x + grid.speed, targetPixelX)
        } else if (spatial.x > targetPixelX) {
            spatial.x = Math.max(spatial.x - grid.speed, targetPixelX)
        }

        if (spatial.y < targetPixelY) {
            spatial.y = Math.min(spatial.y + grid.speed, targetPixelY)
        } else if (spatial.y > targetPixelY) {
            spatial.y = Math.max(spatial.y - grid.speed, targetPixelY)
        }

        // Snap exactly to the grid when movement completes to avoid drift.
        if (spatial.x === targetPixelX && spatial.y === targetPixelY) {
            spatial.x = targetPixelX
            spatial.y = targetPixelY

            grid.gridX = grid.targetGridX
            grid.gridY = grid.targetGridY
            grid.isMoving = false
        }
    }
}

export function rotationAnimationSystem() {
    for (const [entity, animation] of rotationAnimationComponents.entries()) {
        animation.progress = Math.min(1, animation.progress + animation.speed)

        if (animation.progress >= 1) {
            rotationAnimationComponents.delete(entity)
        }
    }
}

export function gameStateSystem() {
    for (const [entity, gameState] of gameStateComponents.entries()) {
        if (entity !== config.gameStateId) {
            continue
        }

        if (gameState.status === 'splash' && keysPressed.Space) {
            const currentLevelKey = `level${1}`
            if (currentLevelKey in levels) {
                loadLevelWithFade(levels[currentLevelKey])
            }
            break
        }

        if (gameState.status === 'play' && keysPressed.KeyR) {
            const currentLevelKey = `level${gameState.level}`
            if (currentLevelKey in levels) {
                loadLevelWithFade(levels[currentLevelKey])
            }
            break
        }

        if (gameState.status === 'end' && keysPressed.Space) {
            gameState.status = 'play'
            loadLevelWithFade(levels.level1)
            break
        }

        if (gameState.status === 'win' && keysPressed.Space) {
            gameState.status = 'play'
            loadLevelWithFade(levels.level1)
            break
        }

        if (
            gameState.status === 'play' &&
            gameState.collectedTarget === gameState.totalTarget
        ) {
            const levelNumber = gameState.level + 1
            const nextLevelKey = `level${levelNumber}`
            if (nextLevelKey in levels) {
                loadLevelWithFade(levels[nextLevelKey])
                break
            } else {
                gameState.status = 'win'
                startFadeInTransition()
            }
        }
    }
}

export function transitionSystem() {
    for (const [entity, transition] of transitionComponents.entries()) {
        if (transition.type !== 'fade-in') {
            continue
        }

        transition.alpha -= transition.speed

        if (transition.alpha <= 0) {
            transitionComponents.delete(entity)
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

    // Compound pieces use one broad bounding box and several inner rectangles.
    // Check the cheap outer box first, then confirm against the real shape parts.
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

// ==========================================
// RENDERING SYSTEM
// ==========================================

function fillShapePart(
    context: CanvasRenderingContext2D,
    spatial: SpatialComponent,
    shape: SpatialComponent['shapes'][number],
    fillStyle: string
) {
    context.fillStyle = fillStyle
    context.fillRect(
        spatial.x + shape.relX,
        spatial.y + shape.relY,
        shape.width,
        shape.height
    )
}

function renderAnimatedRotatableL(
    context: CanvasRenderingContext2D,
    entity: Id
): boolean {
    const rotation = rotationComponents.get(entity)
    const animation = rotationAnimationComponents.get(entity)

    if (!rotation || !animation) {
        return false
    }

    const pivotX = (rotation.pivotGridX + 0.5) * config.gridSize
    const pivotY = (rotation.pivotGridY + 0.5) * config.gridSize
    const angle = animation.direction * animation.progress * (Math.PI / 2)
    const cells = getRotatableLCells({
        ...rotation,
        orientation: animation.fromOrientation,
    })

    context.save()
    context.translate(pivotX, pivotY)
    context.rotate(angle)
    context.fillStyle = 'rgba(0, 255, 255, 0.5)'

    for (const cell of cells) {
        context.fillRect(
            cell.gridX * config.gridSize - pivotX,
            cell.gridY * config.gridSize - pivotY,
            config.gridSize,
            config.gridSize
        )
    }

    context.restore()

    return true
}

export function shapeRenderSystem(context: CanvasRenderingContext2D) {
    for (const [entity, spatial] of spatialComponents.entries()) {
        const isColliding = collisionComponents.has(entity)

        // Render bounding boxes.
        context.strokeStyle = 'green'
        context.strokeRect(spatial.x, spatial.y, spatial.width, spatial.height)

        if (renderAnimatedRotatableL(context, entity)) {
            continue
        }

        const shapes = spatial.shapes
        for (const shape of shapes) {
            if (entity === config.heroId) {
                fillShapePart(context, spatial, shape, 'peru')
            } else {
                if (spatial.type === 'movable') {
                    fillShapePart(
                        context,
                        spatial,
                        shape,
                        'rgba(0, 255, 255, 0.5)'
                    )
                }
                if (spatial.type === 'hole') {
                    fillShapePart(
                        context,
                        spatial,
                        shape,
                        'rgba(255, 255, 255, 0.5)'
                    )
                }
                if (spatial.type === 'static') {
                    fillShapePart(
                        context,
                        spatial,
                        shape,
                        'rgba(0, 0, 255, 0.5)'
                    )
                    // TEST just render something
                    // for each item in spatial render something
                    // debugger
                    for (const innerShape of spatial.shapes) {
                        const image = loadedAssets['spriteBlocks']
                        // calcualte how many tiles
                        const tilesX = innerShape.width / config.gridSize
                        const tilesY = innerShape.height / config.gridSize

                        debugger

                        // Nest the loops to cover the entire 2D grid area
                        for (let x = 0; x < tilesX; x++) {
                            for (let y = 0; y < tilesY; y++) {
                                // Calculate the exact screen positions for this specific tile
                                const drawX =
                                    spatial.x +
                                    innerShape.relX +
                                    x * config.gridSize
                                const drawY =
                                    spatial.y +
                                    innerShape.relY +
                                    y * config.gridSize

                                context.drawImage(
                                    image,
                                    384,
                                    668, // Source X, Y (from your sprite sheet)
                                    64,
                                    64, // Source Width, Height
                                    drawX, // Destination X
                                    drawY, // Destination Y
                                    32,
                                    32 // Destination Width, Height (Note: If this doesn't match config.gridSize, you might get gaps or overlaps!)
                                )
                            }
                        }
                        // for (let x = 0; x < tilesX; x++) {
                        //     context.drawImage(
                        //         image,
                        //         384,
                        //         668,
                        //         64,
                        //         64,
                        //         spatial.x +
                        //             innerShape.relX +
                        //             x * config.gridSize,
                        //         spatial.y,
                        //         32,
                        //         32
                        //     )
                        // }

                        // for (let y = 0; y < tilesY; y++) {
                        //     context.drawImage(
                        //         image,
                        //         384,
                        //         668,
                        //         64,
                        //         64,
                        //         spatial.x,
                        //         spatial.y +
                        //             innerShape.relY +
                        //             y * config.gridSize,
                        //         32,
                        //         32
                        //     )
                        // }
                    }
                }
                if (spatial.type === 'target') {
                    fillShapePart(context, spatial, shape, 'yellow')
                }
            }

            if (isColliding) {
                fillShapePart(context, spatial, shape, 'rgba(255, 0, 0, 0.4)')
            }
        }
    }
}

export function gameStateRenderSystem(context: CanvasRenderingContext2D) {
    for (const [entity, gameState] of gameStateComponents.entries()) {
        if (entity !== config.gameStateId) {
            continue
        }

        // Render Spash
        if (gameState.status === 'loading') {
            context.clearRect(0, 0, config.canvasWidth, config.canvasHeight)
            context.fillStyle = '#000000'
            context.fillRect(0, 0, config.canvasWidth, config.canvasHeight)

            context.textAlign = 'center'
            const centerX = config.canvasWidth / 2

            context.fillStyle = '#ffffff'
            context.font = '48px serif'
            context.fillText(
                `Loading ${gameState.totalAssetsLoaded} of ${gameState.totalAssetsToBeLoaded}`,
                centerX,
                200
            )

            context.fillStyle = '#aaaaaa'
            context.font = '24px serif'
            context.fillText('Please wait!!!', centerX, 260)
        }
        // Render Spash
        if (gameState.status === 'splash') {
            context.clearRect(0, 0, config.canvasWidth, config.canvasHeight)
            context.fillStyle = '#000000'
            context.fillRect(0, 0, config.canvasWidth, config.canvasHeight)

            context.textAlign = 'center'
            const centerX = config.canvasWidth / 2

            context.fillStyle = '#ffffff'
            context.font = '48px serif'
            context.fillText('Welcome!', centerX, 200)

            context.fillStyle = '#aaaaaa'
            context.font = '24px serif'
            context.fillText('Press Spacebar to start the game', centerX, 260)
        }
        // Render Game Over
        if (gameState.status === 'end') {
            context.clearRect(0, 0, config.canvasWidth, config.canvasHeight)
            context.fillStyle = '#000000'
            context.fillRect(0, 0, config.canvasWidth, config.canvasHeight)

            context.textAlign = 'center'
            const centerX = config.canvasWidth / 2

            context.fillStyle = '#ffffff'
            context.font = '48px serif'
            context.fillText('Game Over', centerX, 200)

            context.fillStyle = '#aaaaaa'
            context.font = '24px serif'
            context.fillText('Press Spacebar to Re-start', centerX, 260)
        }

        // Render Win Game
        if (gameState.status === 'win') {
            context.clearRect(0, 0, config.canvasWidth, config.canvasHeight)
            context.fillStyle = '#000000'
            context.fillRect(0, 0, config.canvasWidth, config.canvasHeight)

            context.textAlign = 'center'
            const centerX = config.canvasWidth / 2

            context.fillStyle = '#ffffff'
            context.font = '48px serif'
            context.fillText('You win the game!!!', centerX, 200)

            context.fillStyle = '#aaaaaa'
            context.font = '24px serif'
            context.fillText('Press Spacebar to Re-start', centerX, 260)
        }
    }
}

export function transitionRenderSystem(context: CanvasRenderingContext2D) {
    for (const transition of transitionComponents.values()) {
        if (transition.type !== 'fade-in') {
            continue
        }

        context.fillStyle = `rgba(0, 0, 0, ${Math.max(0, transition.alpha)})`
        context.fillRect(0, 0, config.canvasWidth, config.canvasHeight)
    }
}

function tryMoveHeroOffRotatingL(
    playerEntity: Id,
    rotation: Rotation,
    rotationDirection: -1 | 1,
    deltaGridX: number,
    deltaGridY: number,
    rotatingEntity: Id
): boolean {
    const heroGrid = gridComponents.get(playerEntity)
    const heroSpatial = spatialComponents.get(playerEntity)

    if (!heroGrid || !heroSpatial) {
        return false
    }

    const heroCenterX = heroGrid.gridX * config.gridSize + config.gridSize / 2
    const heroCenterY = heroGrid.gridY * config.gridSize + config.gridSize / 2

    const sourceCenters = getRotatableLCellCenters(rotation)

    const pivotX = (rotation.pivotGridX + 0.5) * config.gridSize
    const pivotY = (rotation.pivotGridY + 0.5) * config.gridSize

    let heroWillBeHit = false
    const sampleCount = 12

    for (let step = 0; step <= sampleCount; step++) {
        const progress = step / sampleCount
        const angle = rotationDirection * progress * (Math.PI / 2)

        for (const sourceCenter of sourceCenters) {
            const offsetX = sourceCenter.x - pivotX
            const offsetY = sourceCenter.y - pivotY

            const rotatedCenterX =
                pivotX + offsetX * Math.cos(angle) - offsetY * Math.sin(angle)

            const rotatedCenterY =
                pivotY + offsetX * Math.sin(angle) + offsetY * Math.cos(angle)

            const dx = Math.abs(rotatedCenterX - heroCenterX)
            const dy = Math.abs(rotatedCenterY - heroCenterY)

            if (dx < config.gridSize / 2 && dy < config.gridSize / 2) {
                heroWillBeHit = true
                break
            }
        }

        if (heroWillBeHit) {
            break
        }
    }

    if (!heroWillBeHit) {
        return true
    }

    const targetGridX = heroGrid.gridX + deltaGridX
    const targetGridY = heroGrid.gridY + deltaGridY

    if (
        !isWithinBounds(
            targetGridX,
            targetGridY,
            heroSpatial.width,
            heroSpatial.height
        )
    ) {
        return false
    }

    const targetPos = {
        x: targetGridX * config.gridSize,
        y: targetGridY * config.gridSize,
    }

    for (const [otherId, otherSpatial] of spatialComponents.entries()) {
        if (otherId === playerEntity || otherId === rotatingEntity) {
            continue
        }

        if (detectCollision(targetPos, heroSpatial, otherSpatial)) {
            return false
        }
    }

    heroGrid.gridX = targetGridX
    heroGrid.gridY = targetGridY
    heroGrid.targetGridX = targetGridX
    heroGrid.targetGridY = targetGridY
    heroGrid.isMoving = false

    heroSpatial.x = targetPos.x
    heroSpatial.y = targetPos.y

    return true
}
