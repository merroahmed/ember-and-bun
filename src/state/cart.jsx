import { useContext, useEffect, useMemo, useState } from 'react'
import { findItem } from '../data/menu.js'
import { CartContext } from './context.js'

const KEY = 'ember-and-bun.cart'
const MAX = 20
const clamp = (n) => Math.min(MAX, Math.max(1, Math.round(n) || 1))

// Only trust ids that are still on the menu; prices always come from the menu file.
const read = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY)) || []
    return saved.filter((l) => findItem(l.id)).map((l) => ({ id: l.id, qty: clamp(l.qty) }))
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const [lines, setLines] = useState(read)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(lines)) } catch { /* private mode: cart lasts for this visit */ }
  }, [lines])

  useEffect(() => {
    const sync = (e) => e.key === KEY && setLines(read())
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  const value = useMemo(() => {
    const items = lines.map((l) => ({ ...l, item: findItem(l.id) })).filter((l) => l.item).map((l) => ({ ...l, total: l.item.price * l.qty }))
    return {
      items, open, setOpen, max: MAX,
      count: items.reduce((n, l) => n + l.qty, 0),
      subtotal: items.reduce((n, l) => n + l.total, 0),
      hasSamplePrice: items.some((l) => l.item.priceIsPlaceholder),
      add: (id, qty = 1) => setLines((ls) => (ls.some((l) => l.id === id) ? ls.map((l) => (l.id === id ? { ...l, qty: clamp(l.qty + qty) } : l)) : [...ls, { id, qty: clamp(qty) }])),
      setQty: (id, qty) => setLines((ls) => ls.map((l) => (l.id === id ? { ...l, qty: clamp(qty) } : l))),
      remove: (id) => setLines((ls) => ls.filter((l) => l.id !== id)),
    }
  }, [lines, open])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export const useCart = () => useContext(CartContext)
