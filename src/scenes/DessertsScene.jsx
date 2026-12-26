import { useImperativeHandle, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { inCategory } from '../data/menu.js'
import { useCarousel } from '../lib/motion.js'
import { money } from '../lib/money.js'
import Arrows from '../components/Arrows.jsx'
import Bits from '../components/Bits.jsx'
import Detail from '../components/Detail.jsx'

const items = inCategory('desserts')
const SPREAD = 20.5 // degrees between names on the ring

// The tart rises from the bottom edge like a sun. Names sit on a ring around its rim, a white dot
// travels to the chosen one, and each flavour changes the colour of the whole room.
export default function DessertsScene({ ref, onInk }) {
  const root = useRef(null), cta = useRef(null)
  const [detail, setDetail] = useState(false)
  const opened = useRef(false)
  const q = (s) => root.current.querySelectorAll(s)
  const tart = (i) => q(`.tart__img[data-i="${i}"]`)
  const bits = (i) => q(`.bits[data-set="${i}"] .bit__move`)

  const bitsIn = (tl, i, at, far = 1) => {
    tl.set(q(`.bits[data-set="${i}"]`), { visibility: 'visible' }, at)
    tl.fromTo(bits(i), { x: (n, el) => el.dataset.side * 130 * far, y: -60 * far, rotation: (n, el) => el.dataset.side * 70, opacity: 0 }, { x: 0, y: 0, rotation: 0, opacity: 1, duration: 0.7, stagger: 0.035, ease: 'power2.out' }, at)
  }
  const bitsOut = (tl, i, at) => {
    tl.to(bits(i), { x: (n, el) => el.dataset.side * 130, y: 50, rotation: (n, el) => el.dataset.side * -60, opacity: 0, duration: 0.42, ease: 'power2.in' }, at)
    tl.set(q(`.bits[data-set="${i}"]`), { visibility: 'hidden' }, at + 0.44)
  }

  const { index, at, show, step } = useCarousel(items.length, (from, to, dir) => {
    const tl = gsap.timeline({ defaults: { duration: 0.75, ease: 'power2.inOut' } })
    onInk(items[to].ink)
    tl.to(q('.scene__bg'), { backgroundColor: items[to].bg }, 0)
    tl.set(tart(to), { visibility: 'visible', zIndex: 2 }, 0).set(tart(from), { zIndex: 1 }, 0)
    tl.fromTo(tart(to), { rotation: -46 * dir, opacity: 0 }, { rotation: 0, opacity: 1 }, 0)
    tl.to(tart(from), { rotation: 46 * dir }, 0)
    tl.set(tart(from), { visibility: 'hidden', rotation: 0 }, 0.75)
    bitsOut(tl, from, 0); bitsIn(tl, to, 0.2)
    return tl
  })
  const item = items[index]

  const open = (to) => {
    if (opened.current === to) return
    opened.current = to; setDetail(to)
    if (!to) setTimeout(() => cta.current?.focus({ preventScroll: true }), 60) // once it is reachable again
  }

  useImperativeHandle(ref, () => ({
    ink: () => items[at.current].ink,
    step,
    back: () => { if (!opened.current) return false; open(false); return true },
    reset: () => { opened.current = false; setDetail(false) },
    enter: () => {
      const i = at.current, tl = gsap.timeline(), h = window.innerHeight
      gsap.set(q('.scene__bg'), { backgroundColor: items[i].bg })
      gsap.set(q('.tart__img, .bits'), { visibility: 'hidden' })
      gsap.set(tart(i), { visibility: 'visible', opacity: 1, rotation: 0 })
      tl.fromTo(root.current, { clipPath: 'circle(0% at 50% 108%)' }, { clipPath: 'circle(150% at 50% 108%)', duration: 1.15, ease: 'power2.inOut', clearProps: 'clipPath' }, 0)
      // first only the rim looks over the edge, then the whole tart comes up, turning as it rises
      tl.fromTo(q('.tart__move'), { y: h * 0.62, rotation: -75 }, { y: h * 0.33, rotation: -52, duration: 0.6, ease: 'power2.out' }, 0.2)
      tl.to(q('.tart__move'), { y: 0, rotation: 0, duration: 1.25, ease: 'power3.inOut' }, 0.8)
      tl.fromTo(q('.tart__shadow'), { opacity: 0 }, { opacity: 1, duration: 0.7 }, 1.35)
      tl.fromTo(q('.ring__line'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut' }, 1.0)
      tl.fromTo(q('.ring__name text'), { opacity: 0 }, { opacity: 1, duration: 0.5, stagger: 0.05, clearProps: 'opacity' }, 1.35)
      tl.fromTo(q('.ring__dot'), { scale: 0, opacity: 1 }, { scale: 1, duration: 0.4, ease: 'back.out(2.5)' }, 1.9)
      tl.fromTo(q('.desserts__copy, .cta, .arrow'), { y: 34, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.07, ease: 'power3.out', clearProps: 'transform,opacity' }, 1.15)
      bitsIn(tl, i, 1.05, 2)
      return tl
    },
    leave: () => {
      const tl = gsap.timeline()
      tl.to(q('.tart__move'), { y: window.innerHeight * 0.75, rotation: 60, duration: 0.65, ease: 'power2.in' }, 0)
      tl.to(q('.tart__shadow'), { opacity: 0, duration: 0.25 }, 0)
      tl.to(q('.ring__name text, .ring__dot'), { opacity: 0, duration: 0.25 }, 0)
      tl.to(q('.ring__line'), { strokeDashoffset: -1, duration: 0.5, ease: 'power2.in' }, 0)
      tl.to(q('.desserts__copy, .cta, .arrow'), { y: -24, opacity: 0, duration: 0.35, ease: 'power2.in' }, 0)
      bitsOut(tl, at.current, 0)
      return tl
    },
  }), [])

  return (
    <section className="scene scene--desserts" ref={root} data-scene="desserts" data-detail={detail} aria-label="Desserts" style={{ '--ink': item.ink, '--bg': item.bg, '--i': index }}>
      <div className="scene__bg" />
      <Bits items={items} />
      <div className="desserts__copy copy" inert={detail}>
        <div className="swap" key={item.id}>
          <h2 aria-live="polite">{item.name}</h2>
          <p>{item.description}</p>
        </div>
      </div>
      <div className="tart">
        <div className="tart__shadow" />
        <svg className="ring" viewBox="-800 -800 1600 1600" role="group" aria-label="Choose a tart">
          <defs><path id="ring-arc" d="M-606 0A606 606 0 0 1 606 0" /></defs>
          <path className="ring__line" d="M-578 0A578 578 0 0 1 578 0" pathLength="1" />
          <g className="ring__names">
            {items.map((m, i) => (
              <g key={m.id} className="ring__name" data-on={i === index} data-near={Math.abs(i - index) < 2} style={{ '--n': i, '--a': `${(i - (items.length - 1) / 2) * SPREAD}deg` }} role="button" tabIndex={detail ? -1 : 0} aria-label={m.name} aria-pressed={i === index} onClick={() => show(i)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), show(i))}>
                <text textAnchor="middle"><textPath href="#ring-arc" startOffset="50%">{m.short}</textPath></text>
              </g>
            ))}
          </g>
          <g className="ring__pointer" style={{ '--a': `${(index - (items.length - 1) / 2) * SPREAD}deg` }}><circle className="ring__dot" cy="-578" r="9" /></g>
        </svg>
        <div className="tart__move">
          <button className="tart__hit" onClick={() => open(!opened.current)} tabIndex={-1} aria-hidden="true">
            {items.map((m, i) => <img key={m.id} className="tart__img" data-i={i} src={m.photo} srcSet={`${m.photoSmall} 560w, ${m.photo} 1100w`} sizes="(max-width: 1100px) and (max-aspect-ratio: 9/10) 80vw, 64vw" alt="" draggable="false" decoding="async" />)}
          </button>
        </div>
      </div>
      <Arrows onStep={step} what="tart" />
      <button className="btn cta" ref={cta} onClick={() => open(true)} inert={detail}>Choose this tart <span>{money(item.price)}</span></button>
      <Detail item={item} open={detail} onClose={() => open(false)} />
    </section>
  )
}
