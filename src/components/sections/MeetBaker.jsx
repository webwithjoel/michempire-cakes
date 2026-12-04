import { MessageCircle } from 'lucide-react'
import { business, whatsappUrl } from '../../data/business.js'
import { content } from '../../data/content.js'

function MeetBaker() {
  return (
    <section className="meet-baker-section" id="meet-baker">
      <div className="meet-baker-section__inner">
        <div className="meet-baker-section__photo">
          <img src={business.owner.image} alt={business.owner.imageAlt} loading="lazy" />
          <span className="meet-baker-section__badge">{business.owner.title}</span>
          <span className="meet-baker-section__ring" aria-hidden="true" />
        </div>
        <div className="meet-baker-section__copy">
          <span className="section-eyebrow">{content.baker.eyebrow}</span>
          <h2 className="section-title">{content.sectionHeadings.baker}</h2>
          <p className="meet-baker-section__story">{content.baker.story}</p>
          <div className="service-list" aria-label={content.baker.servicesLabel}>
            {business.services.map((service) => (
              service === 'Event decoration' ? (
                <a
                  className="service-chip service-chip--link"
                  href={`${whatsappUrl}?text=${encodeURIComponent(content.baker.eventDecorationText)}`}
                  key={service}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={content.ui.serviceEnquiry}
                >
                  {service}
                </a>
              ) : (
                <span className="service-chip" key={service}>{service}</span>
              )
            ))}
          </div>
          <a className="button button--cocoa" href={`${whatsappUrl}?text=Hello%20Mich%20Empire!`}>
            <MessageCircle aria-hidden="true" size={18} />
            {content.baker.messageButton}
          </a>
        </div>
      </div>
    </section>
  )
}

export default MeetBaker
