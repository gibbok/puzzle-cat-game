import { config } from './config'
import type { CompoundShape, Id } from './types'

export const entities = new Set(['shape-t'])

export const componentShapes = new Map<Id, CompoundShape>()
componentShapes.set('shape-t', {
    x: config.blockSize,
    y: config.blockSize,
    width: config.blockSize * 5,
    height: config.blockSize * 5,
    shapes: [
        {
            // horizzontal
            relX: 0,
            relY: 0,
            width: config.blockSize * 5,
            height: config.blockSize,
        },
        {
            // vertical
            relX: config.blockSize * 2,
            relY: config.blockSize,
            width: config.blockSize,
            height: config.blockSize * 3,
        },
    ],
})
