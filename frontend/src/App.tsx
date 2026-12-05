import { useEffect, useState } from 'react'
import './App.css'
import { addToCart, readCart, saveCart } from './cart.ts'
import CartPage from './components/CartPage.tsx'
import Catalog from './components/Catalog.tsx'
import ProductPage from './components/ProductPage.tsx'
import type { CartItem } from './types.ts'

function useRoute() {
  const [hash, setHash] = useState(window.location.hash || '#/store')

  useEffect(() => {
    const sync = () => setHash(window.location.hash || '#/store')
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  return hash
}

export default function App() {
  const route = useRoute()
  const [favoriteIds, setFavoriteIds] = useState<number[]>([])
  const [cart, setCart] = useState<CartItem[]>(() => readCart())
  const productMatch = route.match(/^#\/product\/(\d+)$/)
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0)

  function updateCart(items: CartItem[]) {
    setCart(items)
    saveCart(items)
  }

  let page = <Catalog favoriteIds={favoriteIds} setFavoriteIds={setFavoriteIds} />
  if (productMatch) {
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
  }

  return (
    <div className="page">
      <header className="topbar">
        <a className="logo" href="#/store">Marketplace</a>
        <nav>
          <a href="#/store">Store</a>
          <a href="#/cart">Cart ({itemCount})</a>
        </nav>
      </header>
      {page}
    </div>
  )
}
