import type { CompoundShape, Id } from './types'

export const entities = new Set(['shape-t'])

const BLOCK_SIZE = 50

export const componentShapes = new Map<Id, CompoundShape>()
componentShapes.set('shape-t', {
    x: BLOCK_SIZE,
    y: BLOCK_SIZE,
    width: BLOCK_SIZE * 5,
    height: BLOCK_SIZE * 5,
    shapes: [
        {
            // horizzontal
            relX: 0,
            relY: 0,
            width: BLOCK_SIZE * 5,
            height: BLOCK_SIZE,
        },
        {
            // vertical
            relX: BLOCK_SIZE * 2,
            relY: BLOCK_SIZE,
            width: BLOCK_SIZE,
            height: BLOCK_SIZE * 3,
        },
    ],
})
