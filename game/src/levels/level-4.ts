import { config } from '../config'
import {
    spatialComponents,
    gridComponents,
    gameStateComponents,
    clearComponents,
} from '../components'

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
        width: config.gridSize * 12,
        height: config.gridSize * 5,
        shapes: [
            {
                relX: 0,
                relY: 0,
                width: config.gridSize * 12,
                height: config.gridSize * 5,
            },
        ],
    })

    spatialComponents.set('shape-2', {
        x: config.gridSize * 18,
        y: config.gridSize * 0,
        type: 'static',
        width: config.gridSize * 12,
        height: config.gridSize * 5,
        shapes: [
            {
                relX: 0,
                relY: 0,
                width: config.gridSize * 12,
                height: config.gridSize * 5,
            },
        ],
    })

    spatialComponents.set('shape-3', {
        x: config.gridSize * 12,
        y: config.gridSize * 0,
        type: 'static',
        width: config.gridSize * 6,
        height: config.gridSize * 1,
        shapes: [
            {
                relX: 0,
                relY: 0,
                width: config.gridSize * 6,
                height: config.gridSize * 1,
            },
        ],
    })

    spatialComponents.set('shape-4', {
        x: config.gridSize * 21,
        y: config.gridSize * 5,
        type: 'static',
        width: config.gridSize * 11,
        height: config.gridSize * 9,
        shapes: [
            {
                relX: 0,
                relY: 0,
                width: config.gridSize * 11,
                height: config.gridSize * 9,
            },
        ],
    })

    spatialComponents.set('shape-5', {
        x: config.gridSize * 0,
        y: config.gridSize * 5,
        type: 'static',
        width: config.gridSize * 8,
        height: config.gridSize * 9,
        shapes: [
            {
                relX: 0,
                relY: 0,
                width: config.gridSize * 8,
                height: config.gridSize * 9,
            },
        ],
    })

    spatialComponents.set('shape-6', {
        x: config.gridSize * 0,
        y: config.gridSize * 14,
        type: 'static',
        width: config.gridSize * 11,
        height: config.gridSize * 6,
        shapes: [
            {
                relX: 0,
                relY: 0,
                width: config.gridSize * 11,
                height: config.gridSize * 6,
            },
        ],
    })

    spatialComponents.set('shape-7', {
        x: config.gridSize * 18,
        y: config.gridSize * 14,
        type: 'static',
        width: config.gridSize * 12,
        height: config.gridSize * 6,
        shapes: [
            {
                relX: 0,
                relY: 0,
                width: config.gridSize * 12,
                height: config.gridSize * 6,
            },
        ],
    })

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
    spatialComponents.set(`movable-1`, {
        x: config.gridSize * 11,
        y: config.gridSize * 5,
        type: 'movable',
        width: config.gridSize * 8,
        height: config.gridSize * 1,
        shapes: [
            {
                relX: 0,
                relY: 0,
                width: config.gridSize * 8,
                height: config.gridSize * 1,
            },
        ],
    })

    spatialComponents.set(`movable-2`, {
        x: config.gridSize * 11,
        y: config.gridSize * 7,
        type: 'movable',
        width: config.gridSize * 10,
        height: config.gridSize * 1,
        shapes: [
            {
                relX: 0,
                relY: 0,
                width: config.gridSize * 10,
                height: config.gridSize * 1,
            },
        ],
    })

    spatialComponents.set(`movable-3`, {
        x: config.gridSize * 11,
        y: config.gridSize * 8,
        type: 'movable',
        width: config.gridSize * 4,
        height: config.gridSize * 1,
        shapes: [
            {
                relX: 0,
                relY: 0,
                width: config.gridSize * 4,
                height: config.gridSize * 1,
            },
        ],
    })

    spatialComponents.set(`movable-4`, {
        x: config.gridSize * 8,
        y: config.gridSize * 9,
        type: 'movable',
        width: config.gridSize * 7,
        height: config.gridSize * 1,
        shapes: [
            {
                relX: 0,
                relY: 0,
                width: config.gridSize * 7,
                height: config.gridSize * 1,
            },
        ],
    })

    spatialComponents.set(`movable-5`, {
        x: config.gridSize * 15,
        y: config.gridSize * 9,
        type: 'movable',
        width: config.gridSize * 4,
        height: config.gridSize * 1,
        shapes: [
            {
                relX: 0,
                relY: 0,
                width: config.gridSize * 4,
                height: config.gridSize * 1,
            },
        ],
    })

    spatialComponents.set(`movable-6`, {
        x: config.gridSize * 11,
        y: config.gridSize * 10,
        type: 'movable',
        width: config.gridSize * 4,
        height: config.gridSize * 1,
        shapes: [
            {
                relX: 0,
                relY: 0,
                width: config.gridSize * 4,
                height: config.gridSize * 1,
            },
        ],
    })

    spatialComponents.set(`movable-7`, {
        x: config.gridSize * 11,
        y: config.gridSize * 11,
        type: 'movable',
        width: config.gridSize * 10,
        height: config.gridSize * 1,
        shapes: [
            {
                relX: 0,
                relY: 0,
                width: config.gridSize * 10,
                height: config.gridSize * 1,
            },
        ],
    })

    spatialComponents.set(`movable-8`, {
        x: config.gridSize * 11,
        y: config.gridSize * 13,
        type: 'movable',
        width: config.gridSize * 9,
        height: config.gridSize * 1,
        shapes: [
            {
                relX: 0,
                relY: 0,
                width: config.gridSize * 9,
                height: config.gridSize * 1,
            },
        ],
    })

    // Target
    spatialComponents.set('shape-target-1', {
        x: config.gridSize * 14,
        y: config.gridSize * 17,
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
