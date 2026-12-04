import { Minus, Plus, Trash2, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useCart } from '../../context/useCart.js'
import { formatNaira } from '../../utils/format.js'
import { formatDate } from '../../utils/dates.js'
import { groupTotals } from '../../utils/pricing.js'
import { buildWhatsAppMessage } from '../../utils/whatsapp.js'
import { saveOrder } from '../../services/orderService.js'
import CheckoutForm from './CheckoutForm.jsx'
import ThankYou from './ThankYou.jsx'

function selectionsSummary(selections = {}) {
  const ignored = new Set(['quantity', 'inspirationPhoto'])
  return Object.entries(selections)
    .filter(([key, value]) => !ignored.has(key) && value !== '' && value !== null && value !== undefined)
    .filter(([, value]) => !(Array.isArray(value) && value.length === 0))
    .map(([key, value]) => {
      const label = key.replace(/([A-Z])/g, ' $1').replace(/^./, (letter) => letter.toUpperCase())
      const summary = Array.isArray(value)
        ? value.join(', ')
        : typeof value === 'object'
          ? Object.entries(value).filter(([, amount]) => amount).map(([name, amount]) => `${name}: ${amount}`).join(', ')
          : String(value)
      return `${label}: ${summary}`
    })
}

export default function CartDrawer({ isOpen, onClose }) {
  const { cart, removeLine, updateLineQuantity, clearCart } = useCart()
  const [checkoutMode, setCheckoutMode] = useState(false)
  const [thankYou, setThankYou] = useState(false)
  const totals = useMemo(() => groupTotals(cart), [cart])

  const closeDrawer = useCallback(() => {
    setCheckoutMode(false)
    setThankYou(false)
    onClose()
  }, [onClose])

  useEffect(() => {
    if (!isOpen) return undefined
    function onKeyDown(event) {
      if (event.key === 'Escape') closeDrawer()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [closeDrawer, isOpen])

  if (!isOpen) return null

  async function submitCheckout(checkout) {
    const message = buildWhatsAppMessage({ cart, checkout })
    const order = {
      customerName: checkout.name,
      phone: checkout.phone,
      fulfilment: checkout.fulfilment,
      address: checkout.fulfilment === 'Delivery' ? checkout.address : '',
      note: checkout.note,
      estimatedTotal: totals.grandTotal,
      lines: cart,
    }
    await saveOrder(order)
    clearCart()
    setThankYou(true)
    window.open(`https://wa.me/2348147015546?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="cart-backdrop" onMouseDown={closeDrawer}>
      <aside className="cart-drawer" role="dialog" aria-modal="true" aria-label="Shopping cart" onMouseDown={(event) => event.stopPropagation()}>
        <header className="cart-drawer__header">
          <div>
            <span>Mich Empire</span>
            <h2>{thankYou ? 'Thank you' : checkoutMode ? 'Checkout' : 'Your cart'}</h2>
          </div>
          <button type="button" onClick={closeDrawer} aria-label="Close cart"><X size={21} /></button>
        </header>

        {thankYou ? (
          <ThankYou onClose={closeDrawer} />
        ) : checkoutMode ? (
          <CheckoutForm onSubmit={submitCheckout} onBack={() => setCheckoutMode(false)} />
        ) : (
          <>
            <div className="cart-drawer__scroll">
              {totals.groups.length ? totals.groups.map((group) => (
                <section className="cart-group" key={group.groupId}>
                  <header>
                    <div>
                      <span>{group.groupId === 'personal' ? 'Personal Orders' : 'Event quote request'}</span>
                      {group.event && <strong>{group.event.name} · {formatDate(group.event.date)}</strong>}
                    </div>
                    <div>
                      <span>Estimated subtotal</span>
                      <strong>{formatNaira(group.subtotal)}</strong>
                    </div>
                  </header>
                  {group.lines.map((line) => (
                    <article className="cart-line" key={line.id}>
                      <div className="cart-line__main">
                        <h3>{line.name}</h3>
                        {line.neededDate && <p>Needed: {formatDate(line.neededDate)}{line.neededTime ? ` at ${line.neededTime}` : ''}</p>}
                        <ul>
                          {selectionsSummary(line.selections).map((option) => <li key={option}>{option}</li>)}
                        </ul>
                      </div>
                      <strong className="cart-line__total">{formatNaira(line.lineTotal)}</strong>
                      <div className="cart-line__controls">
                        <div className="quantity-input">
                          <button type="button" onClick={() => updateLineQuantity(line.id, line.quantity - 1)} aria-label="Decrease quantity"><Minus size={14} /></button>
                          <input type="number" min="1" value={line.quantity} onChange={(event) => updateLineQuantity(line.id, event.target.value)} />
                          <button type="button" onClick={() => updateLineQuantity(line.id, line.quantity + 1)} aria-label="Increase quantity"><Plus size={14} /></button>
                        </div>
                        <button type="button" className="cart-line__remove" onClick={() => removeLine(line.id)} aria-label={`Remove ${line.name}`}><Trash2 size={16} /></button>
                      </div>
                    </article>
                  ))}
                </section>
              )) : (
                <div className="cart-empty">
                  <span>0</span>
                  <h3>Your cart is empty</h3>
                  <p>Add a favourite or create an event before checkout.</p>
                </div>
              )}
            </div>
            {totals.groups.length > 0 && (
              <footer className="cart-drawer__footer">
                <div><span>Bulk discounts included</span><strong>Estimated Total</strong></div>
                <strong className="cart-drawer__grand-total">{formatNaira(totals.grandTotal)}</strong>
                <button type="button" className="button button--yellow" onClick={() => setCheckoutMode(true)}>Continue to Checkout</button>
              </footer>
            )}
          </>
        )}
      </aside>
    </div>
  )
}
