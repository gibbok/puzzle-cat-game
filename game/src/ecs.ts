import { playEffect } from './audio'
import { config } from './config'
import { levels } from './levels/levels'
import { keysPressed } from './keyboard'
import type { Grid, Id, Rotation, SpatialComponent } from './types'
import {
    gameStateComponents,
    gridComponents,
    playerTags,
    rotationAnimationComponents,
    rotationComponents,
    spatialComponents,
    transitionComponents,
} from './components'
import {
    createSpatialFromCells,
    type GridCell,
    getRotatableLCellCenters,
    getRotatableLCells,
} from './rotatable-l'

export function setSplashGameState() {
    gameStateComponents.set(config.gameStateId, {
        status: 'splash',
        totalTarget: 0,
        collectedTarget: 0,
        level: 0,
        totalAssetsLoaded: 0,
        totalAssetsToBeLoaded: 0,
    })
}

export function setLoadingGameState() {
    gameStateComponents.set(config.gameStateId, {
        status: 'loading',
        totalTarget: 0,
        collectedTarget: 0,
        level: 0,
        totalAssetsLoaded: 0,
        totalAssetsToBeLoaded: 0,
    })
}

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

function getBoundingCells(cells: GridCell[]): GridCell[] {
    const minGridX = Math.min(...cells.map((cell) => cell.gridX))
    const maxGridX = Math.max(...cells.map((cell) => cell.gridX))
    const minGridY = Math.min(...cells.map((cell) => cell.gridY))
    const maxGridY = Math.max(...cells.map((cell) => cell.gridY))
    const boundingCells: GridCell[] = []

    for (let gridY = minGridY; gridY <= maxGridY; gridY++) {
        for (let gridX = minGridX; gridX <= maxGridX; gridX++) {
            boundingCells.push({ gridX, gridY })
        }
    }

    return boundingCells
}

function createRotationClearanceSpatial(
    rotation: Rotation,
    nextRotation: Rotation
): SpatialComponent {
    return createSpatialFromCells(
        getBoundingCells([
            ...getRotatableLCells(rotation),
            ...getRotatableLCells(nextRotation),
        ])
    )
}

