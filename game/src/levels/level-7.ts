import { config } from '../config'
import {
    gridComponents,
    gameStateComponents,
    clearComponents,
} from '../components'
import { setRect } from './utils'

export function initLevel7() {
    clearComponents()

    gameStateComponents.set(config.gameStateId, {
        status: 'play',
        totalTarget: 1,
        collectedTarget: 0,
        level: 7,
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
    setRect('static-1', 'static', 0, 0, 30, 4)
    setRect('static-2', 'static', 0, 4, 12, 5)
    setRect('static-3', 'static', 20, 4, 10, 5)
    setRect('static-6', 'static', 0, 10, 12, 10)
    setRect('static-7', 'static', 20, 10, 10, 10)
    setRect('static-8', 'static', 12, 15, 8, 5)
    setRect('static-5', 'static', 29, 9, 1, 1)
    setRect('static-4', 'static', 0, 9, 1, 1)

    // Movable
    setRect('movable-1', 'movable', 15, 4, 2, 2)
    setRect('movable-4', 'movable', 17, 7, 3, 2)
    setRect('movable-2', 'movable', 15, 6, 2, 7)
    setRect('movable-5', 'movable', 12, 11, 3, 2)
    setRect('movable-3', 'movable', 12, 7, 2, 2)
    setRect('movable-6', 'movable', 19, 11, 1, 1)
    setRect('movable-7', 'movable', 15, 13, 2, 2)

    // Target
    setRect('shape-target-1', 'target', 27, 9, 1, 1)
}
