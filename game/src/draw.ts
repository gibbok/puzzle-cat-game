import { config } from './config'
import { drawTile } from './render'

export function drawBackground(context: CanvasRenderingContext2D) {
    for (let x = 0; x < config.canvasWidth; x += config.gridSize) {
        for (let y = 0; y < config.canvasHeight; y += config.gridSize) {
            drawTile(context, 'floor', x, y)
        }
    }
}
