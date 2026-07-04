import { config } from '../config'
import {
    spatialComponents,
    gridComponents,
    gameStateComponents,
    clearComponents,
    rotationComponents,
} from '../components'
import { syncRotatableLSpatial } from '../rotatable-l'
import { setRect } from './utils'

export function initLevel2() {
    clearComponents()

    gameStateComponents.set(config.gameStateId, {
        status: 'play',
        totalTarget: 1,
        collectedTarget: 0,
        level: 2,
        totalAssetsLoaded: 0,
        totalAssetsToBeLoaded: 0,
    })

    // Hero
    const heroGridX = 2
    const heroGridY = 5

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
    setRect('static-1', 'static', 0, 0, 30, 5)
    setRect('static-7', 'static', 0, 15, 30, 5)
    setRect('static-5', 'static', 16, 11, 14, 4)
    setRect('static-3', 'static', 16, 5, 14, 5)

    spatialComponents.set('static-2', {
        x: config.gridSize * 0,
        y: config.gridSize * 5,
        type: 'static',
        width: config.gridSize * 10,
        height: config.gridSize * 10,
        shapes: [
            {
                relX: 0,
                relY: 0,
                width: config.gridSize * 1,
                height: config.gridSize * 1,
            },
            {
                relX: 0,
                relY: config.gridSize * 1,
                width: config.gridSize * 10,
                height: config.gridSize * 9,
            },
        ],
    })

    setRect('static-6', 'static', 10, 13, 6, 2)
    setRect('static-4', 'static', 29, 10, 1, 1)

    // Rotable
    rotationComponents.set('movable-2', {
        orientation: 2,
        pivotGridX: 15,
        pivotGridY: 9,
        armLength: 3,
    })
    syncRotatableLSpatial('movable-2')

    // Movable
    setRect(`movable-1`, 'movable', 10, 7, 3, 3)

    // Target
    setRect('shape-target-1', 'target', 27, 10, 1, 1)

    /*
    // --- Rotatable Shape L ---
    rotationComponents.set('movable-2', {
        orientation: 0,
        pivotGridX: 10,
        pivotGridY: 10,
        armLength: 3,
    })
    syncRotatableLSpatial('movable-2')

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
