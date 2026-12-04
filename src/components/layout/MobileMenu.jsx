import { Camera, MessageCircle, X } from 'lucide-react'
import { useEffect } from 'react'
import { business, whatsappUrl } from '../../data/business.js'
import { content } from '../../data/content.js'

function MobileMenu({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return undefined

    function closeOnEscape(event) {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div className="menu-backdrop" onMouseDown={onClose}>
      <nav
        className="mobile-menu"
        aria-label="Main navigation"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="mobile-menu__top">
          <img src="/images/logo-badge.png" alt="Mich Empire" width="44" height="44" />
          <button className="icon-button mobile-menu__close" type="button" onClick={onClose} aria-label="Close menu">
            <X aria-hidden="true" size={24} />
          </button>
        </div>
        <ul className="mobile-menu__links">
          {content.navigation.map((item) => (
            <li key={item.href}>
              <a href={item.href} onClick={onClose}>{item.label}</a>
            </li>
          ))}
        </ul>
        <div className="mobile-menu__social">
          <a className="button button--yellow" href={`${whatsappUrl}?text=Hello%20Mich%20Empire!`} onClick={onClose}>
            <MessageCircle aria-hidden="true" size={18} />
            {content.ui.orderOnWhatsApp}
          </a>
          <a className="mobile-menu__instagram" href={business.instagramUrl} target="_blank" rel="noreferrer">
            <Camera aria-hidden="true" size={18} />
            Instagram
          </a>
        </div>
      </nav>
    </div>
  )
}

export default MobileMenu
