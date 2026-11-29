// Night Quay in 4/4: a triangle bass under a syncopated pulse-wave melody.
// Each row spans one bar. Zeroes leave room for the puzzle sounds.
const score = [
    { bass: 50, notes: [69, 0, 72, 76, 0, 72, 69, 0] },
    { bass: 55, notes: [71, 0, 74, 0, 69, 67, 0, 0] },
    { bass: 48, notes: [67, 0, 71, 74, 0, 71, 67, 0] },
    { bass: 53, notes: [69, 0, 65, 0, 67, 0, 0, 0] },
    { bass: 50, notes: [69, 72, 0, 76, 79, 0, 76, 0] },
    { bass: 55, notes: [74, 0, 71, 0, 69, 67, 0, 74] },
    { bass: 48, notes: [76, 0, 74, 71, 0, 67, 0, 0] },
    { bass: 45, notes: [69, 0, 64, 0, 67, 0, 68, 0] },
]

let audio: AudioContext | undefined
let master: GainNode | undefined
let muted = false
let step = 0
let nextBeat = 0
const eighth = 60 / 102 / 2

function unlock() {
    if (!window.AudioContext || muted) return
    if (!audio) {
        audio = new AudioContext()
        master = audio.createGain()
        master.gain.value = 0.55
        master.connect(audio.destination)
    }
    if (audio.state === 'suspended') void audio.resume().catch(() => {})
}

export function initAudio(button: HTMLButtonElement) {
    function toggle() {
        muted = !muted
        button.textContent = muted ? 'M · Sound off' : 'M · Sound on'
        button.setAttribute('aria-pressed', String(!muted))
        if (audio && master)
            master.gain.setTargetAtTime(
                muted ? 0 : 0.55,
                audio.currentTime,
                0.01
            )
        unlock()
    }
    button.addEventListener('click', (event) => {
        toggle()
        if (event.detail > 0) button.blur()
    })
    window.addEventListener('keydown', (event) => {
        if (event.metaKey || event.ctrlKey || event.altKey || event.repeat)
            return
        if (event.code === 'KeyM') toggle()
        else unlock()
    })
    window.addEventListener('pointerdown', unlock)
}

function tone(
    type: OscillatorType,
    note: number,
    when: number,
    length: number,
    volume: number,
    slide = 0
) {
    if (!audio || !master) return
    const osc = audio.createOscillator()
    const amp = audio.createGain()
    const hz = 440 * 2 ** ((note - 69) / 12)
    osc.type = type
    osc.frequency.setValueAtTime(hz, when)
    if (slide)
        osc.frequency.exponentialRampToValueAtTime(
            hz * 2 ** (slide / 12),
            when + length
        )
    amp.gain.setValueAtTime(0, when)
    amp.gain.linearRampToValueAtTime(volume, when + 0.006)
    amp.gain.exponentialRampToValueAtTime(0.0001, when + length)
    osc.connect(amp).connect(master)
    osc.start(when)
    osc.stop(when + length)
}

export function updateMusic(playing: boolean) {
    if (
        !playing ||
        !audio ||
        audio.state !== 'running' ||
        muted ||
        document.hidden
    )
        return
    const now = audio.currentTime
    nextBeat = Math.max(now, nextBeat)
    while (nextBeat < now + 0.1) {
        const bar = score[Math.floor(step / 8)]
        const beat = step % 8
        const note = bar.notes[beat]
        if (note) tone('square', note, nextBeat, eighth * 0.9, 0.055)
        if (beat % 2 === 0)
            tone(
                'triangle',
                bar.bass + (beat === 6 ? 7 : 0),
                nextBeat,
                eighth * 1.65,
                0.23
            )
        if (beat === 2 || beat === 6)
            tone('triangle', 92, nextBeat, 0.045, 0.07, -18)
        step = (step + 1) % (score.length * 8)
        nextBeat += eighth
    }
}

export function playEffect(
    effect: 'step' | 'push' | 'rotate' | 'collect' | 'fall'
) {
    if (!audio || audio.state !== 'running' || muted) return
    const now = audio.currentTime
    switch (effect) {
        case 'step':
            tone('triangle', 54, now, 0.045, 0.14, -8)
            break
        case 'push':
            tone('sawtooth', 43, now, 0.12, 0.09, -10)
            break
        case 'rotate':
            tone('square', 55, now, 0.14, 0.08, 12)
            break
        case 'collect':
            for (const [i, note] of [79, 83, 86, 91].entries())
                tone('square', note, now + i * 0.065, 0.16, 0.095)
            break
        case 'fall':
            tone('triangle', 74, now, 0.48, 0.3, -31)
            break
    }
}
