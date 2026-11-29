import { initAudio, updateMusic } from './audio'
import { gameStateComponents } from './components'
import { assetsToLoad, loadAssets } from './assets'
import { config } from './config'
import { drawBackground } from './draw'
import {
    gridInputSystem,
    gridMovementSystem,
    gameStateSystem,
    rotationAnimationSystem,
    transitionSystem,
} from './ecs'
import {
    gameStateRenderSystem,
    shapeRenderSystem,
    transitionRenderSystem,
} from './render-systems'
import { levels } from './levels/levels'
import './style.css'

const maxDeltaSeconds = 0.1
let lastFrameTime: number | null = null

// Updates game state and redraws the canvas on each frame using delta time for frame-rate independent movement.
function update(context: CanvasRenderingContext2D, deltaSeconds: number) {
    gridInputSystem()
    gridMovementSystem(deltaSeconds)
    rotationAnimationSystem(deltaSeconds)
    gameStateSystem()
    transitionSystem(deltaSeconds)
    const status = gameStateComponents.get(config.gameStateId)?.status
    updateMusic(status === 'splash' || status === 'play')

    drawBackground(context)
    shapeRenderSystem(context)
    gameStateRenderSystem(context)
    transitionRenderSystem(context)
}

function gameLoop(context: CanvasRenderingContext2D, timestamp: number) {
    const deltaSeconds =
        lastFrameTime === null
            ? 0
            : Math.min((timestamp - lastFrameTime) / 1000, maxDeltaSeconds)

    lastFrameTime = timestamp

    update(context, deltaSeconds)
    window.requestAnimationFrame((nextTimestamp) =>
        gameLoop(context, nextTimestamp)
    )
}

function init(context: CanvasRenderingContext2D, canvas: HTMLCanvasElement) {
    canvas.width = config.canvasWidth
    canvas.height = config.canvasHeight
    context.imageSmoothingEnabled = false
    initAudio(document.querySelector<HTMLButtonElement>('#sound')!)
    loadAssets(
        assetsToLoad,
        (count, total) => {
            console.log('laoding ' + count + '  of ' + total)
        },
        () => {
            if (import.meta.env.DEV) {
                const level = new URLSearchParams(window.location.search).get(
                    'level'
                )
                if (level && /^[1-9][0-9]*$/.test(level))
                    levels[`level${level}`]?.()
            }
        }
    )
    window.requestAnimationFrame((timestamp) => gameLoop(context, timestamp))
}

window.addEventListener('load', function () {
    const canvas = document.querySelector<HTMLCanvasElement>('#canvas')!
    const context = canvas.getContext('2d')
    if (context) {
        init(context, canvas)
    }
})
