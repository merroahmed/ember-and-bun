import { useCallback, useEffect, useRef, useState } from 'react'

export const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// Plays one animation at a time. Anything asked for in the meantime hurries the current one along,
// and only the most recent request plays next, so fast clicking can never stack animations.
// `play(request)` returns a GSAP timeline, or null when there is nothing to do.
export const createQueue = (play) => {
  let tl = null, next = null
  const run = (request) => {
    if (tl) { next = request; tl.timeScale(3); return }
    const t = play(request)
    if (!t) return
    tl = t
    t.eventCallback('onComplete', () => {
      tl = null
      t.data?.done?.()
      if (next !== null) { const n = next; next = null; run(n) }
    })
    if (still()) t.progress(1)
  }
  return { run, kill: () => { tl?.kill(); tl = null; next = null } }
}

// Which item of a category is on stage. `animate(from, to, direction)` returns the GSAP timeline.
export const useCarousel = (count, animate) => {
  const [index, setIndex] = useState(0)
  const at = useRef(0), wanted = useRef(0), queue = useRef(null), fn = useRef(animate)
  fn.current = animate
  queue.current ??= createQueue(({ to, dir }) => {
    const from = at.current
    if (to === from) return null
    at.current = to
    setIndex(to)
    return fn.current(from, to, dir || Math.sign(to - from))
  })
  useEffect(() => () => queue.current.kill(), [])
  const show = useCallback((to, dir) => { wanted.current = to; queue.current.run({ to, dir }) }, [])
  const step = useCallback((d) => show((wanted.current + d + count) % count, d), [count, show])
  return { index, at, show, step }
}
