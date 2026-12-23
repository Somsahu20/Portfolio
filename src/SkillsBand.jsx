import { useEffect, useRef, useState } from 'react'
import { profile, skillIcon } from './content'
import './skills-band.css'

function SkillList({ duplicate }) {
  return <ul aria-hidden={duplicate || undefined}>
    {profile.skills.map(skill => (
      <li key={skill}>
        <img src={skillIcon(skill)} width="24" height="24" alt="" draggable={false}
          onError={event => { event.currentTarget.hidden = true }}/>
        {skill === 'PostgreSQL' ? 'Postgres' : skill}
      </li>
    ))}
  </ul>
}

export default function SkillsBand() {
  const viewport = useRef(null)
  const strip = useRef(null)
  const [copies, setCopies] = useState(1)

  useEffect(() => {
    const windowEl = viewport.current
    const track = strip.current
    const list = track.firstElementChild
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const controller = new AbortController()
    const listen = (target, type, fn) => target.addEventListener(type, fn, { signal: controller.signal })
    let animation, width, duration, step, resumeTimer
    let visible = false, hover = false, drag = null, cooling = false

    function playback() {
      if (!animation) return
      if (!visible || reduced.matches || hover || drag || cooling || windowEl.matches(':focus-visible')) {
        animation.pause()
      } else animation.play()
    }

    // Travel exactly one list per loop. Keep the same fraction visible if
    // a web font loads or rotating the phone changes the word widths.
    function measure() {
      const measured = list.getBoundingClientRect().width
      if (!measured) return
      setCopies(Math.ceil(windowEl.clientWidth / measured))
      if (width === measured) return
      const phase = animation ? (animation.currentTime % duration) / duration : 0
      animation?.cancel()
      width = measured
      const em = parseFloat(getComputedStyle(windowEl).fontSize)
      step = em * 6.8
      duration = 1000 * width / (em * 1.8)
      animation = track.animate(
        [{ transform: 'translateX(0)' }, { transform: 'translateX(-' + width + 'px)' }],
        { duration, iterations: Infinity, easing: 'linear' },
      )
      animation.currentTime = phase * duration
      playback()
    }

    // Scrub the same timeline in either direction, including across the seam.
    function move(pixels) {
      if (!animation) return
      const time = animation.currentTime + pixels / width * duration
      animation.currentTime = ((time % duration) + duration) % duration
    }
    function rest(ms) {
      clearTimeout(resumeTimer)
      cooling = true
      playback()
      resumeTimer = setTimeout(() => { cooling = false; playback() }, ms)
    }
    listen(windowEl, 'pointerenter', e => { hover = e.pointerType === 'mouse'; playback() })
    listen(windowEl, 'pointerleave', () => { hover = false; playback() })
    listen(windowEl, 'pointerdown', e => {
      if (e.button !== 0 || !e.isPrimary) return
      windowEl.setPointerCapture(e.pointerId)
      drag = { id: e.pointerId, x: e.clientX }
      playback()
    })
    listen(windowEl, 'pointermove', e => {
      if (e.pointerId !== drag?.id) return
      move(drag.x - e.clientX)
      drag.x = e.clientX
    })
    listen(windowEl, 'lostpointercapture', e => {
      if (e.pointerId !== drag?.id) return
      drag = null
      rest(600)
    })
    listen(windowEl, 'keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
      e.preventDefault()
      rest(1100)
      move(e.key === 'ArrowRight' ? step : -step)
    })
    listen(windowEl, 'focus', playback)
    listen(windowEl, 'blur', playback)
    listen(reduced, 'change', playback)
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      playback()
    })
    const sizing = new ResizeObserver(measure)
    observer.observe(windowEl)
    sizing.observe(windowEl)
    sizing.observe(list)
    measure()
    return () => {
      controller.abort()
      clearTimeout(resumeTimer)
      sizing.disconnect()
      observer.disconnect()
      animation?.cancel()
    }
  }, [])

  return <section id="skills" aria-label="Skills">
    <div className="tool-window" ref={viewport} tabIndex={0} role="group"
      aria-label="Technologies. Drag or use the left and right arrow keys to browse.">
      <div className="tool-strip" ref={strip}>
        <SkillList/>
        {Array.from({ length: copies }, (_, i) => <SkillList key={i} duplicate/>)}
      </div>
    </div>
  </section>
}
