import { componentShapes, entities } from './state'
import './style.css'

const CANVAS_WIDTH = 800
const CANVAS_HEIGHT = 600

const ball = {
    x: CANVAS_WIDTH / 2,
    y: CANVAS_HEIGHT / 2,
    vx: 150,
    radius: 10,
    draw(context: CanvasRenderingContext2D) {
        context.beginPath()
        context.arc(this.x, this.y, this.radius, 0, Math.PI * 2)
        context.fillStyle = 'white'
        context.fill()
        context.closePath()
    },
}

let t = new Date().getTime()

// Updates game state and redraws the canvas on each frame using delta time for frame-rate independent movement.
function update(context: CanvasRenderingContext2D) {
    const dt = (new Date().getTime() - t) / 1000
    t = new Date().getTime()
    ball.x += ball.vx * dt
    context.fillStyle = 'black'
    context.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)
    context.strokeStyle = 'orange'

    for (const entity of entities) {
        console.log(entity)
        if (componentShapes.has(entity)) {
            const cShape = componentShapes.get(entity)
            if (cShape) {
                const shapes = cShape?.shapes
                for (const shape of shapes) {
                    console.log(shape)
                    context.strokeRect(
                        cShape.x + shape.relX,
                        cShape.y + shape.relY,
                        shape.width,
                        shape.height
                    )
                }
            }
        }
    }
    ball.draw(context)
}

function gameLoop(context: CanvasRenderingContext2D) {
    window.requestAnimationFrame(() => gameLoop(context))
    update(context)
}

function init(context: CanvasRenderingContext2D, canvas: HTMLCanvasElement) {
    canvas.width = CANVAS_WIDTH
    canvas.height = CANVAS_HEIGHT
    gameLoop(context)
}

window.addEventListener('load', () => {
    const canvas = document.querySelector<HTMLCanvasElement>('#canvas')!
    const context = canvas.getContext('2d')
    if (context) {
        init(context, canvas)
    }
})
