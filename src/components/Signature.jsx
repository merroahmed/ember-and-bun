import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { signature } from '../data/menu.js'
import { addExplode, setClosed, CLOSED_HEIGHT, OPEN_HEIGHT, WIDTH } from '../lib/explode.js'
import LayeredFood from './LayeredFood.jsx'
import Callouts from './Callouts.jsx'
import Flames from './Flames.jsx'

gsap.registerPlugin(ScrollTrigger)
const layers = signature.layers

// Where the burger stands at each beat. `u` is pixels per photo unit.
const plan = ({ w, h, head, copy, from, to }) => {
  const narrow = w < 820 && w < h * 1.1
  if (narrow) {
    const room = copy - head - 14 // between the header and the headline, whatever the screen
    const hero = { x: w / 2, y: head + 4 + room / 2, u: Math.min(room / CLOSED_HEIGHT, (h * 0.37) / CLOSED_HEIGHT, (w * 0.84) / WIDTH) }
    const mid = { x: w / 2, y: (from + to) / 2, u: Math.min((to - from) / CLOSED_HEIGHT, (w * 0.9) / WIDTH) } // between the two title lines
    const free = h - head - 128, u = Math.min(free / OPEN_HEIGHT, (w * 0.57) / WIDTH)
    const open = { u, x: (WIDTH / 2) * u + Math.max(10, w * 0.03), y: head + 14 + (OPEN_HEIGHT / 2) * u + Math.max(0, (free - OPEN_HEIGHT * u) / 2) }
    return { narrow, hero, mid, open }
  }
  const hero = { x: w * 0.71, y: h * 0.51, u: Math.min((h * 0.68) / CLOSED_HEIGHT, (w * 0.42) / WIDTH) }
  const mid = { x: w / 2, y: h * 0.53, u: Math.min((h * 0.8) / CLOSED_HEIGHT, (w * 0.5) / WIDTH) }
  const open = { x: w / 2, y: head + (h - head) / 2, u: Math.min((h - head - 40) / OPEN_HEIGHT, (w * 0.34) / WIDTH) }
  return { narrow, hero, mid, open }
}

