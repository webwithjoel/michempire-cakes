import { CalendarDays, ChevronDown, X } from 'lucide-react'
import { useState } from 'react'
import { useEvents } from '../../context/useEvents.js'
import { content } from '../../data/content.js'
import { formatDate } from '../../utils/dates.js'

function ActiveEventBar({ onCreateEvent }) {
  const { activeEvent, savedEvents, setActiveEvent, closeActiveEvent } = useEvents()
  const [isChoosing, setIsChoosing] = useState(false)

  if (!activeEvent) return null

  return (
    <div className="active-event-wrap">
      <div className="active-event-bar">
        <div className="active-event-bar__details">
          <CalendarDays aria-hidden="true" size={17} />
          <span className="active-event-bar__name">
            {content.events.activePrefix} {activeEvent.name}
          </span>
          <span className="active-event-bar__date">{formatDate(activeEvent.date)}</span>
          <span className="active-event-bar__count">0 {content.events.itemsLabel}</span>
        </div>
        <div className="active-event-bar__actions">
          <button
            type="button"
            className="active-event-bar__change"
            onClick={() => setIsChoosing((current) => !current)}
            aria-expanded={isChoosing}
          >
            {content.events.changeButton}<ChevronDown aria-hidden="true" size={15} />
          </button>
          <button
            type="button"
            className="active-event-bar__close"
            onClick={() => {
              closeActiveEvent()
              setIsChoosing(false)
            }}
            aria-label={content.events.closeButton}
            title={content.events.closeButton}
          >
            <X aria-hidden="true" size={18} />
          </button>
        </div>
      </div>
      {isChoosing && (
        <div className="active-event-picker">
          <p>{content.events.selectEventTitle}</p>
          {savedEvents.map((event) => (
            <button
              type="button"
              key={event.id}
              onClick={() => {
                setActiveEvent(event.id)
                setIsChoosing(false)
              }}
            >
              <span>{event.name}</span><time dateTime={event.date}>{formatDate(event.date)}</time>
            </button>
          ))}
          <button
            className="active-event-picker__create"
            type="button"
            onClick={() => {
              setIsChoosing(false)
              onCreateEvent()
            }}
          >
            {content.events.createButton}
          </button>
        </div>
      )}
    </div>
  )
}

export default ActiveEventBar
