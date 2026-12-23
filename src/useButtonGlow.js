import { useEffect } from 'react'
import './button-glow.css'

const controls = 'button:enabled:not(.terminal-close), a.pill, a.circle, .hints a'

export function useButtonGlow() {
  useEffect(() => {
    // Delegation also covers controls added by dialogs and terminal commands.
    function locate(event) {
      const control = event.target.closest(controls)
      if (!control || control.closest('#projects')) return
      const surface = control.querySelector('.circle') || control
      const box = surface.getBoundingClientRect()
      const x = Math.max(0, Math.min(1, (event.clientX - box.left) / box.width))
      const y = Math.max(0, Math.min(1, (event.clientY - box.top) / box.height))
      surface.style.setProperty('--glow-x', x * 100 + '%')
      surface.style.setProperty('--glow-y', y * 100 + '%')
    }

    const events = ['pointerover', 'pointermove', 'pointerdown', 'pointerout']
    for (const type of events) document.addEventListener(type, locate, { passive: true })
    return () => {
      for (const type of events) document.removeEventListener(type, locate)
    }
  }, [])
}
