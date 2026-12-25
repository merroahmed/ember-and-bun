import { useCallback, useState } from 'react'
import { site } from '../data/site.js'
import { useCart } from '../state/cart.jsx'
import { useDialog } from '../lib/useDialog.js'
import { money } from '../lib/money.js'
import LayeredFood from './LayeredFood.jsx'
import Qty from './Qty.jsx'

const closedStyle = (l) => ({ transform: `translateY(${(l.closed.y / l.box.h) * 100}%) scaleY(${l.closed.s})` })

// Small assembled version, drawn from the same cut-outs as everywhere else.
function Thumb({ item }) {
  if (!item.layers) return <img className="line__thumb" src={item.photo} alt="" />
  return (
    <div className="line__thumb" style={{ background: item.backdrop }} aria-hidden="true">
      <div className="food"><div className="food__stack">
        {item.layers.map((l) => <div key={l.id} className="food__layer" style={{ left: `${l.box.x / 6.7}%`, top: `${l.box.y / 12}%`, width: `${l.box.w / 6.7}%`, height: `${l.box.h / 12}%`, zIndex: l.z, ...closedStyle(l) }}><img src={l.src} alt="" /></div>)}
      </div></div>
    </div>
  )
}

function Totals({ cart }) {
  return (
    <>
      <dl className="totals">
        <div><dt>Subtotal</dt><dd>{money(cart.subtotal)}</dd></div>
        <div className="totals__sum"><dt>Total</dt><dd>{money(cart.subtotal)}</dd></div>
      </dl>
      {cart.hasSamplePrice && <p className="fine">Prices marked as samples are placeholders until the real menu prices are set.</p>}
    </>
  )
}

export default function CartDrawer() {
  const cart = useCart()
  const [review, setReview] = useState(false)
  const [note, setNote] = useState('')
  const [copied, setCopied] = useState('')
  const dialog = useDialog(cart.open, useCallback(() => { cart.setOpen(false); setReview(false); setCopied('') }, [cart.setOpen]))
  const empty = cart.items.length === 0
  const reviewing = review && !empty

  const text = [`${site.name} order`, ...cart.items.map((l) => `${l.qty} x ${l.item.name}  ${money(l.total)}`), `Total  ${money(cart.subtotal)}`, note.trim() && `Note: ${note.trim()}`].filter(Boolean).join('\n')
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setCopied('Copied. Paste it wherever you need it.') } catch { setCopied('Copying was blocked by the browser. Select the summary above instead.') }
  }

  return (
    <dialog className="drawer" {...dialog.props} aria-labelledby="cart-title">
      <div className="drawer__body">
        <header>
          <h2 id="cart-title">{reviewing ? 'Your order' : 'Your cart'}</h2>
          <button className="close" onClick={dialog.close}>Close</button>
        </header>

        {empty && (
          <div className="drawer__empty">
            <p>Nothing here yet.<br />The grill is patient.</p>
            <a className="btn" href="#menu" onClick={dialog.close}>See the menu</a>
          </div>
        )}

        {!empty && !reviewing && (
          <>
            <ul className="lines">
              {cart.items.map((l) => (
                <li key={l.id} className="line">
                  <Thumb item={l.item} />
                  <div className="line__info">
                    <h3>{l.item.name}</h3>
                    <p>{money(l.item.price)} each</p>
                    <Qty value={l.qty} onChange={(q) => cart.setQty(l.id, q)} label={`Quantity of ${l.item.name}`} />
                  </div>
                  <div className="line__end">
                    <strong>{money(l.total)}</strong>
                    <button className="link" onClick={() => cart.remove(l.id)} aria-label={`Remove ${l.item.name}`}>Remove</button>
                  </div>
                </li>
              ))}
            </ul>
            <footer>
              <Totals cart={cart} />
              <button className="btn btn--fire" onClick={() => setReview(true)}>Checkout</button>
            </footer>
          </>
        )}

        {reviewing && (
          <>
            <div className="review">
              <ul>{cart.items.map((l) => <li key={l.id}><span>{l.qty} &times; {l.item.name}</span><span>{money(l.total)}</span></li>)}</ul>
              <label>Anything we should know?<textarea rows="3" value={note} maxLength="240" onChange={(e) => { setNote(e.target.value); setCopied('') }} placeholder="No onion, extra napkins" /></label>
            </div>
            <footer>
              <Totals cart={cart} />
              <p className="notice">Online ordering isn&rsquo;t connected yet, so nothing has been sent or charged. You can copy this summary to keep it.</p>
              <button className="btn btn--fire" onClick={copy}>Copy order summary</button>
              <button className="link" onClick={() => { setReview(false); setCopied('') }}>Back to cart</button>
              <p className="fine" role="status">{copied}</p>
            </footer>
          </>
        )}
      </div>
    </dialog>
  )
}
