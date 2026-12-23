import { StrictMode, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowDown, ArrowUp, ArrowUpRight, Rotate3D, Terminal as Prompt } from 'lucide-react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { profile, interests } from './content'
import Planet from './planet/Planet'
import Navigation from './Navigation'
import Loading, { firstVisit } from './Loading'
import Sound, { SoundProvider } from './Sound'
import Journey from './Journey'
import Universe from './Universe'
import Reveal from './Reveal'
import Statement from './Statement'
import InterestMark from './InterestMark'
import Projects from './Projects'
import Work from './Work'
import SkillsBand from './SkillsBand'
import Terminal from './Terminal'
import './style.css'
import './sections.css'
import './mobile.css'
import './experience.css'
import './space.css'
import './navigation.css'
import { useButtonGlow } from './useButtonGlow'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const heroRoles = [profile.role, ...profile.focuses]

const roleLength = Math.max(...heroRoles.map(role => role.length))

function Hero({ waiting, ready }) {
  const roleLine = useRef(null)

  useGSAP(() => {
    if (waiting) return
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.timeline({ defaults: { ease: 'power3.out' } })
        .from('header > *, .interactive-layer > .menu-button', { y: -15, opacity: 0, stagger: .05, duration: .55 })
        .from('.intro h1', { y: 30, clipPath: 'inset(0 0 100% 0)', duration: .78 }, .1)
        .from('.role', { clipPath: 'inset(0 100% 0 0)', duration: .85 }, .36)
        .from('.intro p, .actions > *', { opacity: 0, y: 15, stagger: .09, duration: .64 }, .52)
      const columns = Array.from(roleLine.current.children)
      function fillRow(row, title) {
        columns.forEach((column, i) => {
          const cell = column.children[row]
          cell.textContent = title[i] || ''
          cell.classList.toggle('caret', i === title.length)
        })
      }

      if (heroRoles.length > 1) {
        let index = 0
        const roll = gsap.timeline({ delay: 1.2, repeat: -1 })
        roll.call(() => {
          const offset = 1 + Math.floor(Math.random() * (heroRoles.length - 1))
          index = (index + offset) % heroRoles.length
          fillRow(1, heroRoles[index])
        }, [], 4.5)
        roll.to(columns, {
          yPercent: -100, duration: .36, ease: 'power2.inOut', stagger: .016,
        })
        // After the roll, move the visible title to the top row in the same frame.
        roll.call(() => fillRow(0, heroRoles[index]))
        roll.set(columns, { yPercent: 0 })
      }
      const moveX = gsap.quickTo('.sky', 'x', { duration: .85 })
      function parallax(e) {
        if (e.pointerType === 'mouse' && scrollY < innerHeight) moveX((.5 - e.clientX / innerWidth) * 18)
      }
      window.addEventListener('pointermove', parallax)
      return () => {
        window.removeEventListener('pointermove', parallax)
        fillRow(0, profile.role)
        fillRow(1, profile.role)
      }
    })
    return () => media.revert()
  }, { dependencies: [waiting], revertOnUpdate: true })

  return <section id="home" aria-label="Introduction">
    <header className="page-width">
      <a className="brand" href="#home" aria-label="Som Sahu home">
        som<span className="brand-operator">-&gt;</span>sahu()
      </a>
      <div className="utility">
        <Sound/>
        <a className="pill" href="#contact">Get in touch <ArrowUpRight/></a>
      </div>
    </header>
    <Planet onReady={ready}/>
    <div className="page-width intro">
      <h1>{profile.name}<span>.</span></h1>
      <div className="role">
        <span className="sr-only">{heroRoles.join(', ')}</span>
        <span className="role-prompt" aria-hidden="true">
          {'> '}
          <span className="role-window" ref={roleLine}>
            {Array.from({ length: roleLength + 1 }, (_, i) => (
              <span className="role-column" key={i}>
                <span className={i === profile.role.length ? 'caret' : undefined}>{profile.role[i]}</span>
                <span />
              </span>
            ))}
          </span>
        </span>
      </div>
      <p>{profile.intro}</p>
      <div className="actions">
        <a className="pill primary" href="#projects">View projects <ArrowDown /></a>
        <a className="pill mode-link" href="#terminal"><Prompt /> Terminal mode</a>
      </div>
    </div>
    <div className="page-width hints">
      <a href="#projects"><span className="circle"><ArrowDown/></span>Scroll to explore</a>
      <span className="rotate-hint"><Rotate3D/> Drag to rotate</span>
    </div>
  </section>
}

const symbols = ['space', 'music', 'pool', 'cricket', 'ufc']

function Interests() {
  const [active, setActive] = useState(2)
  return <div className="pastimes">
    <h3>Off the clock<span>.</span></h3>
    <div className="choices">
      {interests.map(([name], i) => <button key={name} aria-pressed={active === i}
        onClick={() => setActive(i)}><InterestMark id={symbols[i]}/>{name}</button>)}
    </div>
    <div className="scene" key={active}>
      <InterestMark id={symbols[active]} expanded/>
      <p aria-live="polite">{interests[active][1]}</p>
    </div>
  </div>
}

