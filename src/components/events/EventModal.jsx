import { useEffect, useRef, useState } from 'react'
import { useEvents } from '../../context/useEvents.js'
import { content } from '../../data/content.js'
import { getMinimumEventDate, isEventDateValid } from '../../utils/dates.js'

function EventModal({ isOpen, onClose }) {
  const { createEvent } = useEvents()
  const nameInputRef = useRef(null)
  const dialogRef = useRef(null)
  const [name, setName] = useState('')
  const [date, setDate] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isOpen) return undefined

    const previousFocus = document.activeElement
    nameInputRef.current?.focus()

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose()
        return
      }

      if (event.key !== 'Tab') return
      const focusable = dialogRef.current?.querySelectorAll(
        'button:not([disabled]), input:not([disabled])',
      )
      if (!focusable?.length) return

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      if (previousFocus instanceof HTMLElement) previousFocus.focus()
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  function handleSubmit(event) {
    event.preventDefault()
    const cleanName = name.trim()

    if (!cleanName) {
      setError(content.events.requiredName)
      nameInputRef.current?.focus()
      return
    }
    if (cleanName.length > 40) {
      setError(content.events.nameTooLong)
      nameInputRef.current?.focus()
      return
    }
    if (!date) {
      setError(content.events.requiredDate)
      return
    }
    if (!isEventDateValid(date)) {
      setError(content.events.dateTooSoon)
      return
    }

    try {
      createEvent({ name: cleanName, date })
      setName('')
      setDate('')
      setError('')
      onClose()
    } catch (submitError) {
      console.error('Unable to create the event.', submitError)
      setError(content.events.saveFailed)
    }
  }

  return (
    <div className="event-modal-backdrop" onMouseDown={onClose}>
      <section
        className="event-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="event-modal-title"
        ref={dialogRef}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <span className="event-modal__eyebrow">{content.events.modalEyebrow}</span>
        <h2 id="event-modal-title">{content.events.modalTitle}</h2>
        <p className="event-modal__intro">{content.events.modalDescription}</p>
        <form className="event-form" onSubmit={handleSubmit} noValidate>
          <label htmlFor="event-name">{content.events.nameLabel}</label>
          <input
            ref={nameInputRef}
            id="event-name"
            name="eventName"
            type="text"
            maxLength={40}
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder={content.events.namePlaceholder}
            required
          />
          <span className="event-form__counter">{name.length}/40</span>
          <label htmlFor="event-date">{content.events.dateLabel}</label>
          <input
            id="event-date"
            name="eventDate"
            type="date"
            min={getMinimumEventDate()}
            value={date}
            onChange={(event) => setDate(event.target.value)}
            required
          />
          <span className="event-form__hint">{content.events.dateHint}</span>
          {error && <p className="event-form__error" role="alert">{error}</p>}
          <div className="event-form__actions">
            <button className="button button--subtle" type="button" onClick={onClose}>
              {content.events.cancelButton}
            </button>
            <button className="button button--yellow" type="submit">
              {content.events.saveButton}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default EventModal
