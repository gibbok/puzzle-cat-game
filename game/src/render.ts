import { config } from './config'
import { rotationAnimationComponents, rotationComponents } from './components'
import { getRotatableLCells } from './rotatable-l'
import type { Id, SpatialComponent } from './types'

export function renderShapePartWithSprite(
    context: CanvasRenderingContext2D,
    spatial: SpatialComponent,
    image: HTMLImageElement
) {
    for (const innerShape of spatial.shapes) {
        // calcualte how many tiles
        const tilesX = innerShape.width / config.gridSize
        const tilesY = innerShape.height / config.gridSize

        // Nest the loops to cover the entire 2D grid area
        for (let x = 0; x < tilesX; x++) {
            for (let y = 0; y < tilesY; y++) {
                // Calculate the exact screen positions for this specific tile
                const drawX = spatial.x + innerShape.relX + x * config.gridSize
                const drawY = spatial.y + innerShape.relY + y * config.gridSize

                context.drawImage(
                    image,
                    384,
                    668, // Source X, Y (from your sprite sheet)
                    64,
                    64, // Source Width, Height
                    drawX, // Destination X
                    drawY, // Destination Y
                    config.gridSize,
                    config.gridSize // Destination Width, Height
                )
            }
        }
    }
}

export function renderShapePart(
    context: CanvasRenderingContext2D,
    spatial: SpatialComponent,
    shape: SpatialComponent['shapes'][number],
    fillStyle: string
) {
    context.fillStyle = fillStyle
    context.fillRect(
        spatial.x + shape.relX,
        spatial.y + shape.relY,
        shape.width,
        shape.height
    )
}

export function renderShapePartIdLabels(
    context: CanvasRenderingContext2D,
    entity: Id,
    spatial: SpatialComponent,
    shape: SpatialComponent['shapes'][number]
) {
    const tilesX = shape.width / config.gridSize
    const tilesY = shape.height / config.gridSize

    context.save()
    context.font = '8px sans-serif'
    context.textAlign = 'left'
    context.textBaseline = 'top'
    context.lineWidth = 2

    for (let x = 0; x < tilesX; x++) {
        for (let y = 0; y < tilesY; y++) {
            const drawX = spatial.x + shape.relX + x * config.gridSize + 2
            const drawY = spatial.y + shape.relY + y * config.gridSize + 2
            const maxWidth = config.gridSize - 4

            context.strokeStyle = 'rgba(0, 0, 0, 0.85)'
            context.strokeText(entity, drawX, drawY, maxWidth)
            context.fillStyle = 'white'
            context.fillText(entity, drawX, drawY, maxWidth)
        }
    }

    context.restore()
}

export function renderAnimatedRotatableL(
    context: CanvasRenderingContext2D,
    entity: Id
): boolean {
    const rotation = rotationComponents.get(entity)
    const animation = rotationAnimationComponents.get(entity)

    if (!rotation || !animation) {
        return false
    }

    const pivotX = (rotation.pivotGridX + 0.5) * config.gridSize
    const pivotY = (rotation.pivotGridY + 0.5) * config.gridSize
    const angle = animation.direction * animation.progress * (Math.PI / 2)
    const cells = getRotatableLCells({
        ...rotation,
        orientation: animation.fromOrientation,
    })

    context.save()
    context.translate(pivotX, pivotY)
    context.rotate(angle)
    context.fillStyle = 'rgba(0, 255, 255, 0.5)'

    for (const cell of cells) {
        context.fillRect(
            cell.gridX * config.gridSize - pivotX,
            cell.gridY * config.gridSize - pivotY,
            config.gridSize,
            config.gridSize
        )
    }

    context.restore()

    return true
}
