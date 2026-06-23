import { config } from './config'
import { drawBackground, drawGrid } from './draw'
import {
    collisionSystem,
    shapeRenderSystem,
    gridInputSystem,
    gridMovementSystem,
} from './ecs'
import './style.css'

let t = new Date().getTime()

// Updates game state and redraws the canvas on each frame using delta time for frame-rate independent movement.
function update(context: CanvasRenderingContext2D) {
    t = new Date().getTime()

    gridInputSystem()
    gridMovementSystem()
    // collisionSystem() // TODO: use maybe later, otherwise remove

    drawBackground(context)
    drawGrid(context)
    shapeRenderSystem(context)
}

function gameLoop(context: CanvasRenderingContext2D) {
    window.requestAnimationFrame(() => gameLoop(context))
    update(context)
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
