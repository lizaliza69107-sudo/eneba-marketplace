export type User = {
  id: number
  name: string
  email: string
}

export type Product = {
  id: number
  name: string
  platform: string
  priceCents: number
  coverColor: string
}

export type Catalog = {
  products: Product[]
  platforms: string[]
}

export type Offer = {
  id: number
  seller: string
  price_cents: number
}

export type Order = {
  id: number
  totalCents: number
  createdAt: string
  items: {
    productName: string
    sellerName: string
    quantity: number
    priceCents: number
    keys: string[]
  }[]
}

export type CartItem = {
  offerId: number
  productId: number
  name: string
  platform: string
  seller: string
  priceCents: number
  coverColor: string
  quantity: number
}
