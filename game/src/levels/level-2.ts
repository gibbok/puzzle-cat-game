import { config } from '../config'
import {
    spatialComponents,
    gridComponents,
    gameStateComponents,
    clearComponents,
    rotationComponents,
} from '../components'
import { syncRotatableLSpatial } from '../rotatable-l'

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

    spatialComponents.set(config.heroId, {
        x: heroGridX * config.gridSize,
        y: heroGridY * config.gridSize,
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

    //  Static
    spatialComponents.set('shape-1', {
        x: config.gridSize * 0,
        y: config.gridSize * 0,
        type: 'static',
        width: config.gridSize * 30,
        height: config.gridSize * 5,
        shapes: [
            {
                // horizontal
                relX: 0,
                relY: 0,
                width: config.gridSize * 30,
                height: config.gridSize * 5,
            },
        ],
    })

    spatialComponents.set('shape-2', {
        x: config.gridSize * 0,
        y: config.gridSize * 15,
        type: 'static',
        width: config.gridSize * 30,
        height: config.gridSize * 5,
        shapes: [
            {
                // horizontal
                relX: 0,
                relY: 0,
                width: config.gridSize * 30,
                height: config.gridSize * 5,
            },
        ],
    })

    spatialComponents.set('shape-3', {
        x: config.gridSize * 16,
        y: config.gridSize * 11,
        type: 'static',
        width: config.gridSize * 14,
        height: config.gridSize * 4,
        shapes: [
            {
                // horizontal
                relX: 0,
                relY: 0,
                width: config.gridSize * 14,
                height: config.gridSize * 4,
            },
        ],
    })

    spatialComponents.set('shape-4', {
        x: config.gridSize * 16,
        y: config.gridSize * 5,
        type: 'static',
        width: config.gridSize * 14,
        height: config.gridSize * 5,
        shapes: [
            {
                relX: 0,
                relY: 0,
                width: config.gridSize * 14,
                height: config.gridSize * 5,
            },
        ],
    })

    spatialComponents.set('shape-5', {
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

    spatialComponents.set('shape-6', {
        x: config.gridSize * 10, //spo
        y: config.gridSize * 13,
        type: 'static',
        width: config.gridSize * 6,
        height: config.gridSize * 2,
        shapes: [
            {
                relX: 0,
                relY: 0,
                width: config.gridSize * 6,
                height: config.gridSize * 2,
            },
        ],
    })

    spatialComponents.set('shape-7', {
        x: config.gridSize * 29,
        y: config.gridSize * 10,
        type: 'static',
        width: config.gridSize * 1,
        height: config.gridSize * 1,
        shapes: [
            {
                relX: 0,
                relY: 0,
                width: config.gridSize * 1,
                height: config.gridSize * 1,
            },
        ],
    })

    // Rotable
    rotationComponents.set('shape-l-rotatable', {
        orientation: 2,
        pivotGridX: 15,
        pivotGridY: 9,
        armLength: 3,
    })
    syncRotatableLSpatial('shape-l-rotatable')

    // Movable
    spatialComponents.set(`movable-1`, {
        x: config.gridSize * 10,
        y: config.gridSize * 7,
        type: 'movable',
        width: config.gridSize * 3,
        height: config.gridSize * 3,
        shapes: [
            {
                relX: 0,
                relY: 0,
                width: config.gridSize * 3,
                height: config.gridSize * 3,
            },
        ],
    })

    // Target
    spatialComponents.set('shape-target-1', {
        x: config.gridSize * 27,
        y: config.gridSize * 10,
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
