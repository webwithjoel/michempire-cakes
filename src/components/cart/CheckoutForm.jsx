import { useState } from 'react'
import { content } from '../../data/content.js'

export default function CheckoutForm({ onSubmit, onBack }) {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    fulfilment: 'Pickup',
    address: '',
    note: '',
  })
  const [error, setError] = useState('')

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function submit(event) {
    event.preventDefault()
    if (!form.name.trim() || !form.phone.trim()) {
      setError(content.cart.checkout.requiredNamePhone)
      return
    }
    if (form.fulfilment === 'Delivery' && !form.address.trim()) {
      setError(content.cart.checkout.requiredAddress)
      return
    }
    setError('')
    onSubmit(form)
  }

  return (
    <form className="checkout-form" onSubmit={submit} noValidate>
      <div className="checkout-form__heading">
        <button type="button" onClick={onBack}>{content.cart.checkout.back}</button>
        <h3>{content.cart.checkout.title}</h3>
      </div>
      <label>
        <span>{content.cart.checkout.name}</span>
        <input type="text" value={form.name} onChange={(event) => update('name', event.target.value)} required />
      </label>
      <label>
        <span>{content.cart.checkout.phone}</span>
        <input type="tel" value={form.phone} onChange={(event) => update('phone', event.target.value)} required />
      </label>
      <fieldset>
        <legend>{content.cart.checkout.fulfilment}</legend>
        <div className="checkout-form__fulfilment">
          {[content.cart.checkout.pickup, content.cart.checkout.delivery].map((option) => (
            <button
              type="button"
              key={option}
              className={form.fulfilment === option ? 'is-active' : ''}
              onClick={() => update('fulfilment', option)}
              aria-pressed={form.fulfilment === option}
            >
              {option}
            </button>
          ))}
        </div>
      </fieldset>
      {form.fulfilment === 'Delivery' && (
        <label>
          <span>{content.cart.checkout.address}</span>
          <textarea value={form.address} onChange={(event) => update('address', event.target.value)} required />
        </label>
      )}
      <label>
        <span>{content.cart.checkout.note}</span>
        <textarea value={form.note} onChange={(event) => update('note', event.target.value)} />
      </label>
      {error && <p className="checkout-form__error" role="alert">{error}</p>}
      <p className="checkout-form__delivery">{content.cart.checkout.deliveryFee}</p>
      <button type="submit" className="button button--whatsapp">{content.cart.checkout.send}</button>
    </form>
  )
}
