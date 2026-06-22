import { config } from './config'
import type { CompoundShape, Id } from './types'

// Tags (components with no fields, used to query specific entity types)
export const tagPlayers = new Set<Id>(['hero'])

// Components
export const shapeComponents = new Map<Id, CompoundShape>()

shapeComponents.set('hero', {
    x: config.blockSize * 5,
    y: config.blockSize * 3,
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

shapeComponents.set('shape-t', {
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

// Systems
export const shapeRenderSystem = (context: CanvasRenderingContext2D) => {
    for (const [, cShape] of shapeComponents.entries()) {
        context.strokeStyle = 'green'
        context.strokeRect(cShape.x, cShape.y, cShape.width, cShape.height)
        const shapes = cShape.shapes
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

export const collisionSystem = () => {
    // Find player entity dynamically
    let playerEntity: Id | undefined = undefined
    for (const entity of tagPlayers) {
        if (shapeComponents.has(entity)) {
            playerEntity = entity
            break
        }
    }

    if (!playerEntity) {
        return
    }

    const shapeHero = shapeComponents.get(playerEntity)
    if (!shapeHero) {
        return
    }

    for (const [entity, cShape] of shapeComponents.entries()) {
        if (entity === playerEntity) {
            continue
        }

        const hasCollision = detectCollision(shapeHero, cShape)
        console.log('hasCollision bounding box', hasCollision)
        if (hasCollision) {
            // if it has collision, check for all inner shapes
            const innerShapes = cShape.shapes
            for (const innerShape of innerShapes) {
                const hasCollisionInner = detectCollision(shapeHero, {
                    x: cShape.x + innerShape.relX,
                    y: cShape.y + innerShape.relY,
                    width: innerShape.width,
                    height: innerShape.height,
                    shapes: [],
                })
                if (hasCollisionInner) {
                    console.log('hasCollisionInner', entity, hasCollisionInner)
                    break
                }
            }
        }
    }
}

export const detectCollision = (
    shapeA: CompoundShape,
    shapeB: CompoundShape
) => {
    return (
        shapeA.x < shapeB.x + shapeB.width &&
        shapeA.x + shapeA.width > shapeB.x &&
        shapeA.y < shapeB.y + shapeB.height &&
        shapeA.y + shapeA.height > shapeB.y
    )
}
