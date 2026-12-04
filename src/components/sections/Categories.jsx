import { ArrowRight, IceCreamCone } from 'lucide-react'
import { content } from '../../data/content.js'

function Categories({ categories, onSelect }) {
  return (
    <section className="categories-section" id="categories">
      <div className="section-container">
        <div className="section-heading">
          <span className="section-eyebrow">{content.products.eyebrow}</span>
          <h2 className="section-title">{content.sectionHeadings.categories}</h2>
        </div>
        <div className="category-grid">
          {categories.map((category) => (
            <button
              className={`category-card${category.image ? '' : ' category-card--fallback'}`}
              key={category.slug}
              type="button"
              onClick={() => onSelect(category.slug)}
              aria-label={`${category.name}: ${category.blurb}`}
              style={category.image ? { '--category-image': `url("${category.image}")` } : undefined}
            >
              {category.image ? (
                <img className="category-card__image" src={category.image} alt="" />
              ) : (
                <span className="category-card__fallback-icon"><IceCreamCone aria-hidden="true" size={40} /></span>
              )}
              <span className="category-card__overlay" />
              <span className="category-card__content">
                <span className="category-card__name">{category.name}</span>
                <span className="category-card__blurb">{category.blurb}</span>
                <span className="category-card__link">
                  {content.products.browseCategory}<ArrowRight aria-hidden="true" size={17} />
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Categories
