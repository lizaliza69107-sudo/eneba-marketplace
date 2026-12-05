import { useEffect, useState } from 'react'
import { api } from '../api.ts'
import { formatPrice } from '../formatPrice.ts'
import type { Product } from '../types.ts'

type Home = {
  title: string
  message: string
  featured: Product[]
  deals: Product[]
  bestSellers: Product[]
}

export default function HomePage() {
  const [home, setHome] = useState<Home | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api<Home>('/api/home')
      .then(setHome)
      .catch(() => setError('Could not load the homepage.'))
  }, [])

  if (error) return <main><p className="status">{error}</p></main>
  if (!home) return <main><p className="status">Loading homepage…</p></main>

  return (
    <main>
      <section className="hero">
        <h1>{home.title}</h1>
        <p>{home.message}</p>
        <a className="primary" href="#/store">Browse the store</a>
      </section>
      <GameRow title="Featured" products={home.featured} />
      <GameRow title="Deals" products={home.deals} />
      <GameRow title="Best sellers" products={home.bestSellers} />
    </main>
  )
}

function GameRow({ title, products }: { title: string; products: Product[] }) {
  return (
    <section>
      <h2>{title}</h2>
      <div className="grid">
        {products.map((product) => (
          <a key={product.id} className="card" href={`#/product/${product.id}`}>
           <div className="cover" style={{ background: product.coverColor }}>
  <img
    src={`/covers/${product.name.toLowerCase().replaceAll(' ', '-')}${product.name === 'Neon Racer' ? '.png' : '.svg'}`}
    alt={`${product.name} game cover`}
    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
  />
</div>
            <div className="info">
              <h2>{product.name}</h2>
              <p>{product.platform}</p>
              <strong>{formatPrice(product.priceCents)}</strong>
            </div>
          </a>
        ))}
      </div>
    </section>
  )
}
