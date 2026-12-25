import { useEffect, useRef, useState } from 'react'
import { FRAME } from '../lib/explode.js'

// One photograph, cut into ingredients and stacked in the photo's own coordinates.
// Size it with the CSS variable --u (pixels per photo unit).
// `poster` is a single flat picture of the closed burger, shown until every layer has arrived.
export default function LayeredFood({ item, eager, poster, onReady, ref }) {
  const stack = useRef(null)
  const [ready, setReady] = useState(!poster)
  useEffect(() => {
    if (!poster) return
    let live = true
    const arrived = (img) => img.complete ? null : new Promise((done) => { img.addEventListener('load', done, { once: true }); img.addEventListener('error', done, { once: true }) })
    Promise.all([...stack.current.querySelectorAll('.food__layer img')].map(arrived)).then(() => { if (live) { setReady(true); onReady?.() } })
    return () => { live = false }
  }, [])
  const pc = (v, of) => `${(v / of) * 100}%`
  return (
    <div className="food" data-ready={ready} ref={ref} role="img" aria-label={item.name}>
      <div className="food__shadow" />
      <div className="food__stack" ref={stack}>
        {poster && <img className="food__poster" src={poster} alt="" draggable="false" />}
        {item.layers.map((l) => (
          <div key={l.id} className="food__layer" data-layer={l.id} style={{ left: pc(l.box.x, FRAME.w), top: pc(l.box.y, FRAME.h), width: pc(l.box.w, FRAME.w), height: pc(l.box.h, FRAME.h), zIndex: l.z }}>
            <img src={l.src} alt="" draggable="false" loading={eager ? 'eager' : 'lazy'} decoding="async" />
          </div>
        ))}
      </div>
    </div>
  )
}
