import { useCallback, useMemo } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage.js'
import { CartContext } from './cartContext.js'
import { products } from '../data/products.js'
import { calcLineTotal } from '../utils/pricing.js'

const CART_STORAGE_KEY = 'mich-empire-cart'

export function CartProvider({ children }) {
  const [cart, setCart] = useLocalStorage(CART_STORAGE_KEY, [])
  const lines = useMemo(() => (Array.isArray(cart) ? cart : []), [cart])

  const addLine = useCallback((line) => {
    setCart((current) => [
      ...(Array.isArray(current) ? current : []),
      { ...line, id: line.id ?? globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}` },
    ])
  }, [setCart])

  const removeLine = useCallback((lineId) => {
    setCart((current) => (Array.isArray(current) ? current.filter((line) => line.id !== lineId) : []))
  }, [setCart])

  const clearCart = useCallback(() => setCart([]), [setCart])
  const updateLineQuantity = useCallback((lineId, quantity) => {
    setCart((current) => (Array.isArray(current)
      ? current.map((line) => {
          if (line.id !== lineId) return line
          const nextQuantity = Math.max(1, Number(quantity) || 1)
          const product = products.find((item) => item.id === line.productId || item.slug === line.productSlug)
          return {
            ...line,
            quantity: nextQuantity,
            lineTotal: product ? calcLineTotal(product, line.selections ?? {}, nextQuantity) : line.lineTotal,
          }
        })
      : []))
  }, [setCart])

  const value = useMemo(() => ({
    cart: lines,
    cartCount: lines.reduce((sum, line) => sum + (Number(line.quantity) || 1), 0),
    addLine,
    removeLine,
    clearCart,
    updateLineQuantity,
  }), [addLine, clearCart, lines, removeLine, updateLineQuantity])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
