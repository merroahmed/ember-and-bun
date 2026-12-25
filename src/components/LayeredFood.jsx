import { FRAME } from '../lib/explode.js'

// One photograph, cut into ingredients and stacked in the photo's own coordinates.
// Size it with the CSS variable --u (pixels per photo unit).
export default function LayeredFood({ item, eager, ref }) {
  const pc = (v, of) => `${(v / of) * 100}%`
  return (
    <div className="food" ref={ref} role="img" aria-label={item.name}>
      <div className="food__shadow" />
      <div className="food__stack">
        {item.layers.map((l) => (
          <div key={l.id} className="food__layer" data-layer={l.id} style={{ left: pc(l.box.x, FRAME.w), top: pc(l.box.y, FRAME.h), width: pc(l.box.w, FRAME.w), height: pc(l.box.h, FRAME.h), zIndex: l.z }}>
            <img src={l.src} alt="" draggable="false" loading={eager ? 'eager' : 'lazy'} decoding="async" />
          </div>
        ))}
      </div>
    </div>
  )
}
