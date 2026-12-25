// Loose ingredients around a product. GSAP moves .bit__move; the slow drift lives on the image.
export default function Bits({ items }) {
  return items.map((item, i) => (
    <div className="bits" data-set={i} key={item.id} aria-hidden="true">
      {item.bits.map(([src, x, y, size, turn, blur], n) => (
        <div className="bit" key={n} style={{ '--x': x, '--y': y, '--w': size, '--side': x < 50 ? -1 : 1 }}>
          <div className="bit__move" data-side={x < 50 ? -1 : 1}>
            <img src={`./menu/bits/${src}.webp`} alt="" draggable="false" style={{ '--turn': `${turn}deg`, animationDelay: `${n * -1.7}s`, filter: blur ? `blur(${blur * 1.5}px)` : undefined }} />
          </div>
        </div>
      ))}
    </div>
  ))
}
