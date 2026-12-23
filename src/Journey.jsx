import { useRef, useState } from 'react'
import { ScanSearch, Headphones, GitBranch, Bug, Rocket } from 'lucide-react'
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { journey } from './content'
import Sound from './Sound'
import Reveal from './Reveal'

const icons = [ScanSearch, Headphones, GitBranch, Bug, Rocket]
// Each point is centered in its own 100-unit row. The SVG and the grid
// stretch together, even when a narrow phone needs taller rows.
const xAt = i => i % 2 ? 76 : 24
const path = journey.map((_, i) => i === 0 ? 'M24 50' :
  'C' + xAt(i-1) + ' ' + i*100 + ' ' + xAt(i) + ' ' + i*100 + ' ' + xAt(i) + ' ' + (i*100+50)).join(' ')

export default function Journey() {
  const root = useRef(null)
  const [active, setActive] = useState(0)
  const Icon = icons[active]
  useGSAP(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.timeline({
        defaults: { ease: 'none', duration: 1 },
        scrollTrigger: {
          trigger: '.steps', start: 'top 68%', end: 'bottom 61%', scrub: .24,
          onUpdate: self => setActive(Math.min(journey.length - 1, Math.max(0, Math.floor(self.progress * journey.length - .36)))),
        },
      })
        .fromTo('.lit-path', { strokeDashoffset: 1000 }, { strokeDashoffset: 0, autoRound: false, duration: .8 }, .1)
        .to('.traveler', { rotation: 315, svgOrigin: '180 120' }, 0)
        .to('.orbit-map', { rotate: 12 }, 0)
    })
    return () => media.revert()
  }, { scope: root })
  return <section id="process" ref={root} className="page-width" aria-labelledby="process-heading">
    <div className="process-title">
      <h2 id="process-heading">How I ship<span>.</span></h2>
      <div className="orbit-map" aria-hidden="true">
        <svg viewBox="0 0 360 240" fill="none">
          <defs>
            <radialGradient id="globe" cx=".24" cy=".12" r=".84">
              <stop stopColor="#beadff"/><stop offset=".32" stopColor="#574697"/>
              <stop offset=".78" stopColor="#171435"/><stop offset="1" stopColor="#070918"/>
            </radialGradient>
          </defs>
          <g transform="rotate(-19 180 120)" stroke="currentColor" strokeWidth=".85">
            <ellipse cx="180" cy="120" rx="173" ry="49" opacity=".3" strokeDasharray="1 4"/>
            <ellipse cx="180" cy="120" rx="149" ry="41" opacity=".64"/>
            <ellipse cx="180" cy="120" rx="137" ry="35" opacity=".27"/>
            <circle cx="180" cy="120" r="72" fill="url(#globe)" strokeOpacity=".47"/>
            <path d="M31 120a149 41 0 0 0 298 0M43 120a137 35 0 0 0 274 0" opacity=".74"/>
          </g>
          <g className="traveler"><circle cx="180" cy="18" r="4" fill="#fff"/></g>
        </svg>
        <Icon key={active} />
      </div>
    </div>
    <ol className="steps">
      <svg className="route" aria-hidden="true" viewBox={'0 0 100 ' + journey.length*100} preserveAspectRatio="none" fill="none">
        <path d={path} stroke="#55516e" vectorEffect="non-scaling-stroke"/>
        <path d={path} stroke="currentColor" className="lit-path" pathLength="1000"/>
      </svg>
      {journey.map(([title, copy], i) =>
        <li key={title} className={i <= active ? 'passed' : ''} style={{ '--point': xAt(i) / 100 }}>
          <span className="stop" aria-hidden="true">0{i+1}</span>
          <div><h3>{title}</h3><Reveal>{copy}</Reveal>{i === 1 && <Sound showLabel/>}</div>
        </li>)}
    </ol>
  </section>
}
