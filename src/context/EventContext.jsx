import { useCallback, useMemo } from 'react'
import { EventContext } from './eventContext.js'
import { useLocalStorage } from '../hooks/useLocalStorage.js'
import { isEventDateValid } from '../utils/dates.js'

const EVENTS_STORAGE_KEY = 'mich-empire-events'
const ACTIVE_EVENT_STORAGE_KEY = 'mich-empire-active-event'

function isSavedEvent(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.date === 'string'
  )
}

export function EventProvider({ children }) {
  const [storedEvents, setStoredEvents] = useLocalStorage(EVENTS_STORAGE_KEY, [])
  const [activeEventId, setActiveEventId] = useLocalStorage(ACTIVE_EVENT_STORAGE_KEY, null)
  const savedEvents = useMemo(
    () => Array.isArray(storedEvents) ? storedEvents.filter(isSavedEvent) : [],
    [storedEvents],
  )
  const activeEvent = useMemo(
    () => savedEvents.find((event) => event.id === activeEventId) ?? null,
    [activeEventId, savedEvents],
  )

  const createEvent = useCallback((details) => {
    const name = details.name.trim()
    if (!name || name.length > 40 || !isEventDateValid(details.date)) {
      throw new Error('Provide an event name of up to 40 characters and a date at least 48 hours away.')
    }

    const id = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
    const event = { id, name, date: details.date }

    setStoredEvents((events) => [...(Array.isArray(events) ? events.filter(isSavedEvent) : []), event])
    setActiveEventId(id)
    return event
  }, [setActiveEventId, setStoredEvents])

  const setActiveEvent = useCallback((eventId) => {
    if (eventId === null || savedEvents.some((event) => event.id === eventId)) {
      setActiveEventId(eventId)
    }
  }, [savedEvents, setActiveEventId])
  const closeActiveEvent = useCallback(() => setActiveEventId(null), [setActiveEventId])

  const value = useMemo(() => ({
    savedEvents,
    activeEvent,
    activeEventId,
    createEvent,
    setActiveEvent,
    closeActiveEvent,
  }), [activeEvent, activeEventId, closeActiveEvent, createEvent, savedEvents, setActiveEvent])

  return <EventContext.Provider value={value}>{children}</EventContext.Provider>
}
