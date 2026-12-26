import { gsap } from 'gsap'

// The photographs are 670 x 1200 units. The assembled burger sits lower in that frame
// than the exploded one, so the whole stack is nudged up while it is closed.
export const FRAME = { w: 670, h: 1200, cx: 336 }
export const OPEN_CENTRE = 580
export const CLOSED_CENTRE = 787
export const OPEN_HEIGHT = 975
export const CLOSED_HEIGHT = 562
export const WIDTH = 521

const byId = (root, l) => root.querySelector(`[data-layer="${l.id}"]`)
const closedVars = (l) => ({ yPercent: (l.closed.y / l.box.h) * 100, scaleY: l.closed.s })

export const setClosed = (root, layers) => {
  // Start clean: after a resize GSAP keeps the old offsets in pixels and would add the new ones on top.
  gsap.set([root.querySelector('.food__stack'), ...layers.map((l) => byId(root, l))], { clearProps: 'transform' })
  layers.forEach((l) => gsap.set(byId(root, l), closedVars(l)))
  gsap.set(root.querySelector('.food__stack'), { yPercent: (-(CLOSED_CENTRE - 600) / FRAME.h) * 100 })
}

// Adds "closed to open" tweens to a timeline. The crown leaves first and the base barely moves.
export const addExplode = (tl, root, layers, { at = 0, duration = 1, stagger = 0.06, ease = 'power3.inOut' } = {}) => {
  tl.fromTo(root.querySelector('.food__stack'), { yPercent: (-(CLOSED_CENTRE - 600) / FRAME.h) * 100 }, { yPercent: (-(OPEN_CENTRE - 600) / FRAME.h) * 100, duration: duration + stagger * layers.length * 0.6, ease: 'power2.inOut', immediateRender: false }, at)
  layers.forEach((l, i) => {
    tl.fromTo(byId(root, l), closedVars(l), { yPercent: 0, scaleY: 1, duration, ease, immediateRender: false }, at + i * stagger)
  })
  return tl
}
