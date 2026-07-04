import { config } from '../config'
import {
    gridComponents,
    gameStateComponents,
    clearComponents,
} from '../components'
import { setRect } from './utils'

export function initLevel5() {
    clearComponents()

    gameStateComponents.set(config.gameStateId, {
        status: 'play',
        totalTarget: 1,
        collectedTarget: 0,
        level: 5,
        totalAssetsLoaded: 0,
        totalAssetsToBeLoaded: 0,
    })

    // Hero
    const heroGridX = 2
    const heroGridY = 6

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
    setRect('static-1', 'static', 0, 0, 30, 5)
    setRect('static-7', 'static', 0, 14, 30, 6)
    setRect('static-4', 'static', 0, 8, 10, 6)
    setRect('static-6', 'static', 20, 9, 10, 5)
    setRect('static-3', 'static', 20, 5, 10, 3)

    // Movable
    setRect(`movable-1`, 'movable', 10, 5, 7, 7)
    setRect(`movable-2`, 'movable', 18, 5, 1, 3)
    setRect(`movable-3`, 'movable', 18, 8, 1, 3)
    setRect(`movable-4`, 'movable', 18, 11, 1, 3)
    setRect(`static-2`, 'static', 0, 5, 1, 3)
    setRect(`static-5`, 'static', 29, 8, 1, 1)

    // Target
    setRect('shape-target-1', 'target', 27, 8, 1, 1)
}
