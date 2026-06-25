// Keyboard tracking state for active inputs
export const keysPressed: Record<string, boolean> = {
    ArrowUp: false,
    ArrowDown: false,
    ArrowLeft: false,
    ArrowRight: false,
    Space: false,
}

const keyMap: Record<string, string> = {
    ArrowUp: 'ArrowUp',
    ArrowDown: 'ArrowDown',
    ArrowLeft: 'ArrowLeft',
    ArrowRight: 'ArrowRight',
    KeyW: 'ArrowUp',
    KeyS: 'ArrowDown',
    KeyA: 'ArrowLeft',
    KeyD: 'ArrowRight',
    w: 'ArrowUp',
    s: 'ArrowDown',
    a: 'ArrowLeft',
    d: 'ArrowRight',
    W: 'ArrowUp',
    S: 'ArrowDown',
    A: 'ArrowLeft',
    D: 'ArrowRight',
    Space: 'Space',
    ' ': 'Space',
}

window.addEventListener('keydown', (e) => {
    if (e.repeat) {
        return
    }
    const mappedKey = keyMap[e.key] || keyMap[e.code]
    if (mappedKey && mappedKey in keysPressed) {
        keysPressed[mappedKey] = true
        e.preventDefault()
    }
})
window.addEventListener('keyup', (e) => {
    const mappedKey = keyMap[e.key] || keyMap[e.code]
    if (mappedKey && mappedKey in keysPressed) {
        keysPressed[mappedKey] = false
    }
})
