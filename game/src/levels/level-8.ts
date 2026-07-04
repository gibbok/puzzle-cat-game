import { config } from '../config'
import {
    gridComponents,
    gameStateComponents,
    clearComponents,
} from '../components'
import { setRect } from './utils'

export function initLevel8() {
    clearComponents()

    gameStateComponents.set(config.gameStateId, {
        status: 'play',
        totalTarget: 1,
        collectedTarget: 0,
        level: 8,
        totalAssetsLoaded: 0,
        totalAssetsToBeLoaded: 0,
    })

    // Hero
    const heroGridX = 2
    const heroGridY = 7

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
    setRect('static-1', 'static', 0, 0, 30, 3)
    setRect('static-11', 'static', 0, 15, 30, 5)
    setRect('static-2', 'static', 0, 3, 12, 4)
    setRect('static-6', 'static', 5, 7, 7, 6)
    setRect('static-7', 'static', 0, 9, 4, 6)
    setRect('static-10', 'static', 6, 13, 3, 1)
    setRect('static-3', 'static', 28, 3, 2, 4)
    setRect('static-4', 'static', 20, 4, 3, 10)
    setRect('static-9', 'static', 23, 10, 7, 5)
    setRect('static-5', 'static', 15, 5, 2, 2)
    setRect('static-8', 'static', 13, 9, 6, 6)
    setRect('static-10', 'static', 0, 7, 1, 2)
    setRect('static-12', 'static', 29, 7, 1, 3)

    // Movable
    setRect('movable-1', 'movable', 13, 3, 1, 1)
    setRect('movable-2', 'movable', 15, 3, 1, 1)
    setRect('movable-5', 'movable', 14, 4, 1, 1)
    setRect('movable-3', 'movable', 16, 3, 1, 1)
    setRect('movable-6', 'movable', 17, 4, 1, 1)
    setRect('movable-4', 'movable', 18, 3, 1, 1)
    setRect('movable-7', 'movable', 13, 5, 1, 1)
    setRect('movable-8', 'movable', 18, 5, 1, 1)
    setRect('movable-9', 'movable', 13, 6, 1, 1)
    setRect('movable-11', 'movable', 14, 7, 1, 1)
    setRect('movable-13', 'movable', 13, 8, 1, 1)
    setRect('movable-14', 'movable', 15, 8, 1, 1)
    setRect('movable-10', 'movable', 18, 6, 1, 1)
    setRect('movable-12', 'movable', 17, 7, 1, 1)
    setRect('movable-15', 'movable', 16, 8, 1, 1)
    setRect('movable-16', 'movable', 18, 8, 1, 1)

    // Target
    setRect('shape-target-1', 'target', 27, 8, 1, 1)
}
