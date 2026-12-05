import { useState } from 'react'
import { ApiError, api } from '../api.ts'
import { cartTotal } from '../cart.ts'
import { formatPrice } from '../formatPrice.ts'
import type { CartItem, Order, User } from '../types.ts'

type Props = {
  user: User | null
  items: CartItem[]
  onOrdered: () => void
}

export default function CheckoutPage({ user, items, onOrdered }: Props) {
  const [error, setError] = useState<string | null>(null)
  const [order, setOrder] = useState<Order | null>(null)
  const [busy, setBusy] = useState(false)

  async function placeOrder() {
    setBusy(true)
    setError(null)
    try {
      const result = await api<{ notice: string; order: Order }>('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: items.map((item) => ({ offerId: item.offerId, quantity: item.quantity })),
        }),
      })
      setOrder(result.order)
      onOrdered()
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Could not place the order.')
    } finally {
      setBusy(false)
    }
  }

  if (!user) {
    return (
      <main className="narrow">
        <h1>Checkout</h1>
        <p>Log in before checkout. Your cart stays on this browser.</p>
        <a className="primary" href="#/login">Log in</a>
      </main>
    )
  }

  if (order) {
    return (
      <main className="narrow">
        <h1>Order {order.id} placed</h1>
        <p className="notice">This checkout is simulated. No payment was taken. These are demo keys.</p>
        <OrderItems items={order.items} />
        <a href="#/orders">View order history</a>
      </main>
    )
  }

  return (
    <main className="narrow">
      <h1>Checkout</h1>
      <p className="notice">Simulated checkout. No real payment will be taken.</p>
      {items.length === 0 && <p>Your cart is empty.</p>}
      {items.map((item) => (
        <p key={item.offerId}>
          {item.quantity} × {item.name} from {item.seller} · {formatPrice(item.priceCents * item.quantity)}
        </p>
      ))}
      {items.length > 0 && (
        <>
          <p>Total {formatPrice(cartTotal(items))}</p>
          {error && <p className="status">{error}</p>}
          <button className="primary" type="button" disabled={busy} onClick={placeOrder}>
            {busy ? 'Placing order…' : 'Place simulated order'}
          </button>
        </>
      )}
    </main>
  )
}

export function OrderItems({ items }: { items: Order['items'] }) {
  return (
    <ul className="orders">
      {items.map((item) => (
        <li key={`${item.productName}-${item.sellerName}`}>
          <strong>
            {item.quantity} × {item.productName}
          </strong>
          <p>Seller: {item.sellerName}</p>
          <p>Demo keys: {item.keys.join(', ')}</p>
        </li>
      ))}
    </ul>
  )
}
