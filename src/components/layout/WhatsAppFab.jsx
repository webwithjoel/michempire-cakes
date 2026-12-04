import { MessageCircle } from 'lucide-react'
import { whatsappUrl } from '../../data/business.js'
import { content } from '../../data/content.js'

function WhatsAppFab() {
  return (
    <a
      className="whatsapp-fab"
      href={`${whatsappUrl}?text=Hello%20Mich%20Empire!`}
      target="_blank"
      rel="noreferrer"
      aria-label={content.ui.whatsapp}
    >
      <MessageCircle aria-hidden="true" size={25} />
    </a>
  )
}

export default WhatsAppFab
