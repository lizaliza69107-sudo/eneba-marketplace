import { cartTotal, changeQuantity } from '../cart.ts'
import { formatPrice } from '../formatPrice.ts'
import type { CartItem } from '../types.ts'

type Props = {
  items: CartItem[]
  onChange: (items: CartItem[]) => void
}

export default function CartPage({ items, onChange }: Props) {
  return (
    <main className="narrow">
      <h1>Cart</h1>
      {items.length === 0 && <p>Your cart is empty.</p>}
      <ul className="cart-list">
        {items.map((item) => (
          <li key={item.offerId}>
            <div>
              <strong>{item.name}</strong>
              <p>
                {item.platform} · {item.seller}
              </p>
            </div>
            <div className="qty">
              <button type="button" onClick={() => onChange(changeQuantity(items, item.offerId, item.quantity - 1))}>
                −
              </button>
              <span>{item.quantity}</span>
              <button type="button" onClick={() => onChange(changeQuantity(items, item.offerId, item.quantity + 1))}>
                +
              </button>
            </div>
            <strong>{formatPrice(item.priceCents * item.quantity)}</strong>
            <button type="button" onClick={() => onChange(items.filter((entry) => entry.offerId !== item.offerId))}>
              Remove
            </button>
          </li>
        ))}
      </ul>
      {items.length > 0 && (
        <div className="total">
          <span>Total</span>
          <strong>{formatPrice(cartTotal(items))}</strong>
          <a className="primary" href="#/checkout">Checkout</a>
        </div>
      )}
    </main>
  )
}
