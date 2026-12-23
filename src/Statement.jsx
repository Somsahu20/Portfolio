import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { CodeXml, Cpu, Headphones, Orbit, Rocket, Terminal } from 'lucide-react'
import { profile } from './content'
import './statement.css'

const shapes = ['spark', 'burst', 'diamond', 'cross', 'moon']
const wipeTimes = [15, 72]
const icons = [CodeXml, Orbit, Headphones, Cpu, Terminal, Rocket]

// Use viewport-sized layers and expand their star-shaped clipping paths.
function starClip(stage, mark, expanded) {
  const x = mark.offsetLeft + mark.offsetWidth / 2
  const y = mark.offsetTop + mark.offsetHeight / 2
  const reach = Math.max(x, stage.clientWidth - x, y, stage.clientHeight - y)
  const radius = expanded ? reach * 4 : 0
  const points = [[0,-1], [.25,-.25], [1,0], [.25,.25], [0,1], [-.25,.25], [-1,0], [-.25,-.25]]
  return 'polygon(' + points.map(([dx, dy]) =>
    (x + dx * radius) + 'px ' + (y + dy * radius) + 'px'
  ).join(', ') + ')'
}

// A shape covers one letter without changing its width or its accessible text.
function randomShapes(stage, timeline) {
  const letters = Array.from(stage.querySelectorAll('.story-letter'))
    .filter(letter => /[abdghkmnopquvwxy]/i.test(letter.textContent))
  let active
  let timer
  let visible = false

  function clear() {
    clearTimeout(timer)
    if (active) delete active.dataset.shape
  }

  function swap() {
    clear()
    if (!visible || document.hidden) return
    const candidates = letters.filter(letter =>
      letter !== active && Number(letter.dataset.revealAt) <= timeline.time()
    )
    if (candidates.length) {
      active = gsap.utils.random(candidates)
      active.dataset.shape = gsap.utils.random(shapes)
    }
    timer = setTimeout(swap, gsap.utils.random(750, 1400))
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    swap()
  })
  observer.observe(stage)
  document.addEventListener('visibilitychange', swap)
  return () => {
    clear()
    observer.disconnect()
    document.removeEventListener('visibilitychange', swap)
  }
}

export default function Statement() {
  const root = useRef(null)
  useGSAP(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const section = root.current
      const stage = section.querySelector('.story-stage')
      const phrases = Array.from(stage.querySelectorAll('.story-phrase'))
      const marks = stage.querySelectorAll('.story-mark')
      const wipes = stage.querySelectorAll('.story-wipe')
      const timeline = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        onUpdate() {
          const light = this.time() >= wipeTimes[0] && this.time() < wipeTimes[1]
          stage.classList.toggle('light', light)
        },
        scrollTrigger: {
          trigger: section, start: 'top top', end: 'bottom bottom',
          scrub: .65, invalidateOnRefresh: true,
        },
      })

      // All phrases use the stage as their offset parent, even while transformed.
      function spotlight(phrase, start, zoom) {
        timeline.fromTo(phrase, {
          x: () => (stage.clientWidth - phrase.offsetWidth) / 2 - phrase.offsetLeft,
          y: () => (stage.clientHeight - phrase.offsetHeight) / 2 - phrase.offsetTop,
          scale: () => Math.min(zoom, stage.clientWidth * .86 / phrase.offsetWidth),
        }, { x: 0, y: 0, scale: 1, duration: 6 }, start)
      }

      // Set all hidden letters at once before the staggered tweens start.
      const incoming = phrases.slice(1).flatMap(phrase => Array.from(phrase.children))
      gsap.set(incoming, { yPercent: 115, lazy: false })
      const starts = [0, 16, 28, 39, 51, 59, 76, 83]
      phrases.forEach((phrase, index) => {
        const letters = phrase.querySelectorAll('.story-letter')
        const start = starts[index] ?? 84
        if (index) {
          timeline.to(letters, {
            yPercent: 0, duration: 4, stagger: { amount: 2.5 }, ease: 'power3.out',
          }, start)
        }
        for (const letter of letters) letter.dataset.revealAt = index ? start + 5 : 0
        if ([0, 1, 3, 7].includes(index)) {
          const settle = index ? start + 7 : 3
          spotlight(phrase, settle, index === 7 ? 3 : 2.4)
          if (index) {
            const previous = phrases.slice(0, index)
            timeline.to(previous, { opacity: .13, duration: 3 }, start - 2)
              .to(previous, { opacity: 1, duration: 4 }, settle + 2)
          }
        }
      })

      // Grow the punctuation into a full-screen wipe. Switch palettes under cover.
      marks.forEach((mark, i) => {
        const at = wipeTimes[i] - 5
        const wipe = wipes[i]
        timeline.fromTo(mark, { scale: 0, rotation: -90 }, {
          scale: 1, rotation: 0, ease: 'back.out(1.5)', duration: 3,
        }, at - 2)
        timeline.fromTo(wipe, {
          clipPath: () => starClip(stage, mark, false),
        }, {
          clipPath: () => starClip(stage, mark, true), duration: 5, ease: 'power3.in',
        }, at)
        timeline.to(wipe, { opacity: 0, duration: 2 }, at + 5)
      })

      stage.querySelectorAll('.story-icon').forEach((icon, index) => {
        const part = Math.floor(index / 2)
        const begin = [0, 18, 75][part]
        const end = [9, 64, 94][part]
        if (part) timeline.from(icon, { scale: 0, duration: 4, ease: 'back.out(1.4)' }, begin)
        timeline.fromTo(icon, { rotation: -15, yPercent: 16 }, {
          rotation: 15, yPercent: -16, duration: end - begin, ease: 'none',
        }, begin).to(icon, { scale: 0, duration: 3 }, end)
      })
      // Hold the assembled sentence for the last part of the scroll.
      timeline.to({}, { duration: 4 }, 96)
      const stopShapes = randomShapes(stage, timeline)
      return () => {
        stage.classList.remove('light')
        stopShapes()
      }
    })
    return () => media.revert()
  }, { scope: root })

  return <div className="manifesto" ref={root}>
    <div className="story-stage">
      <p className="statement">
        <span className="sr-only">{profile.statement.flat().join(' ')}</span>
        {profile.statement.map((row, i) => (
          <span key={i} className="story-line" aria-hidden="true">
            {row.map(phrase => (
              <span key={phrase} className="story-phrase">
                {Array.from(phrase, (letter, j) => (
                  <span key={j} className="story-letter">{letter}</span>
                ))}
              </span>
            ))}
            {(i === 0 || i === 3) && <span className="story-mark"/>}
          </span>
        ))}
      </p>
      {icons.map(Icon => <Icon key={Icon.displayName} className="story-icon" aria-hidden="true"/>)}
      <div className="story-wipe" aria-hidden="true"/>
      <div className="story-wipe" aria-hidden="true"/>
    </div>
  </div>
}
