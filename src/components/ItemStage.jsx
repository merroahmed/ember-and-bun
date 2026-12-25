import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { useCart } from '../state/cart.jsx'
import { useDialog } from '../lib/useDialog.js'
import { addExplode, setClosed, CLOSED_HEIGHT, OPEN_HEIGHT, WIDTH } from '../lib/explode.js'
import { money } from '../lib/money.js'
import LayeredFood from './LayeredFood.jsx'
import Callouts from './Callouts.jsx'
import Price from './Price.jsx'
import Qty from './Qty.jsx'

const plan = (w, h) => {
  const narrow = w < 640
  const closedU = Math.min((h * 0.7) / CLOSED_HEIGHT, (w * 0.8) / WIDTH)
  const u = narrow ? Math.min((h - 40) / OPEN_HEIGHT, (w * 0.57) / WIDTH) : Math.min((h - 60) / OPEN_HEIGHT, (w * 0.4) / WIDTH)
  return { closed: { x: w / 2, y: h / 2, u: Math.min(closedU, 1.2) }, open: { x: narrow ? (WIDTH / 2) * u + 12 : w / 2, y: h / 2, u }, mode: narrow ? 'column' : 'sides' }
}

export default function ItemStage({ item, onClose }) {
  const { add, setOpen } = useCart()
  const dialog = useDialog(true, onClose, 380)
  const stage = useRef(null), mover = useRef(null), food = useRef(null), tl = useRef(null), apart = useRef(true)
  const [size, setSize] = useState(null)
  const [isApart, setApart] = useState(true)
  const [qty, setQty] = useState(1)

  useLayoutEffect(() => {
    const el = stage.current
    const ro = new ResizeObserver(() => el.clientWidth && setSize((s) => (s && s.w === el.clientWidth && s.h === el.clientHeight ? s : { w: el.clientWidth, h: el.clientHeight })))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const p = size && plan(size.w, size.h)
  const view = p && { cx: p.open.x, cy: p.open.y, u: p.open.u, w: size.w, h: size.h, mode: p.mode }
  const base = p && Math.max(p.closed.u, p.open.u)
  const seen = useRef(false)

  useLayoutEffect(() => {
    if (!p) return
    const ctx = gsap.context(() => {
      const pos = (k) => ({ x: p[k].x, y: p[k].y, scale: p[k].u / base })
      setClosed(food.current, item.layers)
      const t = gsap.timeline({ paused: true })
      t.fromTo(mover.current, pos('closed'), { ...pos('open'), duration: 1.1, ease: 'power3.inOut' }, 0)
      t.to('.food__shadow', { opacity: 0, duration: 0.3 }, 0)
      addExplode(t, food.current, item.layers, { at: 0.1, duration: 1, stagger: 0.045, ease: 'back.out(1.25)' })
      const lines = gsap.utils.toArray('.callouts__line'), heads = gsap.utils.toArray('.callouts__head')
      gsap.utils.toArray('.callouts__label').forEach((el, i) => {
        const at = 0.95 + i * 0.07
        t.fromTo(el, { autoAlpha: 0, x: el.dataset.side === 'left' ? -12 : 12 }, { autoAlpha: 1, x: 0, duration: 0.45, ease: 'power2.out' }, at)
        t.fromTo(lines[i], { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.4, ease: 'none' }, at)
        t.fromTo(heads[i], { opacity: 0 }, { opacity: 1, duration: 0.12 }, at + 0.36)
      })
      gsap.set(mover.current, pos('closed'))
      tl.current = t
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches
      if (seen.current || still) t.progress(apart.current ? 1 : 0)
      else { seen.current = true; gsap.delayedCall(0.5, () => apart.current && t.play()) }
    }, stage)
    return () => ctx.revert()
  }, [size, item])

  const toggle = () => {
    const next = !apart.current
    apart.current = next; setApart(next)
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) tl.current.progress(next ? 1 : 0)
    else next ? tl.current.timeScale(1).play() : tl.current.timeScale(1.5).reverse()
  }

  return (
    <dialog className="stage" {...dialog.props} style={{ '--backdrop': item.backdrop }} aria-labelledby="stage-title">
      <div className="stage__food" ref={stage}>
        <div className="mover" ref={mover} style={base ? { '--u': `${base}px` } : { visibility: 'hidden' }}><LayeredFood item={item} ref={food} eager /></div>
        <Callouts layers={item.layers} view={view} />
      </div>
      <div className="stage__panel">
        <h2 id="stage-title">{item.name}</h2>
        <p>{item.description}</p>
        <button className="link" onClick={toggle}>{isApart ? 'Put it back together' : 'Take it apart'}</button>
        <dl className="stage__parts">{item.layers.map((l) => <div key={l.id}><dt>{l.name}</dt><dd>{l.note}</dd></div>)}</dl>
        <div className="stage__buy">
          <Price item={item} />
          <Qty value={qty} onChange={setQty} label={`Quantity of ${item.name}`} />
          <button className="btn btn--ink" onClick={() => { add(item.id, qty); dialog.close(); setTimeout(() => setOpen(true), 400) }}>Add {qty > 1 ? `${qty} ` : ''}to cart <span>{money(item.price * qty)}</span></button>
        </div>
      </div>
      <button className="close" onClick={dialog.close}>Close</button>
    </dialog>
  )
}
