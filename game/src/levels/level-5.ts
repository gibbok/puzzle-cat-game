import { config } from '../config'
import {
    spatialComponents,
    gridComponents,
    gameStateComponents,
    clearComponents,
} from '../components'

export function initLevel5() {
    clearComponents()

    gameStateComponents.set(config.gameStateId, {
        status: 'play',
        totalTarget: 1,
        collectedTarget: 0,
        level: 5,
        totalAssetsLoaded: 0,
        totalAssetsToBeLoaded: 0,
    })

    // Hero
    const heroGridX = 2
    const heroGridY = 6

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
        y: config.gridSize * 14,
        type: 'static',
        width: config.gridSize * 30,
        height: config.gridSize * 6,
        shapes: [
            {
                relX: 0,
                relY: 0,
                width: config.gridSize * 30,
                height: config.gridSize * 6,
            },
        ],
    })

    spatialComponents.set('shape-3', {
        x: config.gridSize * 0,
        y: config.gridSize * 8,
        type: 'static',
        width: config.gridSize * 10,
        height: config.gridSize * 6,
        shapes: [
            {
                relX: 0,
                relY: 0,
                width: config.gridSize * 10,
                height: config.gridSize * 6,
            },
        ],
    })

    spatialComponents.set('shape-4', {
        x: config.gridSize * 20,
        y: config.gridSize * 9,
        type: 'static',
        width: config.gridSize * 10,
        height: config.gridSize * 5,
        shapes: [
            {
                relX: 0,
                relY: 0,
                width: config.gridSize * 10,
                height: config.gridSize * 5,
            },
        ],
    })

    spatialComponents.set('shape-5', {
        x: config.gridSize * 20,
        y: config.gridSize * 5,
        type: 'static',
        width: config.gridSize * 10,
        height: config.gridSize * 3,
        shapes: [
            {
                relX: 0,
                relY: 0,
                width: config.gridSize * 10,
                height: config.gridSize * 3,
            },
        ],
    })

    // Movable
    spatialComponents.set(`movable-1`, {
        x: config.gridSize * 10,
        y: config.gridSize * 5,
        type: 'movable',
        width: config.gridSize * 7,
        height: config.gridSize * 7,
        shapes: [
            {
                relX: 0,
                relY: 0,
                width: config.gridSize * 7,
                height: config.gridSize * 7,
            },
        ],
    })

    spatialComponents.set(`movable-2`, {
        x: config.gridSize * 18,
        y: config.gridSize * 5,
        type: 'movable',
        width: config.gridSize * 1,
        height: config.gridSize * 3,
        shapes: [
            {
                relX: 0,
                relY: 0,
                width: config.gridSize * 1,
                height: config.gridSize * 3,
            },
        ],
    })

    spatialComponents.set(`movable-3`, {
        x: config.gridSize * 18,
        y: config.gridSize * 8,
        type: 'movable',
        width: config.gridSize * 1,
        height: config.gridSize * 3,
        shapes: [
            {
                relX: 0,
                relY: 0,
                width: config.gridSize * 1,
                height: config.gridSize * 3,
            },
        ],
    })

    spatialComponents.set(`movable-4`, {
        x: config.gridSize * 18,
        y: config.gridSize * 11,
        type: 'movable',
        width: config.gridSize * 1,
        height: config.gridSize * 3,
        shapes: [
            {
                relX: 0,
                relY: 0,
                width: config.gridSize * 1,
                height: config.gridSize * 3,
            },
        ],
    })

    spatialComponents.set(`movable-5`, {
        x: config.gridSize * 0,
        y: config.gridSize * 5,
        type: 'static',
        width: config.gridSize * 1,
        height: config.gridSize * 3,
        shapes: [
            {
                relX: 0,
                relY: 0,
                width: config.gridSize * 1,
                height: config.gridSize * 3,
            },
        ],
    })

    spatialComponents.set(`movable-6`, {
        x: config.gridSize * 29,
        y: config.gridSize * 8,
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

    // Target
    spatialComponents.set('shape-target-1', {
        x: config.gridSize * 27,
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
