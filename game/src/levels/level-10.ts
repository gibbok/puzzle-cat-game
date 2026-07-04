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
    const heroGridX = 2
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
    setRect('shape-1', 'static', 0, 0, 30, 3)
    setRect('shape-2', 'static', 0, 17, 30, 3)
    setRect('shape-3', 'static', 0, 3, 1, 14)
    setRect('shape-4', 'static', 29, 3, 1, 14)
    setRect('shape-5', 'static', 1, 3, 8, 5)
    setRect('shape-6', 'static', 1, 12, 8, 5)
    setRect('shape-7', 'static', 21, 3, 8, 5)
    setRect('shape-8', 'static', 21, 12, 8, 5)
    setRect('shape-9', 'static', 11, 3, 8, 3)
    setRect('shape-10', 'static', 11, 14, 8, 3)
    setRect('shape-11', 'static', 9, 3, 2, 3)
    setRect('shape-12', 'static', 9, 14, 2, 3)
    setRect('shape-13', 'static', 19, 3, 2, 3)
    setRect('shape-14', 'static', 19, 14, 2, 3)

    // Movable
    setRect('movable-1', 'movable', 9, 9, 2, 1)
    setRect('movable-2', 'movable', 9, 11, 1, 1)
    setRect('movable-3', 'movable', 12, 7, 1, 2)
    setRect('movable-4', 'movable', 12, 12, 1, 2)
    setRect('movable-5', 'movable', 14, 8, 1, 1)
    setRect('movable-6', 'movable', 16, 12, 1, 1)
    setRect('movable-7', 'movable', 17, 6, 1, 2)
    setRect('movable-8', 'movable', 17, 12, 1, 2)
    setRect('movable-9', 'movable', 19, 8, 2, 1)
    setRect('movable-10', 'movable', 19, 10, 1, 2)
    setRect('movable-11', 'movable', 25, 9, 1, 1)
    setRect('movable-12', 'movable', 25, 11, 1, 1)

    // Rotatable
    rotationComponents.set('shape-l-rotatable', {
        orientation: 0,
        pivotGridX: 15,
        pivotGridY: 9,
        armLength: 3,
    })
    syncRotatableLSpatial('shape-l-rotatable')

    // Target
    setRect('shape-target-1', 'target', 27, 9, 1, 1)
}
