import { config } from './config'
import { shapeComponents } from './ecs'

export const initShapeComponents = () => {
    shapeComponents.set(config.heroId, {
        x: config.blockSize * 3,
        y: config.blockSize * 4,
        width: config.blockSize,
        height: config.blockSize,
        shapes: [
            {
                relX: 0,
                relY: 0,
                width: config.blockSize,
                height: config.blockSize,
            },
        ],
    })

    shapeComponents.set('shape-t', {
        x: config.blockSize,
        y: config.blockSize * 3,
        width: config.blockSize * 5,
        height: config.blockSize * 4,
        shapes: [
            {
                // horizzontal
                relX: 0,
                relY: 0,
                width: config.blockSize * 5,
                height: config.blockSize,
            },
            {
                // vertical
                relX: config.blockSize * 2,
                relY: config.blockSize,
                width: config.blockSize,
                height: config.blockSize * 3,
            },
        ],
    })

    shapeComponents.set('shape-l', {
        x: config.blockSize * 8,
        y: config.blockSize * 3,
        width: config.blockSize * 5,
        height: config.blockSize * 4,
        shapes: [
            {
                // horizzontal
                relX: 0,
                relY: 0,
                width: config.blockSize * 5,
                height: config.blockSize,
            },
            {
                // vertical
                relX: config.blockSize * 4,
                relY: config.blockSize,
                width: config.blockSize,
                height: config.blockSize * 3,
            },
        ],
    })
}
