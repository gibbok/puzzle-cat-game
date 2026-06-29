import { config } from './config'
import { gameStateComponents } from './ecs'

export const assetsToLoad = {
    hero: 'https://picsum.photos/id/1025/60/60', // Placeholder image
    background: 'https://picsum.photos/id/1043/800/600', // Placeholder image
}

const loadedAssets: Record<string, HTMLImageElement> = {}
let totalAssets = Object.keys(assetsToLoad).length
let assetsLoadedCount = 0

export function loadAssets(
    manifest: Record<string, string>,
    onProgress: (loaded: number, total: number) => void,
    onComplete: () => void
) {
    for (let key in manifest) {
        if (manifest.hasOwnProperty(key)) {
            const img = new Image()
            img.src = manifest[key]

            img.onload = () => {
                loadedAssets[key] = img
                assetsLoadedCount++

                gameStateComponents.set(config.gameStateId, {
                    status: 'loading',
                    totalTarget: 0,
                    collectedTarget: 0,
                    level: 0,
                    totalAssetsLoaded: assetsLoadedCount,
                    totalAssetsToBeLoaded: totalAssets,
                })

                // Trigger progress callback
                onProgress(assetsLoadedCount, totalAssets)

                // Check if everything is done
                if (assetsLoadedCount === totalAssets) {
                    onComplete()
                    gameStateComponents.set(config.gameStateId, {
                        status: 'splash',
                        totalTarget: 0,
                        collectedTarget: 0,
                        level: 0,
                        totalAssetsLoaded: assetsLoadedCount,
                        totalAssetsToBeLoaded: totalAssets,
                    })
                }
            }

            img.onerror = () => {
                console.error(`Failed to load asset: ${manifest[key]}`)
                // Handle error or fallback if needed
            }
        }
    }
}
