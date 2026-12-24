import { useEffect, useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'

export default function Planet({ onReady, preview = false }) {
  const canvas = useRef(null)
  const drag = useRef(null)
  const [rotate, setRotate] = useState(null)
  const [angle, setAngle] = useState(0)
  const turn = useRef(null)
  const position = useRef(0)

  useEffect(() => {
    const controller = new AbortController()
    import('./renderPlanet').then(async ({ renderPlanet }) => {
      if (controller.signal.aborted) return
      const update = await renderPlanet(canvas.current, controller.signal)
      if (update && !controller.signal.aborted) setRotate(() => update)
    }).catch(() => {
      if (!controller.signal.aborted) setRotate(null)
    }).finally(() => {
      if (!controller.signal.aborted) onReady?.()
    })
    return () => controller.abort()
  }, [onReady])

  useGSAP(() => {
    if (!rotate) return
    if (preview) {
      const pose = { turn: .08 }
      const paint = () => rotate(pose.turn, .09, .28, -.3, .15)
      paint()
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.to(pose, { turn: .28, duration: 2.3, ease: 'power3.out', onUpdate: paint })
      }
      return
    }
    const media = gsap.matchMedia()
    media.add({ motion: '(prefers-reduced-motion: no-preference)', reduced: '(prefers-reduced-motion: reduce)' }, ctx => {
      // Each input owns its own value. Scrolling never overwrites a manual turn.
      const view = { x: 0, y: 0, scroll: 0, degrees: 0, entry: 0, axialTurn: 0 }
      function paint() {
        const { x, y, scroll, degrees, entry } = view
        const spin = degrees / 360
        rotate(spin + .034*x + .15*scroll - .04*entry,
          .073*Math.sin(spin*2*Math.PI) - .058*y - .33*scroll,
          scroll, x, y, view.axialTurn)
      }
      if (ctx.conditions.reduced) {
        turn.current = degrees => { view.degrees = degrees; paint() }
        turn.current(position.current)
        return
      }
      view.degrees = position.current
      const smooth = (key, duration) => gsap.quickTo(view, key, { duration, ease: 'power3.out', onUpdate: paint })
      turn.current = smooth('degrees', .42)
      const lookX = smooth('x', .75)
      const lookY = smooth('y', .75)
      const planet = canvas.current.parentElement
      const depthX = gsap.quickTo(planet, 'x', { duration: .85, ease: 'power3.out' })
      const depthY = gsap.quickTo(planet, 'y', { duration: .85, ease: 'power3.out' })
      function look(x, y) {
        lookX(x)
        lookY(y)
        depthX(innerWidth <= 760 ? 0 : x * 13)
        depthY(innerWidth <= 760 ? 0 : y * 9)
      }
      function follow(e) {
        if (view.scroll >= 1 || (e.pointerType !== 'mouse' && !drag.current)) return
        look(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1)
      }
      function reset(e) {
        if (e.type === 'pointerleave' || e.pointerType !== 'mouse') look(0, 0)
      }
      // Loop only the surface so a full turn never resets the moon or rings.
      const rotation = gsap.to(view, {
        axialTurn: 1, duration: 48, ease: 'none', repeat: -1, paused: true, onUpdate: paint,
      })
      const visibility = new IntersectionObserver(([entry]) => {
        rotation.paused(!entry.isIntersecting)
      })
      visibility.observe(planet)

      const home = planet.closest('#home')
      gsap.fromTo(view, { entry: 1 }, { entry: 0, duration: 3.6, ease: 'power2.out', onUpdate: paint })
      gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: {
        trigger: home, start: 'top top', end: 'bottom top', scrub: .62,
      } })
        .to(view, { scroll: 1, onUpdate: paint }, 0)
        .to(planet, { scale: 1.36, yPercent: 12 }, 0)
        .to('.sky', { yPercent: 13, scale: 1.09 }, 0)
        .to('.hints', { opacity: 0, duration: .1 }, 0)
      const resize = () => look(0, 0)
      window.addEventListener('resize', resize)
      home.addEventListener('pointermove', follow)
      home.addEventListener('pointerleave', reset)
      home.addEventListener('pointerup', reset)
      home.addEventListener('pointercancel', reset)
      return () => {
        visibility.disconnect()
        window.removeEventListener('resize', resize)
        home.removeEventListener('pointermove', follow)
        home.removeEventListener('pointerleave', reset)
        home.removeEventListener('pointerup', reset)
        home.removeEventListener('pointercancel', reset)
      }
    })
    return () => media.revert()
  }, { dependencies: [rotate, preview], revertOnUpdate: true })

  useEffect(() => { position.current = angle; turn.current?.(angle) }, [angle, rotate])

  function begin(event) {
    if (!event.isPrimary || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { x: event.clientX, angle }
  }

  function move(event) {
    if (!drag.current || !event.currentTarget.hasPointerCapture(event.pointerId)) return
    const change = (event.clientX - drag.current.x) / event.currentTarget.clientWidth
    setAngle(Math.round(drag.current.angle - change * 220))
  }

  function useKeys(event) {
    const step = { ArrowRight: 15, ArrowLeft: -15, ArrowUp: 15, ArrowDown: -15 }
    if (Object.hasOwn(step, event.key) || event.key === 'Home' || event.key === 'End') {
      event.preventDefault()
      setAngle(value => event.key === 'Home' ? 0 : event.key === 'End' ? 359 : value + step[event.key])
    }
  }

  return (
    <div className="planet">
      <div className="globe">
        <canvas aria-hidden="true" ref={canvas} className={rotate ? 'live' : ''}/>
        {rotate && !preview && <div className="grab" role="slider" aria-label="Rotate planet"
          aria-valuemin={0} aria-valuemax={359} aria-valuenow={(angle % 360 + 360) % 360}
          tabIndex={0} onPointerDown={begin} onPointerMove={move}
          onLostPointerCapture={() => { drag.current = null }} onKeyDown={useKeys} />}
      </div>
    </div>
  )
}
