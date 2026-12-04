import { CalendarDays } from 'lucide-react'
import { useEvents } from '../../context/useEvents.js'
import { content } from '../../data/content.js'
import { formatDate } from '../../utils/dates.js'

function SavedEvents() {
  const { savedEvents, activeEvent, setActiveEvent } = useEvents()

  if (!savedEvents.length) {
    return <p className="saved-events__empty">{content.events.emptySavedEvents}</p>
  }

  return (
    <div className="saved-events">
      <p className="saved-events__label">{content.events.savedEventsLabel}</p>
      <div className="saved-events__chips">
        {savedEvents.map((event) => (
          <button
            className={`event-chip${activeEvent?.id === event.id ? ' is-active' : ''}`}
            key={event.id}
            type="button"
            onClick={() => setActiveEvent(event.id)}
            aria-pressed={activeEvent?.id === event.id}
          >
            <CalendarDays aria-hidden="true" size={15} />
            <span>{event.name}</span>
            <time dateTime={event.date}>{formatDate(event.date)}</time>
          </button>
        ))}
      </div>
    </div>
  )
}

export default SavedEvents
