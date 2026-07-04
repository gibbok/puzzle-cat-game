import { config } from '../config'
import {
    gridComponents,
    gameStateComponents,
    clearComponents,
} from '../components'
import { setRect } from './utils'

export function initLevel9() {
    clearComponents()

    gameStateComponents.set(config.gameStateId, {
        status: 'play',
        totalTarget: 1,
        collectedTarget: 0,
        level: 9,
        totalAssetsLoaded: 0,
        totalAssetsToBeLoaded: 0,
    })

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
    setRect('static-1', 'static', 0, 0, 30, 4)
    setRect('static-2', 'static', 0, 4, 9, 1)
    setRect('static-3', 'static', 20, 4, 10, 1)
    setRect('static-4', 'static', 6, 5, 3, 2)
    setRect('static-5', 'static', 20, 5, 5, 2)
    setRect('static-6', 'static', 0, 7, 5, 1)
    setRect('static-7', 'static', 27, 7, 3, 1)
    setRect('static-8', 'static', 0, 8, 9, 4)
    setRect('static-9', 'static', 20, 8, 10, 4)
    setRect('static-10', 'static', 0, 12, 30, 8)
    setRect('static-11', 'static', 0, 5, 1, 2)
    setRect('static-12', 'static', 29, 5, 1, 2)

    // Movable
    setRect('movable-1', 'movable', 10, 4, 1, 1)
    setRect('movable-2', 'movable', 12, 4, 1, 1)
    setRect('movable-3', 'movable', 14, 4, 1, 1)
    setRect('movable-4', 'movable', 16, 4, 1, 1)
    setRect('movable-5', 'movable', 18, 4, 1, 1)
    setRect('movable-6', 'movable', 9, 5, 1, 1)
    setRect('movable-7', 'movable', 11, 5, 1, 1)
    setRect('movable-8', 'movable', 13, 5, 1, 1)
    setRect('movable-9', 'movable', 15, 5, 1, 1)
    setRect('movable-10', 'movable', 17, 5, 1, 1)
    setRect('movable-11', 'movable', 19, 5, 1, 1)
    setRect('movable-12', 'movable', 10, 6, 1, 1)
    setRect('movable-13', 'movable', 12, 6, 1, 1)
    setRect('movable-14', 'movable', 14, 6, 1, 1)
    setRect('movable-15', 'movable', 16, 6, 1, 1)
    setRect('movable-16', 'movable', 18, 6, 1, 1)
    setRect('movable-17', 'movable', 9, 7, 1, 1)
    setRect('movable-18', 'movable', 11, 7, 1, 1)
    setRect('movable-19', 'movable', 13, 7, 1, 1)
    setRect('movable-20', 'movable', 15, 7, 1, 1)
    setRect('movable-21', 'movable', 17, 7, 1, 1)
    setRect('movable-22', 'movable', 19, 7, 1, 1)
    setRect('movable-23', 'movable', 10, 8, 1, 1)
    setRect('movable-24', 'movable', 12, 8, 1, 1)
    setRect('movable-25', 'movable', 14, 8, 1, 1)
    setRect('movable-26', 'movable', 16, 8, 1, 1)
    setRect('movable-27', 'movable', 18, 8, 1, 1)
    setRect('movable-28', 'movable', 9, 9, 1, 1)
    setRect('movable-29', 'movable', 11, 9, 1, 1)
    setRect('movable-30', 'movable', 13, 9, 1, 1)
    setRect('movable-31', 'movable', 15, 9, 1, 1)
    setRect('movable-32', 'movable', 17, 9, 1, 1)
    setRect('movable-33', 'movable', 19, 9, 1, 1)
    setRect('movable-34', 'movable', 10, 10, 1, 1)
    setRect('movable-35', 'movable', 12, 10, 1, 1)
    setRect('movable-36', 'movable', 14, 10, 1, 1)
    setRect('movable-37', 'movable', 16, 10, 1, 1)
    setRect('movable-38', 'movable', 18, 10, 1, 1)
    setRect('movable-39', 'movable', 9, 11, 1, 1)
    setRect('movable-40', 'movable', 11, 11, 1, 1)
    setRect('movable-41', 'movable', 13, 11, 1, 1)
    setRect('movable-42', 'movable', 15, 11, 1, 1)
    setRect('movable-43', 'movable', 17, 11, 1, 1)
    setRect('movable-44', 'movable', 19, 11, 1, 1)

    // Target
    setRect('shape-target-1', 'target', 27, 5, 1, 1)
}
