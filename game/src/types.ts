export type Id = string

export type Shape = {
    relX: number
    relY: number
    width: number
    height: number
}

export type CompoundShape = {
    x: number
    y: number
    width: number
    height: number
    shapes: Shape[]
}

export type CollisionData = {
    collidedWith: Id
}
