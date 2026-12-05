import { useEffect, useState } from 'react'
import { api } from '../api.ts'
import { formatPrice } from '../formatPrice.ts'
import type { CartItem, Offer, Product } from '../types.ts'

type Props = {
  productId: number
  favoriteIds: number[]
  setFavoriteIds: (ids: number[]) => void
  onAddToCart: (item: CartItem) => void
}

export default function ProductPage({ productId, favoriteIds, setFavoriteIds, onAddToCart }: Props) {
  const [product, setProduct] = useState<Product | null>(null)
  const [offers, setOffers] = useState<Offer[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    setProduct(null)
    setOffers(null)
    setError(null)

    Promise.all([
      api<Product>(`/api/products/${productId}`, { signal: controller.signal }),
      api<Offer[]>(`/api/products/${productId}/offers`, { signal: controller.signal }),
    ])
      .then(([game, sellerOffers]) => {
        setProduct(game)
        setOffers([...sellerOffers].sort((a, b) => a.price_cents - b.price_cents))
      })
      .catch((caught: unknown) => {
        if (caught instanceof DOMException && caught.name === 'AbortError') return
        setError('Could not load this game.')
      })

    return () => controller.abort()
  }, [productId])

  const saved = favoriteIds.includes(productId)

  return (
    <main className="detail">
      <a className="back" href="#/store">Back to store</a>
      {error && <p className="status">{error}</p>}
      {!product && !error && <p className="status">Loading game…</p>}
      {product && (
        <div className="detail-layout">
          <div className="cover large" style={{ background: product.coverColor }}>
            <img
              src={`/covers/${product.name.toLowerCase().replaceAll(' ', '-')}${product.name === 'Neon Racer' ? '.png' : '.svg'}`}
              alt={`${product.name} game cover`}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
          <div>
            <p className="platform">{product.platform}</p>
            <h1>{product.name}</h1>
            <p className="from">From {formatPrice(product.priceCents)}</p>
            <button
              className="favorite"
              type="button"
              onClick={() =>
                setFavoriteIds(
                  saved ? favoriteIds.filter((id) => id !== productId) : [...favoriteIds, productId],
                )
              }
            >
              {saved ? '♥ Remove from Favorites' : '♡ Add to Favorites'}
            </button>
            <h2>Seller offers</h2>
            {offers && offers.length === 0 && <p>No sellers are offering this game yet.</p>}
            <ul className="offers">
              {offers?.map((offer) => (
                <li key={offer.id}>
                  <span>{offer.seller}</span>
                  <strong>{formatPrice(offer.price_cents)}</strong>
                  <button
                    className="primary"
                    type="button"
                    onClick={() =>
                      onAddToCart({
                        offerId: offer.id,
                        productId: product.id,
                        name: product.name,
                        platform: product.platform,
                        seller: offer.seller,
                        priceCents: offer.price_cents,
                        coverColor: product.coverColor,
                        quantity: 1,
                      })
                    }
                  >
                    Add to cart
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </main>
  )
}
