import { loadedAssets } from './assets'

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

// Horizontal cloud bands in the moonlit sky, in title-art pixels.
const clouds = [
    [326, 73, 37],
    [392, 83, 41],
    [342, 91, 22],
    [307, 94, 71],
]

export function drawHarborScene(
    ctx: CanvasRenderingContext2D,
    time: number,
    scene: 'splash' | 'win' | 'end'
) {
    const { title, victory, courierIdle } = loadedAssets
    const artwork = { splash: title, win: victory, end: loadedAssets.defeat }[
        scene
    ]
    ctx.save()
    ctx.scale(
        ctx.canvas.width / artwork.naturalWidth,
        ctx.canvas.height / artwork.naturalHeight
    )
    ctx.drawImage(artwork, 0, 0)

    if (scene === 'end') {
        const frame = reducedMotion.matches ? 3 : Math.floor(time / 145) % 10
        ctx.drawImage(
            loadedAssets.cryingCat,
            frame * 32,
            0,
            32,
            32,
            176,
            137,
            128,
            128
        )
        ctx.restore()
        return
    }

    ctx.fillStyle = '#394860'
    const cloudTime = reducedMotion.matches ? time / 2 : time
    const travel = reducedMotion.matches ? 3 : 8
    clouds.forEach(([x, y, width], layer) => {
        const drift = Math.round(
            travel * Math.sin(cloudTime / (2600 + layer * 400) + layer)
        )
        ctx.fillRect(x + drift, y, width, 2)
        ctx.fillRect(x + drift + 9, y - 1, Math.floor(width / 2), 1)
    })

    const tick = Math.floor(time / (reducedMotion.matches ? 350 : 135))
    const frame = tick % 12
    ctx.drawImage(courierIdle, frame * 40, 0, 40, 36, 72, 181, 80, 72)

    // Displace thin slices of the painted water, leaving the pier and prompt still.
    for (let y = 181; y < 293; y += 4) {
        const left = scene === 'splash' && y >= 242 && y <= 270 ? 315 : 151
        const drift = Math.round(3 * Math.sin(y * 0.24 + tick * 0.45))
        ctx.drawImage(
            artwork,
            left + drift,
            y,
            476 - left,
            2,
            left,
            y,
            476 - left,
            2
        )
    }

    // Stagger short crests along the moon's widening reflection.
    for (let i = 0; i < 14; i++) {
        const phase = (tick + i * 5) % 18
        const light = Math.sin((phase * Math.PI) / 18)
        const x = 383 + Math.round(Math.sin(i * 7) * (6 + i * 1.8)) + phase - 9
        const y = 184 + i * 8
        ctx.globalAlpha = light * 0.78
        ctx.fillStyle = '#e4c59f'
        ctx.fillRect(x, y, 2 + Math.round(light * (6 + i / 2)), 1)
        ctx.fillStyle = '#8ea4a9'
        ctx.fillRect(x - 4, y + 2, 3 + Math.round(light * 5), 1)
    }
    ctx.restore()
}
