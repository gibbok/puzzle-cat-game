import { config } from './config'
import type { CompoundShape, Id } from './types'

export const entitiesShapes = new Set<Id>(['shape-t', 'hero'])

export const entitiesActive = new Set<Id>(['hero'])

export const componentShapes = new Map<Id, CompoundShape>()
componentShapes.set('hero', {
    x: config.blockSize * 3,
    y: config.blockSize * 4,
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
    height: config.blockSize * 4,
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
    entities: Set<Id>
) => {
    for (const entity of entities) {
        if (componentShapes.has(entity)) {
            const cShape = componentShapes.get(entity)
            if (cShape) {
                context.strokeStyle = 'green'
                context.strokeRect(
                    cShape.x,
                    cShape.y,
                    cShape.width,
                    cShape.height
                )
                const shapes = cShape?.shapes
                for (const shape of shapes) {
                    context.strokeStyle = 'orange'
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

export const systemShapesCollisionsDetections = (entities: Set<Id>) => {
    debugger
    const shapeHero = componentShapes.get('hero')
    if (shapeHero) {
        for (const entity of entities) {
            if (entity === 'hero') {
                continue
            }
            if (componentShapes.has(entity)) {
                const cShape = componentShapes.get(entity)
                if (cShape) {
                    const hasCollision = detectCollision(shapeHero, cShape)
                    console.log('hasCollision bounding box', hasCollision)
                    if (hasCollision) {
                        // if it has collision, check for all inner shapes
                        const innerShapes = cShape.shapes
                        for (const innerShape of innerShapes) {
                            const hasCollisionInner = detectCollision(
                                shapeHero,
                                {
                                    x: cShape.x + innerShape.relX,
                                    y: cShape.y + innerShape.relY,
                                    width: innerShape.width,
                                    height: innerShape.height,
                                    shapes: [],
                                }
                            )
                            if (hasCollisionInner) {
                                console.log(
                                    'hasCollisionInner',
                                    entity,
                                    hasCollisionInner
                                )
                                break
                            }
                        }
                    }
                }
            }
        }
    }
}

export const detectCollision = (
    shapeA: CompoundShape,
    shapeB: CompoundShape
) => {
    if (
        shapeA.x < shapeB.x + shapeB.width &&
        shapeA.x + shapeA.width > shapeB.x &&
        shapeA.y < shapeB.y + shapeB.height &&
        shapeA.y + shapeA.height > shapeB.y
    ) {
        return true
    }
    return false
}
