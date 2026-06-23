const blockSize = 50

export const config = {
    heroId: 'hero',
    blockSize,

    // Alias mapping to ensure the grid systems and rendering maps
    // stay completely unified on the same dimensions.
    gridSize: blockSize,

    canvasWidth: blockSize * 24,
    canvasHeight: blockSize * 14,
}
