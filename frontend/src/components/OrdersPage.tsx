import { useEffect, useState } from 'react'
import { ApiError, api } from '../api.ts'
import { formatPrice } from '../formatPrice.ts'
import type { Order, User } from '../types.ts'
import { OrderItems } from './CheckoutPage.tsx'

type Props = {
  user: User | null
}

export default function OrdersPage({ user }: Props) {
  const [orders, setOrders] = useState<Order[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!user) return
    api<{ orders: Order[] }>('/api/orders')
      .then((data) => setOrders(data.orders))
      .catch((caught: unknown) => {
        setError(caught instanceof ApiError ? caught.message : 'Could not load orders.')
      })
  }, [user])

  if (!user) {
    return (
      <main className="narrow">
        <h1>Orders</h1>
        <p>Log in to see your order history.</p>
        <a className="primary" href="#/login">Log in</a>
      </main>
    )
  }

  return (
    <main className="narrow">
      <h1>Orders</h1>
      {error && <p className="status">{error}</p>}
      {!orders && !error && <p>Loading orders…</p>}
      {orders && orders.length === 0 && <p>You have not placed an order yet.</p>}
      {orders?.map((order) => (
        <section key={order.id} className="order">
          <h2>
            Order {order.id} · {formatPrice(order.totalCents)}
          </h2>
          <p className="notice">Simulated order. The keys below are demo keys.</p>
          <OrderItems items={order.items} />
        </section>
      ))}
    </main>
  )
}
