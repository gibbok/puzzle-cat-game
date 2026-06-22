import type { CompoundShape, Id } from './types'

export const entities = new Set(['shape-t'])

export const componentShapes = new Map<Id, CompoundShape>()
componentShapes.set('shape-t', {
    x: 10,
    y: 10,
    width: 50,
    height: 50,
    shapes: [
        {
            // horizzontal
            relX: 0,
            relY: 0,
            width: 50,
            height: 10,
        },
        {
            // vertical
            relX: 20,
            relY: 10,
            width: 10,
            height: 30,
        },
    ],
})
