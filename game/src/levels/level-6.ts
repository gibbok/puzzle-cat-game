import { config } from '../config'
import {
    spatialComponents,
    gridComponents,
    gameStateComponents,
    clearComponents,
} from '../components'

export function initLevel6() {
    clearComponents()

    gameStateComponents.set(config.gameStateId, {
        status: 'play',
        totalTarget: 1,
        collectedTarget: 0,
        level: 6,
        totalAssetsLoaded: 0,
        totalAssetsToBeLoaded: 0,
    })

    const setRect = (
        id: string,
        type: 'static' | 'movable' | 'target',
        gridX: number,
        gridY: number,
        gridWidth: number,
        gridHeight: number
    ) => {
        spatialComponents.set(id, {
            x: config.gridSize * gridX,
            y: config.gridSize * gridY,
            type,
            width: config.gridSize * gridWidth,
            height: config.gridSize * gridHeight,
            shapes: [
                {
                    relX: 0,
                    relY: 0,
                    width: config.gridSize * gridWidth,
                    height: config.gridSize * gridHeight,
                },
            ],
        })
    }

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

    // Static
    setRect('shape-1', 'static', 0, 0, 31, 5)
    setRect('shape-2', 'static', 0, 6, 2, 11)
    setRect('shape-3', 'static', 16, 4, 14, 4)
    setRect('shape-4', 'static', 16, 8, 3, 6)
    setRect('shape-5', 'static', 21, 11, 9, 6)
    setRect('shape-6', 'static', 0, 17, 30, 3)
    setRect('shape-7', 'static', 0, 5, 1, 1)
    setRect('shape-8', 'static', 29, 8, 1, 3)

    // Movable
    setRect('movable-1', 'movable', 2, 6, 4, 2)
    setRect('movable-2', 'movable', 6, 6, 6, 8)
    setRect('movable-3', 'movable', 12, 12, 4, 2)

    // Target
    setRect('shape-target-1', 'target', 27, 9, 1, 1)
}
