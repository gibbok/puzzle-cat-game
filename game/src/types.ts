export type Id = string

export type Position = {
    x: number
    y: number
}

export type Shape = {
    relX: number
    relY: number
    width: number
    height: number
}

export type CompoundShape = {
    width: number
    height: number
    shapes: Shape[]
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