function About() {
  const [copied, setCopied] = useState(false)
  return <section id="about" className="page-width">
    <div className="bio">
      <div>
        <h2>About me<span>.</span></h2>
        <Reveal>{profile.about}</Reveal>
      </div>
      <Interests/>
    </div>
    <footer id="contact">
      <div className="contact-head">
        <h2>Get in touch<span>.</span></h2>
        <a className="pill primary"
          href={'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(profile.email)}
          target="_blank" rel="noopener noreferrer">
          Contact via email <ArrowUpRight/>
        </a>
      </div>
      <div className="addresses">
        <a href={'mailto:' + profile.email}>{profile.email}</a>
        <button className="copy" onClick={async () => {
          try {
            await navigator.clipboard.writeText(profile.email)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
          } catch {
            window.prompt('Copy email address', profile.email)
          }
        }} aria-live="polite">{copied ? 'Copied!' : 'Copy'}</button>
      </div>
      <div className="profiles">
        {Object.entries(profile.links).map(([name, url]) =>
          <a key={name} href={url} target="_blank" rel="noreferrer">{name} <ArrowUpRight/></a>)}
        <a className="circle" href="#home" aria-label="Back to top"><ArrowUp/></a>
      </div>
    </footer>
  </section>
}

function Interactive({ returning }) {
  const [phase, setPhase] = useState(() => !returning && firstVisit() ? 'start' : 'done')
  const [scene] = useState(() => {
    let ready
    const promise = new Promise(resolve => { ready = resolve })
    return { promise, ready }
  })
  useGSAP(() => {
    gsap.to('.progress', {
      scaleX: 1, ease: 'none',
      scrollTrigger: { start: 0, end: 'max', scrub: true },
    })
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.timeline({ scrollTrigger: { trigger: '#projects', start: 'top 88%', once: true } })
        .from('.projects-head h2', { x: -36, opacity: 0, duration: .84, ease: 'power3.out' })
        .from('.showcase', { y: 36, duration: .85, ease: 'power3.out' }, 0)
      gsap.from('.contact-head h2', { scrollTrigger: { trigger: 'footer', start: 'clamp(top 93%)', once: true },
        clipPath: 'inset(0 100% 0 0)', duration: .82, ease: 'power3.out' })
    })
    document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
    return () => media.revert()
  }, [])

  return <SoundProvider>
    <div className="progress"/>
    <Navigation busy={phase !== 'done'}/>
    {phase !== 'done' && <Loading sceneReady={scene.promise}
      reveal={() => setPhase('leaving')} finish={() => setPhase('done')}/>}
    <main inert={phase === 'start'}>
      <Universe/>
      <Hero waiting={phase === 'start'} ready={scene.ready}/>
      <Statement/>
      <SkillsBand/>
      <Work/>
      <Projects/>
      <Journey/>
      <About/>
    </main>
  </SoundProvider>
}

function exitTerminal() {
  location.hash = 'home'
}

function App() {
  useButtonGlow()
  const wasTerminal = useRef(false)
  const [mode, setMode] = useState(location.hash === '#terminal' ? 'terminal' : 'interactive')
  const terminal = mode !== 'interactive'
  const terminalLayer = useRef(null)

  useEffect(() => {
    function onRoute() {
      const entering = location.hash === '#terminal'
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
      if (entering) {
        setMode(reduced ? 'terminal' : 'opening')
      } else {
        setMode(current => current === 'interactive' || reduced ? 'interactive' : 'closing')
      }
    }
    window.addEventListener('hashchange', onRoute)
    return () => window.removeEventListener('hashchange', onRoute)
  }, [])

  useGSAP(() => {
    if (mode !== 'opening' && mode !== 'closing') return
    const closing = mode === 'closing'
    const layer = terminalLayer.current
    const button = closing
      ? layer.querySelector('.terminal-close span')
      : document.querySelector('.mode-link')
    const rect = button.getBoundingClientRect()
    const x = rect.left + rect.width / 2
    const y = rect.top + rect.height / 2
    const origin = y >= 0 && y <= innerHeight ? x + 'px ' + y + 'px' : '50% 50%'
    const point = 'circle(0% at ' + origin + ')'
    const full = 'circle(150% at ' + origin + ')'

    gsap.fromTo(layer, { clipPath: closing ? full : point }, {
      clipPath: closing ? point : full,
      duration: .9,
      ease: 'power2.inOut',
      onComplete: () => setMode(closing ? 'interactive' : 'terminal'),
    })
  }, { dependencies: [mode], revertOnUpdate: true })

  useEffect(() => {
    if (!terminal && wasTerminal.current && location.hash === '#home') {
      document.querySelector('.mode-link')?.focus({ preventScroll: true })
    }
    wasTerminal.current = terminal
    function updateTitle() {
      document.title = document.hidden ? 'come back 🙁' :
        profile.name + ' — ' + (terminal ? 'Terminal' : profile.role)
    }
    updateTitle()
    document.addEventListener('visibilitychange', updateTitle)
    return () => document.removeEventListener('visibilitychange', updateTitle)
  }, [terminal])
  return <>
    {mode !== 'terminal' && <div className="interactive-layer" inert={terminal}>
      <Interactive returning={mode === 'closing' || wasTerminal.current}/>
    </div>}
    {terminal && <div className="terminal-layer" ref={terminalLayer}>
      <Terminal close={exitTerminal}/>
    </div>}
  </>
}

createRoot(document.getElementById('root')).render(<StrictMode><App/></StrictMode>)
