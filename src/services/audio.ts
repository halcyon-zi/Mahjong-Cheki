import { create } from 'zustand'
import type { DrawResult } from '@/types'

const key = 'mahjong-cheki.muted'
let audio: AudioContext | undefined

function readMuted() {
  try {
    return localStorage.getItem(key) === 'true'
  } catch {
    return false
  }
}

export const useMuted = create<boolean>(() => readMuted())

export function toggleMute() {
  const muted = !useMuted.getState()
  useMuted.setState(muted)
  try {
    localStorage.setItem(key, String(muted))
  } catch {
    // Keep the preference in memory.
  }
  if (muted) {
    void audio?.close().catch(() => {})
    audio = undefined
  } else playSound('draw')
}

export function enableAudio() {
  if (useMuted.getState() || typeof AudioContext === 'undefined') return
  try {
    audio ??= new AudioContext()
    if (audio.state !== 'running') void audio.resume().catch(() => {})
  } catch {
    // Audio is optional on restricted browsers.
  }
}

let noise: AudioBuffer | undefined

function instrument() {
  enableAudio()
  if (!audio || useMuted.getState()) return
  const ctx = audio
  const start = ctx.currentTime
  const bus = ctx.createGain()
  bus.connect(ctx.destination)

  function hit(
    source: AudioScheduledSourceNode,
    output: AudioNode,
    delay: number,
    length: number,
    level: number,
    attack: number,
    pan: number,
  ) {
    const time = start + delay
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0, time)
    gain.gain.linearRampToValueAtTime(level, time + attack)
    gain.gain.exponentialRampToValueAtTime(0.0001, time + length)
    const stereo = ctx.createStereoPanner()
    stereo.pan.value = pan
    output.connect(gain).connect(stereo).connect(bus)
    source.start(time)
    source.stop(time + length)
  }

  function tone(
    delay: number,
    hz: number,
    length: number,
    level: number,
    endHz = hz,
    pan = 0,
    wave: OscillatorType = 'sine',
  ) {
    const osc = ctx.createOscillator()
    osc.type = wave
    osc.frequency.setValueAtTime(hz, start + delay)
    osc.frequency.exponentialRampToValueAtTime(endHz, start + delay + length)
    hit(osc, osc, delay, length, level, 0.002, pan)
  }

  function sweep(
    delay: number,
    length: number,
    from: number,
    to: number,
    level: number,
    attack = 0.002,
  ) {
    if (!noise) {
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
      const samples = noise.getChannelData(0)
      for (let i = 0; i < samples.length; i++)
        samples[i] = Math.random() * 2 - 1
    }
    const source = ctx.createBufferSource()
    source.buffer = noise
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(from, start + delay)
    filter.frequency.exponentialRampToValueAtTime(to, start + delay + length)
    source.connect(filter)
    hit(source, filter, delay, length, level, attack, 0)
  }

  function bell(
    delay: number,
    hz: number,
    length: number,
    level: number,
    pan = 0,
  ) {
    tone(delay, hz, length, level, hz, pan)
    tone(delay, hz * 2.006, length * 0.52, level * 0.32, hz * 2, -pan)
    tone(delay, hz * 3.97, length * 0.24, level * 0.12, hz * 4, pan)
  }

  return {
    tone,
    sweep,
    bell,
    stop: () => void bus.gain.setTargetAtTime(0, ctx.currentTime, 0.012),
  }
}

const scale = [
  262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 1047, 1175, 1319, 1568,
  1760, 2093, 2349, 2637,
]

export function flipSound(open: number, total: number, quick: boolean) {
  const fx = instrument()
  if (!fx) return
  const pan = open % 2 ? -0.26 : 0.26
  const hz = scale[Math.min(open - 1, scale.length - 1)]!
  // Two edges of the tile strike in quick succession.
  fx.sweep(0, 0.042, 4600, 900, 0.19)
  fx.tone(0, 1650 + open * 23, 0.036, 0.11, 630, pan, 'triangle')
  fx.tone(0.021, 730, 0.065, 0.14, 235, -pan, 'triangle')
  fx.bell(0.024, hz, 0.23, 0.065, pan)
  if (quick) return
  if (open === total - 1) {
    fx.sweep(0.045, 0.51, 260, 4700, 0.17, 0.44)
    fx.tone(0.09, 147, 0.46, 0.12, 73)
    fx.tone(0.29, 147, 0.25, 0.12, 73)
  } else if (open === total) {
    fx.tone(0.02, 210, 0.56, 0.24, 49)
    fx.sweep(0.04, 0.32, 5800, 450, 0.21)
    fx.bell(0.065, 1047, 0.82, 0.1)
    fx.sweep(0.24, 0.57, 320, 6600, 0.22, 0.51)
  }
  return fx.stop
}

export function revealSound(grade: DrawResult['rarity']) {
  const fx = instrument()
  if (!fx) return
  const ur = grade === 'UR'
  const rare = ur || grade === 'SSR'
  fx.tone(0, 196, 0.55, 0.21, 65)
  fx.sweep(0, rare ? 0.72 : 0.32, 5600, 650, 0.17)
  const run = ur
    ? [392, 523, 659, 784, 988, 1175, 1568, 2093]
    : rare
      ? [523, 659, 784, 1047, 1319]
      : [659, 784, 1047]
  run.forEach((hz, i) =>
    fx.bell(i * (ur ? 0.063 : 0.082), hz, 0.64, 0.085, i % 2 ? 0.42 : -0.42),
  )
  if (!rare) return
  const beat = ur ? 0.62 : 0.43
  if (ur) {
    fx.sweep(0.08, 0.54, 460, 7100, 0.2, 0.47)
    fx.tone(beat, 220, 0.83, 0.23, 55)
  }
  const chord = ur ? [131, 262, 392, 494, 659, 1047] : [196, 392, 523, 659]
  chord.forEach((hz, i) =>
    fx.tone(beat + i * 0.012, hz, ur ? 1.26 : 0.86, 0.073, hz, 0, 'triangle'),
  )
  fx.bell(beat, ur ? 1568 : 1047, 1.05, 0.09)
  fx.bell(beat + 0.18, ur ? 2093 : 1319, 0.86, 0.055, 0.45)
}

export function playSound(cue: 'draw' | 'state' | 'score') {
  const fx = instrument()
  if (!fx) return
  if (cue === 'draw') {
    fx.sweep(0, 0.17, 550, 3600, 0.18, 0.085)
    fx.tone(0.08, 480, 0.16, 0.15, 125, 0, 'triangle')
  }
  const notes = {
    draw: [523, 784],
    state: [1047, 1319],
    score: [784, 880, 988, 1047],
  }
  notes[cue].forEach((hz, i) => fx.bell(i * 0.075, hz, 0.36, 0.07))
}
