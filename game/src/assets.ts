import { config } from './config'
import { gameStateComponents } from './components'

export const assetsToLoad = {
    turntable: new URL('./assets/turntable.png', import.meta.url).href,
    courierIdle: new URL('./assets/courier-idle.png', import.meta.url).href,
    defeat: new URL('./assets/night-quay-end.png', import.meta.url).href,
    cryingCat: new URL('./assets/courier-cry.png', import.meta.url).href,
    victory: new URL('./assets/night-quay-win.png', import.meta.url).href,
    title: new URL('./assets/night-quay-title.png', import.meta.url).href,
    quay: new URL('./assets/quay.png', import.meta.url).href,
    freightYard: new URL('./assets/freight-yard.png', import.meta.url).href,
}

export const loadedAssets: Record<string, HTMLImageElement> = {}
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
                    gameStateComponents.set(config.gameStateId, {
                        status: 'splash',
                        totalTarget: 0,
                        collectedTarget: 0,
                        level: 0,
                        totalAssetsLoaded: assetsLoadedCount,
                        totalAssetsToBeLoaded: totalAssets,
                    })
                    onComplete()
                }
            }

            img.onerror = () => {
                console.error(`Failed to load asset: ${manifest[key]}`)
                // Handle error or fallback if needed
            }
        }
    }
}
