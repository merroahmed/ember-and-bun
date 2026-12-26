import { useEffect, useImperativeHandle, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { inCategory } from '../data/menu.js'
import { useCarousel } from '../lib/motion.js'
import { CAN, drawCan, loadCan } from '../lib/canRoll.js'
import { isTall } from '../lib/layout.js'
import { money } from '../lib/money.js'
import Arrows from '../components/Arrows.jsx'
import Bits from '../components/Bits.jsx'
import Detail from '../components/Detail.jsx'

const items = inCategory('drinks')

// The can stands still and its label rolls round to the next flavour while the new colour floods
// up from below, the word slides behind it and the fruit tumbles over.
export default function DrinksScene({ ref, onInk }) {
  const root = useRef(null), canvas = useRef(null), cans = useRef([]), cta = useRef(null)
  const [detail, setDetail] = useState(false)
  const opened = useRef(false)
  const q = (s) => root.current.querySelectorAll(s)
  const word = (i) => q(`.word[data-i="${i}"]`)
  const bits = (i) => q(`.bits[data-set="${i}"] .bit__move`)
  const setOf = (i) => q(`.bits[data-set="${i}"], .splash[data-i="${i}"]`)

  const draw = (a, b, p, dir) => {
    const A = cans.current[a], B = cans.current[b]
    if (A && B) drawCan(canvas.current.getContext('2d'), A, B, p, dir)
  }
  useEffect(() => {
    let live = true
    Promise.all(items.map((m) => loadCan(m.can))).then((imgs) => {
      if (!live) return
      cans.current = imgs.map((img, i) => ({ id: items[i].can, img }))
      draw(at.current, at.current, 0)
    }).catch(() => {})
    return () => { live = false }
  }, [])

  const tumbleIn = (tl, i, t) => {
    tl.set(setOf(i), { visibility: 'visible' }, t)
    if (bits(i).length) tl.fromTo(bits(i), { rotation: -110, scale: 0.55, opacity: 0, x: 0, y: 0 }, { rotation: 0, scale: 1, opacity: 1, duration: 0.75, stagger: 0.05, ease: 'power3.out' }, t)
    const s = q(`.splash[data-i="${i}"]`)
    if (s.length) tl.fromTo(s, { scale: 0.3, rotation: -38, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: 0.85, ease: 'back.out(1.4)' }, t)
  }
  const tumbleOut = (tl, i, t) => {
    if (bits(i).length) tl.to(bits(i), { rotation: 110, scale: 0.55, opacity: 0, duration: 0.5, ease: 'power2.in' }, t)
    const s = q(`.splash[data-i="${i}"]`)
    if (s.length) tl.to(s, { scale: 0.4, rotation: 30, opacity: 0, duration: 0.5, ease: 'power2.in' }, t)
    tl.set(setOf(i), { visibility: 'hidden' }, t + 0.52)
  }

  const { index, at, show, step } = useCarousel(items.length, (from, to, dir) => {
    const D = 1.15, ease = 'power3.inOut', roll = { p: 0 }
    const tl = gsap.timeline({ defaults: { duration: D, ease } })
    const bg = q('.scene__bg')[0], flood = q('.scene__flood')[0]
    tl.call(() => onInk(items[to].ink), null, 0.75)
    tl.set(flood, { backgroundColor: items[to].bg }, 0)
    tl.fromTo(flood, { yPercent: 100 }, { yPercent: 0 }, 0)
    tl.set(bg, { backgroundColor: items[to].bg }, D).set(flood, { yPercent: 100 }, D)
    tl.to(q('.frame'), { borderColor: items[to].wordInk }, 0)
    tl.to(roll, { p: 1, onUpdate: () => draw(from, to, roll.p, dir) }, 0)
    tl.set(word(to), { visibility: 'visible' }, 0)
    tl.fromTo(word(from), { x: 0 }, { x: () => dir * window.innerWidth }, 0)
    tl.fromTo(word(to), { x: () => -dir * window.innerWidth }, { x: 0 }, 0)
    tl.set(word(from), { visibility: 'hidden' }, D)
    tumbleOut(tl, from, 0.1); tumbleIn(tl, to, 0.5)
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
      const i = at.current, tl = gsap.timeline(), h = window.innerHeight, spin = { p: 0 }
      gsap.set(q('.scene__bg'), { backgroundColor: items[i].bg })
      gsap.set(q('.scene__flood'), { yPercent: 100 })
      gsap.set(q('.word, .bits, .splash'), { visibility: 'hidden' })
      gsap.set(word(i), { visibility: 'visible', x: 0 })
      tl.fromTo(root.current, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'power3.inOut', clearProps: 'clipPath' }, 0)
      tl.fromTo(q('.frame'), { borderWidth: 0, borderColor: items[i].wordInk }, { borderWidth: () => (isTall(window.innerWidth, window.innerHeight) || window.innerHeight <= 520 ? 8 : 14), duration: 0.7, ease: 'power2.out' }, 0.75)
      // carried up by the flood, overshooting, with the label still spinning
      tl.fromTo(q('.can__move'), { y: h * 1.05, rotation: 16 }, { y: 0, rotation: 0, duration: 1.15, ease: 'back.out(1.15)' }, 0.35)
      tl.to(spin, { p: 1, duration: 1.35, ease: 'power3.out', onUpdate: () => draw((i + 1) % items.length, i, spin.p, 1) }, 0.35)
      tl.fromTo(q('.can__shadow'), { opacity: 0, scaleX: 0.3 }, { opacity: 1, scaleX: 1, duration: 0.6, ease: 'power2.out' }, 1.05)
      tl.fromTo(q(`.word[data-i="${i}"] span`), { yPercent: 130 }, { yPercent: 0, duration: 0.85, stagger: 0.06, ease: 'back.out(1.5)' }, 0.5)
      tumbleIn(tl, i, 0.95)
      tl.fromTo(q('.drinks__copy, .flavours, .cta, .arrow'), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.06, ease: 'power3.out', clearProps: 'transform,opacity' }, 1.05)
      return tl
    },
    leave: () => {
      const tl = gsap.timeline(), i = at.current
      tl.to(q('.can__move'), { y: -window.innerHeight * 1.1, rotation: -12, duration: 0.65, ease: 'power3.in' }, 0)
      tl.to(q('.can__shadow'), { opacity: 0, duration: 0.25 }, 0)
      tl.to(q(`.word[data-i="${i}"] span`), { yPercent: -130, duration: 0.45, stagger: 0.03, ease: 'power3.in' }, 0)
      tl.to(q('.drinks__copy, .flavours, .cta, .arrow'), { y: -20, opacity: 0, duration: 0.3, ease: 'power2.in' }, 0)
      tl.to(q('.frame'), { borderWidth: 0, duration: 0.4, ease: 'power2.in' }, 0)
      tumbleOut(tl, i, 0)
      return tl
    },
  }), [])

  return (
    <section className="scene scene--drinks" ref={root} data-scene="drinks" data-detail={detail} aria-label="Drinks" style={{ '--ink': item.ink, '--bg': item.bg }}>
      <div className="scene__bg" /><div className="scene__flood" />
      {items.map((m, i) => <p className="word" key={m.id} data-i={i} data-long={m.word.length > 5} style={{ color: m.wordInk }} aria-hidden="true">{[...m.word].map((c, n) => <b key={n}><span>{c}</span></b>)}</p>)}
      {items.map((m, i) => m.splash && <img className="splash" key={m.id} data-i={i} src="./menu/bits/splash.webp" alt="" draggable="false" />)}
      <div className="can">
        <div className="can__shadow" />
        <div className="can__move">
          <button className="can__hit" onClick={() => open(!opened.current)} tabIndex={-1} aria-hidden="true"><canvas ref={canvas} width={CAN.w} height={CAN.h} /></button>
        </div>
      </div>
      <Bits items={items} />
      <div className="drinks__copy copy" inert={detail}>
        <div className="swap" key={item.id}>
          <h2 aria-live="polite">{item.name}</h2>
          <p>{item.description}</p>
        </div>
      </div>
      <ul className="flavours" aria-label="Choose a flavour">{items.map((m, i) => <li key={m.id}><button aria-pressed={i === index} onClick={() => show(i)}>{m.short}</button></li>)}</ul>
      <Arrows onStep={step} what="drink" />
      <button className="btn cta" ref={cta} onClick={() => open(true)} inert={detail}>Choose this can <span>{money(item.price)}</span></button>
      <Detail item={item} open={detail} onClose={() => open(false)} />
      <div className="frame" aria-hidden="true" />
    </section>
  )
}
