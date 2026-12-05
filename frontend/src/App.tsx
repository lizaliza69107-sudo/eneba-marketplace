import { useEffect, useState } from 'react'
import './App.css'
import { api } from './api.ts'
import { addToCart, readCart, saveCart } from './cart.ts'
import AuthPage from './components/AuthPage.tsx'
import CartPage from './components/CartPage.tsx'
import Catalog from './components/Catalog.tsx'
import CheckoutPage from './components/CheckoutPage.tsx'
import HomePage from './components/HomePage.tsx'
import OrdersPage from './components/OrdersPage.tsx'
import ProductPage from './components/ProductPage.tsx'
import type { CartItem, User } from './types.ts'

function useRoute() {
  const [hash, setHash] = useState(window.location.hash || '#/')

  useEffect(() => {
    const sync = () => setHash(window.location.hash || '#/')
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  return hash
}

export default function App() {
  const route = useRoute()
  const [favoriteIds, setFavoriteIds] = useState<number[]>([])
  const [cart, setCart] = useState<CartItem[]>(() => readCart())
  const [user, setUser] = useState<User | null>(null)
  const productMatch = route.match(/^#\/product\/(\d+)$/)

  useEffect(() => {
    api<{ user: User | null }>('/api/me')
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
  }, [])
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0)

  function updateCart(items: CartItem[]) {
    setCart(items)
    saveCart(items)
  }

  let page = <HomePage />
  if (route === '#/store') {
    page = <Catalog favoriteIds={favoriteIds} setFavoriteIds={setFavoriteIds} />
  } else if (productMatch) {
    page = (
      <ProductPage
        productId={Number(productMatch[1])}
        favoriteIds={favoriteIds}
        setFavoriteIds={setFavoriteIds}
        onAddToCart={(item) => updateCart(addToCart(cart, item))}
      />
    )
  } else if (route === '#/cart') {
    page = <CartPage items={cart} onChange={updateCart} />
  } else if (route === '#/login' || route === '#/register') {
    page = <AuthPage mode={route === '#/login' ? 'login' : 'register'} onSuccess={setUser} />
  } else if (route === '#/checkout') {
    page = <CheckoutPage user={user} items={cart} onOrdered={() => updateCart([])} />
  } else if (route === '#/orders') {
    page = <OrdersPage user={user} />
  }

  return (
    <div className="page">
      <header className="topbar">
        <a className="logo" href="#/">Marketplace</a>
        <nav>
          <a href="#/">Home</a>
          <a href="#/store">Store</a>
          <a href="#/cart">Cart ({itemCount})</a>
          <a href="#/orders">Orders</a>
          {user ? (
            <button
              type="button"
              onClick={() => {
                api('/api/logout', { method: 'POST' }).finally(() => setUser(null))
              }}
            >
              Log out {user.name}
            </button>
          ) : (
            <a href="#/login">Log in</a>
          )}
        </nav>
      </header>
      {page}
    </div>
  )
}
