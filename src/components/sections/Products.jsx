import { useMemo } from 'react'
import ProductCard from '../product/ProductCard.jsx'
import { content } from '../../data/content.js'

export default function Products({ products, categories, activeCategory, onCategoryChange, onCustomize }) {
  const visibleProducts = useMemo(() => {
    if (activeCategory) return products.filter((product) => product.category_slug === activeCategory)
    return products.filter((product) => product.is_featured && product.image)
  }, [activeCategory, products])

  return (
    <section className="products-section" id="products">
      <div className="section-container">
        <div className="section-heading section-heading--center">
          <span className="section-eyebrow">{content.products.eyebrow}</span>
          <h2 className="section-title">{content.sectionHeadings.favourites}</h2>
        </div>
        <div className="product-filters" aria-label={content.products.filterLabel}>
          <button
            type="button"
            className={`filter-chip${activeCategory === null ? ' is-active' : ''}`}
            onClick={() => onCategoryChange(null)}
            aria-pressed={activeCategory === null}
          >
            {content.products.allFavourites}
          </button>
          {categories.map((category) => (
            <button
              type="button"
              className={`filter-chip${activeCategory === category.slug ? ' is-active' : ''}`}
              key={category.slug}
              onClick={() => onCategoryChange(category.slug)}
              aria-pressed={activeCategory === category.slug}
            >
              {category.name}
            </button>
          ))}
        </div>
        {visibleProducts.length ? (
          <div className="product-grid">
            {visibleProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                categoryName={categories.find((category) => category.slug === product.category_slug)?.name ?? ''}
                onCustomize={onCustomize}
              />
            ))}
          </div>
        ) : (
          <p className="products-empty">{content.products.noProducts}</p>
        )}
      </div>
    </section>
  )
}
