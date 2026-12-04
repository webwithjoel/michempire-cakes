const EVENT_LEAD_TIME_HOURS = 48

export function getMinimumEventDate(now = new Date()) {
  const minimum = new Date(now.getTime() + EVENT_LEAD_TIME_HOURS * 60 * 60 * 1000)
  const year = minimum.getFullYear()
  const month = String(minimum.getMonth() + 1).padStart(2, '0')
  const day = String(minimum.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function isEventDateValid(date, now = new Date()) {
  return Boolean(date) && date >= getMinimumEventDate(now)
}

export function getMinimumNeededDate(leadTimeHours, now = new Date()) {
  const minimum = new Date(now.getTime() + Number(leadTimeHours || 0) * 60 * 60 * 1000)
  const year = minimum.getFullYear()
  const month = String(minimum.getMonth() + 1).padStart(2, '0')
  const day = String(minimum.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function formatDate(date) {
  if (!date) return ''

  return new Intl.DateTimeFormat('en-NG', { dateStyle: 'medium' }).format(
    new Date(`${date}T12:00:00`),
  )
}
