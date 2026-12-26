import { useImperativeHandle, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { inCategory } from '../data/menu.js'
import { addExplode, setClosed, CLOSED_HEIGHT, OPEN_HEIGHT, WIDTH } from '../lib/explode.js'
import { money } from '../lib/money.js'
import { still } from '../lib/motion.js'
import { isTall } from '../lib/layout.js'
import LayeredFood from '../components/LayeredFood.jsx'
import Callouts from '../components/Callouts.jsx'
import Flames from '../components/Flames.jsx'
import Detail from '../components/Detail.jsx'

const [item] = inCategory('main')
const { layers } = item

const plan = ({ w, h, head, from, to }) => {
  if (isTall(w, h)) {
    const top = head + 40, room = h * 0.54 - top // the way back sits above the open burger
    return { mode: 'column', closed: { x: w / 2, y: (from + to) / 2, u: Math.min((to - from) / CLOSED_HEIGHT, (w * 0.86) / WIDTH) }, open: { x: (WIDTH / 2) * Math.min(room / OPEN_HEIGHT, (w * 0.55) / WIDTH) + 14, y: top + room / 2, u: Math.min(room / OPEN_HEIGHT, (w * 0.55) / WIDTH) } }
  }
  const u = Math.min((h - head - 40) / OPEN_HEIGHT, (w * 0.25) / WIDTH)
  return { mode: 'sides', closed: { x: w / 2, y: h * 0.5, u: Math.min((h * 0.64) / CLOSED_HEIGHT, (w * 0.42) / WIDTH) }, open: { x: w * 0.326, y: head + (h - head) / 2, u } }
}

// Bold and physical: the lights drop, the burger is slammed together from the bun up,
// and it comes apart when you choose it.
export default function MainScene({ ref }) {
  const root = useRef(null), mover = useRef(null), food = useRef(null), apart = useRef(null), heat = useRef(0), cta = useRef(null)
  const [size, setSize] = useState(null)
  const [detail, setDetail] = useState(false)
  const opened = useRef(false), ready = useRef(false), greeting = useRef(null), wantsHello = useRef(false), stackHeight = useRef(0)

  useLayoutEffect(() => {
    const el = root.current
    const words = el.querySelector('.big--r'), copy = el.querySelector('.main__copy')
    const measure = () => {
      if (!el.clientWidth) return
      // held upright, the closed burger stands between the big words and its name (same sum in index.html)
      const from = Math.round(words.offsetTop + words.offsetHeight * 1.3 + 6), to = copy.offsetTop - 18
      setSize((s) => (s && s.w === el.clientWidth && s.h === el.clientHeight && s.from === from && s.to === to ? s : { w: el.clientWidth, h: el.clientHeight, from, to, head: parseFloat(getComputedStyle(el).getPropertyValue('--head')) }))
    }
    measure()
    const ro = new ResizeObserver(measure); ro.observe(el); ro.observe(copy); ro.observe(words)
    return () => ro.disconnect()
  }, [])

  const p = size && plan(size)
  const base = p && Math.max(p.closed.u, p.open.u)
  stackHeight.current = p?.mode === 'column' ? p.closed.u * CLOSED_HEIGHT : 0
  const view = p && { cx: p.open.x, cy: p.open.y, u: p.open.u, w: size.w, h: size.h, mode: p.mode, pitch: Math.min(31, (size.h * 0.54 - size.head - 40) / layers.length), gap: Math.min(64, size.w * 0.044) }

  useLayoutEffect(() => {
    if (!p) return
    const ctx = gsap.context(() => {
      const pos = (k) => ({ x: p[k].x, y: p[k].y, scale: p[k].u / base })
      setClosed(food.current, layers)
      const t = gsap.timeline({ paused: true })
      t.fromTo(mover.current, pos('closed'), { ...pos('open'), duration: 1.1, ease: 'power3.inOut' }, 0)
      t.to('.food__shadow', { opacity: 0, duration: 0.3 }, 0)
      t.to(heat, { current: 1, duration: 1.2, ease: 'power1.in' }, 0)
      addExplode(t, food.current, layers, { at: 0.1, duration: 1, stagger: 0.045, ease: 'back.out(1.25)' })
      const lines = gsap.utils.toArray('.callouts__line'), heads = gsap.utils.toArray('.callouts__head')
      gsap.utils.toArray('.callouts__label').forEach((el, i) => {
        const at = 0.9 + i * 0.06
        t.fromTo(el, { autoAlpha: 0, x: el.dataset.side === 'left' ? -12 : 12 }, { autoAlpha: 1, x: 0, duration: 0.45, ease: 'power2.out' }, at)
        t.fromTo(lines[i], { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.4, ease: 'none' }, at)
        t.fromTo(heads[i], { opacity: 0 }, { opacity: 1, duration: 0.12 }, at + 0.36)
      })
      gsap.set(mover.current, pos('closed'))
      if (opened.current) t.progress(1)
      apart.current = t
    }, root)
    return () => ctx.revert()
  }, [size])

  const open = (to) => {
    if (opened.current === to) return
    opened.current = to; setDetail(to)
    const t = apart.current
    if (still()) t.progress(to ? 1 : 0)
    else to ? t.timeScale(1).play() : t.timeScale(1.5).reverse()
    if (!to) setTimeout(() => cta.current?.focus({ preventScroll: true }), 60) // once it is reachable again
  }

  // On the very first visit index.html already shows this scene, so the burger does not drop in from
  // nowhere: once every layer has loaded, the stack jumps apart and slams back together.
  const hello = () => {
    if (still() || opened.current) return
    const tl = greeting.current = gsap.timeline({ delay: 0.15 })
    // held upright the title is right above the bun, so the stack shrinks as it jumps and stays below it
    const leap = (layers.length - 1) * window.innerHeight * 0.022, h = stackHeight.current
    if (h) tl.to(food.current, { scale: h / (h + leap), transformOrigin: '50% 73.4%', duration: 0.42, ease: 'power3.out' }, 0).to(food.current, { scale: 1, duration: 0.36, ease: 'power3.in' }, 0.58)
    ;[...layers].reverse().forEach((l, i) => {
      const img = food.current?.querySelector(`[data-layer="${l.id}"] img`)
      if (img) tl.to(img, { y: -i * window.innerHeight * 0.022, duration: 0.42, ease: 'power3.out' }, 0).to(img, { y: 0, duration: 0.3, ease: 'power3.in', clearProps: 'transform' }, 0.46 + i * 0.02)
    })
    tl.to(food.current, { keyframes: [{ scaleY: 0.93, scaleX: 1.03, duration: 0.09 }, { scaleY: 1, scaleX: 1, duration: 0.7, ease: 'elastic.out(1.1, .4)' }], transformOrigin: '50% 89%' }, h ? 0.94 : 0.84)
  }
  const loaded = () => { ready.current = true; if (wantsHello.current) hello() }

  useImperativeHandle(ref, () => {
    const q = gsap.utils.selector(root)
    const fall = () => -window.innerHeight * 1.05
    return {
      ink: () => item.ink,
      greet: () => { wantsHello.current = true; if (ready.current) hello() },
      step: () => {},
      back: () => { if (!opened.current) return false; open(false); return true },
      reset: () => { opened.current = false; setDetail(false); apart.current?.pause(0) },
      enter: () => {
        greeting.current?.progress(1)
        const tl = gsap.timeline()
        const slices = [...layers].reverse().map((l) => q(`[data-layer="${l.id}"] img`)[0])
        tl.fromTo(root.current, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.75, ease: 'power4.inOut', clearProps: 'clipPath' }, 0)
        tl.fromTo(q('.room__lights'), { opacity: 0, scale: 1.3 }, { opacity: 1, scale: 1, duration: 1.4, ease: 'power2.out' }, 0.35)
        tl.fromTo(q('.room__table'), { yPercent: 100 }, { yPercent: 0, duration: 0.8, ease: 'power3.out' }, 0.3)
        tl.set(q('.callouts'), { opacity: 1 }, 0)
        slices.forEach((el, i) => {
          const at = 0.45 + i * 0.075
          tl.fromTo(el, { y: fall, scaleY: 1.12 }, { y: 0, scaleY: 1, duration: 0.42, ease: 'power3.in' }, at)
        })
        // everything lands, and the stack takes the weight
        const hit = 0.45 + (slices.length - 1) * 0.075 + 0.42
        tl.fromTo(food.current, { scaleY: 1, scaleX: 1, transformOrigin: '50% 89%' }, { keyframes: [{ scaleY: 0.9, scaleX: 1.04, duration: 0.09, ease: 'power2.out' }, { scaleY: 1, scaleX: 1, duration: 0.7, ease: 'elastic.out(1.1, .4)' }] }, hit)
        tl.fromTo(q('.food__shadow'), { opacity: 0 }, { opacity: 1, duration: 0.4 }, hit - 0.3)
        tl.fromTo(q('.big--l'), { xPercent: 70, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 0.8, ease: 'power4.out', clearProps: 'transform,opacity' }, hit)
        tl.fromTo(q('.big--r'), { xPercent: -70, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 0.8, ease: 'power4.out', clearProps: 'transform,opacity' }, hit)
        tl.fromTo(q('.main__copy > *, .cta'), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.08, ease: 'power3.out', clearProps: 'transform,opacity' }, hit + 0.1)
        return tl
      },
      leave: () => {
        wantsHello.current = false; greeting.current?.progress(1)
        const tl = gsap.timeline()
        const imgs = layers.map((l) => q(`[data-layer="${l.id}"] img`)[0])
        tl.to(imgs, { y: fall, duration: 0.55, stagger: 0.03, ease: 'power3.in' }, 0)
        tl.to(q('.food__shadow, .callouts'), { opacity: 0, duration: 0.25 }, 0)
        tl.to(q('.big--l'), { xPercent: -60, opacity: 0, duration: 0.45, ease: 'power3.in' }, 0)
        tl.to(q('.big--r'), { xPercent: 60, opacity: 0, duration: 0.45, ease: 'power3.in' }, 0)
        tl.to(q('.main__copy > *, .cta'), { y: -20, opacity: 0, duration: 0.3, stagger: 0.03, ease: 'power2.in' }, 0)
        return tl
      },
    }
  }, [])

  return (
    <section className="scene scene--main" ref={root} data-scene="main" data-detail={detail} aria-label="Main dishes" style={{ '--ink': item.ink, '--bg': item.bg }}>
      <div className="room" aria-hidden="true">
        <div className="room__lights"><i /><i /><i /><i /><i /></div>
        <div className="room__table" />
      </div>
      <p className="big big--l" aria-hidden="true">Built</p>
      <p className="big big--r" aria-hidden="true">in layers</p>
      <Flames heat={heat} />
      <div className="mover" ref={mover} style={base ? { '--u': `${base}px` } : { visibility: 'hidden' }}><LayeredFood item={item} ref={food} eager poster="./menu/bacon-cheeseburger/closed.webp" onReady={loaded} /></div>
      <button className="hit hit--main" onClick={() => open(!opened.current)} tabIndex={-1} aria-hidden="true" />
      <Callouts layers={layers} view={view} />
      <div className="main__copy copy" inert={detail}>
        <h1>{item.name}</h1>
        <p>{item.description}</p>
      </div>
      <button className="btn cta" ref={cta} onClick={() => open(true)} inert={detail}>Take it apart <span>{money(item.price)}</span></button>
      <Detail item={item} open={detail} onClose={() => open(false)} />
    </section>
  )
}
