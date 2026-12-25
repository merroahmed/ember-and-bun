import { useCallback, useEffect, useRef } from 'react'

// Native <dialog>: focus trapping, Escape and background inertness come for free.
// `close` plays the exit transition first.
export const useDialog = (open, onClosed, ms = 420) => {
  const ref = useRef(null), timer = useRef(0)
  const close = useCallback(() => {
    const d = ref.current
    if (!d?.open || d.dataset.state === 'closing') return
    d.dataset.state = 'closing'
    timer.current = setTimeout(() => { d.close(); onClosed() }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms)
  }, [onClosed, ms])
  useEffect(() => {
    const d = ref.current
    if (open && !d.open) { d.showModal(); d.getBoundingClientRect(); d.dataset.state = 'open' }
    if (!open && d.open) d.close()
  }, [open])
  useEffect(() => () => clearTimeout(timer.current), [])
  const props = { ref, onCancel: (e) => { e.preventDefault(); close() }, onClick: (e) => e.target === ref.current && close() }
  return { props, close }
}
