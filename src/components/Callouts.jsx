import { FRAME, OPEN_CENTRE, WIDTH } from '../lib/explode.js'

// Ingredient names with hairline arrows. `sides` alternates left and right of the food,
// `column` puts every name in one column on the right (narrow screens).
export default function Callouts({ layers, view, active }) {
  if (!view) return null
  const { cx, cy, u, w, h, mode } = view
  const at = ([x, y]) => [cx + (x - FRAME.cx) * u, cy + (y - OPEN_CENTRE) * u]
  const column = mode === 'column'
  const gap = view.gap ?? Math.min(110, w * 0.075)
  const colX = cx + (WIDTH / 2) * u + 24

  // In a single column, nudge neighbours apart evenly until every name has room.
  const ys = layers.map((l) => at(l.pin)[1])
  if (column) for (let n = 0; n < 60; n++) for (let i = 1; i < ys.length; i++) { const over = (view.pitch ?? 31) - (ys[i] - ys[i - 1]); if (over > 0) { ys[i - 1] -= over / 2; ys[i] += over / 2 } }

  const rows = layers.map((l, i) => {
    const right = column || l.side === 'right'
    const raw = at(l.pin)
    const pin = column ? at([Math.min(574, l.box.x + l.box.w), l.pin[1]]) : raw
    const y = column ? ys[i] : pin[1]
    const x = column ? colX : right ? cx + (WIDTH / 2) * u + gap : cx - (WIDTH / 2) * u - gap
    const dir = right ? 1 : -1
    const tip = [pin[0] + dir * 5, pin[1]]
    const end = [x - dir * 10, y]
    const bend = column ? 0 : Math.min(16, 26 * u)
    return {
      l, right, x, y: y - bend,
      line: `M${end[0]} ${end[1] - bend} Q${(tip[0] + end[0]) / 2} ${end[1] - bend} ${tip[0]} ${tip[1]}`,
      head: `M${tip[0] + dir * 6} ${tip[1] - 5} L${tip[0]} ${tip[1]} L${tip[0] + dir * 7.500} ${tip[1] + 1.500}`,
    }
  })

  return (
    <div className="callouts" data-mode={mode}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
        {rows.map(({ l, line, head }) => (
          <g key={l.id}>
            <path className="callouts__line" d={line} pathLength="1" />
            <path className="callouts__head" d={head} />
          </g>
        ))}
      </svg>
      <ul>
        {rows.map(({ l, right, x, y }) => (
          <li key={l.id} className="callouts__label" data-side={right ? 'right' : 'left'} data-active={active === l.id} style={right ? { left: x, top: y, ...(column && { maxWidth: w - x - 8 }) } : { right: w - x, top: y }}>
            <strong>{l.name}</strong>
            <span>{l.note}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
