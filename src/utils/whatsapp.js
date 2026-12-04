import { formatNaira } from './format.js'
import { groupTotals } from './pricing.js'
import { formatDate } from './dates.js'

function optionSummary(selections = {}) {
  const ignored = new Set(['quantity', 'inspirationPhoto'])
  return Object.entries(selections)
    .filter(([key, value]) => !ignored.has(key) && value !== '' && value !== null && value !== undefined)
    .filter(([, value]) => !(Array.isArray(value) && value.length === 0))
    .filter(([, value]) => !(typeof value === 'object' && value && Object.keys(value).length === 0))
    .map(([key, value]) => {
      const label = key.replace(/([A-Z])/g, ' $1').replace(/^./, (letter) => letter.toUpperCase())
      const summary = Array.isArray(value)
        ? value.join(', ')
        : typeof value === 'object'
          ? Object.entries(value).filter(([, amount]) => amount).map(([name, amount]) => `${name}: ${amount}`).join(', ')
          : String(value)
      return `• ${label}: ${summary}`
    })
}

export function buildWhatsAppMessage({ cart, checkout }) {
  const { groups, grandTotal } = groupTotals(cart)
  const personal = groups.find((group) => group.groupId === 'personal')
  const events = groups.filter((group) => group.groupId !== 'personal')
  const lines = [
    'Hello Mich Empire! 🎂 I’d like to order and get a quote.',
    '',
    `*Name:* ${checkout.name}`,
    `*Phone:* ${checkout.phone}`,
    `*Fulfilment:* ${checkout.fulfilment === 'Delivery' ? `Delivery to ${checkout.address}` : 'Pickup'}`,
  ]

  if (personal?.lines.length) {
    lines.push('', '*PERSONAL ORDER*')
    personal.lines.forEach((line, index) => {
      lines.push(`${index + 1}. ${line.name} x${line.quantity} — ${formatNaira(line.lineTotal)}`)
      optionSummary(line.selections).forEach((option) => lines.push(`   ${option}`))
      if (line.neededDate) lines.push(`   Needed on: ${formatDate(line.neededDate)}${line.neededTime ? ` at ${line.neededTime}` : ''}`)
    })
    lines.push(`Estimated subtotal: ${formatNaira(personal.subtotal)}`)
  }

  events.forEach((group) => {
    const event = group.event
    lines.push('', `*EVENT QUOTE REQUEST: ${event?.name ?? 'Event'}, ${event?.date ? formatDate(event.date) : ''}*`)
    group.lines.forEach((line, index) => {
      lines.push(`${index + 1}. ${line.name} x${line.quantity} — ${formatNaira(line.lineTotal)}`)
      optionSummary(line.selections).forEach((option) => lines.push(`   ${option}`))
    })
    lines.push(`Estimated total for this event: ${formatNaira(group.subtotal)}`)
    lines.push('Please confirm availability and send me a final quote.')
  })

  lines.push('', `*Estimated grand total:* ${formatNaira(grandTotal)}`)
  lines.push('(Delivery fee, if any, to be confirmed.)')
  if (checkout.note) lines.push(`*Note:* ${checkout.note}`)
  lines.push('', 'I’ll send my inspiration photo here in the WhatsApp chat if I have one. Thank you!')
  return lines.join('\n')
}
