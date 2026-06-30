import { config } from './config'
import { rotationComponents, spatialComponents } from './components'
import type { Id, Rotation, SpatialComponent } from './types'

export type GridCell = {
    gridX: number
    gridY: number
}

type Point = {
    x: number
    y: number
}

export function getRotatableLCells(rotation: Rotation): GridCell[] {
    const cells: GridCell[] = [
        {
            gridX: rotation.pivotGridX,
            gridY: rotation.pivotGridY,
        },
    ]

    const armDirections = {
        0: [
            { gridX: 1, gridY: 0 },
            { gridX: 0, gridY: 1 },
        ],
        1: [
            { gridX: 0, gridY: 1 },
            { gridX: -1, gridY: 0 },
        ],
        2: [
            { gridX: -1, gridY: 0 },
            { gridX: 0, gridY: -1 },
        ],
        3: [
            { gridX: 0, gridY: -1 },
            { gridX: 1, gridY: 0 },
        ],
    }[rotation.orientation]

    for (const direction of armDirections) {
        for (let distance = 1; distance < rotation.armLength; distance++) {
            cells.push({
                gridX: rotation.pivotGridX + direction.gridX * distance,
                gridY: rotation.pivotGridY + direction.gridY * distance,
            })
        }
    }

    return cells
}

export function createSpatialFromCells(cells: GridCell[]): SpatialComponent {
    const minGridX = Math.min(...cells.map((cell) => cell.gridX))
    const maxGridX = Math.max(...cells.map((cell) => cell.gridX))
    const minGridY = Math.min(...cells.map((cell) => cell.gridY))
    const maxGridY = Math.max(...cells.map((cell) => cell.gridY))

    return {
        x: minGridX * config.gridSize,
        y: minGridY * config.gridSize,
        type: 'movable',
        width: (maxGridX - minGridX + 1) * config.gridSize,
        height: (maxGridY - minGridY + 1) * config.gridSize,
        shapes: cells.map((cell) => ({
            relX: (cell.gridX - minGridX) * config.gridSize,
            relY: (cell.gridY - minGridY) * config.gridSize,
            width: config.gridSize,
            height: config.gridSize,
        })),
    }
}

export function getRotatableLCellCenters(rotation: Rotation): Point[] {
    return getRotatableLCells(rotation).map((cell) => ({
        x: cell.gridX * config.gridSize + config.gridSize / 2,
        y: cell.gridY * config.gridSize + config.gridSize / 2,
    }))
}

export function syncRotatableLSpatial(entity: Id) {
    const rotation = rotationComponents.get(entity)

    if (!rotation) {
        return
    }

    spatialComponents.set(
        entity,
        createSpatialFromCells(getRotatableLCells(rotation))
    )
}
