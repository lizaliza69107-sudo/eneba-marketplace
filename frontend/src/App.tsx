import { useEffect, useState } from 'react'
import './App.css'

type Product = {
  id: number
  name: string
  platform: string
  priceCents: number
  coverColor: string
}

type Catalog = {
  products: Product[]
  platforms: string[]
}

function formatPrice(cents: number) {
  return new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency: 'EUR',
  }).format(cents / 100)
}

function App() {
  const [query, setQuery] = useState('')
const [favoriteIds, setFavoriteIds] = useState<number[]>([])
  const [platform, setPlatform] = useState('')
  const [sort, setSort] = useState('name')
  const [catalog, setCatalog] = useState<Catalog | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const params = new URLSearchParams()
    if (query.trim()) params.set('q', query.trim())
    if (platform) params.set('platform', platform)
    params.set('sort', sort)

    const controller = new AbortController()
    fetch(`/api/products?${params}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('Request failed')
        return response.json()
      })
      .then((data: Catalog) => {
        setCatalog(data)
        setError(null)
      })
      .catch((caught: unknown) => {
        if (caught instanceof DOMException && caught.name === 'AbortError') return
        setError('Could not load the catalog.')
      })

    return () => controller.abort()
  }, [query, platform, sort])

  return (
    <div className="page">
      <header className="topbar">
        <strong>Marketplace</strong>
        <input
          type="search"
          placeholder="Search games"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="Search games"
        />
      </header>

      <main>
        <div className="toolbar">
          <label>
            Platform
            <select value={platform} onChange={(event) => setPlatform(event.target.value)}>
              <option value="">All</option>
              {catalog?.platforms.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label>
            Sort
            <select value={sort} onChange={(event) => setSort(event.target.value)}>
              <option value="name">Name</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
            </select>
          </label>
        </div>

        {error && <p className="status">{error}</p>}
        {!catalog && !error && <p className="status">Loading games…</p>}
        {catalog && catalog.products.length === 0 && (
          <p className="status">No games match your search.</p>
        )}
{catalog && (
  <p>{catalog.products.length} games found</p>
)}
        <section className="grid">
          {catalog?.products.map((product) => (
            <article key={product.id} className="card">
              <div className="cover" style={{ background: product.coverColor }}>
                {product.name}
              </div>
              <div className="info">
                <h2>{product.name}</h2>
                <p>{product.platform}</p>
                <strong>{formatPrice(product.priceCents)}</strong>
<button style={{ marginTop: '12px', display: 'block' }} onClick={() => setFavoriteIds(favoriteIds.includes(product.id) ? favoriteIds.filter(id => id !== product.id) : [...favoriteIds, product.id])}>
{favoriteIds.includes(product.id) ? '♥ Remove from Favorites' : '♡ Add to Favorites'}
</button>
              </div>
            </article>
          ))}
        </section>
      </main>
    </div>
  )
}

export default App
