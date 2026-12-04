import { ArrowRight } from 'lucide-react'
import { content } from '../../data/content.js'
import { whatsappUrl } from '../../data/business.js'

function AnnouncementBar() {
  return (
    <div className="announcement">
      <a className="announcement__link" href={`${whatsappUrl}?text=Hello%20Mich%20Empire!`}>
        <span className="announcement__pill">Order now</span>
        <span>{content.announcement}</span>
        <ArrowRight aria-hidden="true" size={15} />
      </a>
    </div>
  )
}

export default AnnouncementBar
