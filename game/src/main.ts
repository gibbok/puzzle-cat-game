import './style.css'

const CANVAS_WIDTH = 800
const CANVAS_HEIGHT = 600

window.addEventListener('load', () => {
    const canvas = document.querySelector<HTMLCanvasElement>('#canvas')!
    canvas.width = CANVAS_WIDTH
    canvas.height = CANVAS_HEIGHT

    const ctx = canvas.getContext('2d')
    if (ctx) {
        ctx.fillStyle = 'black'
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)
    }
})
