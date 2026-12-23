import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'

// Render the landscape once per size. Pointer movement only moves the mask.
function paint(canvas, source, layer) {
  const beam = layer === 'light'
  const density = beam ? .65 : Math.min(devicePixelRatio, 1.5)
  const width = canvas.clientWidth, height = canvas.clientHeight
  canvas.width = Math.round(width*density)
  canvas.height = Math.round(height*density)
  if (!width || !height) return
  const pen = canvas.getContext('2d')
  pen.scale(density, density)
  if (beam) {
    pen.filter = 'brightness(2) saturate(1.35) hue-rotate(25deg)'
    pen.drawImage(source, source.width*.42, source.height*.43, source.width*.54, source.height*.56, 0, 0, width, height)
    pen.filter = 'none'
    pen.fillStyle = '#5b529125'
    pen.fillRect(0,0,width,height)
    return
  }
  let seed = layer === 'hero' ? 28 : 495
  const random = () => {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const count = width * height / (layer === 'hero' ? 2350 : 1050)
  for (let i = 0; i < count; i++) {
    const x = random()*width, y = random()*height
    const depth = Math.pow(random(),4)
    pen.fillStyle = i % 4 ? '#eeeefe' : '#c4baff'
    pen.globalAlpha = .24 + depth*.69
    const r = .42 + depth*(layer === 'hero' ? 1.02 : .7)
    pen.beginPath()
    pen.arc(x,y,r,0,Math.PI*2)
    pen.fill()
    if (i % 49 === 0 && layer === 'hero') {
      pen.globalAlpha = .68
      pen.fillRect(x-3,y,6,.8)
      pen.fillRect(x,y-3,.8,6)
    }
  }
}

export default function Universe() {
  const backdrop = useRef(null)
  const light = useRef(null)
  useEffect(() => {
    const stars = new Image()
    const [base, sky, beam] = backdrop.current.querySelectorAll('canvas')
    const resize = new ResizeObserver(() => {
      paint(sky, null, 'hero')
      paint(base, null, 'base')
      if (stars.naturalWidth) paint(beam, stars, 'light')
    })
    stars.onload = () => paint(beam, stars, 'light')
    stars.src = '/stars.webp'
    resize.observe(backdrop.current)
    return () => {
      resize.disconnect()
      stars.onload = null
    }
  }, [])

  useGSAP(() => {
    const project = document.querySelector('.details')
    const menu = document.querySelector('#site-menu')
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const lamp = light.current
      const position = { x: 0, y: 0 }
      const aimX = gsap.quickTo(position, 'x', { duration: .42, ease: 'power3.out',
        onUpdate: () => lamp.style.setProperty('--x', position.x + 'px') })
      const aimY = gsap.quickTo(position, 'y', { duration: .42, ease: 'power3.out',
        onUpdate: () => lamp.style.setProperty('--y', position.y + 'px') })
      const intensity = gsap.quickTo(lamp, 'opacity', { duration: .5, ease: 'power2.out' })
      let active = false
      let fadeTimer
      function aim(e) {
        if (!e.isPrimary || project?.open || menu?.open) return
        clearTimeout(fadeTimer)
        aimX(e.clientX, active ? undefined : e.clientX)
        aimY(e.clientY, active ? undefined : e.clientY)
        active = true
        intensity(.88)
      }
      function hide(e) {
        if (e.type === 'pointerup' && e.pointerType === 'mouse') return
        clearTimeout(fadeTimer)
        fadeTimer = setTimeout(() => {
          intensity(0)
          active = false
        }, e.pointerType === 'touch' ? 380 : 0)
      }
      const controller = new AbortController()
      const options = { passive: true, signal: controller.signal }
      window.addEventListener('pointermove', aim, options)
      window.addEventListener('pointerdown', aim, options)
      window.addEventListener('pointerup', hide, options)
      window.addEventListener('pointercancel', hide, options)
      document.documentElement.addEventListener('pointerleave', hide, options)
      window.addEventListener('blur', hide, options)
      gsap.to('.sky', { opacity: 0, ease: 'none', scrollTrigger: {
        trigger: '#home', start: 'top top', end: 'bottom 10%', scrub: .45,
      } })
      return () => { clearTimeout(fadeTimer); controller.abort() }
    })
    return () => media.revert()
  }, [])

  return <div className="universe" ref={backdrop} aria-hidden="true">
    <canvas className="star-field" />
    <div className="sky"><canvas /></div>
    <canvas ref={light} className="spotlight"/>
  </div>
}
