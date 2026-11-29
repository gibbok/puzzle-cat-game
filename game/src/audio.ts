// Night Quay, a swung sixteen-bar chip-funk loop. Each lead row is one bar
// of eighth notes: zero is a rest and -1 ties the preceding note.
const score = [
    { root: 38, chord: [53, 57, 60, 64], lead: [0, 69, 72, -1, 76, 74, 0, 69] },
    { root: 43, chord: [53, 59, 62, 64], lead: [71, -1, 0, 67, 0, 69, 71, 74] },
    { root: 36, chord: [52, 55, 59, 62], lead: [76, -1, -1, 0, 74, 71, 67, 0] },
    { root: 45, chord: [55, 61, 64, 70], lead: [0, 70, 69, 67, 64, -1, 0, 68] },
    { root: 38, chord: [53, 57, 60, 64], lead: [69, 0, 72, -1, 76, 79, 0, 76] },
    { root: 43, chord: [53, 59, 62, 64], lead: [74, -1, 0, 71, 69, 67, 0, 62] },
    {
        root: 40,
        chord: [55, 59, 62, 65],
        lead: [67, 71, 74, -1, 0, 77, 76, 74],
    },
    { root: 45, chord: [55, 61, 64, 70], lead: [73, -1, 69, 0, 0, 0, 64, 67] },
    { root: 41, chord: [57, 60, 64, 67], lead: [81, -1, -1, 0, 79, -1, 76, 0] },
    { root: 46, chord: [56, 62, 65, 67], lead: [77, -1, 74, 0, 72, -1, -1, 0] },
    {
        root: 40,
        chord: [55, 59, 62, 65],
        lead: [79, -1, 77, 76, 0, 74, -1, 71],
    },
    { root: 45, chord: [55, 61, 64, 70], lead: [73, -1, -1, 0, 76, 0, 70, 69] },
    { root: 38, chord: [53, 57, 60, 64], lead: [0, 69, 72, -1, 76, 74, 0, 81] },
    { root: 43, chord: [53, 59, 62, 64], lead: [79, -1, 74, 71, 0, 69, 67, 0] },
    { root: 36, chord: [52, 55, 59, 62], lead: [76, -1, 79, 0, 74, 71, 0, 67] },
    { root: 45, chord: [55, 61, 64, 70], lead: [69, -1, -1, 0, 0, 64, 67, 68] },
]

let audio: AudioContext | undefined
let master: GainNode | undefined
let muted = false
let step = 0
let nextBeat = 0
const eighth = 60 / 108 / 2
let drumNoise: AudioBuffer
let leadWave: PeriodicWave

function unlock() {
    if (!window.AudioContext || muted) return
    if (!audio) {
        audio = new AudioContext()
        // A quarter-duty pulse has the hollow reed sound of a handheld synth.
        const real = new Float32Array(32)
        for (let n = 1; n < real.length; n++)
            real[n] = Math.sin((n * Math.PI) / 4) / n
        leadWave = audio.createPeriodicWave(real, new Float32Array(real.length))
        drumNoise = audio.createBuffer(1, 4096, audio.sampleRate)
        const samples = drumNoise.getChannelData(0)
        let register = 1
        for (let i = 0; i < samples.length; i++) {
            register =
                (register >> 1) | (((register ^ (register >> 1)) & 1) << 14)
            samples[i] = register & 1 ? 1 : -1
        }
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
    window.addEventListener('click', unlock)
    unlock()
}

function tone(
    type: OscillatorType | 'pulse',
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
    if (type === 'pulse') osc.setPeriodicWave(leadWave)
    else osc.type = type
    osc.frequency.setValueAtTime(hz, when)
    if (slide)
        osc.frequency.exponentialRampToValueAtTime(
            hz * 2 ** (slide / 12),
            when + length
        )
    amp.gain.setValueAtTime(0, when)
    amp.gain.linearRampToValueAtTime(volume, when + 0.006)
    if (type === 'pulse')
        amp.gain.exponentialRampToValueAtTime(
            volume * 0.55,
            when + length * 0.72
        )
    amp.gain.exponentialRampToValueAtTime(0.0001, when + length)
    osc.connect(amp).connect(master)
    osc.start(when)
    osc.stop(when + length)
}

function noiseHit(when: number, snare: boolean, accent: number) {
    if (!audio || !master) return
    const source = audio.createBufferSource()
    source.buffer = drumNoise
    source.loop = true
    const filter = audio.createBiquadFilter()
    filter.type = 'highpass'
    filter.frequency.value = snare ? 1500 : 6500
    const gain = audio.createGain()
    const end = when + (snare ? 0.105 : 0.035)
    gain.gain.setValueAtTime(0, when)
    gain.gain.linearRampToValueAtTime(accent, when + 0.002)
    gain.gain.exponentialRampToValueAtTime(0.0001, end)
    source.connect(filter).connect(gain).connect(master)
    source.start(when)
    source.stop(end)
}

function playBarStep(barIndex: number, beat: number, when: number) {
    const { root, chord, lead } = score[barIndex]
    const bridge = barIndex >= 8 && barIndex < 12
    if (lead[beat] > 0) {
        let ticks = 1
        while (lead[beat + ticks] === -1) ticks++
        tone('pulse', lead[beat], when, eighth * (ticks - 0.16), 0.065)
    }

    // Bass anticipates the next chord by a semitone on the last upbeat.
    if (beat === 0 || beat === 3 || beat === 4 || beat === 6 || beat === 7) {
        const nextRoot = score[(barIndex + 1) % score.length].root
        const bass = [
            root,
            0,
            0,
            root + 7,
            root + 12,
            0,
            root + 7,
            nextRoot - 1,
        ]
        tone(
            'triangle',
            bass[beat],
            when,
            eighth * (beat === 0 ? 2 : 0.85),
            0.21
        )
    }
    if (bridge) {
        tone('triangle', chord[[0, 2, 1, 3][beat % 4]] + 12, when, 0.18, 0.07)
    } else if (beat === 1 || beat === 5) {
        for (const note of chord) tone('square', note, when, 0.105, 0.016)
    }

    if (beat === 0 || beat === 4 || (beat === 7 && barIndex % 2 === 1))
        tone('sine', 47, when, 0.13, 0.24, -17)
    if (beat === 2 || beat === 6) {
        noiseHit(when, true, 0.12)
        tone('triangle', 55, when, 0.075, 0.12, -10)
    } else noiseHit(when, false, beat % 2 ? 0.048 : 0.032)
    if (beat === 7 && barIndex % 4 === 3)
        noiseHit(when + eighth * 0.43, true, 0.072)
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
        const beat = step % 8
        playBarStep(Math.floor(step / 8), beat, nextBeat)
        step = (step + 1) % (score.length * 8)
        nextBeat += eighth * (beat % 2 === 0 ? 1.12 : 0.88)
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
