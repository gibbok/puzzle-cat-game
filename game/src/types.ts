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

export type CollisionInfo = {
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
    status: 'play' | 'end' | 'win' | 'splash' | 'loading'
    collectedTarget: number
    totalTarget: number
    level: number
    totalAssetsLoaded: number
    totalAssetsToBeLoaded: number
}

export type Transition = {
    type: 'fade-in'
    alpha: number
    speed: number
}

export type Rotation = {
    orientation: 0 | 1 | 2 | 3
    pivotGridX: number
    pivotGridY: number
    armLength: number
}

export type RotationAnimation = {
    fromOrientation: Rotation['orientation']
    toOrientation: Rotation['orientation']
    direction: -1 | 1
    progress: number
    speed: number
}
