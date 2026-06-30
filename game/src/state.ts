import { config } from './config'
import type {
    CollisionInfo,
    GameStatus,
    Grid,
    Id,
    Rotation,
    RotationAnimation,
    SpatialComponent,
    Transition,
} from './types'

export const playerTags = new Set<Id>([config.heroId])

export const spatialComponents = new Map<Id, SpatialComponent>()
export const collisionComponents = new Map<Id, CollisionInfo>()
export const gameStateComponents = new Map<Id, GameStatus>()
export const transitionComponents = new Map<Id, Transition>()
export const rotationComponents = new Map<Id, Rotation>()
export const rotationAnimationComponents = new Map<Id, RotationAnimation>()
export const gridComponents = new Map<Id, Grid>()

export function clearComponents() {
    spatialComponents.clear()
    gridComponents.clear()
    gameStateComponents.clear()
    rotationComponents.clear()
    rotationAnimationComponents.clear()
}
