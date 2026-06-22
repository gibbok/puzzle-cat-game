import { config } from './config'
import type { CompoundShape, Id } from './types'

export const entitiesShapes = new Set<Id>(['shape-t', 'hero'])

export const componentShapes = new Map<Id, CompoundShape>()
componentShapes.set('hero', {
    x: config.blockSize,
    y: config.blockSize * 1,
    width: config.blockSize,
    height: config.blockSize,
    shapes: [
        {
            relX: 0,
            relY: 0,
            width: config.blockSize,
            height: config.blockSize,
        },
    ],
})
componentShapes.set('shape-t', {
    x: config.blockSize,
    y: config.blockSize * 3,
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

export const systemShapesRender = (
    context: CanvasRenderingContext2D,
    entitiesShapes: Set<Id>
) => {
    for (const entity of entitiesShapes) {
        if (componentShapes.has(entity)) {
            const cShape = componentShapes.get(entity)
            if (cShape) {
                const shapes = cShape?.shapes
                for (const shape of shapes) {
                    console.log(shape)
                    context.strokeRect(
                        cShape.x + shape.relX,
                        cShape.y + shape.relY,
                        shape.width,
                        shape.height
                    )
                }
            }
        }
    }
}
