import { useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { BriefcaseBusiness, Asterisk, Orbit, Sparkle, ArrowUpRight, Terminal, ArrowDownRight } from 'lucide-react'
import { profile } from './content'
import Planet from './planet/Planet'

const links = [
  ['Home', 'home', Sparkle],
  ['Work', 'work', BriefcaseBusiness],
  ['Projects', 'projects', Asterisk],
  ['Process', 'process', Orbit],
  ['About', 'about', ArrowDownRight],
  ['Contact', 'contact', ArrowUpRight],
]

function Lines() {
  return <span className="bars" aria-hidden="true"><i/><i/><i/></span>
}

export default function Navigation({ busy }) {
  const modal = useRef(null)
  const button = useRef(null)
  const [mounted, setMounted] = useState(false)
  const animation = useRef(null)
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState('home')
  const [closing, setClosing] = useState(false)
  const destination = useRef(null)

  function finish() {
    modal.current.close()
    setOpen(false)
    setClosing(false)
    const id = destination.current
    destination.current = null
    if (id) {
      const target = document.getElementById(id)
      if (location.hash === '#' + id) target?.scrollIntoView()
      else location.hash = id
      if (target) {
        target.tabIndex = -1
        target.focus({ preventScroll: true })
      }
    } else button.current.focus({ preventScroll: true })
  }

  function dismiss(id = null) {
    if (!open || closing) return
    destination.current = id
    setClosing(true)
    const motion = animation.current
    if (!motion || motion.time() < .04 || matchMedia('(prefers-reduced-motion: reduce)').matches) finish()
    else motion.timeScale(1.45).reverse()
  }

  function show() {
    const section = links.filter(([, id]) =>
      document.getElementById(id).getBoundingClientRect().top <= innerHeight * .5).at(-1)
    setCurrent(section?.[1] || 'home')
    modal.current.showModal()
    setOpen(true)
    setMounted(true)
  }

  useGSAP(() => {
    if (!open || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    animation.current = gsap.timeline({ onReverseComplete: finish, defaults: { ease: 'power3.out' } })
      .fromTo('.menu-sheet', { clipPath: 'inset(0 0 100% 0)' },
        { clipPath: 'inset(0 0 0% 0)', duration: .52, ease: 'power3.inOut' }, 0)
      .from('.menu-art', { scale: 1.32, xPercent: 10, opacity: 0, duration: .88 }, .09)
      .from('.menu-row a', { yPercent: 114, rotation: 5, duration: .58, stagger: .066 }, .15)
      .from('.menu-row svg', { scale: 0, rotation: -95, duration: .49, stagger: .066 }, .31)
      .from('.menu-contact > *', { y: 16, opacity: 0, stagger: .045, duration: .42 }, .48)
    return () => { animation.current = null }
  }, { dependencies: [open], scope: modal, revertOnUpdate: true })

  return <>
    <button className="menu-button" aria-expanded={open} aria-controls="site-menu"
      disabled={busy} aria-label="Open menu" aria-haspopup="dialog" onClick={show} ref={button}><Lines/></button>
    <dialog ref={modal} id="site-menu" aria-label="Site navigation"
      onCancel={e => { e.preventDefault(); dismiss() }}>
      <button className={'menu-button' + (open && !closing ? ' crossed' : '')}
        aria-label="Close menu" onClick={() => dismiss()}><Lines/></button>
      <div className="menu-sheet">
        <div className="menu-top"><img src="/mark.svg" alt={profile.name}/></div>
        <div className="menu-art" aria-hidden="true">{mounted && <Planet preview/>}</div>
        <nav aria-label="Portfolio sections">
          {links.map(([label,id,Icon]) => <div key={id} className="menu-row">
            <a href={'#' + id} aria-current={current === id ? 'location' : undefined}
              onClick={e => { e.preventDefault(); dismiss(id) }}>{label}<Icon aria-hidden="true"/></a>
          </div>)}
        </nav>
        <div className="menu-contact">
          <a href={'mailto:' + profile.email}>{profile.email}</a>
          <a href="#terminal" onClick={e => { e.preventDefault(); dismiss('terminal') }}><Terminal/>Terminal</a>
          {Object.entries(profile.links).map(([name,url]) =>
            <a key={name} href={url} target="_blank" rel="noreferrer">{name}</a>)}
        </div>
      </div>
    </dialog>
  </>
}
