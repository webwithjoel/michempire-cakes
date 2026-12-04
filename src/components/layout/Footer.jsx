import { Camera, MapPin, Phone } from 'lucide-react'
import { business, whatsappUrl } from '../../data/business.js'
import { content } from '../../data/content.js'

function Footer() {
  return (
    <footer className="site-footer" id="contact">
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <img src="/images/logo-badge.png" alt="Mich Empire" width="64" height="64" />
          <p className="site-footer__tagline">{business.tagline}</p>
          <p>{content.footer}</p>
        </div>
        <div className="site-footer__details">
          <p><MapPin aria-hidden="true" size={17} />{business.location}</p>
          <a href={`tel:+${business.whatsappLinkNumber}`}>
            <Phone aria-hidden="true" size={17} />{business.whatsappNumber}
          </a>
          <a href={`${whatsappUrl}?text=Hello%20Mich%20Empire!`}>{content.ui.orderOnWhatsApp}</a>
          <a href={business.instagramUrl} target="_blank" rel="noreferrer">
            <Camera aria-hidden="true" size={17} />{business.instagramHandle}
          </a>
          <p className="site-footer__delivery">Swift delivery in Osogbo</p>
        </div>
      </div>
      <div className="site-footer__bottom">
        <span>{content.ui.footerCopyright}</span>
        <span>{content.ui.orderOnWhatsApp}</span>
      </div>
    </footer>
  )
}

export default Footer
