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

type CompoundShape = {
    width: number
    height: number
    shapes: Shape[]
}

export type StaticCompoundShape = CompoundShape & { type: 'static' }

export type MovableCompoundShape = CompoundShape & { type: 'movable' }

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
