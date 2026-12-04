import { categories } from '../src/data/categories.js'
import { products } from '../src/data/products.js'

function sqlString(value) {
  if (value === null || value === undefined) return 'null'
  if (typeof value === 'boolean') return value ? 'true' : 'false'
  if (typeof value === 'number') return String(value)
  if (typeof value === 'object') return `'${JSON.stringify(value).replaceAll("'", "''")}'::jsonb`
  return `'${String(value).replaceAll("'", "''")}'`
}

console.log('-- Mich Empire Cakes seed data')
console.log('-- Generated from src/data/categories.js and src/data/products.js')

for (const category of categories) {
  const values = [
    sqlString(category.id),
    sqlString(category.slug),
    sqlString(category.name),
    sqlString(category.blurb),
    sqlString(category.image),
    sqlString(category.sort_order),
    sqlString(category.is_active),
  ]
  console.log(`insert into public.categories (id, slug, name, blurb, image, sort_order, is_active) values (${values.join(', ')}) on conflict (slug) do update set name=excluded.name, blurb=excluded.blurb, image=excluded.image, sort_order=excluded.sort_order, is_active=excluded.is_active;`)
}

for (const product of products) {
  const values = [
    sqlString(product.id),
    sqlString(product.slug),
    sqlString(product.category_slug),
    sqlString(product.name),
    sqlString(product.short_description),
    sqlString(product.image),
    sqlString(product.base_price),
    sqlString(product.price_label),
    sqlString(product.price_model),
    sqlString(product.customization),
    sqlString(product.bulk_rules),
    sqlString(product.lead_time_hours),
    sqlString(product.is_featured),
    sqlString(product.is_active),
    sqlString(product.sort_order),
  ]
  console.log(`insert into public.products (id, slug, category_slug, name, short_description, image, base_price, price_label, price_model, customization, bulk_rules, lead_time_hours, is_featured, is_active, sort_order) values (${values.join(', ')}) on conflict (slug) do update set category_slug=excluded.category_slug, name=excluded.name, short_description=excluded.short_description, image=excluded.image, base_price=excluded.base_price, price_label=excluded.price_label, price_model=excluded.price_model, customization=excluded.customization, bulk_rules=excluded.bulk_rules, lead_time_hours=excluded.lead_time_hours, is_featured=excluded.is_featured, is_active=excluded.is_active, sort_order=excluded.sort_order;`)
}
