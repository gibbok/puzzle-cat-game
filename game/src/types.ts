export type Id = string

export type Shape = {
    relX: number
    relY: number
    width: number
    height: number
}

export type SpatialComponent = {
    x: number
    y: number
    width: number
    height: number
    shapes: Shape[]
    type: 'static' | 'movable' | 'hole' | 'target'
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

export type GameStatus = {
    status: 'play' | 'end' | 'win'
    totalTarget: number
    collectedTarget: number
    level: number
    finalLevel: number
}
