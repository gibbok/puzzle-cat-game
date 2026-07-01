import { loadedAssets } from './assets'
import { config } from './config'
import {
    collisionComponents,
    gameStateComponents,
    spatialComponents,
    transitionComponents,
} from './components'
import {
    renderAnimatedRotatableL,
    renderShapePart,
    renderShapePartIdLabels,
    renderShapePartWithSprite,
} from './render'

export function shapeRenderSystem(context: CanvasRenderingContext2D) {
    for (const [entity, spatial] of spatialComponents.entries()) {
        const isColliding = collisionComponents.has(entity)

        // Render bounding boxes.
        context.strokeStyle = 'green'
        context.strokeRect(spatial.x, spatial.y, spatial.width, spatial.height)

        if (renderAnimatedRotatableL(context, entity)) {
            continue
        }

        const shapes = spatial.shapes
        for (const shape of shapes) {
            if (entity === config.heroId) {
                renderShapePart(context, spatial, shape, 'peru')
            } else {
                if (spatial.type === 'movable') {
                    renderShapePart(
                        context,
                        spatial,
                        shape,
                        'rgba(0, 255, 255, 0.5)'
                    )
                }
                if (spatial.type === 'hole') {
                    renderShapePart(
                        context,
                        spatial,
                        shape,
                        'rgba(255, 255, 255, 0.5)'
                    )
                }
                if (spatial.type === 'static') {
                    renderShapePart(
                        context,
                        spatial,
                        shape,
                        'rgba(0, 0, 255, 0.5)'
                    )

                    renderShapePartWithSprite(
                        context,
                        spatial,
                        loadedAssets['spriteBlocks']
                    )
                }
                if (spatial.type === 'target') {
                    renderShapePart(context, spatial, shape, 'yellow')
                }
            }

            if (isColliding) {
                renderShapePart(context, spatial, shape, 'rgba(255, 0, 0, 0.4)')
            }

            renderShapePartIdLabels(context, entity, spatial, shape)
        }
    }
}

export function gameStateRenderSystem(context: CanvasRenderingContext2D) {
    for (const [entity, gameState] of gameStateComponents.entries()) {
        if (entity !== config.gameStateId) {
            continue
        }

        if (gameState.status === 'loading') {
            context.clearRect(0, 0, config.canvasWidth, config.canvasHeight)
            context.fillStyle = '#000000'
            context.fillRect(0, 0, config.canvasWidth, config.canvasHeight)

            context.textAlign = 'center'
            const centerX = config.canvasWidth / 2

            context.fillStyle = '#ffffff'
            context.font = '48px serif'
            context.fillText(
                `Loading ${gameState.totalAssetsLoaded} of ${gameState.totalAssetsToBeLoaded}`,
                centerX,
                200
            )

            context.fillStyle = '#aaaaaa'
            context.font = '24px serif'
            context.fillText('Please wait!!!', centerX, 260)
        }
        if (gameState.status === 'splash') {
            context.clearRect(0, 0, config.canvasWidth, config.canvasHeight)
            context.fillStyle = '#000000'
            context.fillRect(0, 0, config.canvasWidth, config.canvasHeight)

            context.textAlign = 'center'
            const centerX = config.canvasWidth / 2

            context.fillStyle = '#ffffff'
            context.font = '48px serif'
            context.fillText('Welcome!', centerX, 200)

            context.fillStyle = '#aaaaaa'
            context.font = '24px serif'
            context.fillText('Press Spacebar to start the game', centerX, 260)
        }
        if (gameState.status === 'end') {
            context.clearRect(0, 0, config.canvasWidth, config.canvasHeight)
            context.fillStyle = '#000000'
            context.fillRect(0, 0, config.canvasWidth, config.canvasHeight)

            context.textAlign = 'center'
            const centerX = config.canvasWidth / 2

            context.fillStyle = '#ffffff'
            context.font = '48px serif'
            context.fillText('Game Over', centerX, 200)

            context.fillStyle = '#aaaaaa'
            context.font = '24px serif'
            context.fillText('Press Spacebar to Re-start', centerX, 260)
        }

        if (gameState.status === 'win') {
            context.clearRect(0, 0, config.canvasWidth, config.canvasHeight)
            context.fillStyle = '#000000'
            context.fillRect(0, 0, config.canvasWidth, config.canvasHeight)

            context.textAlign = 'center'
            const centerX = config.canvasWidth / 2

            context.fillStyle = '#ffffff'
            context.font = '48px serif'
            context.fillText('You win the game!!!', centerX, 200)

            context.fillStyle = '#aaaaaa'
            context.font = '24px serif'
            context.fillText('Press Spacebar to Re-start', centerX, 260)
        }
    }
}

export function transitionRenderSystem(context: CanvasRenderingContext2D) {
    for (const transition of transitionComponents.values()) {
        if (transition.type !== 'fade-in') {
            continue
        }

        context.fillStyle = `rgba(0, 0, 0, ${Math.max(0, transition.alpha)})`
        context.fillRect(0, 0, config.canvasWidth, config.canvasHeight)
    }
}
