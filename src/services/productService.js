import { categories as localCategories } from '../data/categories.js'
import { products as localProducts } from '../data/products.js'

export async function getCategories() {
  if (import.meta.env.VITE_DATA_SOURCE !== 'supabase') {
    return localCategories.filter((category) => category.is_active)
  }
  try {
    const { getSupabase } = await import('../lib/supabase.js')
    const supabase = await getSupabase()
    if (!supabase) return localCategories.filter((category) => category.is_active)
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
    return error ? localCategories.filter((category) => category.is_active) : (data ?? [])
  } catch (error) {
    console.error('Unable to load categories from Supabase.', error)
    return localCategories.filter((category) => category.is_active)
  }
}

export async function getProducts({ categorySlug, featuredOnly = false } = {}) {
  if (import.meta.env.VITE_DATA_SOURCE !== 'supabase') {
    return localProducts.filter((product) => {
      if (!product.is_active) return false
      if (categorySlug && product.category_slug !== categorySlug) return false
      if (featuredOnly && !product.is_featured) return false
      return true
    })
  }
  try {
    const { getSupabase } = await import('../lib/supabase.js')
    const supabase = await getSupabase()
    if (!supabase) return localProducts
    let query = supabase.from('products').select('*').eq('is_active', true).order('sort_order', { ascending: true })
    if (categorySlug) query = query.eq('category_slug', categorySlug)
    if (featuredOnly) query = query.eq('is_featured', true)
    const { data, error } = await query
    return error ? localProducts : (data ?? [])
  } catch (error) {
    console.error('Unable to load products from Supabase.', error)
    return localProducts
  }
}

export async function getProductBySlug(slug) {
  if (import.meta.env.VITE_DATA_SOURCE === 'supabase') {
    try {
      const { getSupabase } = await import('../lib/supabase.js')
      const supabase = await getSupabase()
      if (supabase) {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .eq('slug', slug)
          .eq('is_active', true)
          .maybeSingle()
        if (!error && data) return data
      }
    } catch (error) {
      console.error('Unable to load product from Supabase.', error)
    }
  }
  return localProducts.find((product) => product.slug === slug && product.is_active) ?? null
}

export async function getSiteSettings() {
  if (import.meta.env.VITE_DATA_SOURCE !== 'supabase') return {}
  try {
    const { getSupabase } = await import('../lib/supabase.js')
    const supabase = await getSupabase()
    if (!supabase) return {}
    const { data, error } = await supabase.from('site_settings').select('key,value')
    if (error) return {}
    return Object.fromEntries((data ?? []).map((setting) => [setting.key, setting.value]))
  } catch (error) {
    console.error('Unable to load site settings from Supabase.', error)
    return {}
  }
}