export default function Signature() {
  const root = useRef(null), stage = useRef(null), mover = useRef(null), food = useRef(null)
  const heat = useRef(0)
  const [size, setSize] = useState(null)
  const [active, setActive] = useState(layers[0].id)

  useLayoutEffect(() => {
    const el = stage.current
    const measure = () => {
      const above = el.querySelector('.title-l'), below = el.querySelector('.title-r')
      const now = { from: above.offsetTop + above.offsetHeight + 8, to: below.offsetTop - 6, w: el.clientWidth, h: el.clientHeight, head: parseFloat(getComputedStyle(el).getPropertyValue('--head')), copy: el.querySelector('.hero__inner').offsetTop }
      setSize((s) => (s && Object.keys(now).every((k) => s[k] === now[k]) ? s : now))
    }
    measure()
    const ro = new ResizeObserver(measure); ro.observe(el); ro.observe(el.querySelector('.hero__inner')) // the headline grows when its font arrives
    return () => ro.disconnect()
  }, [])

  const p = size && plan(size)
  const base = p && Math.max(p.hero.u, p.mid.u) // laid out at its largest, then scaled down, so it stays sharp
  const view = p && { cx: p.open.x, cy: p.open.y, u: p.open.u, w: size.w, h: size.h, mode: p.narrow ? 'column' : 'sides' }

  // Hello: once every layer is here, the stack loosens a little and settles. It runs on the
  // images inside each layer, so it never competes with the scroll timeline.
  const greet = () => {
    if (window.scrollY > 40 || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    ;[...layers].reverse().forEach((l, i) => {
      const img = food.current?.querySelector(`[data-layer="${l.id}"] img`)
      if (img) gsap.timeline({ delay: 0.25 }).to(img, { y: -i * (window.innerWidth < 820 ? 0.4 : 7), duration: 0.45, ease: 'power2.out' }).to(img, { y: 0, duration: 0.7, ease: 'bounce.out', clearProps: 'transform' })
    })
  }

  useLayoutEffect(() => {
    if (!p) return
    const ctx = gsap.context(() => {
      setClosed(food.current, layers)
      const pos = (k) => ({ x: p[k].x, y: p[k].y, scale: p[k].u / base })
      gsap.set(mover.current, pos('hero'))
      const fire = { v: 0 }
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: matchMedia('(prefers-reduced-motion: reduce)').matches ? true : 0.6 },
      })
      // 1. the copy lets go and the burger takes the middle of the room
      tl.to('.hero__inner', { autoAlpha: 0, y: -60, duration: 1.1, ease: 'power1.in' }, 0.1)
      tl.to('.hero__cue', { autoAlpha: 0, duration: 0.4 }, 0)
      tl.to(mover.current, { ...pos('mid'), duration: 2.2, ease: 'power2.inOut' }, 0)
      tl.to('.room__table', { yPercent: 100, duration: 2.2, ease: 'power2.in' }, 0.4)
      tl.to('.room__lights', { xPercent: -14, scale: 1.25, opacity: 0.45, duration: 4.5, ease: 'power1.inOut' }, 0)
      // 2. the title opens out from behind it
      tl.fromTo('.title-l', { xPercent: p.narrow ? 0 : 45, yPercent: p.narrow ? 60 : 0, opacity: 0 }, { xPercent: 0, yPercent: 0, opacity: 1, duration: 1, ease: 'power2.out' }, 1.5)
      tl.fromTo('.title-r', { xPercent: p.narrow ? 0 : -45, yPercent: p.narrow ? -60 : 0, opacity: 0 }, { xPercent: 0, yPercent: 0, opacity: 1, duration: 1, ease: 'power2.out' }, 1.5)
      tl.to('.title-l, .title-r', { opacity: 0, duration: 0.7 }, 3.1)
      // 3. it comes apart
      tl.to('.food__shadow', { opacity: 0, duration: 0.8 }, 2.8)
      tl.to(mover.current, { ...pos('open'), duration: 2.2, ease: 'power2.inOut' }, 3)
      addExplode(tl, food.current, layers, { at: 3, duration: 1.7, stagger: 0.07 })
      tl.to(fire, { v: 1, duration: 2, ease: 'power1.in', onUpdate: () => { heat.current = fire.v } }, 2.6)
      // 4. every layer gets its name
      const lines = gsap.utils.toArray('.callouts__line'), heads = gsap.utils.toArray('.callouts__head'), labels = gsap.utils.toArray('.callouts__label')
      labels.forEach((el, i) => {
        const t = 4.7 + i * 0.24
        tl.fromTo(el, { autoAlpha: 0, x: el.dataset.side === 'left' ? -14 : 14 }, { autoAlpha: 1, x: 0, duration: 0.5, ease: 'power2.out' }, t)
        tl.fromTo(lines[i], { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.5 }, t + 0.1)
        tl.fromTo(heads[i], { opacity: 0 }, { opacity: 1, duration: 0.15 }, t + 0.5)
      })
      tl.fromTo('.signature__caption', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }, 4.7)
      tl.to({}, { duration: 1.1 })
      tl.eventCallback('onUpdate', () => {
        const i = gsap.utils.clamp(0, layers.length - 1, Math.floor((tl.time() - 4.7) / 0.34))
        setActive(layers[i].id)
      })
    }, root)
    return () => ctx.revert()
  }, [size])

  const current = layers.find((l) => l.id === active)
  return (
    <section className="signature" id="home" ref={root} data-tone="clear" aria-label="Welcome">
      <div className="signature__stage" ref={stage}>
        <div className="room" aria-hidden="true">
          <div className="room__lights"><i /><i /><i /><i /><i /></div>
          <div className="room__table" />
        </div>
        <p className="title-l" aria-hidden="true">Built</p>
        <p className="title-r" aria-hidden="true">in layers</p>
        <Flames heat={heat} />
        <div className="mover" ref={mover} style={base ? { '--u': `${base}px` } : { visibility: 'hidden' }}>
          <LayeredFood item={signature} ref={food} eager poster="./menu/bacon-cheeseburger/closed.webp" onReady={greet} />
        </div>
        <Callouts layers={layers} view={view} active={p?.narrow ? active : null} />
        {p?.narrow && <p className="signature__caption" aria-hidden="true"><strong>{current.name}</strong> {current.note}</p>}
        <div className="hero__inner">
          <div className="hero__copy">
            <h1>Some burgers are just lunch.<em>Ours take longer to forget.</em></h1>
            <p>Fresh ingredients, real fire, and layers worth slowing down for. Welcome to Ember&nbsp;&amp;&nbsp;Bun.</p>
            <a className="btn" href="#main">See the menu</a>
          </div>
        </div>
        <p className="hero__cue" aria-hidden="true"><span>Scroll to take it apart</span></p>
      </div>
    </section>
  )
}
