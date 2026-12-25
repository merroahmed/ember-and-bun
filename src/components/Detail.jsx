import { useEffect, useRef, useState } from 'react'
import { useCart } from '../state/cart.jsx'
import { findItem, separately } from '../data/menu.js'
import { money } from '../lib/money.js'
import Price from './Price.jsx'
import Qty from './Qty.jsx'

// The order panel. It is set straight on the scene, so the product stays the picture.
export default function Detail({ item, open, onClose }) {
  const { add, setOpen } = useCart()
  const [qty, setQty] = useState(1)
  const back = useRef(null)
  useEffect(() => { setQty(1) }, [item.id])
  useEffect(() => {
    if (!open) return
    const t = setTimeout(() => back.current.focus({ preventScroll: true }), 60)
    return () => clearTimeout(t)
  }, [open])
  return (
    <aside className="detail" inert={!open} aria-label={`Order ${item.name}`}>
      <button className="link detail__back" ref={back} onClick={onClose}>Back to the view</button>
      <div className="detail__scroll" key={item.id}>
        <h2>{item.name}</h2>
        <p className="detail__desc">{item.description}</p>
        {item.ingredients && <><h3>Made with</h3><p>{item.ingredients.join(', ')}</p></>}
        {item.includes && (
          <>
            <h3>In the deal</h3>
            <ul>{item.includes.map(([id, n]) => <li key={id}>{n} &times; {findItem(id).name}</li>)}</ul>
            <p className="detail__sep">{money(separately(item))} if ordered separately</p>
          </>
        )}
      </div>
      <div className="detail__buy">
        <Price item={item} />
        <Qty value={qty} onChange={setQty} label={`Quantity of ${item.name}`} />
        <button className="btn detail__add" style={{ background: item.ink, color: item.bg }} onClick={() => { add(item.id, qty); setOpen(true) }}>Add {qty > 1 ? `${qty} ` : ''}to cart <span>{money(item.price * qty)}</span></button>
      </div>
    </aside>
  )
}
