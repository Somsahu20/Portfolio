import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { BadgeCheck, GraduationCap, MoveHorizontal } from 'lucide-react'
import { certification, education, jobs, profile, skillIcon } from './content'
import './work.css'

const tools = profile.skills.filter(skill => skill !== 'Hugging Face')
const paths = [tools.slice(0, 7), tools.slice(7)]

function SkillVortex() {
  const root = useRef(null)

  useLayoutEffect(() => {
    const el = root.current
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const controller = new AbortController()
    const listen = (target, type, fn) => target.addEventListener(type, fn, { signal: controller.signal })
    const rings = Array.from(el.querySelectorAll('.skill-orbit'), ring => ({
      ring, icons: Array.from(ring.children),
    }))
    let angle = 0, velocity = 0, drag = null, visible = false, hover = false
    let width = 1

    // Project each ring onto an ellipse. The near half is larger and brighter.
    function draw() {
      rings.forEach(({ icons, rx, ry }, index) => {
        const phase = index ? angle + .3 : angle * 1.35
        icons.forEach((icon, i) => {
          const a = phase + 2 * Math.PI * i / icons.length
          const depth = (Math.sin(a) + 1) / 2
          const x = Math.cos(a) * rx
          const y = Math.sin(a) * ry
          icon.style.transform = `translate3d(${x}px,${y}px,0) rotate(16deg) scale(${.71 + depth * .37})`
          icon.style.opacity = .55 + depth * .45
        })
      })
    }
    function measure() {
      width = el.clientWidth || 1
      rings.forEach(path => {
        path.rx = path.ring.clientWidth / 2
        path.ry = path.ring.clientHeight / 2
      })
      draw()
    }

    const auto = () => !hover && !el.matches(':focus-visible')
    function playback() {
      gsap.ticker.remove(tick)
      if (visible && !reduced.matches && !drag && (velocity || auto())) gsap.ticker.add(tick)
    }
    function tick(_, elapsed) {
      const dt = Math.min(elapsed, 50) / 1000
      angle -= dt * (velocity + (auto() ? .16 : 0))
      draw()
      if (velocity) {
        velocity *= Math.exp(-5 * dt)
        if (Math.abs(velocity) < .01) {
          velocity = 0
          playback()
        }
      }
    }
    listen(el, 'pointerenter', e => { hover = e.pointerType === 'mouse'; playback() })
    listen(el, 'pointerleave', () => { hover = false; playback() })
    listen(el, 'pointerdown', e => {
      if (e.button !== 0 || !e.isPrimary) return
      el.setPointerCapture(e.pointerId)
      drag = { id: e.pointerId, x: e.clientX, time: e.timeStamp }
      velocity = 0
      playback()
    })
    listen(el, 'pointermove', e => {
      if (e.pointerId !== drag?.id) return
      const step = (e.clientX - drag.x) * 3 / width
      angle -= step
      velocity = gsap.utils.clamp(-5, 5, step * 1000 / Math.max(8, e.timeStamp - drag.time))
      drag.x = e.clientX
      drag.time = e.timeStamp
      draw()
    })
    listen(el, 'lostpointercapture', e => {
      if (e.pointerId !== drag?.id) return
      if (reduced.matches || e.timeStamp - drag.time > 90) velocity = 0
      drag = null
      playback()
    })
    listen(el, 'keydown', e => {
      if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return
      e.preventDefault()
      velocity = 0
      angle += e.key === 'ArrowRight' ? -.4 : .4
      draw()
      playback()
    })
    listen(el, 'focus', playback)
    listen(el, 'blur', playback)
    listen(reduced, 'change', () => { velocity = 0; playback() })
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      playback()
    })
    const size = new ResizeObserver(measure)
    observer.observe(el)
    size.observe(el)
    measure()
    return () => {
      controller.abort()
      observer.disconnect()
      size.disconnect()
      gsap.ticker.remove(tick)
    }
  }, [])

  return <div ref={root} className="skill-vortex" role="group" tabIndex={0}
    aria-label="Skills in orbit. Drag or use the left and right arrow keys to rotate.">
    <h2 id="work-title">Work<span>.</span></h2>
    <div className="vortex-hint" aria-hidden="true"><MoveHorizontal/> <span>Drag<span> to rotate</span></span></div>
    {paths.map((skills, i) => <div className="skill-orbit" key={i}>
      {skills.map(skill => <div key={skill} className="orbit-icon">
        <img src={skillIcon(skill)} alt={skill} draggable={false}/>
      </div>)}
    </div>)}
  </div>
}

export default function Work() {
  return <section id="work" className="page-width" aria-labelledby="work-title">
    <SkillVortex/>
    <div className="work-history">
      <h3>Experience<span>.</span></h3>
      {jobs.map(job => <article className="work-job" key={job.company}>
        <h4>{job.company}</h4>
        <div className="work-meta"><strong>{job.role}</strong><span>{job.period}</span></div>
        <p>{job.summary}</p>
      </article>)}
      <div className="work-fact">
        <GraduationCap aria-hidden="true"/>
        <div><h4>{education.university}</h4><p>{education.grade}</p></div>
      </div>
      <div className="work-fact">
        <BadgeCheck aria-hidden="true"/>
        <div><h4>{certification.title}</h4><p>{certification.period}</p></div>
      </div>
    </div>
  </section>
}
