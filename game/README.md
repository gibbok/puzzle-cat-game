# Game Puzzle Boy

## Movement speed

Grid movement uses frame-rate independent timing. A grid component's `speed`
value is measured in pixels per second, not pixels per frame.

For example, `speed: 300` means the entity moves 300 pixels per second. With the
current 32 px grid size, one tile takes about `32 / 300 = 0.107` seconds.