function tryRotateMovableItem(
    entity: Id,
    playerEntity: Id,
    contactGridX: number,
    contactGridY: number,
    deltaGridX: number,
    deltaGridY: number
): {
    success: boolean
    playerTargetGrid: { targetGridX: number; targetGridY: number } | null
} {
    const rotation = rotationComponents.get(entity)

    if (!rotation || rotationAnimationComponents.has(entity)) {
        return {
            success: false,
            playerTargetGrid: null,
        }
    }

    const rotationDirection = getRotationDirection(
        rotation,
        contactGridX,
        contactGridY,
        deltaGridX,
        deltaGridY
    )

    if (!rotationDirection) {
        return {
            success: false,
            playerTargetGrid: null,
        }
    }

    const nextOrientation = ((rotation.orientation + rotationDirection + 4) %
        4) as Rotation['orientation']

    const nextRotation: Rotation = {
        ...rotation,
        orientation: nextOrientation,
    }

    const nextSpatial = createSpatialFromCells(getRotatableLCells(nextRotation))
    const clearanceSpatial = createRotationClearanceSpatial(
        rotation,
        nextRotation
    )

    if (!canPlaceSpatial(entity, playerEntity, nextSpatial)) {
        return {
            success: false,
            playerTargetGrid: null,
        }
    }

    if (!canPlaceSpatial(entity, playerEntity, clearanceSpatial)) {
        return {
            success: false,
            playerTargetGrid: null,
        }
    }

    const heroTargetGrid = getHeroTargetAfterRotatingL(
        playerEntity,
        rotation,
        rotationDirection,
        contactGridX,
        contactGridY,
        deltaGridX,
        deltaGridY,
        entity,
        nextSpatial
    )

    if (!heroTargetGrid) {
        return {
            success: false,
            playerTargetGrid: null,
        }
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

    return {
        success: true,
        playerTargetGrid: heroTargetGrid,
    }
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
    playerTargetGrid: { targetGridX: number; targetGridY: number } | null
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
            playerTargetGrid: null,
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
                    playerTargetGrid: null,
                }
            }
            if (otherSpatial.type === 'hole') {
                return {
                    collectedTargetId: null,
                    isBlocked: true,
                    enteredHole: true,
                    pushedMovables,
                    playerTargetGrid: null,
                }
            }
            if (otherSpatial.type === 'target') {
                return {
                    collectedTargetId: otherEntityId,
                    isBlocked: false,
                    enteredHole: false,
                    pushedMovables,
                    playerTargetGrid: null,
                }
            }
            if (otherSpatial.type === 'movable') {
                if (rotationComponents.has(otherEntityId)) {
                    const rotationResult = tryRotateMovableItem(
                        otherEntityId,
                        entity,
                        nextGridX,
                        nextGridY,
                        deltaGridX,
                        deltaGridY
                    )

                    if (rotationResult.success) {
                        return {
                            collectedTargetId: null,
                            isBlocked: false,
                            enteredHole: false,
                            pushedMovables,
                            playerTargetGrid: rotationResult.playerTargetGrid,
                        }
                    }

                    return {
                        collectedTargetId: null,
                        isBlocked: true,
                        enteredHole: false,
                        pushedMovables,
                        playerTargetGrid: null,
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
                        playerTargetGrid: null,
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
        playerTargetGrid: null,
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
                playerTargetGrid,
            } = evaluateMovement(entity, grid, nextGridX, nextGridY)

            if (collectedTargetId) {
                playEffect('collect')
                gameState.collectedTarget++
                spatialComponents.delete(collectedTargetId)
            }

            if (enteredHole) {
                playEffect('fall')
                grid.targetGridX = nextGridX
                grid.targetGridY = nextGridY
                grid.isMoving = true

                if (gameState) {
                    gameState.status = 'end'
                    startFadeInTransition()
                }
            } else if (!isBlocked) {
                if (!collectedTargetId)
                    playEffect(
                        playerTargetGrid
                            ? 'rotate'
                            : pushedMovables.size
                              ? 'push'
                              : 'step'
                    )
                grid.targetGridX = playerTargetGrid?.targetGridX ?? nextGridX
                grid.targetGridY = playerTargetGrid?.targetGridY ?? nextGridY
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

export function gridMovementSystem(deltaSeconds: number) {
    const step = deltaSeconds

    for (const [entity, grid] of gridComponents.entries()) {
        const spatial = spatialComponents.get(entity)

        if (!spatial || !grid.isMoving) {
            continue
        }

        // Convert grid coordinates to the pixel position that movement eases toward.
        const targetPixelX = grid.targetGridX * config.gridSize
        const targetPixelY = grid.targetGridY * config.gridSize

        // Move towards the target without overshooting
        const pushingArm =
            playerTags.has(entity) && rotationAnimationComponents.size > 0
        const speed = pushingArm
            ? Math.max(
                  Math.abs(grid.targetGridX - grid.gridX),
                  Math.abs(grid.targetGridY - grid.gridY)
              ) *
              config.gridSize *
              config.rotationAnimationSpeed
            : grid.speed
        const distance = speed * step
        if (spatial.x < targetPixelX) {
            spatial.x = Math.min(spatial.x + distance, targetPixelX)
        } else if (spatial.x > targetPixelX) {
            spatial.x = Math.max(spatial.x - distance, targetPixelX)
        }

        if (spatial.y < targetPixelY) {
            spatial.y = Math.min(spatial.y + distance, targetPixelY)
        } else if (spatial.y > targetPixelY) {
            spatial.y = Math.max(spatial.y - distance, targetPixelY)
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

export function rotationAnimationSystem(deltaSeconds: number) {
    for (const [entity, animation] of rotationAnimationComponents.entries()) {
        animation.progress = Math.min(
            1,
            animation.progress + animation.speed * deltaSeconds
        )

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

export function transitionSystem(deltaSeconds: number) {
    for (const [entity, transition] of transitionComponents.entries()) {
        if (transition.type !== 'fade-in') {
            continue
        }

        transition.alpha -= transition.speed * deltaSeconds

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

function getHeroTargetAfterRotatingL(
    playerEntity: Id,
    rotation: Rotation,
    rotationDirection: -1 | 1,
    contactGridX: number,
    contactGridY: number,
    deltaGridX: number,
    deltaGridY: number,
    rotatingEntity: Id,
    proposedLSpatial: SpatialComponent
): { targetGridX: number; targetGridY: number } | null {
    const heroGrid = gridComponents.get(playerEntity)
    const heroSpatial = spatialComponents.get(playerEntity)

    if (!heroGrid || !heroSpatial) {
        return null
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

    let targetGridX = contactGridX
    let targetGridY = contactGridY
    const contactPos = {
        x: targetGridX * config.gridSize,
        y: targetGridY * config.gridSize,
    }

    const contactCollidesRotatedL = detectCollision(
        contactPos,
        heroSpatial,
        proposedLSpatial
    )
    const needsRotationClearance = heroWillBeHit || contactCollidesRotatedL

    if (needsRotationClearance && contactCollidesRotatedL) {
        targetGridX += deltaGridX
        targetGridY += deltaGridY
    }

    if (
        !isWithinBounds(
            targetGridX,
            targetGridY,
            heroSpatial.width,
            heroSpatial.height
        )
    ) {
        return null
    }

    const targetPos = {
        x: targetGridX * config.gridSize,
        y: targetGridY * config.gridSize,
    }

    if (detectCollision(targetPos, heroSpatial, proposedLSpatial)) {
        return null
    }

    for (const [otherId, otherSpatial] of spatialComponents.entries()) {
        if (otherId === playerEntity || otherId === rotatingEntity) {
            continue
        }

        if (detectCollision(targetPos, heroSpatial, otherSpatial)) {
            return null
        }
    }

    return {
        targetGridX,
        targetGridY,
    }
}
