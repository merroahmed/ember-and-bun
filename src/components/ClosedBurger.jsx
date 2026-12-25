import { burgerLayers } from '../data/burger.js'

// The assembled burger as a still, drawn from the same cut-outs as everywhere else.
// Size it with --u on a parent (pixels per photo unit).
export default function ClosedBurger() {
  return (
    <div className="food"><div className="food__stack">
      {burgerLayers.map((l) => (
        <div key={l.id} className="food__layer" style={{ left: `${l.box.x / 6.7}%`, top: `${l.box.y / 12}%`, width: `${l.box.w / 6.7}%`, height: `${l.box.h / 12}%`, zIndex: l.z, transform: `translateY(${(l.closed.y / l.box.h) * 100}%) scaleY(${l.closed.s})` }}><img src={l.src} alt="" draggable="false" /></div>
      ))}
    </div></div>
  )
}
