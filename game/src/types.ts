export type Id = string

export type Position = {
    x: number
    y: number
}

type Shape = {
    relX: number
    relY: number
    width: number
    height: number
}

type StaticShape = Shape & { type: 'static' }

type MovableShape = Shape & { type: 'movable' }

export type CompoundShape = {
    width: number
    height: number
    shapes: StaticShape[] | MovableShape[]
}

export type CollisionData = {
    collidedWith: Id
}

export type Grid = {
    gridX: number
    gridY: number
    targetGridX: number
    targetGridY: number
    isMoving: boolean
    speed: number
}
