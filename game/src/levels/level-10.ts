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
    setRect('wall-top', 'static', 0, 0, 30, 6)
    setRect('wall-bottom', 'static', 0, 15, 30, 5)
    setRect('wall-left', 'static', 0, 6, 1, 9)
    setRect('wall-right', 'static', 29, 6, 1, 9)

    setRect('center-left-wall', 'static', 11, 6, 1, 3)
    setRect('center-left-wall-low', 'static', 11, 12, 1, 3)

    setRect('center-right-wall', 'static', 17, 6, 1, 3)
    setRect('center-right-wall-2', 'static', 17, 12, 1, 3)

    // Movable
    setRect('movable-top-center', 'movable', 11, 9, 1, 1)
    setRect('movable-top-center-2', 'movable', 11, 10, 1, 1)
    setRect('movable-top-center-3', 'movable', 11, 11, 1, 1)

    setRect('movable-top-center-4', 'movable', 17, 9, 1, 3)

    // setRect('movable-right-column-1', 'movable', 16, 8, 1, 1)
    // setRect('movable-right-column-2', 'movable', 16, 9, 1, 1)
    // setRect('movable-right-column-3', 'movable', 16, 11, 1, 1)
    // setRect('movable-right-column-4', 'movable', 16, 12, 1, 1)
    // setRect('movable-right-column-5', 'movable', 16, 13, 1, 1)
    // setRect('movable-bottom-center', 'movable', 14, 14, 1, 1)

    // Rotatable
    const rotatableShapes = [
        {
            id: 'shape-l-upper',
            orientation: 2,
            pivotGridX: 14,
            pivotGridY: 9,
        },
        {
            id: 'shape-l-lower',
            orientation: 1,
            pivotGridX: 14,
            pivotGridY: 11,
        },
    ] as const

    for (const shape of rotatableShapes) {
        rotationComponents.set(shape.id, {
            orientation: shape.orientation,
            pivotGridX: shape.pivotGridX,
            pivotGridY: shape.pivotGridY,
            armLength: 3,
        })
        syncRotatableLSpatial(shape.id)
    }

    // Target
    setRect('shape-target-1', 'target', 22, 10, 1, 1)
}
