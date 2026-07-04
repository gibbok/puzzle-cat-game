import { config } from '../config'
import {
    gridComponents,
    gameStateComponents,
    clearComponents,
} from '../components'
import { setRect } from './utils'

export function initLevel1() {
    clearComponents()

    gameStateComponents.set(config.gameStateId, {
        status: 'play',
        totalTarget: 1,
        collectedTarget: 0,
        level: 1,
        totalAssetsLoaded: 0,
        totalAssetsToBeLoaded: 0,
    })

    // Hero
    const heroGridX = 2
    const heroGridY = 9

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
    setRect('static-1', 'static', 0, 0, 30, 8)
    setRect('static-10', 'static', 0, 11, 30, 9)
    setRect('static-2', 'static', 0, 8, 1, 3)
    setRect('static-5', 'static', 29, 8, 1, 3)

    // Blocks
    setRect('static-9', 'static', 19, 10, 1, 1)
    setRect('static-8', 'static', 9, 10, 1, 1)
    setRect('static-3', 'static', 9, 8, 1, 1)
    setRect('static-4', 'static', 19, 8, 1, 1)
    setRect('static-7', 'static', 23, 9, 1, 1)
    setRect('static-6', 'static', 5, 9, 1, 1)

    // Movable
    Array(3)
        .fill(true)
        .map((_, indexY) => {
            setRect(
                `movable-${indexY + 1}`,
                'movable',
                13,
                8 + indexY * 1,
                3,
                1
            )
        })

    // Target
    setRect('shape-target-1', 'target', 27, 9, 1, 1)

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
