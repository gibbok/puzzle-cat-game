import { config } from '../config'
import {
    gridComponents,
    gameStateComponents,
    clearComponents,
    rotationComponents,
} from '../components'
import { setRect } from './utils'
import { syncRotatableLSpatial } from '../rotatable-l'

export function initLevel0() {
    clearComponents()

    gameStateComponents.set(config.gameStateId, {
        status: 'play',
        totalTarget: 1,
        collectedTarget: 0,
        level: 1,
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

    //  Static
    setRect('shape-1', 'static', 4, 6, 1, 1)

    // Rotable
    rotationComponents.set('shape-l-rotatable', {
        orientation: 2,
        pivotGridX: 5,
        pivotGridY: 4,
        armLength: 3,
    })
    syncRotatableLSpatial('shape-l-rotatable')
}
