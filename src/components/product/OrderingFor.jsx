import { useEvents } from '../../context/useEvents.js'
import { content } from '../../data/content.js'
import { formatDate } from '../../utils/dates.js'

function OrderingFor({ mode, onModeChange, savedEventId, onSavedEventChange, newEvent, onNewEventChange }) {
  const { savedEvents, activeEvent } = useEvents()

  return (
    <fieldset className="ordering-for">
      <legend>Ordering for</legend>
      <div className="ordering-for__segments">
        {[
          ['regular', content.customize.regularOrder],
          ['saved', content.customize.savedEvent],
          ['new', content.customize.newEvent],
        ].map(([value, label]) => (
          <button
            type="button"
            key={value}
            className={mode === value ? 'is-active' : ''}
            onClick={() => onModeChange(value)}
            aria-pressed={mode === value}
          >
            {label}
          </button>
        ))}
      </div>
      {mode === 'saved' && (
        <label className="ordering-for__field">
          <span>{content.customize.chooseSavedEvent}</span>
          <select
            value={savedEventId || ''}
            onChange={(event) => onSavedEventChange(event.target.value)}
            disabled={!savedEvents.length}
          >
            {savedEvents.length ? (
              <>
                <option value="">Choose...</option>
                {savedEvents.map((event) => (
                  <option value={event.id} key={event.id}>
                    {event.name} · {formatDate(event.date)}
                  </option>
                ))}
              </>
            ) : (
              <option value="">{content.customize.noSavedEvents}</option>
            )}
          </select>
        </label>
      )}
      {mode === 'saved' && !savedEvents.length && (
        <p className="field-hint">{content.customize.noSavedEvents}</p>
      )}
      {mode === 'new' && (
        <div className="ordering-for__new">
          <label>
            <span>{content.customize.newEventName}</span>
            <input
              type="text"
              maxLength={40}
              value={newEvent.name}
              placeholder={content.customize.namePlaceholder}
              onChange={(event) => onNewEventChange({ ...newEvent, name: event.target.value })}
            />
            <small>{content.customize.nameHint}</small>
          </label>
          <label>
            <span>{content.customize.newEventDate}</span>
            <input
              type="date"
              value={newEvent.date}
              onChange={(event) => onNewEventChange({ ...newEvent, date: event.target.value })}
            />
            <small>{content.customize.dateHint}</small>
          </label>
        </div>
      )}
      {mode === 'saved' && activeEvent && (
        <p className="field-hint">
          {activeEvent.name} · {formatDate(activeEvent.date)}
        </p>
      )}
    </fieldset>
  )
}

export default OrderingFor
