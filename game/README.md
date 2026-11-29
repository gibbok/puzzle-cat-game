# Puzzle Cat

## Preview a level

Run `npm run dev` from this directory, then add `?level=2` to the dev server
URL to open level 2 directly. Use any level number from 1 to 10. Missing or
invalid values open the splash screen. The production build ignores the parameter.

## Movement speed

Grid movement uses frame-rate independent timing. A grid component's `speed`
value is measured in pixels per second, not pixels per frame.

For example, `speed: 300` means the entity moves 300 pixels per second. With the
current 32 px grid size, one tile takes about `32 / 300 = 0.107` seconds.
