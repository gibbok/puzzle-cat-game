import { config } from './config'

export function drawBackground(context: CanvasRenderingContext2D) {
    context.fillStyle = 'black'
    context.fillRect(0, 0, config.canvasWidth, config.canvasHeight)
}

export function drawGrid(context: CanvasRenderingContext2D) {
    context.fillStyle = 'rgba(255, 255, 255, 0.8)'
    for (let x = 0; x <= config.canvasWidth; x += config.gridSize) {
        for (let y = 0; y <= config.canvasHeight; y += config.gridSize) {
            context.fillRect(x, y, 2, 2)
        }
    }
}
