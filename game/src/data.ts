import { config } from './config'
import {
    spatialComponents,
    gridComponents,
    gameStateComponents,
    rotationComponents,
    rotationAnimationComponents,
    syncRotatableLSpatial,
} from './ecs'

function initLevel1() {
    spatialComponents.clear()
    gridComponents.clear()
    gameStateComponents.clear()
    rotationComponents.clear()
    rotationAnimationComponents.clear()

    gameStateComponents.set(config.gameStateId, {
        status: 'play',
        totalTarget: 1,
        collectedTarget: 0,
        level: 1,
    })

    // ========================================================
    // 1. HERO / PLAYER ENTITY
    // ========================================================
    const heroGridX = 2
    const heroGridY = 9

    // Grid locking system data
    gridComponents.set(config.heroId, {
        gridX: heroGridX,
        gridY: heroGridY,
        targetGridX: heroGridX,
        targetGridY: heroGridY,
        isMoving: false,
        speed: 5, // Ensure speed divides evenly into config.gridSize
    })

    // Unified spatial and geometry data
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

    // ========================================================
    // 2. STATIC ENVIRONMENT OBSTACLES (No Grid Data)
    // ========================================================

    // --- Shape T ---
    spatialComponents.set('shape-1', {
        x: 0,
        y: 0,
        type: 'static',
        width: config.gridSize * 9,
        height: config.gridSize * 9,
        shapes: [
            {
                relX: 0,
                relY: 0,
                width: config.gridSize * 9,
                height: config.gridSize * 9,
            },
        ],
    })

    // --- Shape L ---
    spatialComponents.set('shape-2', {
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

    // 22

    spatialComponents.set('shape-3', {
        x: config.gridSize * 20,
        y: 0,
        type: 'static',
        width: config.gridSize * 10,
        height: config.gridSize * 9,
        shapes: [
            {
                relX: 0,
                relY: 0,
                width: config.gridSize * 10,
                height: config.gridSize * 9,
            },
        ],
    })

    // --- Shape L ---
    spatialComponents.set('shape-4', {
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
    // 33

    spatialComponents.set('shape-5', {
        x: config.gridSize * 9,
        y: 0,
        type: 'static',
        width: config.gridSize * 11,
        height: config.gridSize * 5,
        shapes: [
            {
                relX: 0,
                relY: 0,
                width: config.gridSize * 11,
                height: config.gridSize * 5,
            },
        ],
    })

    spatialComponents.set('shape-6', {
        x: config.gridSize * 9,
        y: config.gridSize * 15,
        type: 'static',
        width: config.gridSize * 11,
        height: config.gridSize * 5,
        shapes: [
            {
                relX: 0,
                relY: 0,
                width: config.gridSize * 11,
                height: config.gridSize * 5,
            },
        ],
    })

    // First vertical row
    Array(10)
        .fill(true)
        .map((_, indexY) => {
            spatialComponents.set(`movable-1-${indexY}`, {
                x: config.gridSize * 10,
                y: config.gridSize * (5 + indexY),
                type: 'movable',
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
        })

    Array(10)
        .fill(true)
        .map((_, indexY) => {
            spatialComponents.set(`movable-2-${indexY}`, {
                x: config.gridSize * 12,
                y: config.gridSize * (5 + indexY),
                type: 'movable',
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
        })

    Array(10)
        .fill(true)
        .map((_, indexY) => {
            spatialComponents.set(`movable-3-${indexY}`, {
                x: config.gridSize * 14,
                y: config.gridSize * (5 + indexY),
                type: 'movable',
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
        })

    Array(10)
        .fill(true)
        .map((_, indexY) => {
            spatialComponents.set(`movable-4-${indexY}`, {
                x: config.gridSize * 16,
                y: config.gridSize * (5 + indexY),
                type: 'movable',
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
        })

    Array(10)
        .fill(true)
        .map((_, indexY) => {
            spatialComponents.set(`movable-5-${indexY}`, {
                x: config.gridSize * 18,
                y: config.gridSize * (5 + indexY),
                type: 'movable',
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

    spatialComponents.set('shape-target-2', {
        x: config.gridSize * 27,
        y: config.gridSize * 9,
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
}

function initLevel2() {
    // Clear maps before rebuilding the level so hot reloads do not duplicate entities.
    spatialComponents.clear()
    gridComponents.clear()
    gameStateComponents.clear()
    rotationComponents.clear()
    rotationAnimationComponents.clear()

    gameStateComponents.set(config.gameStateId, {
        status: 'play',
        totalTarget: 1,
        collectedTarget: 0,
        level: 2,
    })

    // ========================================================
    // 1. HERO / PLAYER ENTITY (Dynamic, Grid Movable)
    // ========================================================
    const heroGridX = 5
    const heroGridY = 2

    // Grid locking system data
    gridComponents.set(config.heroId, {
        gridX: heroGridX,
        gridY: heroGridY,
        targetGridX: heroGridX,
        targetGridY: heroGridY,
        isMoving: false,
        speed: 5, // Ensure speed divides evenly into config.gridSize
    })

    // Unified spatial and geometry data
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

    // ========================================================
    // 2. STATIC ENVIRONMENT OBSTACLES (No Grid Data)
    // ========================================================

    // --- Shape T ---
    spatialComponents.set('shape-t', {
        x: config.gridSize,
        y: config.gridSize * 3,
        type: 'static',
        width: config.gridSize * 5,
        height: config.gridSize * 4,
        shapes: [
            {
                // horizontal
                relX: 0,
                relY: 0,
                width: config.gridSize * 5,
                height: config.gridSize,
            },
            {
                // vertical
                relX: config.gridSize * 2,
                relY: config.gridSize,
                width: config.gridSize,
                height: config.gridSize * 3,
            },
        ],
    })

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
}

export const levels: Record<string, () => void> = {
    level1: initLevel1,
    level2: initLevel2,
}
