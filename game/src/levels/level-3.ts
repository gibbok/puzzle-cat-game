import { config } from '../config'
import {
    gridComponents,
    gameStateComponents,
    clearComponents,
} from '../components'
import { setRect } from './utils'

export function initLevel3() {
    clearComponents()

    gameStateComponents.set(config.gameStateId, {
        status: 'play',
        totalTarget: 1,
        collectedTarget: 0,
        level: 3,
        totalAssetsLoaded: 0,
        totalAssetsToBeLoaded: 0,
    })

    // Hero
    const heroGridX = 6
    const heroGridY = 10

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
    setRect('static-1', 'static', 0, 0, 30, 6)
    setRect('static-10', 'static', 0, 15, 30, 5)
    setRect('static-2', 'static', 0, 6, 1, 9)
    setRect('static-5', 'static', 29, 6, 1, 9)
    setRect('static-3', 'static', 12, 6, 1, 3)
    setRect('static-7', 'static', 12, 12, 1, 3)
    setRect('static-4', 'static', 18, 6, 1, 4)
    setRect('static-8', 'static', 18, 12, 1, 3)
    setRect('static-6', 'static', 15, 7, 1, 2)
    setRect('static-9', 'static', 16, 14, 1, 1)

    // Movable
    setRect('movable-2', 'movable', 12, 9, 1, 1)
    setRect('movable-4', 'movable', 12, 10, 1, 1)
    setRect('movable-6', 'movable', 12, 11, 1, 1)
    setRect('movable-5', 'movable', 18, 10, 1, 2)
    setRect('movable-1', 'movable', 14, 7, 1, 5)
    setRect('movable-7', 'movable', 14, 13, 1, 2)
    setRect('movable-3', 'movable', 15, 9, 1, 5)

    // Target
    setRect('15', 'target', 22, 10, 1, 1)
}
