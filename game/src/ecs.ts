import { config } from './config'
import type { CollisionData, CompoundShape, Id } from './types'

// Tags (components with no fields, used to query specific entity types)
export const playerTags = new Set<Id>([config.heroId])

// Components
export const shapeComponents = new Map<Id, CompoundShape>()
export const collisionComponents = new Map<Id, CollisionData>()

shapeComponents.set(config.heroId, {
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

shapeComponents.set('shape-l', {
    x: config.blockSize * 8,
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
            relX: config.blockSize * 4,
            relY: config.blockSize,
            width: config.blockSize,
            height: config.blockSize * 3,
        },
    ],
})

// Systems
export const shapeRenderSystem = (context: CanvasRenderingContext2D) => {
    for (const [entity, compoundShape] of shapeComponents.entries()) {
        const isColliding = collisionComponents.has(entity)
        context.strokeStyle = 'green'
        context.strokeRect(
            compoundShape.x,
            compoundShape.y,
            compoundShape.width,
            compoundShape.height
        )
        const shapes = compoundShape.shapes
        for (const shape of shapes) {
            if (isColliding) {
                context.fillStyle = 'rgba(255, 0, 0, 0.4)'
                context.fillRect(
                    compoundShape.x + shape.relX,
                    compoundShape.y + shape.relY,
                    shape.width,
                    shape.height
                )
            }
            context.strokeStyle = 'orange'
            context.strokeRect(
                compoundShape.x + shape.relX,
                compoundShape.y + shape.relY,
                shape.width,
                shape.height
            )
        }
    }
}

export const collisionSystem = () => {
    // Clear previous frame's collisions
    collisionComponents.clear()

    // Find player entity dynamically
    let playerEntity: Id | undefined = undefined
    for (const entity of playerTags) {
        if (shapeComponents.has(entity)) {
            playerEntity = entity
            break
        }
    }

    if (!playerEntity) {
        return
    }

    const playerShape = shapeComponents.get(playerEntity)
    if (!playerShape) {
        return
    }

    for (const [entity, otherShape] of shapeComponents.entries()) {
        if (entity === playerEntity) {
            continue
        }

        const hasCollision = detectCollision(playerShape, otherShape)
        console.log('hasCollision bounding box', hasCollision)
        if (hasCollision) {
            // if it has collision, check for all inner shapes
            const innerShapes = otherShape.shapes
            for (const innerShape of innerShapes) {
                const hasCollisionInner = detectCollision(playerShape, {
                    x: otherShape.x + innerShape.relX,
                    y: otherShape.y + innerShape.relY,
                    width: innerShape.width,
                    height: innerShape.height,
                    shapes: [],
                })
                if (hasCollisionInner) {
                    console.log('hasCollisionInner', entity, hasCollisionInner)

                    // Register the collision in Option B component map for both entities!
                    collisionComponents.set(playerEntity, {
                        collidedWith: entity,
                    })
                    collisionComponents.set(entity, {
                        collidedWith: playerEntity,
                    })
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
