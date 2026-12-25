import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { categories, menu } from '../data/menu.js'
import { useCart } from '../state/cart.jsx'
import { addExplode, setClosed } from '../lib/explode.js'
import LayeredFood from './LayeredFood.jsx'
import Price from './Price.jsx'

gsap.registerPlugin(ScrollTrigger)

// The food itself is the button. Pointing at it loosens the layers; pressing it takes it apart.
function Plate({ item, onView }) {
  const food = useRef(null), tl = useRef(null)
  useLayoutEffect(() => {
    if (!item.layers) return
    const ctx = gsap.context(() => {
      setClosed(food.current, item.layers)
      tl.current = addExplode(gsap.timeline({ paused: true }), food.current, item.layers, { stagger: 0, ease: 'none' })
    })
    return () => ctx.revert()
  }, [item])
  const loosen = (to) => tl.current && gsap.to(tl.current, { progress: to, duration: 0.7, ease: to ? 'back.out(2)' : 'power3.out', overwrite: true })

  if (!item.layers) return <div className="plate"><img className="plate__photo" src={item.photo} alt={item.photoAlt} loading="lazy" decoding="async" /></div>
  return (
    <button className="plate" onClick={() => onView(item)} onPointerEnter={(e) => e.pointerType === 'mouse' && loosen(0.13)} onPointerLeave={() => loosen(0)} onFocus={(e) => e.target.matches(':focus-visible') && loosen(0.13)} onBlur={() => loosen(0)} aria-label={`Take the ${item.name} apart`}>
      <LayeredFood item={item} ref={food} />
      <span className="plate__hint">Take it apart</span>
    </button>
  )
}

function Item({ item, onView }) {
  const { add, setOpen } = useCart()
  return (
    <article className="item" data-layout={item.layout} style={{ '--backdrop': item.backdrop }}>
      <div className="item__food"><Plate item={item} onView={onView} /></div>
      <div className="item__text">
        <h3>{item.name}</h3>
        <p className="item__desc">{item.description}</p>
        <div className="item__buy">
          <Price item={item} />
          <button className="btn btn--ink" onClick={() => { add(item.id); setOpen(true) }}>Add to cart</button>
        </div>
      </div>
      {item.layers ? (
        <ul className="parts" aria-label="Ingredients">
          {item.layers.map((l) => <li key={l.id}><span><img src={l.src} alt="" loading="lazy" decoding="async" /></span>{l.name}</li>)}
        </ul>
      ) : item.ingredients?.length > 0 && <p className="item__ingredients">{item.ingredients.join(', ')}</p>}
    </article>
  )
}

export default function Menu({ onView }) {
  const root = useRef(null)
  const groups = categories.map((c) => ({ ...c, items: menu.filter((m) => m.category === c.id) })).filter((c) => c.items.length)

  useLayoutEffect(() => {
    const mm = gsap.matchMedia(root)
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray('.item').forEach((el) => {
        const once = { trigger: el, start: 'top 62%', once: true }
        gsap.from(el.querySelector('.item__food'), { y: 90, duration: 1.2, ease: 'power3.out', scrollTrigger: once })
        gsap.from(el.querySelectorAll('.item__text > *'), { y: 30, opacity: 0, duration: 0.9, stagger: 0.09, ease: 'power3.out', scrollTrigger: once })
        const parts = el.querySelectorAll('.parts li')
        if (parts.length) gsap.from(parts, { y: 24, opacity: 0, duration: 0.7, stagger: 0.05, ease: 'power2.out', scrollTrigger: { trigger: parts[0], start: 'top 92%', once: true } })
      })
    })
    return () => mm.revert()
  }, [])

  return (
    <section className="menu" id="menu" ref={root} data-tone="bun" aria-labelledby="menu-title">
      <div className="menu__head">
        <h2 id="menu-title">The menu</h2>
        {groups.length > 1 && <nav aria-label="Menu categories">{groups.map((g) => <a key={g.id} href={`#menu-${g.id}`}>{g.name}</a>)}</nav>}
      </div>
      {groups.map((g) => (
        <div className="menu__group" key={g.id} id={`menu-${g.id}`}>
          {groups.length > 1 && <h3 className="menu__category">{g.name}</h3>}
          {g.items.map((item) => <Item key={item.id} item={item} onView={onView} />)}
        </div>
      ))}
    </section>
  )
}
