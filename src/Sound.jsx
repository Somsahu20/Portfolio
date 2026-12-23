import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { AudioLines, VolumeX } from 'lucide-react'

// A quiet suspended chord. Each note fades in and out at its own rate.
function createSoundscape() {
  const audio = new AudioContext()
  const volume = audio.createGain()
  volume.gain.value = 0
  volume.connect(audio.destination)
  const notes = [110, 164.81, 220.35, 277.18, 329.63, 493.88]
  notes.forEach((frequency, index) => {
    const tone = audio.createOscillator()
    const level = audio.createGain()
    const wave = audio.createOscillator()
    const depth = audio.createGain()
    tone.frequency.value = frequency
    level.gain.value = .035 / (1 + index * .28)
    depth.gain.value = level.gain.value * .92
    wave.frequency.value = .045 + index * .017
    wave.connect(depth).connect(level.gain)
    tone.connect(level).connect(volume)
    wave.start()
    tone.start()
  })
  return { audio, volume }
}

const AudioState = createContext(null)

export function SoundProvider({ children }) {
  const engine = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [unavailable, setUnavailable] = useState(false)

  useEffect(() => () => {
    clearTimeout(engine.current?.pause)
    engine.current?.audio.close()
  }, [])

  async function toggle() {
    try {
      engine.current ??= createSoundscape()
      const { audio, volume } = engine.current
      clearTimeout(engine.current.pause)
      if (!playing) await audio.resume()
      volume.gain.setTargetAtTime(playing ? 0 : 1, audio.currentTime, playing ? .045 : .35)
      if (playing) engine.current.pause = setTimeout(() => audio.suspend(), 320)
      setPlaying(!playing)
    } catch {
      setUnavailable(true)
    }
  }

  return <AudioState.Provider value={{ playing, unavailable, toggle }}>{children}</AudioState.Provider>
}

export default function Sound({ showLabel = false }) {
  const { playing, unavailable, toggle } = useContext(AudioState)
  const label = unavailable ? 'Audio unavailable' : playing ? 'Mute ambient music' : 'Play ambient music'
  return <button className={showLabel ? 'play-track' : 'sound'} aria-pressed={playing} disabled={unavailable}
    title={label} aria-label={label} onClick={toggle}>
    {unavailable ? <VolumeX /> : <AudioLines />}{showLabel && label}
  </button>
}
