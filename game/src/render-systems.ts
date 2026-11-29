import { drawHarborScene } from './splash'
import { loadedAssets } from './assets'
import { config } from './config'
import {
    gameStateComponents,
    gridComponents,
    spatialComponents,
    transitionComponents,
} from './components'
import { drawTile, renderRotatable } from './render'
import type { Tile } from './render'
import type { SpatialComponent } from './types'

const crateShades: Tile[] = [
    'movable',
    'honeyCrate',
    'clayCrate',
    'peachCrate',
    'bronzeCrate',
    'amberCrate',
]

function drawShape(
    ctx: CanvasRenderingContext2D,
    spatial: SpatialComponent,
    tile: Tile
) {
    for (const part of spatial.shapes) {
        for (let x = 0; x < part.width; x += config.gridSize) {
            for (let y = 0; y < part.height; y += config.gridSize) {
                drawTile(
                    ctx,
                    tile,
                    spatial.x + part.relX + x,
                    spatial.y + part.relY + y
                )
            }
        }
    }
}

export function shapeRenderSystem(ctx: CanvasRenderingContext2D) {
    for (const [id, spatial] of spatialComponents) {
        if (id === config.heroId || renderRotatable(ctx, id)) continue
        let tile: Tile = spatial.type
        if (spatial.type === 'movable') {
            const serial = Number(id.split('-').at(-1))
            tile = crateShades[(serial - 1) % crateShades.length] ?? 'movable'
        }
        drawShape(ctx, spatial, tile)
    }
    const hero = spatialComponents.get(config.heroId)
    if (!hero) return
    const grid = gridComponents.get(config.heroId)
    let pose: Tile = 'hero'
    if (grid?.isMoving) {
        // Alternate the leading paw on consecutive tiles, in every direction.
        const leftStep = (grid.gridX + grid.gridY) % 2 === 0
        pose = leftStep ? 'heroLeftStep' : 'heroRightStep'
    }
    drawShape(ctx, hero, pose)
}

export function gameStateRenderSystem(ctx: CanvasRenderingContext2D) {
    const state = gameStateComponents.get(config.gameStateId)
    if (!state || state.status === 'play') return
    if (state.status === 'splash' || state.status === 'win') {
        drawHarborScene(ctx, performance.now(), state.status)
        return
    }
    ctx.fillStyle = '#171e29'
    ctx.fillRect(0, 0, config.canvasWidth, config.canvasHeight)
    if (loadedAssets.quay) ctx.drawImage(loadedAssets.quay, 0, 0, 960, 510)
    ctx.fillStyle = '#151728'
    ctx.fillRect(58, 143, 550, 312)
    ctx.fillStyle = '#ec8953'
    ctx.fillRect(58, 143, 54, 4)
    ctx.textAlign = 'left'
    ctx.font = 'bold 20px monospace'
    ctx.fillStyle = '#75e4cb'
    ctx.fillText('N I G H T   Q U A Y', 76, 180)
    const titles = {
        loading: 'LOADING',
        end: 'GAME OVER',
    }
    ctx.fillStyle = '#f1e6c9'
    ctx.font = 'bold 80px monospace'
    ctx.fillText(titles[state.status], 70, 275)
    ctx.fillStyle = '#aeb9be'
    ctx.font = '20px monospace'
    ctx.fillText(
        state.status === 'loading'
            ? 'Preparing the yard…'
            : 'WASD / Arrows to move   ·   R to restart',
        76,
        330
    )
    if (state.status !== 'loading') {
        ctx.fillStyle = '#d8fa83'
        ctx.fillRect(76, 380, 230, 50)
        ctx.font = 'bold 20px monospace'
        ctx.fillStyle = '#171e29'
        ctx.fillText('SPACE  ▸  REPLAY', 98, 412)
    }
    drawTile(ctx, 'target', 818, 175, 64)
    drawTile(ctx, 'movable', 792, 318, 96)
    drawTile(ctx, 'movable', 792, 414, 96)
    drawTile(ctx, 'hero', 650, 350, 160)
    for (let i = 0; i < 10; i++) drawTile(ctx, 'static', i * 96, 510, 96)
}

export function transitionRenderSystem(context: CanvasRenderingContext2D) {
    for (const transition of transitionComponents.values()) {
        if (transition.type !== 'fade-in') {
            continue
        }

        context.fillStyle = `rgba(0, 0, 0, ${Math.max(0, transition.alpha)})`
        context.fillRect(0, 0, config.canvasWidth, config.canvasHeight)
    }
}
