import { config } from '../config'
import {
    spatialComponents,
    gridComponents,
    gameStateComponents,
    clearComponents,
} from '../components'
import { setRect } from './utils'

export function initLevel10() {
    clearComponents()

    gameStateComponents.set(config.gameStateId, {
        status: 'play',
        totalTarget: 1,
        collectedTarget: 0,
        level: 10,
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

    // Static
    setRect('static-1', 'static', 0, 0, 9, 9)

    spatialComponents.set('static-4', {
        x: config.gridSize * 0,
        y: config.gridSize * 9,
        type: 'static',
        width: config.gridSize * 9,
        height: config.gridSize * 12,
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
                width: config.gridSize * 9,
                height: config.gridSize * 12,
            },
        ],
    })

    setRect('static-3', 'static', 20, 0, 10, 9)

    spatialComponents.set('static-5', {
        x: config.gridSize * 20,
        y: config.gridSize * 9,
        type: 'static',
        width: config.gridSize * 10,
        height: config.gridSize * 12,
        shapes: [
            {
                relX: config.gridSize * 9,
                relY: 0,
                width: config.gridSize * 1,
                height: config.gridSize * 1,
            },
            {
                relX: 0,
                relY: config.gridSize * 1,
                width: config.gridSize * 10,
                height: config.gridSize * 12,
            },
        ],
    })

    setRect('static-2', 'static', 9, 0, 11, 5)
    setRect('static-6', 'static', 9, 15, 11, 5)

    Array(5)
        .fill(true)
        .map((_, indexX) => {
            Array(10)
                .fill(true)
                .map((_, indexY) => {
                    setRect(
                        `movable-${indexY * 5 + indexX + 1}`,
                        'movable',
                        10 + indexX * 2,
                        5 + indexY,
                        1,
                        1
                    )
                })
        })

    // // --- Shape U ---
    // spatialComponents.set('shape-u', {
    //     x: config.gridSize * 15,
    //     y: config.gridSize * 2,
    //     type: 'static',
    //     width: config.gridSize * 3,
    //     height: config.gridSize * 3,
    //     shapes: [
    //         {
    //             // horizontal
    //             relX: 0,
    //             relY: 0,
    //             width: config.gridSize * 3,
    //             height: config.gridSize,
    //         },
    //         {
    //             // vertical
    //             relX: config.gridSize * 0,
    //             relY: config.gridSize,
    //             width: config.gridSize,
    //             height: config.gridSize * 2,
    //         },
    //         {
    //             // vertical
    //             relX: config.gridSize * 2,
    //             relY: config.gridSize,
    //             width: config.gridSize,
    //             height: config.gridSize * 2,
    //         },
    //     ],
    // })

    // // --- Shape L Movable ---
    // spatialComponents.set('shape-l-movable', {
    //     x: config.gridSize * 1,
    //     y: config.gridSize * 8,
    //     type: 'movable',
    //     width: config.gridSize * 3,
    //     height: config.gridSize * 3,
    //     shapes: [
    //         {
    //             // horizontal
    //             relX: 0,
    //             relY: 0,
    //             width: config.gridSize * 3,
    //             height: config.gridSize,
    //         },
    //         {
    //             // vertical
    //             relX: config.gridSize * 0,
    //             relY: config.gridSize * 1,
    //             width: config.gridSize,
    //             height: config.gridSize * 2,
    //         },
    //     ],
    // })

    // // --- Shape T Movable ---
    // spatialComponents.set('shape-t-movable', {
    //     x: config.gridSize * 8,
    //     y: config.gridSize * 8,
    //     type: 'movable',
    //     width: config.gridSize * 3,
    //     height: config.gridSize * 3,
    //     shapes: [
    //         {
    //             // horizontal
    //             relX: 0,
    //             relY: 0,
    //             width: config.gridSize * 3,
    //             height: config.gridSize,
    //         },
    //         {
    //             // vertical
    //             relX: config.gridSize * 1,
    //             relY: config.gridSize * 1,
    //             width: config.gridSize,
    //             height: config.gridSize * 2,
    //         },
    //     ],
    // })

    // // --- Shape T Hole ---
    // spatialComponents.set('shape-t-hole', {
    //     x: config.gridSize * 12,
    //     y: config.gridSize * 8,
    //     type: 'hole',
    //     width: config.gridSize * 3,
    //     height: config.gridSize * 3,
    //     shapes: [
    //         {
    //             // horizontal
    //             relX: 0,
    //             relY: 0,
    //             width: config.gridSize * 3,
    //             height: config.gridSize,
    //         },
    //         {
    //             // vertical
    //             relX: config.gridSize * 1,
    //             relY: config.gridSize * 1,
    //             width: config.gridSize,
    //             height: config.gridSize * 2,
    //         },
    //     ],
    // })

    // // --- Shape Target ---
    // spatialComponents.set('shape-target-1', {
    //     x: config.gridSize * 16,
    //     y: config.gridSize * 8,
    //     type: 'target',
    //     width: config.gridSize,
    //     height: config.gridSize,
    //     shapes: [
    //         {
    //             relX: 0,
    //             relY: 0,
    //             width: config.gridSize,
    //             height: config.gridSize,
    //         },
    //     ],
    // })

    // Target
    setRect('shape-target-1', 'target', 27, 9, 1, 1)
}
