import { assetsToLoad, loadAssets } from './assets'
import { config } from './config'
import { drawBackground, drawGrid } from './draw'
import {
    shapeRenderSystem,
    gridInputSystem,
    gridMovementSystem,
    gameStateRenderSystem,
    gameStateSystem,
    rotationAnimationSystem,
    transitionRenderSystem,
    transitionSystem,
    setGameStateComponentOnLoading,
    setGameStateComponentOnSpash,
} from './ecs'
import './style.css'

// Updates game state and redraws the canvas on each frame using delta time for frame-rate independent movement.
function update(context: CanvasRenderingContext2D) {
    gridInputSystem()
    gridMovementSystem()
    rotationAnimationSystem()
    gameStateSystem()
    transitionSystem()

    drawBackground(context)
    drawGrid(context)
    shapeRenderSystem(context)
    gameStateRenderSystem(context)
    transitionRenderSystem(context)
}

function gameLoop(context: CanvasRenderingContext2D) {
    window.requestAnimationFrame(() => gameLoop(context))
    update(context)
}

function init(context: CanvasRenderingContext2D, canvas: HTMLCanvasElement) {
    canvas.width = config.canvasWidth
    canvas.height = config.canvasHeight
    setGameStateComponentOnLoading()
    loadAssets(
        assetsToLoad,
        (count, total) => {
            console.log('laoding ' + count + '  of ' + total)
        },
        () => {
            console.log('completed loading')
            setGameStateComponentOnSpash()
        }
    )
    gameLoop(context)
}

window.addEventListener('load', function () {
    const canvas = document.querySelector<HTMLCanvasElement>('#canvas')!
    const context = canvas.getContext('2d')
    if (context) {
        init(context, canvas)
    }
})
