import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowUpRight, Plus, X } from 'lucide-react'
import { projects } from './content'

function ProjectLabel({ project, highlight = false }) {
  return <span className={highlight ? 'project-label project-highlight' : 'project-label'} aria-hidden={highlight}>
    <span className="project-title">{project.title}</span>
    <span className="project-tools">{project.stack.join(' / ')}</span>
    <Plus aria-hidden="true"/>
  </span>
}

export default function Projects() {
  const [project, setProject] = useState(null)
  const dialog = useRef(null)

  useLayoutEffect(() => {
    if (project) {
      dialog.current.showModal()
      dialog.current.scrollTop = 0
    }
  }, [project])

  return <section id="projects" className="page-width" aria-label="Selected projects">
    <div className="projects-head">
      <h2>Selected projects<span>.</span></h2>
    </div>
    <div className="showcase">
      {projects.map(item => (
        <button className="project-row" key={item.url} aria-haspopup="dialog"
          onClick={() => setProject(item)}>
          <ProjectLabel project={item}/>
          <ProjectLabel project={item} highlight/>
        </button>
      ))}
    </div>
    <dialog ref={dialog} className="details" aria-labelledby="project-name" onClose={() => setProject(null)} onClick={e => {
      if (e.target === dialog.current) dialog.current.close()
    }}>
      {project && <div>
        <button className="circle dismiss" aria-label="Close project" onClick={() => dialog.current.close()}><X/></button>
        <h3 id="project-name">{project.title}</h3>
        <div className="stack">{project.stack.join('  /  ')}</div>
        <p>{project.description}</p>
        {project.image && <img className="project-cover" src={project.image} alt=""/>}
        {project.question && <p>{project.question}</p>}
        {project.flow && <ol>{project.flow.map(line => <li key={line}>{line}</li>)}</ol>}
        <a className="pill primary" href={project.url} target="_blank" rel="noreferrer">View on GitHub <ArrowUpRight/></a>
      </div>}
    </dialog>
  </section>
}
