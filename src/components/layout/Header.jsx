import { Menu, ShoppingBag } from 'lucide-react'
import { content } from '../../data/content.js'
import { useCart } from '../../context/useCart.js'

function Header({ onMenuClick, onCartClick }) {
  const { cartCount } = useCart()
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <a className="site-header__brand" href="#top" aria-label={content.ui.home}>
          <img src="/images/logo-badge.png" alt="Mich Empire" width="48" height="48" />
        </a>
        <div className="site-header__actions">
          <button className="icon-button cart-button" type="button" onClick={onCartClick} aria-label={`${content.ui.shoppingCart} ${cartCount} items`}>
            <ShoppingBag aria-hidden="true" size={22} />
            <span className="cart-button__count" aria-hidden="true">{cartCount}</span>
          </button>
          <button
            className="icon-button menu-button"
            type="button"
            onClick={onMenuClick}
            aria-label={content.ui.openMenu}
          >
            <Menu aria-hidden="true" size={27} />
          </button>
        </div>
      </div>
    </header>
  )
}

export default Header
