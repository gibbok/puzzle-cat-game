import { config } from '../config'
import { spatialComponents } from '../components'
import type { SpatialComponent } from '../types'

export function setRect(
    id: string,
    type: SpatialComponent['type'],
    gridX: number,
    gridY: number,
    gridWidth: number,
    gridHeight: number
) {
    spatialComponents.set(id, {
        x: config.gridSize * gridX,
        y: config.gridSize * gridY,
        type,
        width: config.gridSize * gridWidth,
        height: config.gridSize * gridHeight,
        shapes: [
            {
                relX: 0,
                relY: 0,
                width: config.gridSize * gridWidth,
                height: config.gridSize * gridHeight,
            },
        ],
    })
}
