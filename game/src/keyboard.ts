// Keyboard tracking state for active inputs
export const keysPressed: Record<string, boolean> = {
    ArrowUp: false,
    ArrowDown: false,
    ArrowLeft: false,
    ArrowRight: false,
    KeyR: false,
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
    KeyR: 'KeyR',
    w: 'ArrowUp',
    s: 'ArrowDown',
    a: 'ArrowLeft',
    d: 'ArrowRight',
    r: 'KeyR',
    W: 'ArrowUp',
    S: 'ArrowDown',
    A: 'ArrowLeft',
    D: 'ArrowRight',
    R: 'KeyR',
    Space: 'Space',
    ' ': 'Space',
}

window.addEventListener('keydown', (e) => {
    if (e.target instanceof HTMLButtonElement && e.code === 'Space') return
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
