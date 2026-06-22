import { config } from './config'
import { initShapeComponents } from './data'
import type { CollisionData, CompoundShape, Id } from './types'

// Tags (used to query specific entity types)
export const playerTags = new Set<Id>([config.heroId])

// Components
export const shapeComponents = new Map<Id, CompoundShape>()
export const collisionComponents = new Map<Id, CollisionData>()
initShapeComponents()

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

    let hasAnyCollision = false
    for (const [entity, otherShape] of shapeComponents.entries()) {
        if (entity === playerEntity) {
            continue
        }

        const hasCollision = detectCollision(playerShape, otherShape)
        console.log('hasCollision bounding box', hasCollision)
        if (hasCollision) {
            // If a collision is detected, check all inner shapes.
            const innerShapes = otherShape.shapes
            for (const innerShape of innerShapes) {
                const hasCollisionInner = detectAABBOverlap(
                    playerShape.x,
                    playerShape.y,
                    playerShape.width,
                    playerShape.height,
                    otherShape.x + innerShape.relX,
                    otherShape.y + innerShape.relY,
                    innerShape.width,
                    innerShape.height
                )
                if (hasCollisionInner) {
                    console.log('hasCollisionInner', entity, hasCollisionInner)

                    // Register the collision in Option B component map for both entities!
                    collisionComponents.set(playerEntity, {
                        collidedWith: entity,
                    })
                    collisionComponents.set(entity, {
                        collidedWith: playerEntity,
                    })

                    hasAnyCollision = true
                    break
                }
            }
        }
        if (hasAnyCollision) {
            break // Early exit outer loop once first collision is detected (Option 3)
        }
    }
}

export const detectAABBOverlap = (
    ax: number,
    ay: number,
    aw: number,
    ah: number,
    bx: number,
    by: number,
    bw: number,
    bh: number
) => {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by
}

export const detectCollision = (
    shapeA: CompoundShape,
    shapeB: CompoundShape
) => {
    return detectAABBOverlap(
        shapeA.x,
        shapeA.y,
        shapeA.width,
        shapeA.height,
        shapeB.x,
        shapeB.y,
        shapeB.width,
        shapeB.height
    )
}
