import { config } from './config'
import {
    collisionSystem,
    shapeRenderSystem,
    gridInputSystem,
    gridMovementSystem,
} from './ecs'
import './style.css'

let t = new Date().getTime()

function drawBackground(context: CanvasRenderingContext2D) {
    context.fillStyle = 'black'
    context.fillRect(0, 0, config.canvasWidth, config.canvasHeight)
}

// Updates game state and redraws the canvas on each frame using delta time for frame-rate independent movement.
function update(context: CanvasRenderingContext2D) {
    t = new Date().getTime()

    gridInputSystem()
    gridMovementSystem()
    collisionSystem()

    drawBackground(context)
    drawGrid(context)
    shapeRenderSystem(context)
}

function gameLoop(context: CanvasRenderingContext2D) {
    window.requestAnimationFrame(() => gameLoop(context))
    update(context)
}

function drawGrid(context: CanvasRenderingContext2D) {
    context.fillStyle = 'rgba(255, 255, 255, 0.8)'
    for (let x = 0; x <= config.canvasWidth; x += config.gridSize) {
        for (let y = 0; y <= config.canvasHeight; y += config.gridSize) {
            context.fillRect(x, y, 2, 2)
        }
    }
}

function init(context: CanvasRenderingContext2D, canvas: HTMLCanvasElement) {
    canvas.width = config.canvasWidth
    canvas.height = config.canvasHeight
    gameLoop(context)
}

window.addEventListener('load', function () {
    const canvas = document.querySelector<HTMLCanvasElement>('#canvas')!
    const context = canvas.getContext('2d')
    if (context) {
        init(context, canvas)
    }
})
