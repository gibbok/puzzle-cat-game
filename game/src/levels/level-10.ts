import { config } from '../config'
import {
    gridComponents,
    gameStateComponents,
    clearComponents,
    rotationComponents,
} from '../components'
import { syncRotatableLSpatial } from '../rotatable-l'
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
    setRect('1', 'static', 0, 0, 30, 6)
    setRect('2', 'static', 0, 15, 30, 5)
    setRect('3', 'static', 0, 6, 1, 9)
    setRect('4', 'static', 29, 6, 1, 9)
    setRect('5', 'static', 12, 6, 1, 3)
    setRect('6', 'static', 12, 12, 1, 3)
    setRect('7', 'static', 18, 6, 1, 4)
    setRect('8', 'static', 18, 12, 1, 3)
    setRect('17', 'static', 15, 7, 1, 2)
    setRect('18', 'static', 16, 14, 1, 1)

    // Movable
    setRect('9', 'movable', 12, 9, 1, 1)
    setRect('10', 'movable', 12, 10, 1, 1)
    setRect('11', 'movable', 12, 11, 1, 1)
    setRect('12', 'movable', 18, 10, 1, 2)
    setRect('13', 'movable', 14, 7, 1, 5)
    setRect('14', 'movable', 14, 13, 1, 2)
    setRect('16', 'movable', 15, 9, 1, 5)

    // Target
    setRect('15', 'target', 22, 10, 1, 1)
}
