import { useEffect, useRef, useState } from 'react'
import { Circle, X } from 'lucide-react'
import InterestMark from './InterestMark'
import { profile, projects, interests, journey, jobs, education, certification } from './content'

const shortcuts = { Space: 'space', Music: 'music', 'Pool & snooker': 'pool', Cricket: 'cricket', UFC: 'ufc' }
const commands = ['whoami', 'about', 'work', 'projects', 'skills', 'process', 'interests', 'contact', 'clear', 'exit']

function Response({ command, run }) {
  switch (command) {
    case 'help':
      return <> <div className="suggestions">{commands.map(name =>
        <button key={name} onClick={() => run(name)}>{name}</button>)}</div>
        <div className="aliases">Try <button onClick={() => run('snooker')}>snooker</button> or <button onClick={() => run('pool')}>pool</button> for a bank shot.</div></>
    case 'whoami':
      return <div className="identity"><strong>{profile.name}</strong> / {profile.role}<div>{profile.intro}</div></div>
    case 'process':
      return journey.map(([title, copy], i) => <div key={title}><b>0{i + 1} {title}</b> · {copy}</div>)
    case 'snooker':
      return <><span className="sr-only">Snooker bank shot</span><InterestMark id="pool" expanded/></>
    case 'about':
      return profile.about
    case 'work':
      return <>
        {jobs.map(job => <div key={job.company}>
          <b>{job.company}</b> · {job.role} · {job.period}
          <div>{job.summary}</div>
        </div>)}
        <div><b>{education.university}</b> · {education.grade}</div>
        <div><b>{certification.title}</b> · {certification.period}</div>
      </>
    case 'projects':
      return projects.map(project =>
        <div key={project.url}><a href={project.url} target="_blank" rel="noreferrer">{project.title}</a> · {project.stack.join(', ')}<div>{project.description}</div></div>)
    case 'skills':
      return profile.skills.join(' / ')
    case 'contact':
      return <div className="terminal-links">
        <a href={'mailto:' + profile.email}>{profile.email}</a>
        {Object.entries(profile.links).map(([label,url]) =>
          <a key={label} href={url} target="_blank" rel="noreferrer">{label}</a>)}
      </div>
    case 'interests':
      return <ul className="interests">{interests.map(([name, description]) =>
        <li key={name}>
          {shortcuts[name] ? <button onClick={() => run(shortcuts[name])}>
            <InterestMark id={shortcuts[name]}/><span>{name} · {description}</span>
          </button> : <><Circle/><span>{name} · {description}</span></>}
        </li>)}</ul>
    default:
      if (Object.values(shortcuts).includes(command)) {
        return <InterestMark id={command} expanded/>
      }
      return <>Unknown command. Try <button onClick={() => run('help')}>help</button>.</>
  }
}

export default function Terminal({ close }) {
  const [entries, setEntries] = useState(['whoami', 'help'])
  const [value, setValue] = useState('')
  const input = useRef(null)
  const history = useRef([])
  const cursor = useRef(0)
  const screen = useRef(null)

  useEffect(() => {
    if (matchMedia('(pointer: fine)').matches) input.current.focus({ preventScroll: true })
    const escape = e => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [close])

  useEffect(() => {
    screen.current.scrollTop = screen.current.scrollHeight
  }, [entries])

  function run(text) {
    const command = text.trim().toLowerCase()
    setValue('')
    input.current.focus({ preventScroll: true })
    if (!command) return
    if (command === 'exit') return close()
    history.current.push(command)
    cursor.current = history.current.length
    setEntries(previous => command === 'clear' ? [] : [...previous.slice(-39), command])
  }

  function recall(event) {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
    event.preventDefault()
    const next = cursor.current + (event.key === 'ArrowUp' ? -1 : 1)
    cursor.current = Math.min(history.current.length, Math.max(0, next))
    setValue(history.current[cursor.current] || '')
  }

  return <main className="terminal">
    <div className="terminal-bar">
      <div className="traffic">
        <button className="terminal-close" onClick={close} aria-label="Return to interactive portfolio"
          title="Return to interactive portfolio (Esc)">
          <span><X aria-hidden="true"/></span>
        </button>
        <i className="minimize" aria-hidden="true"/>
        <i aria-hidden="true"/>
      </div>
      som@portfolio
    </div>
    <div className="screen" ref={screen} onClick={e => {
      if (e.target === screen.current && !window.getSelection().toString()) input.current.focus({ preventScroll: true })
    }}>
      <div role="log" aria-label="Terminal history">
        {entries.map((command, index) => <div className="entry" key={index}>
          <div><b>$</b> {command}</div>
          <div className="reply"><Response command={command} run={run} /></div>
        </div>)}
      </div>
      <form onSubmit={event => { event.preventDefault(); run(value) }}>
        <b>$</b>
        <input aria-label="Terminal command" autoComplete="off" autoCapitalize="none"
          spellCheck="false" maxLength={90} placeholder="Type help" ref={input}
          value={value} onKeyDown={recall} onChange={event => setValue(event.target.value)} />
      </form>
    </div>
    <div className="status"><span>↑ ↓ History</span><span>help · Commands</span><span>exit · Back</span></div>
  </main>
}
