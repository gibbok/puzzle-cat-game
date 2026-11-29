import { loadedAssets } from './assets'
import { config } from './config'
import { rotationAnimationComponents, rotationComponents } from './components'

const tiles = {
    floor: 0,
    static: 1,
    movable: 2,
    hole: 3,
    target: 4,
    hero: 5,
    arm: 6,
    pivot: 7,
    vent: 8,
    wornFloor: 9,
    heroLeftStep: 10,
    heroRightStep: 11,
    honeyCrate: 12,
    clayCrate: 13,
    peachCrate: 14,
    bronzeCrate: 15,
    amberCrate: 16,
}
export type Tile = keyof typeof tiles

export function drawTile(
    ctx: CanvasRenderingContext2D,
    tile: Tile,
    x: number,
    y: number,
    size = config.gridSize
) {
    const image = loadedAssets.freightYard
    const column = Math.floor(x / config.gridSize)
    const row = Math.floor(y / config.gridSize)
    if (tile === 'static' && (column + row * 3) % 7 === 0) tile = 'vent'
    if (tile === 'floor' && (column * 7 + row * 3) % 11 === 0)
        tile = 'wornFloor'
    if (image)
        ctx.drawImage(
            image,
            tiles[tile] * 32,
            0,
            32,
            32,
            Math.round(x),
            Math.round(y),
            size,
            size
        )
}

export function renderRotatable(ctx: CanvasRenderingContext2D, entity: string) {
    const rotation = rotationComponents.get(entity)
    if (!rotation) return false
    const animation = rotationAnimationComponents.get(entity)
    const size = config.gridSize
    let turns: number = rotation.orientation
    if (animation) {
        const t = animation.progress
        turns =
            animation.fromOrientation +
            animation.direction * t * t * (3 - 2 * t)
    }
    const angle = (turns * Math.PI) / 2
    const atlas = loadedAssets.turntable
    ctx.save()
    ctx.translate(
        (rotation.pivotGridX + 0.5) * size,
        (rotation.pivotGridY + 0.5) * size - 2
    )
    // The underside projects toward the viewer at every angle.
    for (let depth = 4; depth >= 0; depth--) {
        ctx.save()
        ctx.translate(0, depth)
        ctx.rotate(angle)
        const sourceX = depth ? 32 : 0
        for (let arm = 0; arm < 2; arm++) {
            ctx.drawImage(atlas, sourceX, 0, 16, 24, 0, -12, 16, 24)
            for (let cell = 1; cell < rotation.armLength; cell++) {
                const x = (cell - 0.5) * size
                ctx.drawImage(atlas, sourceX, 0, 32, 24, x, -12, size, 24)
            }
            ctx.fillStyle = depth ? '#31313c' : '#796458'
            ctx.fillRect((rotation.armLength - 0.5) * size - 4, -12, 4, 24)
            ctx.rotate(Math.PI / 2)
        }
        ctx.restore()
    }
    ctx.drawImage(atlas, 64, 0, 28, 28, -14, -14, 28, 28)
    ctx.restore()
    return true
}
