import {
    setGameStateComponentOnLoading,
    setGameStateComponentOnSpash,
} from './ecs'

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
    setGameStateComponentOnLoading()

    for (let key in manifest) {
        if (manifest.hasOwnProperty(key)) {
            const img = new Image()
            img.src = manifest[key]

            img.onload = () => {
                loadedAssets[key] = img
                assetsLoadedCount++

                // Trigger progress callback
                onProgress(assetsLoadedCount, totalAssets)

                // Check if everything is done
                if (assetsLoadedCount === totalAssets) {
                    setGameStateComponentOnSpash()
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
