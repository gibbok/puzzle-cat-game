import { config } from './config'
import { shapeComponents, positionComponents, gridComponents } from './ecs'

export function initShapeComponents() {
    // Clear out maps to ensure hot-reloading doesn't stack memory
    shapeComponents.clear()
    positionComponents.clear()
    gridComponents.clear()

    // ========================================================
    // 1. HERO / PLAYER ENTITY (Dynamic, Grid Movable)
    // ========================================================
    const heroGridX = 10
    const heroGridY = 3

    // Real world coordinate presence
    positionComponents.set(config.heroId, {
        x: heroGridX * config.gridSize,
        y: heroGridY * config.gridSize,
    })

    // Grid locking system data
    gridComponents.set(config.heroId, {
        gridX: heroGridX,
        gridY: heroGridY,
        targetGridX: heroGridX,
        targetGridY: heroGridY,
        isMoving: false,
        speed: 5, // Ensure speed divides evenly into config.gridSize
    })

    // Geometry data map
    shapeComponents.set(config.heroId, {
        width: config.blockSize,
        height: config.blockSize,
        shapes: [
            {
                relX: 0,
                relY: 0,
                width: config.blockSize,
                height: config.blockSize,
            },
        ],
    })

    // ========================================================
    // 2. STATIC ENVIRONMENT OBSTACLES (No Grid Data)
    // ========================================================

    // --- Shape T ---
    positionComponents.set('shape-t', {
        x: config.blockSize,
        y: config.blockSize * 3,
    })
    shapeComponents.set('shape-t', {
        width: config.blockSize * 5,
        height: config.blockSize * 4,
        shapes: [
            {
                // horizontal
                relX: 0,
                relY: 0,
                width: config.blockSize * 5,
                height: config.blockSize,
            },
            {
                // vertical
                relX: config.blockSize * 2,
                relY: config.blockSize,
                width: config.blockSize,
                height: config.blockSize * 3,
            },
        ],
    })

    // --- Shape L ---
    positionComponents.set('shape-l', {
        x: config.blockSize * 8,
        y: config.blockSize * 3,
    })
    shapeComponents.set('shape-l', {
        width: config.blockSize * 5,
        height: config.blockSize * 4,
        shapes: [
            {
                // horizontal
                relX: 0,
                relY: 0,
                width: config.blockSize * 5,
                height: config.blockSize,
            },
            {
                // vertical
                relX: config.blockSize * 4,
                relY: config.blockSize,
                width: config.blockSize,
                height: config.blockSize * 3,
            },
        ],
    })

    // --- Shape U ---
    positionComponents.set('shape-u', {
        x: config.blockSize * 15,
        y: config.blockSize * 2,
    })
    shapeComponents.set('shape-u', {
        width: config.blockSize * 3,
        height: config.blockSize * 3,
        shapes: [
            {
                // horizontal
                relX: 0,
                relY: 0,
                width: config.blockSize * 3,
                height: config.blockSize,
            },
            {
                // vertical
                relX: config.blockSize * 0,
                relY: config.blockSize,
                width: config.blockSize,
                height: config.blockSize * 2,
            },
            {
                // vertical
                relX: config.blockSize * 2,
                relY: config.blockSize,
                width: config.blockSize,
                height: config.blockSize * 2,
            },
        ],
    })
}
