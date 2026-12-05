import { useEffect, useState } from 'react'
import './App.css'
import Catalog from './components/Catalog.tsx'
import ProductPage from './components/ProductPage.tsx'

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
  const productMatch = route.match(/^#\/product\/(\d+)$/)

  return (
    <div className="page">
      <header className="topbar">
        <a className="logo" href="#/store">Marketplace</a>
      </header>
      {productMatch ? (
        <ProductPage
          productId={Number(productMatch[1])}
          favoriteIds={favoriteIds}
          setFavoriteIds={setFavoriteIds}
        />
      ) : (
        <Catalog favoriteIds={favoriteIds} setFavoriteIds={setFavoriteIds} />
      )}
    </div>
  )
}
