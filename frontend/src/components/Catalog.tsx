import { useEffect, useState } from 'react'
import { api } from '../api.ts'
import { formatPrice } from '../formatPrice.ts'
import type { Catalog } from '../types.ts'

type Props = {
  favoriteIds: number[]
  setFavoriteIds: (ids: number[]) => void
}

export default function Catalog({ favoriteIds, setFavoriteIds }: Props) {
  const [query, setQuery] = useState('')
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
    api<Catalog>(`/api/products?${params}`, { signal: controller.signal })
      .then((data) => {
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
    <main>
      <div className="toolbar">
        <label>
          Search
          <input
            type="search"
            placeholder="Search games"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Search games"
          />
        </label>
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
        <p className="count">
          {catalog.products.length === 1 ? '1 game found' : `${catalog.products.length} games found`}
        </p>
      )}

      <section className="grid">
        {catalog?.products.map((product) => (
          <article key={product.id} className="card">
            <a className="cover-link" href={`#/product/${product.id}`}>
            <div className="cover" style={{ background: product.coverColor }}>
            <img
  src={`/covers/${product.name.toLowerCase().replaceAll(' ', '-')}${product.name === 'Neon Racer' ? '.png' : '.svg'}`}
  alt={`${product.name} game cover`}
  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
/>
</div>
            </a>
            <div className="info">
              <h2>
                <a href={`#/product/${product.id}`}>{product.name}</a>
              </h2>
              <p>{product.platform}</p>
              <strong>{formatPrice(product.priceCents)}</strong>
              <button
                className="favorite"
                type="button"
                onClick={() =>
                  setFavoriteIds(
                    favoriteIds.includes(product.id)
                      ? favoriteIds.filter((id) => id !== product.id)
                      : [...favoriteIds, product.id],
                  )
                }
              >
                {favoriteIds.includes(product.id) ? '♥ Remove from Favorites' : '♡ Add to Favorites'}
              </button>
            </div>
          </article>
        ))}
      </section>
    </main>
  )
}
