import { Music, Octagon, Orbit } from 'lucide-react'

function Symbol({ id }) {
  if (id === 'space') return <Orbit/>
  if (id === 'music') return <Music/>
  if (id === 'ufc') return <Octagon/>
  if (id === 'pool') return <>
    <circle cx="12" cy="12" r="10"/>
    <ellipse cx="12" cy="9.4" rx="2.8" ry="2.4"/>
    <ellipse cx="12" cy="14.5" rx="3.2" ry="2.7"/>
  </>
  return <>
    <path d="m2 18 11-11 4 4L6 22zM15 9l6-6m-3 2 1 1"/>
    <circle cx="19" cy="18.5" r="2.8"/>
  </>
}

// Terminal easter eggs. pathLength normalizes paths of any size to 1,
// so a single stroke animation works for every illustration.
const drawings = {
  pool: <g>
    <rect x="20" y="8" width="200" height="90" rx="7"/>
    <path className="trace" pathLength="1" d="M48 69 136 12 216 64"/>
    <circle cx="48" cy="69" r="6" fill="currentColor"/>
    <circle cx="195" cy="50" r="6" fill="#8779d6"/>
  </g>,
  cricket: <g>
    <path d="M12 94H228M208 94V52m6 42V52m6 42V52m-14 0h16"/>
    <path className="trace" pathLength="1" d="M18 26Q112 0 168 92Q184 68 199 66"/>
    <circle cx="199" cy="66" r="5" fill="currentColor"/>
  </g>,
  ufc: <g>
    <path d="M87 39H153L200 56V80L153 97H87L40 80V56Z"/>
    <path d="M87 39V10M153 39V10M40 56V27M200 56V27M40 80V51M200 80V51M87 97V68M153 97V68"/>
    <path className="trace" pathLength="1" d="M87 10H153L200 27V51L153 68H87L40 51V27Z"/>
  </g>,
  music: <g>{Array.from({length: 36}, (_, index) => {
    const height = 7 + 33 * Math.abs(Math.sin(index * .57) * Math.cos(index * .23))
    return <path key={index} className="level" style={{ animationDelay: index * -.18 + 's' }}
      d={`M${15 + index*6} ${52 - height}v${height*2}`}/>
  })}</g>,
  space: <g>
    <circle cx="120" cy="53" r="39"/>
    <ellipse className="trace" pathLength="1" cx="120" cy="53" rx="92" ry="13" transform="rotate(-21 120 53)"/>
    <circle cx="194" cy="18" r="5" fill="currentColor"/>
  </g>,
}

export default function InterestMark({ id, expanded = false }) {
  return <svg className={expanded ? 'sketch' : ''} viewBox={expanded ? '0 0 240 106' : '0 0 24 24'}
    aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
    {expanded ? drawings[id] : <Symbol id={id}/>}
  </svg>
}
