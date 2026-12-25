import { money } from '../lib/money.js'

export default function Price({ item }) {
  return (
    <p className="price">
      {money(item.price)}
      {item.priceIsPlaceholder && <small>Sample price</small>}
    </p>
  )
}
