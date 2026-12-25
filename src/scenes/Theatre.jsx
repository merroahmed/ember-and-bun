import { useEffect, useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { createQueue } from '../lib/motion.js'
import MainScene from './MainScene.jsx'
import DessertsScene from './DessertsScene.jsx'
import DrinksScene from './DrinksScene.jsx'
import OffersScene from './OffersScene.jsx'

gsap.config({ nullTargetWarn: false }) // some items simply have no loose ingredients

// Owns the change of scene: the outgoing product leaves while the next scene opens over it.
export default function Theatre({ target, onInk }) {
  const stage = useRef(null)
  const main = useRef(null), desserts = useRef(null), drinks = useRef(null), offers = useRef(null)
  const scenes = { main, desserts, drinks, offers }
  const current = useRef(null), queue = useRef(null), moving = useRef(false)
  const el = (id) => stage.current.querySelector(`[data-scene="${id}"]`)

  queue.current ??= createQueue((to) => {
    const from = current.current
    if (to === from) return null
    current.current = to; moving.current = true
    const tl = gsap.timeline({ data: { done: () => {
      moving.current = false
      if (from) { gsap.set(el(from), { visibility: 'hidden' }); el(from).inert = true; scenes[from].current.reset(); gsap.set(el(from).querySelector('.detail'), { clearProps: 'opacity' }) }
    } } })
    if (from) { gsap.set(el(from), { zIndex: 1 }); tl.add(scenes[from].current.leave(), 0); tl.to(el(from).querySelector('.detail'), { opacity: 0, duration: 0.25 }, 0) }
    gsap.set(el(to), { zIndex: 2, visibility: 'visible' }); el(to).inert = false
    const start = from ? 0.3 : 0
    tl.add(scenes[to].current.enter(), start)
    tl.call(() => onInk(scenes[to].current.ink()), null, start + (from ? 0.6 : 0))
    return tl
  })

  // The burger scene is already on screen from index.html, so it is taken over in place, before the first paint.
  useLayoutEffect(() => {
    if (target !== 'main' || !document.documentElement.dataset.first) return
    current.current = 'main'
    gsap.set(el('main'), { zIndex: 2, visibility: 'visible' }); el('main').inert = false
    main.current.greet()
  }, [])
  useEffect(() => { delete document.documentElement.dataset.first; queue.current.run(target) }, [target])
  useEffect(() => () => queue.current.kill(), [])

  // Wheel, swipe and arrow keys move through the current category; Escape steps back.
  useEffect(() => {
    const node = stage.current
    let sum = 0, quiet = 0, last = 0, start = null
    const step = (d) => !moving.current && scenes[current.current]?.current.step(d)
    const wheel = (e) => {
      if (e.target.closest('.detail__scroll') || e.ctrlKey) return
      const now = performance.now()
      if (now - last > 200) sum = 0
      last = now
      if (now < quiet) return
      sum += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
      if (Math.abs(sum) > 50) { step(Math.sign(sum)); sum = 0; quiet = now + 900 }
    }
    const down = (e) => { start = e.pointerType === 'mouse' || e.target.closest('.detail') ? null : [e.clientX, e.clientY] }
    const up = (e) => {
      if (!start) return
      const dx = e.clientX - start[0], dy = e.clientY - start[1]; start = null
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1)
    }
    const key = (e) => {
      if (document.querySelector('dialog[open]') || e.target.closest?.('input, textarea')) return
      if (e.key === 'ArrowRight') step(1)
      else if (e.key === 'ArrowLeft') step(-1)
      else if (e.key === 'Escape') scenes[current.current]?.current.back()
    }
    node.addEventListener('wheel', wheel, { passive: true })
    node.addEventListener('pointerdown', down); node.addEventListener('pointerup', up)
    window.addEventListener('keydown', key)
    return () => { node.removeEventListener('wheel', wheel); node.removeEventListener('pointerdown', down); node.removeEventListener('pointerup', up); window.removeEventListener('keydown', key) }
  }, [])

  return (
    <main className="theatre" ref={stage} id="stage">
      <MainScene ref={main} onInk={onInk} />
      <DessertsScene ref={desserts} onInk={onInk} />
      <DrinksScene ref={drinks} onInk={onInk} />
      <OffersScene ref={offers} onInk={onInk} />
    </main>
  )
}
