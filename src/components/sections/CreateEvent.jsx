import { CalendarPlus, MessageCircle, ShoppingBag } from 'lucide-react'
import { content } from '../../data/content.js'
import SavedEvents from '../events/SavedEvents.jsx'

const stepIcons = [CalendarPlus, ShoppingBag, MessageCircle]

function CreateEvent({ onCreateEvent }) {
  return (
    <section className="create-event-section" id="create-event">
      <div className="create-event-section__inner">
        <div className="create-event-section__copy">
          <span className="section-eyebrow">{content.events.eyebrow}</span>
          <h2 className="section-title">{content.sectionHeadings.events}</h2>
          <p className="create-event-section__description">{content.events.description}</p>
          <button className="button button--cocoa" type="button" onClick={onCreateEvent}>
            <CalendarPlus aria-hidden="true" size={18} />
            {content.events.createButton}
          </button>
        </div>
        <ol className="event-steps">
          {content.events.steps.map((step, index) => {
            const Icon = stepIcons[index]
            return (
              <li key={step}>
                <span className="event-steps__icon"><Icon aria-hidden="true" size={20} /></span>
                <span>{step}</span>
              </li>
            )
          })}
        </ol>
        <SavedEvents />
      </div>
    </section>
  )
}

export default CreateEvent
