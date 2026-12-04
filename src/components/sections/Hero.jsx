import { ArrowRight, MapPin, MessageCircle } from 'lucide-react'
import { content } from '../../data/content.js'
import { whatsappUrl } from '../../data/business.js'

function Hero() {
  return (
    <section className="hero-section" id="top">
      <div className="hero-section__inner">
        <div className="hero-section__copy">
          <img className="hero-section__badge" src="/images/logo-badge.png" alt="Mich Empire" width="96" height="96" />
          <span className="eyebrow"><MapPin aria-hidden="true" size={14} />{content.hero.eyebrow}</span>
          <h1>{content.hero.headline}</h1>
          <p className="hero-section__description">{content.hero.description}</p>
          <p className="hero-section__script">Baked fresh, made with love</p>
          <div className="hero-section__actions">
            <a className="button button--yellow" href="#categories">
              {content.hero.primaryAction}<ArrowRight aria-hidden="true" size={17} />
            </a>
            <a className="button button--outline" href={`${whatsappUrl}?text=Hello%20Mich%20Empire!`}>
              <MessageCircle aria-hidden="true" size={17} />{content.hero.secondaryAction}
            </a>
          </div>
        </div>
        <div className="hero-section__photos" aria-label="Cakes and small chops">
          <div className="hero-photo hero-photo--cake">
            <img src="/images/cake-wedding-tiered.jpg" alt={content.hero.cakePhotoAlt} />
          </div>
          <div className="hero-photo hero-photo--chops">
            <img src="/images/small-chops-platter.jpg" alt={content.hero.smallChopsPhotoAlt} />
          </div>
          <span className="hero-section__stamp">Made for<br />your moments</span>
        </div>
      </div>
    </section>
  )
}

export default Hero
