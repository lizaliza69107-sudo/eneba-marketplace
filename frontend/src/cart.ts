import type { CartItem } from './types.ts'

const storageKey = 'marketplace-cart'

export function readCart(): CartItem[] {
  try {
    const saved = localStorage.getItem(storageKey)
    if (!saved) return []
    const parsed: unknown = JSON.parse(saved)
    return Array.isArray(parsed) ? parsed.filter(isCartItem) : []
  } catch {
    return []
  }
}

export function saveCart(items: CartItem[]) {
  localStorage.setItem(storageKey, JSON.stringify(items))
}

export function addToCart(items: CartItem[], incoming: CartItem): CartItem[] {
  const existing = items.find((item) => item.offerId === incoming.offerId)
  if (!existing) return [...items, incoming]

  return items.map((item) =>
    item.offerId === incoming.offerId
      ? { ...item, quantity: Math.min(item.quantity + incoming.quantity, 10) }
      : item,
  )
}

export function changeQuantity(items: CartItem[], offerId: number, quantity: number): CartItem[] {
  if (quantity < 1) return items.filter((item) => item.offerId !== offerId)
  return items.map((item) =>
    item.offerId === offerId ? { ...item, quantity: Math.min(quantity, 10) } : item,
  )
}

export function cartTotal(items: CartItem[]) {
  return items.reduce((sum, item) => sum + item.priceCents * item.quantity, 0)
}

function isCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== 'object') return false
  const item = value as CartItem
  return typeof item.offerId === 'number' && typeof item.quantity === 'number' && typeof item.name === 'string'
}
