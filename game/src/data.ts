import { config } from './config'
import {
    compoundShapeComponents,
    positionComponents,
    gridComponents,
} from './ecs'

export function initShapeComponents() {
    // Clear out maps to ensure hot-reloading doesn't stack memory
    compoundShapeComponents.clear()
    positionComponents.clear()
    gridComponents.clear()

    // ========================================================
    // 1. HERO / PLAYER ENTITY (Dynamic, Grid Movable)
    // ========================================================
    const heroGridX = 0
    const heroGridY = 0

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
    compoundShapeComponents.set(config.heroId, {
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
    positionComponents.set('shape-t', {
        x: config.gridSize,
        y: config.gridSize * 3,
    })
    compoundShapeComponents.set('shape-t', {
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

    // --- Shape L ---
    positionComponents.set('shape-l', {
        x: config.gridSize * 8,
        y: config.gridSize * 3,
    })
    compoundShapeComponents.set('shape-l', {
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
                relX: config.gridSize * 4,
                relY: config.gridSize,
                width: config.gridSize,
                height: config.gridSize * 3,
            },
        ],
    })

    // --- Shape U ---
    positionComponents.set('shape-u', {
        x: config.gridSize * 15,
        y: config.gridSize * 2,
    })
    compoundShapeComponents.set('shape-u', {
        type: 'static',
        width: config.gridSize * 3,
        height: config.gridSize * 3,
        shapes: [
            {
                // horizontal
                relX: 0,
                relY: 0,
                width: config.gridSize * 3,
                height: config.gridSize,
            },
            {
                // vertical
                relX: config.gridSize * 0,
                relY: config.gridSize,
                width: config.gridSize,
                height: config.gridSize * 2,
            },
            {
                // vertical
                relX: config.gridSize * 2,
                relY: config.gridSize,
                width: config.gridSize,
                height: config.gridSize * 2,
            },
        ],
    })

    // --- Shape L Movable ---
    positionComponents.set('shape-l-movable', {
        x: config.gridSize * 1,
        y: config.gridSize * 8,
    })
    compoundShapeComponents.set('shape-l-movable', {
        type: 'movable',
        width: config.gridSize * 3,
        height: config.gridSize * 3,
        shapes: [
            {
                // horizontal
                relX: 0,
                relY: 0,
                width: config.gridSize * 3,
                height: config.gridSize,
            },
            {
                // vertical
                relX: config.gridSize * 0,
                relY: config.gridSize * 1,
                width: config.gridSize,
                height: config.gridSize * 2,
            },
        ],
    })

    // --- Shape T Movable ---
    positionComponents.set('shape-t-movable', {
        x: config.gridSize * 8,
        y: config.gridSize * 8,
    })
    compoundShapeComponents.set('shape-t-movable', {
        type: 'movable',
        width: config.gridSize * 3,
        height: config.gridSize * 3,
        shapes: [
            {
                // horizontal
                relX: 0,
                relY: 0,
                width: config.gridSize * 3,
                height: config.gridSize,
            },
            {
                // vertical
                relX: config.gridSize * 1,
                relY: config.gridSize * 1,
                width: config.gridSize,
                height: config.gridSize * 2,
            },
        ],
    })
}
