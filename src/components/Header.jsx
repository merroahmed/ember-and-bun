import { useEffect, useRef, useState } from 'react'
import { useCart } from '../state/cart.jsx'
import Logo from './Logo.jsx'

// The header takes on the tone of whichever section is passing beneath it.
const useTone = () => {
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
  }, [])
  return tone
}

export default function Header() {
  const { count, setOpen } = useCart()
  const tone = useTone()
  const badge = useRef(null)
  const first = useRef(true)

  useEffect(() => {
    if (first.current) { first.current = false; return }
    badge.current?.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' })
  }, [count])

  return (
    <header className="header" data-on={tone}>
      <a href="#home" className="header__logo" aria-label="Ember & Bun, home"><Logo /></a>
      <nav className="header__nav" aria-label="Main">
        <a href="#home" className="wide-only">Home</a>
        <a href="#menu">Menu</a>
        <a href="#story"><span className="wide-only">Our </span>Story</a>
      </nav>
      <button className="header__cart" onClick={() => setOpen(true)} aria-label={`Open cart, ${count} ${count === 1 ? 'item' : 'items'}`}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 12.500H6zM8.500 8V6.500a3.500 3.500 0 0 1 7 0V8" /></svg>
        <span ref={badge} className="header__count" data-empty={count === 0}>{count}</span>
      </button>
    </header>
  )
}
