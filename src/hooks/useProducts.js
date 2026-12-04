import { useEffect, useState } from 'react'
import { categories as localCategories } from '../data/categories.js'
import { products as localProducts } from '../data/products.js'
import { getCategories, getProducts } from '../services/productService.js'

export function useProducts() {
  const [products, setProducts] = useState(localProducts)
  const [categories, setCategories] = useState(localCategories)
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true

    Promise.all([getProducts(), getCategories()])
      .then(([nextProducts, nextCategories]) => {
        if (!active) return
        setProducts(nextProducts)
        setCategories(nextCategories)
      })
      .catch((nextError) => {
        if (active) setError(nextError)
      })

    return () => {
      active = false
    }
  }, [])

  return { products, categories, error }
}
