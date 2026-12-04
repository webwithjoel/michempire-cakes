import { CakeSlice, ChefHat, Cookie, IceCreamCone, ShoppingBasket } from 'lucide-react'
import { useState } from 'react'
import { useCart } from '../../context/useCart.js'
import { useEvents } from '../../context/useEvents.js'
import { content } from '../../data/content.js'
import { formatNaira } from '../../utils/format.js'
import { calcLineTotal } from '../../utils/pricing.js'

const fallbackIcons = {
  cakes: CakeSlice,
  desserts: IceCreamCone,
  'food-tray': ShoppingBasket,
  'small-chops': ChefHat,
  snacks: Cookie,
}

export default function ProductCard({ product, categoryName, onCustomize }) {
  const [quantity, setQuantity] = useState(1)
  const { addLine } = useCart()
  const { activeEvent } = useEvents()
  const FallbackIcon = fallbackIcons[product.category_slug] ?? CakeSlice

  function addToCart() {
    if (product.slug === 'instant-puffpuff-mix') {
      const selections = { quantity }
      addLine({
        productId: product.id,
        productSlug: product.slug,
        name: product.name,
        quantity,
        selections,
        lineTotal: calcLineTotal(product, selections, quantity),
        groupId: activeEvent?.id ?? 'personal',
        event: activeEvent,
      })
      return
    }
    onCustomize(product)
  }

  return (
    <article className="product-card">
      <div className={`product-card__media${product.image ? '' : ' product-card__media--fallback'}`}>
        {product.image ? (
          <img src={product.image} alt={product.name} loading="lazy" />
        ) : (
          <FallbackIcon aria-hidden="true" size={46} strokeWidth={1.5} />
        )}
        {product.is_featured && <span className="product-card__badge">{content.products.favouriteBadge}</span>}
      </div>
      <div className="product-card__body">
        <span className="product-card__category">{categoryName}</span>
        <h3>{product.name}</h3>
        <p className="product-card__description">{product.short_description}</p>
        <p className="product-card__price">
          <span>{product.price_label ?? content.products.from}</span>
          <strong>{formatNaira(product.base_price)}</strong>
        </p>
        <div className="product-card__quantity">
          <label>{content.products.quantity}</label>
          <div className="quantity-input">
            <button type="button" aria-label={content.products.decreaseQuantity} onClick={() => setQuantity((value) => Math.max(1, value - 1))}>−</button>
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(event) => setQuantity(Math.max(1, Number(event.target.value) || 1))}
            />
            <button type="button" aria-label={content.products.increaseQuantity} onClick={() => setQuantity((value) => value + 1)}>+</button>
          </div>
        </div>
        <div className="product-card__actions">
          <button type="button" className="button button--yellow" onClick={addToCart}>{content.products.addToCart}</button>
          {product.slug !== 'instant-puffpuff-mix' && (
            <button type="button" className="button button--card-outline" onClick={() => onCustomize(product)}>
              {content.products.customize}
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
