import './style.css'

const CANVAS_WIDTH = 800
const CANVAS_HEIGHT = 600
const BALL_RADIUS = 10

const ball = {
    x: CANVAS_WIDTH / 2,
    y: CANVAS_HEIGHT / 2,
    vx: 150,
    radius: BALL_RADIUS,
    draw(ctx: CanvasRenderingContext2D) {
        ctx.beginPath()
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2)
        ctx.fillStyle = 'white'
        ctx.fill()
        ctx.closePath()
    },
}

let t = new Date().getTime()

window.addEventListener('load', () => {
    const canvas = document.querySelector<HTMLCanvasElement>('#canvas')!
    canvas.width = CANVAS_WIDTH
    canvas.height = CANVAS_HEIGHT

    const ctx = canvas.getContext('2d')
    if (ctx) {
        animFrame()

        function animFrame() {
            window.requestAnimationFrame(animFrame)
            onEachStep()
        }
        function onEachStep() {
            const dt = (new Date().getTime() - t) / 1000
            t = new Date().getTime()
            ball.x += ball.vx * dt
            ctx!.fillStyle = 'black'
            ctx!.fillRect(0, 0, canvas.width, canvas.height)
            ball.draw(ctx!)
        }
    }
})
