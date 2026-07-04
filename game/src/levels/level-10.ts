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
    const heroGridX = 14
    const heroGridY = 1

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
    setRect('wall-top', 'static', 0, 0, 30, 1)
    setRect('wall-bottom', 'static', 0, 19, 30, 1)
    setRect('wall-left-upper', 'static', 0, 1, 1, 12)
    setRect('wall-left-lower', 'static', 0, 15, 1, 4)
    setRect('wall-right-upper', 'static', 29, 1, 1, 12)
    setRect('wall-right-lower', 'static', 29, 15, 1, 4)
    setRect('lower-chamber-left-lip', 'static', 1, 15, 12, 1)
    setRect('lower-chamber-right-lip', 'static', 17, 15, 12, 1)

    // Solid movable blocks
    setRect('movable-solid-top-left-large', 'movable', 4, 2, 3, 3)
    setRect('movable-solid-top-left-pair', 'movable', 8, 2, 3, 3)
    setRect('movable-solid-top-center-left', 'movable', 13, 2, 3, 3)
    setRect('movable-solid-top-center-right', 'movable', 16, 2, 2, 3)
    setRect('movable-solid-top-right-pair', 'movable', 20, 2, 3, 3)
    setRect('movable-solid-top-right-large', 'movable', 23, 2, 3, 3)

    setRect('movable-solid-left-post', 'movable', 8, 6, 1, 3)
    setRect('movable-solid-left-ledge', 'movable', 4, 7, 3, 2)
    setRect('movable-solid-center-ledge-left', 'movable', 11, 6, 3, 1)
    setRect('movable-solid-center-block', 'movable', 14, 6, 2, 3)
    setRect('movable-solid-center-ledge-right', 'movable', 17, 6, 3, 1)
    setRect('movable-solid-right-post', 'movable', 21, 6, 1, 3)
    setRect('movable-solid-right-ledge', 'movable', 23, 7, 3, 2)

    setRect('movable-solid-left-mid-block', 'movable', 6, 10, 3, 2)
    setRect('movable-solid-center-mid-left', 'movable', 11, 10, 3, 1)
    setRect('movable-solid-center-mid-block', 'movable', 14, 10, 2, 2)
    setRect('movable-solid-center-mid-right', 'movable', 17, 10, 3, 1)
    setRect('movable-solid-right-mid-block', 'movable', 21, 10, 3, 2)

    setRect('movable-solid-bottom-left-pair', 'movable', 8, 13, 3, 2)
    setRect('movable-solid-bottom-center-left', 'movable', 13, 13, 3, 2)
    setRect('movable-solid-bottom-center-right', 'movable', 16, 13, 2, 2)
    setRect('movable-solid-bottom-right-pair', 'movable', 21, 13, 3, 2)

    setRect('movable-solid-bottom-left-large', 'movable', 3, 16, 4, 3)
    setRect('movable-solid-bottom-left-inner', 'movable', 8, 16, 3, 2)
    setRect('movable-solid-bottom-right-inner', 'movable', 21, 16, 3, 2)
    setRect('movable-solid-bottom-right-large', 'movable', 24, 16, 3, 3)

    // Small movable blocks
    setRect('movable-top-left-corner', 'movable', 2, 5, 1, 1)
    setRect('movable-top-right-corner', 'movable', 27, 5, 1, 1)
    setRect('movable-left-upper', 'movable', 5, 6, 1, 1)
    setRect('movable-right-upper', 'movable', 24, 6, 1, 1)
    setRect('movable-center-left-bar', 'movable', 12, 8, 2, 1)
    setRect('movable-center-right-bar', 'movable', 16, 8, 2, 1)
    setRect('movable-left-mid', 'movable', 5, 10, 1, 1)
    setRect('movable-right-mid', 'movable', 24, 10, 1, 1)
    setRect('movable-bottom-left-corner', 'movable', 2, 14, 1, 1)
    setRect('movable-bottom-right-corner', 'movable', 27, 14, 1, 1)
    setRect('movable-bottom-center-left', 'movable', 12, 12, 1, 1)
    setRect('movable-bottom-center-right', 'movable', 17, 12, 1, 1)
    setRect('movable-lower-left-room', 'movable', 13, 18, 1, 1)
    setRect('movable-lower-right-room', 'movable', 16, 18, 1, 1)

    // Rotatable
    const rotatableShapes = [
        {
            id: 'shape-l-top-left',
            orientation: 0,
            pivotGridX: 3,
            pivotGridY: 5,
        },
        {
            id: 'shape-l-top-right',
            orientation: 1,
            pivotGridX: 26,
            pivotGridY: 5,
        },
        {
            id: 'shape-l-bottom-left',
            orientation: 3,
            pivotGridX: 3,
            pivotGridY: 14,
        },
        {
            id: 'shape-l-bottom-right',
            orientation: 2,
            pivotGridX: 26,
            pivotGridY: 14,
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
    setRect('shape-target-1', 'target', 15, 18, 1, 1)
}
