import { loadedAssets } from './assets'
import { config } from './config'
import { rotationAnimationComponents, rotationComponents } from './components'
import { getRotatableLCells } from './rotatable-l'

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
    const cells = getRotatableLCells({
        ...rotation,
        orientation: animation?.fromOrientation ?? rotation.orientation,
    })
    ctx.save()
    ctx.translate(
        (rotation.pivotGridX + 0.5) * size,
        (rotation.pivotGridY + 0.5) * size
    )
    if (animation)
        ctx.rotate((animation.direction * animation.progress * Math.PI) / 2)
    for (const cell of cells) {
        const dx = cell.gridX - rotation.pivotGridX
        const dy = cell.gridY - rotation.pivotGridY
        drawTile(
            ctx,
            dx === 0 && dy === 0 ? 'pivot' : 'arm',
            (dx - 0.5) * size,
            (dy - 0.5) * size
        )
    }
    ctx.restore()
    return true
}
