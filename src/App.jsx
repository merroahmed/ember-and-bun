import { useEffect, useRef, useState } from 'react'
import { CartProvider } from './state/cart.jsx'
import { categories } from './data/menu.js'
import { still } from './lib/motion.js'
import Theatre from './scenes/Theatre.jsx'
import Header from './components/Header.jsx'
import Signature from './components/Signature.jsx'
import Story from './components/Story.jsx'
import Closing from './components/Closing.jsx'
import Footer from './components/Footer.jsx'
import CartDrawer from './components/CartDrawer.jsx'

const routes = [...categories.map((c) => c.id), 'story']
const read = () => { const h = location.hash.slice(1); return routes.includes(h) ? h : null }

// Every category has its own address (#desserts, #drinks ...), so links and the back button work.
const useRoute = () => {
  const [route, setRoute] = useState(() => read() || 'main')
  useEffect(() => {
    const change = () => { const r = location.hash ? read() : 'main'; if (r) setRoute(r) }
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])
  return route
}

export default function App() {
  const route = useRoute()
  const [page, setPage] = useState(route === 'story' ? 'story' : 'scenes')
  const [ink, setInk] = useState('#f3e6d3')
  const curtain = useRef(null)
  const wanted = route === 'story' ? 'story' : 'scenes'

  // Between the scenes and the story page a curtain comes up, the page changes behind it, and it lifts.
  useEffect(() => {
    if (wanted === page) return
    const swap = () => { setPage(wanted); window.scrollTo({ top: 0, behavior: 'instant' }) }
    if (still()) { swap(); return }
    const el = curtain.current, ease = 'cubic-bezier(.7, 0, .2, 1)'
    const up = el.animate([{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0)' }], { duration: 480, easing: ease, fill: 'forwards' })
    const t = setTimeout(() => { swap(); el.animate([{ clipPath: 'inset(0)' }, { clipPath: 'inset(0 0 100% 0)' }], { duration: 560, delay: 60, easing: ease, fill: 'both' }) }, 490)
    return () => { clearTimeout(t); up.cancel() }
  }, [wanted])

  return (
    <CartProvider>
      <a className="skip" href="#stage" onClick={(e) => { e.preventDefault(); document.querySelector('main button:not([tabindex="-1"]), main a')?.focus() }}>Skip to the food</a>
      <Header route={route} page={page} ink={ink} />
      {page === 'scenes'
        ? <Theatre target={route === 'story' ? 'main' : route} onInk={setInk} />
        : <><main><Signature /><Story /><Closing /></main><Footer /></>}
      <div className="curtain" ref={curtain} aria-hidden="true" />
      <CartDrawer />
    </CartProvider>
  )
}
