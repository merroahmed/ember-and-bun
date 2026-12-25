import { useEffect, useRef, useState } from 'react'
import { useCart } from '../state/cart.jsx'
import { categories } from '../data/menu.js'
import Logo from './Logo.jsx'

// On the story page the header takes on the tone of whichever section is passing beneath it.
// Over the scenes it is transparent and written in the scene's own ink.
const useTone = (page) => {
  const [tone, setTone] = useState('clear')
  useEffect(() => {
    let raf = 0
    const read = () => {
      raf = 0
      const s = [...document.querySelectorAll('[data-tone]')].find((el) => { const r = el.getBoundingClientRect(); return r.top <= 40 && r.bottom > 40 })
      if (s) setTone(s.dataset.tone)
    }
    const queue = () => { raf ||= requestAnimationFrame(read) }
    read()
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', queue); window.removeEventListener('resize', queue) }
  }, [page])
  return tone
}

export default function Header({ route, page, ink }) {
  const { count, setOpen } = useCart()
  const tone = useTone(page)
  const badge = useRef(null)
  const first = useRef(true)

  useEffect(() => {
    if (first.current) { first.current = false; return }
    badge.current?.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' })
  }, [count])

  return (
    <header className="header" data-on={page === 'scenes' ? 'scene' : tone} style={page === 'scenes' ? { '--ink': ink } : undefined}>
      <a href="#main" className="header__logo" aria-label="Ember & Bun, home"><Logo /></a>
      <nav className="header__nav" aria-label="Main">
        {categories.map((c) => <a key={c.id} href={`#${c.id}`} aria-label={c.name} aria-current={route === c.id ? 'page' : undefined}><span className="wide-only">{c.name}</span><span className="small-only">{c.short}</span></a>)}
        <a href="#story" aria-label="Our story" aria-current={route === 'story' ? 'page' : undefined}><span className="wide-only">Our Story</span><span className="small-only">Story</span></a>
      </nav>
      <button className="header__cart" onClick={() => setOpen(true)} aria-label={`Open cart, ${count} ${count === 1 ? 'item' : 'items'}`}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 12.500H6zM8.500 8V6.500a3.500 3.500 0 0 1 7 0V8" /></svg>
        <span ref={badge} className="header__count" data-empty={count === 0}>{count}</span>
      </button>
    </header>
  )
}
