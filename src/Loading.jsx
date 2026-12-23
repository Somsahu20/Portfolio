import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'

const key = 'som-portfolio:entered'
let entered = false

export function firstVisit() {
  if (entered) return false
  try { return !sessionStorage.getItem(key) } catch { return true }
}

export default function Loading({ sceneReady, reveal, finish }) {
  const curtain = useRef(null)
  const number = useRef(null)
  useGSAP(() => {
    const progress = { value: 0 }
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const meter = curtain.current
    let cancelled = false
    let unblocked = false
    function update() {
      const value = Math.floor(progress.value)
      number.current.textContent = value
      meter.setAttribute('aria-valuenow', value)
      meter.style.setProperty('--progress', value / 100)
    }
    const sequence = gsap.timeline({ paused: true })
      .to(progress, { value: 90, duration: reduced ? .01 : 1.2, ease: 'power1.inOut', onUpdate: update })
      .addLabel('ready').addPause('ready')
      .to(progress, { value: 100, duration: reduced ? .01 : .23, onUpdate: update })
      .call(() => {
        entered = true
        try { sessionStorage.setItem(key, '1') } catch { /* Storage may be disabled. */ }
        reveal()
      })
      .to(meter, { clipPath: 'inset(0 0 100% 0)', duration: reduced ? .01 : .77,
        ease: 'power4.inOut', onComplete: finish })
    const unblock = () => {
      if (unblocked || cancelled) return
      unblocked = true
      // If the initial count is still running, remove its future pause.
      // Otherwise resume at the point where it waited for the scene.
      sequence.removePause('ready')
      sequence.play()
    }
    Promise.allSettled([
      document.fonts.load('600 24px "DM Sans"'),
      document.fonts.load('16px "IBM Plex Mono"'),
      sceneReady,
    ]).then(unblock)
    const timer = setTimeout(unblock, 4500)
    if (!reduced) sequence.play()
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [])
  return <div ref={curtain} className="opening" role="progressbar" aria-label="Loading portfolio"
    aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
    <div className="loading-orbit"><img alt="" src="/mark.svg"/></div>
    <div className="percent"><span ref={number}>0</span><small>%</small></div>
  </div>
}
