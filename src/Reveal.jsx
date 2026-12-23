import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { SplitText } from 'gsap/SplitText'

gsap.registerPlugin(SplitText)

// Keep the real text in the DOM so selection, line breaks and speech stay
// stable. The short-lived alternate glyph is drawn by a pseudo-element.
function decode(word, done) {
  const text = word.textContent
  const index = Math.floor(Math.random() * text.length)
  // Similar-width replacements avoid crashing into the next word.
  const alphabet = /[iljtfrI.!,]/.test(text[index]) ? 'iljt|!' : 'abcdefgknopquxyz023456789<>+#'
  let count = 0
  function change() {
    let glyph = alphabet[Math.floor(Math.random() * alphabet.length)]
    if (glyph === text[index]) glyph = '/'
    word.dataset.decode = text.slice(0,index) + glyph + text.slice(index+1)
  }
  change()
  const timer = setInterval(() => {
    if (++count >= 4 || !word.isConnected) {
      clearInterval(timer)
      delete word.dataset.decode
      done()
    } else change()
  }, 78)
  return () => { clearInterval(timer); delete word.dataset.decode }
}

export default function Reveal({ children }) {
  const copy = useRef(null)
  useGSAP(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const block = copy.current
      const cleanups = new Map()
      function glitch(word) {
        cleanups.get(word)?.()
        cleanups.delete(word)
        // A fast scroll can cross an entire paragraph in one frame.
        // Cap simultaneous substitutions even on a jump via navigation.
        if (cleanups.size >= 2) {
          const oldest = cleanups.keys().next().value
          cleanups.get(oldest)()
          cleanups.delete(oldest)
        }
        cleanups.set(word, decode(word, () => cleanups.delete(word)))
      }
      const split = SplitText.create(block, {
        type: 'lines,words', tag: 'span', wordsClass: 'reveal-word', autoSplit: true,
        onSplit(self) {
          cleanups.forEach(cancel => cancel())
          cleanups.clear()
          const timeline = gsap.timeline({ scrollTrigger: {
            trigger: block, start: 'clamp(top 94%)',
            end: 'clamp(top 69%)',
            scrub: .32,
          } })
          let cursor = 0
          for (const line of self.lines) {
            for (const word of line.querySelectorAll('.reveal-word')) {
              timeline.fromTo(word, { yPercent: 32, opacity: .36 },
                { yPercent: 0, opacity: 1, duration: 3.8, ease: 'power2.out' }, cursor)
              if (word.textContent.length > 2 && Math.random() < .33) {
                timeline.call(() => glitch(word), [], cursor + .3)
              }
              cursor++
            }
            cursor += .75
          }
          return timeline
        },
      })
      function hover(event) {
        const word = event.target.closest('.reveal-word')
        if (word && event.pointerType === 'mouse') glitch(word)
      }
      block.addEventListener('pointerover', hover)
      return () => {
        block.removeEventListener('pointerover', hover)
        cleanups.forEach(cancel => cancel())
        split.revert()
      }
    })
    return () => media.revert()
  }, { scope: copy, dependencies: [children], revertOnUpdate: true })

  return <p className="reveal-copy" ref={copy}>{children}</p>
}
