import { config } from '../config'
import {
    spatialComponents,
    gridComponents,
    gameStateComponents,
    clearComponents,
} from '../components'
import { setRect } from './utils'

export function initLevel4() {
    clearComponents()

    gameStateComponents.set(config.gameStateId, {
        status: 'play',
        totalTarget: 1,
        collectedTarget: 0,
        level: 4,
        totalAssetsLoaded: 0,
        totalAssetsToBeLoaded: 0,
    })

    // Hero
    const heroGridX = 14
    const heroGridY = 2

    gridComponents.set(config.heroId, {
        gridX: heroGridX,
        gridY: heroGridY,
        targetGridX: heroGridX,
        targetGridY: heroGridY,
        isMoving: false,
        speed: 300,
    })

    setRect(config.heroId, 'static', heroGridX, heroGridY, 1, 1)

    //  Static
    setRect('shape-1', 'static', 0, 0, 12, 5)
    setRect('shape-2', 'static', 18, 0, 12, 5)
    setRect('shape-3', 'static', 12, 0, 6, 1)
    setRect('shape-4', 'static', 21, 5, 11, 9)
    setRect('shape-5', 'static', 0, 5, 8, 9)
    setRect('shape-6', 'static', 0, 14, 11, 6)
    setRect('shape-7', 'static', 18, 14, 12, 6)

    spatialComponents.set('shape-8', {
        x: config.gridSize * 11,
        y: config.gridSize * 19,
        type: 'static',
        width: config.gridSize * 7,
        height: config.gridSize * 6,
        shapes: [
            {
                relX: 0,
                relY: 0,
                width: config.gridSize * 7,
                height: config.gridSize * 1,
            },
        ],
    })

    // Movable
    setRect(`movable-1`, 'movable', 11, 5, 8, 1)
    setRect(`movable-2`, 'movable', 11, 7, 10, 1)
    setRect(`movable-3`, 'movable', 11, 8, 4, 1)
    setRect(`movable-4`, 'movable', 8, 9, 7, 1)
    setRect(`movable-5`, 'movable', 15, 9, 4, 1)
    setRect(`movable-6`, 'movable', 11, 10, 4, 1)
    setRect(`movable-7`, 'movable', 11, 11, 10, 1)
    setRect(`movable-8`, 'movable', 11, 13, 9, 1)

    // Target
    setRect('shape-target-1', 'target', 14, 17, 1, 1)

    /*
    // --- Rotatable Shape L ---
    rotationComponents.set('shape-l-rotatable', {
        orientation: 0,
        pivotGridX: 10,
        pivotGridY: 10,
        armLength: 3,
    })
    syncRotatableLSpatial('shape-l-rotatable')

    // --- Rotation Blocker ---
    spatialComponents.set('rotation-blocker-1', {
        x: config.gridSize * 10,
        y: config.gridSize * 18,
        type: 'static',
        width: config.gridSize,
        height: config.gridSize,
        shapes: [
            {
                relX: 0,
                relY: 0,
                width: config.gridSize,
                height: config.gridSize,
            },
        ],
    })

    // --- Rotation Blocker ---
    spatialComponents.set('rotation-blocker-2', {
        x: config.gridSize * 11,
        y: config.gridSize * 7,
        type: 'static',
        width: config.gridSize,
        height: config.gridSize,
        shapes: [
            {
                relX: 0,
                relY: 0,
                width: config.gridSize,
                height: config.gridSize,
            },
        ],
    })

    // --- Shape Target ---
    spatialComponents.set('shape-target-1', {
        x: config.gridSize * 16,
        y: config.gridSize * 8,
        type: 'target',
        width: config.gridSize,
        height: config.gridSize,
        shapes: [
            {
                relX: 0,
                relY: 0,
                width: config.gridSize,
                height: config.gridSize,
            },
        ],
    })
    */
}
