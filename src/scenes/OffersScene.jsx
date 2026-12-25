import { useImperativeHandle, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { inCategory, separately } from '../data/menu.js'
import { useCarousel } from '../lib/motion.js'
import { money } from '../lib/money.js'
import Arrows from '../components/Arrows.jsx'
import ClosedBurger from '../components/ClosedBurger.jsx'
import Detail from '../components/Detail.jsx'

const items = inCategory('offers')
const whole = (n) => money(n).replace(/\.00$/, '')

const Piece = ({ p }) => (
  <div className={`piece ${p.burger ? 'piece--burger' : p.tart ? 'piece--tart' : 'piece--can'}`} data-from={p.from} style={{ '--px': p.x, '--ph': p.h }}>
    {p.burger ? <ClosedBurger /> : <img src={p.tart ? `./menu/tarts/${p.tart}.webp` : `./menu/cans/${p.can}.webp`} alt="" draggable="false" />}
  </div>
)

// A poster: one enormous price, and the things it buys sliding in from both sides until they touch.
export default function OffersScene({ ref, onInk }) {
  const root = useRef(null), cta = useRef(null)
  const [detail, setDetail] = useState(false)
  const opened = useRef(false)
  const q = (s) => root.current.querySelectorAll(s)
  const pieces = (i, side) => [...q(`.set[data-i="${i}"] .piece`)].filter((el) => (side === 'tart' ? +el.dataset.from === 0 : +el.dataset.from !== 0))

  const collide = (tl, i, at) => {
    const w = window.innerWidth
    tl.set(q(`.set[data-i="${i}"]`), { visibility: 'visible' }, at)
    const sides = pieces(i, 'sides'), middle = pieces(i, 'tart')
    if (middle.length) tl.fromTo(middle, { y: 70, x: 0, scale: 0.55, opacity: 0, rotation: (n, el) => (el.classList.contains('piece--tart') ? -120 : 0) }, { y: 0, scale: 1, opacity: 1, rotation: 0, duration: 0.8, stagger: 0.12, ease: 'power3.out' }, at)
    sides.forEach((el, n) => {
      const s = +el.dataset.from, t = at + 0.05 + (n >> 1) * 0.1
      tl.set(el, { opacity: 1, y: 0, scale: 1 }, at)
      tl.fromTo(el, { x: s * w * 0.8, rotation: s * 14 }, { x: -s * 14, rotation: -s * 3, duration: 0.55, ease: 'power3.in' }, t)
      tl.to(el, { x: 0, rotation: 0, duration: 0.7, ease: 'elastic.out(1, .45)' }, t + 0.55)
    })
  }
  const part = (tl, i, at) => {
    const w = window.innerWidth, sides = pieces(i, 'sides'), middle = pieces(i, 'tart')
    if (sides.length) tl.to(sides, { x: (n, el) => el.dataset.from * w * 0.8, rotation: (n, el) => el.dataset.from * 12, duration: 0.5, ease: 'power3.in' }, at)
    if (middle.length) tl.to(middle, { y: 60, scale: 0.6, opacity: 0, duration: 0.4, ease: 'power2.in' }, at)
    tl.set(q(`.set[data-i="${i}"]`), { visibility: 'hidden' }, at + 0.52)
  }

  const { index, at, step } = useCarousel(items.length, (from, to) => {
    const tl = gsap.timeline()
    onInk(items[to].ink)
    tl.to(q('.scene__bg'), { backgroundColor: items[to].bg, duration: 0.7, ease: 'power2.inOut' }, 0.15)
    part(tl, from, 0); collide(tl, to, 0.4)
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
      const i = at.current, tl = gsap.timeline()
      gsap.set(q('.scene__bg'), { backgroundColor: items[i].bg })
      gsap.set(q('.set'), { visibility: 'hidden' })
      tl.fromTo(root.current, { clipPath: 'inset(0% 50% 0% 50%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: 'power4.inOut', clearProps: 'clipPath' }, 0)
      collide(tl, i, 0.5)
      tl.fromTo(q('.offer__price'), { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.9, ease: 'power4.out', clearProps: 'transform,opacity' }, 0.55)
      tl.fromTo(q('.offer__text > *, .cta, .arrow'), { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.65, stagger: 0.07, ease: 'power3.out', clearProps: 'transform,opacity' }, 0.85)
      return tl
    },
    leave: () => {
      const tl = gsap.timeline()
      part(tl, at.current, 0)
      tl.to(q('.offer__price'), { yPercent: -40, opacity: 0, duration: 0.4, ease: 'power3.in' }, 0)
      tl.to(q('.offer__text > *, .cta, .arrow'), { y: -20, opacity: 0, duration: 0.3, ease: 'power2.in' }, 0)
      return tl
    },
  }), [])

  return (
    <section className="scene scene--offers" ref={root} data-scene="offers" data-detail={detail} aria-label="Special offers" style={{ '--ink': item.ink, '--bg': item.bg }}>
      <div className="scene__bg" />
      <div className="copy offer__copy" inert={detail}>
        <p className="offer__price"><span className="swap" key={item.id}>{whole(item.price)}</span></p>
        <div className="offer__text">
          <h2 aria-live="polite" className="swap" key={item.id}>{item.name}</h2>
          <p className="swap" key={item.id + 'd'}>{item.description}</p>
          <p className="swap offer__save" key={item.id + 's'}>{whole(separately(item) - item.price)} less than ordering separately</p>
        </div>
      </div>
      <div className="spread">
        <div className="spread__floor" />
        {items.map((m, i) => <div className="set" key={m.id} data-i={i}>{m.pieces.map((p, n) => <Piece p={p} key={n} />)}</div>)}
        <button className="hit" onClick={() => open(!opened.current)} tabIndex={-1} aria-hidden="true" />
      </div>
      <Arrows onStep={step} what="offer" />
      <button className="btn cta" ref={cta} onClick={() => open(true)} inert={detail}>Choose this deal <span>{money(item.price)}</span></button>
      <Detail item={item} open={detail} onClose={() => open(false)} />
    </section>
  )
}
