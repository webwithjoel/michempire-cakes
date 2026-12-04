import { ImagePlus, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useCart } from '../../context/useCart.js'
import { useEvents } from '../../context/useEvents.js'
import { content } from '../../data/content.js'
import { formatDate, getMinimumNeededDate, isEventDateValid } from '../../utils/dates.js'
import { formatNaira } from '../../utils/format.js'
import { fileToThumbnail } from '../../utils/image.js'
import { bulkPercent, calcLineTotal } from '../../utils/pricing.js'
import OrderingFor from './OrderingFor.jsx'

function ChoiceChips({ label, choices, value, onChange, prices = {} }) {
  return (
    <fieldset className="modal-field">
      <legend>{label}</legend>
      <div className="choice-chips">
        {choices.map((choice) => (
          <button
            type="button"
            key={String(choice)}
            className={value === choice ? 'is-active' : ''}
            onClick={() => onChange(choice)}
            aria-pressed={value === choice}
          >
            <span>{choice}</span>
            {prices[choice] !== undefined && (
              <small>{prices[choice] ? `+${formatNaira(prices[choice])}` : '₦0'}</small>
            )}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

function TextField({ label, hint, value, onChange, type = 'text', maxLength }) {
  return (
    <label className="text-field">
      <span>{label}</span>
      {type === 'textarea' ? (
        <textarea maxLength={maxLength} value={value ?? ''} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <input type={type} maxLength={maxLength} value={value ?? ''} onChange={(event) => onChange(event.target.value)} />
      )}
      {hint && <small>{hint}</small>}
    </label>
  )
}

function AddonToggle({ name, selected, price, onToggle }) {
  return (
    <button type="button" className={`addon-toggle${selected ? ' is-active' : ''}`} onClick={onToggle} aria-pressed={selected}>
      <span>{name}</span>
      <strong>{formatNaira(price)}</strong>
    </button>
  )
}

function MultiChoice({ label, choices, selected, max, onToggle }) {
  return (
    <fieldset className="modal-field">
      <legend>{label}</legend>
      <small className="field-hint">{content.customize.selectionHint} {max}</small>
      <div className="choice-chips">
        {choices.map((choice) => (
          <button type="button" key={choice} className={selected.includes(choice) ? 'is-active' : ''} onClick={() => onToggle(choice)} aria-pressed={selected.includes(choice)}>
            {choice}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

function Stepper({ label, value, max, price, onChange }) {
  return (
    <div className="modal-stepper">
      <div><span>{label}</span><strong>{formatNaira(price)} each</strong></div>
      <div className="quantity-input">
        <button type="button" onClick={() => onChange(Math.max(0, value - 1))}>−</button>
        <input type="number" min="0" max={max} value={value} onChange={(event) => onChange(Math.min(max, Math.max(0, Number(event.target.value) || 0)))} />
        <button type="button" onClick={() => onChange(Math.min(max, value + 1))}>+</button>
      </div>
    </div>
  )
}

function QuantityField({ quantity, onChange, presets = [] }) {
  return (
    <fieldset className="modal-field">
      <legend>{content.customize.quantity}</legend>
      {presets.length > 0 && (
        <div className="preset-chips">
          {presets.map((preset) => (
            <button type="button" key={preset} className={Number(quantity) === preset ? 'is-active' : ''} onClick={() => onChange(preset)}>{preset}</button>
          ))}
        </div>
      )}
      <div className="quantity-input quantity-input--wide">
        <button type="button" onClick={() => onChange(Math.max(1, quantity - 1))}>−</button>
        <input type="number" min="1" value={quantity} onChange={(event) => onChange(Math.max(1, Number(event.target.value) || 1))} />
        <button type="button" onClick={() => onChange(quantity + 1)}>+</button>
      </div>
    </fieldset>
  )
}

function ReviewSummary({ selections, regularDate, regularTime }) {
  const entries = Object.entries(selections).filter(([key, value]) => key !== 'quantity' && value !== '' && value !== null && value !== undefined && !(Array.isArray(value) && !value.length) && !(typeof value === 'object' && !Object.keys(value).length))
  return (
    <>
      <dl className="review-summary">
        {regularDate && <div><dt>{content.customize.neededBy}</dt><dd>{formatDate(regularDate)}{regularTime ? ` at ${regularTime}` : ''}</dd></div>}
        {entries.map(([key, value]) => (
          <div key={key}>
            <dt>{key.replace(/([A-Z])/g, ' $1').replace(/^./, (letter) => letter.toUpperCase())}</dt>
            <dd>{Array.isArray(value) ? value.join(', ') : typeof value === 'object' ? Object.entries(value).map(([name, amount]) => `${name}: ${amount}`).join(', ') : String(value)}</dd>
          </div>
        ))}
      </dl>
    </>
  )
}

function initialSelections(product) {
  const customization = product?.customization ?? {}
  const selections = { quantity: 1, ...(customization.defaults ?? {}) }
  if (product?.price_model === 'cake') selections.addons = { ...(customization.presetAddons ?? {}) }
  if (product?.slug === 'chinchin') selections.goldRibbon = false
  if (product?.slug === 'chinchin') selections.customEventLabel = false
  if (product?.slug === 'doughnuts') selections.coating = 'Sugar-glazed'
  if (product?.slug === 'cupcakes') {
    selections.flavour = 'Vanilla'
    selections.decorated = false
  }
  if (product?.slug === 'cake-parfait') selections.extraToppings = false
  if (product?.slug === 'small-chops-platter') selections.items = []
  if (product?.price_model === 'tray') selections.smallChops = []
  return selections
}

export default function CustomizeModal({ product, isOpen, onClose }) {
  const dialogRef = useRef(null)
  const { addLine } = useCart()
  const { activeEvent, savedEvents, createEvent } = useEvents()
  const [selections, setSelections] = useState({})
  const [orderMode, setOrderMode] = useState('regular')
  const [savedEventId, setSavedEventId] = useState('')
  const [newEvent, setNewEvent] = useState({ name: '', date: '' })
  const [regularDate, setRegularDate] = useState('')
  const [regularTime, setRegularTime] = useState('')
  const [reviewStep, setReviewStep] = useState(false)
  const [error, setError] = useState('')

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (!isOpen || !product) return
    setSelections(initialSelections(product))
    setOrderMode(activeEvent ? 'saved' : 'regular')
    setSavedEventId(activeEvent?.id ?? '')
    setNewEvent({ name: '', date: '' })
    setRegularDate('')
    setRegularTime('')
    setReviewStep(false)
    setError('')
  }, [activeEvent, isOpen, product])
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (!isOpen) return undefined
    const previousFocus = document.activeElement
    function onKeyDown(event) {
      if (event.key === 'Escape') onClose()
      if (event.key === 'Tab') {
        const focusable = dialogRef.current?.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])')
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
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      if (previousFocus instanceof HTMLElement) previousFocus.focus()
    }
  }, [isOpen, onClose])

  if (!isOpen || !product) return null

  const customization = product.customization ?? {}
  const quantity = Number(selections.quantity) || 1
  const lineTotal = calcLineTotal(product, selections, quantity)
  const discount = bulkPercent(product, quantity)
  const chosenSavedEvent = savedEvents.find((event) => event.id === savedEventId) ?? activeEvent

  function update(key, value) {
    setSelections((current) => ({ ...current, [key]: value }))
  }

  function updateAddon(name, value) {
    setSelections((current) => ({ ...current, addons: { ...(current.addons ?? {}), [name]: value } }))
  }

  function toggleList(key, value, max) {
    setSelections((current) => {
      const values = current[key] ?? []
      if (values.includes(value)) return { ...current, [key]: values.filter((item) => item !== value) }
      if (values.length >= max) return current
      return { ...current, [key]: [...values, value] }
    })
  }

  async function handlePhoto(event) {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      update('inspirationPhoto', await fileToThumbnail(file))
    } catch (photoError) {
      console.error('Unable to prepare inspiration photo.', photoError)
      setError(content.customize.requiredField)
    }
  }

  function validateAndReview() {
    setError('')
    const leadDate = getMinimumNeededDate(product.lead_time_hours)

    if (orderMode === 'saved') {
      if (!chosenSavedEvent) {
        setError(content.customize.noSavedEvents)
        return
      }
      if (chosenSavedEvent.date < leadDate) {
        setError(content.customize.eventDateWarning)
        return
      }
    }

    if (orderMode === 'new') {
      if (!newEvent.name.trim() || newEvent.name.length > 40 || !newEvent.date) {
        setError(content.customize.requiredField)
        return
      }
      if (!isEventDateValid(newEvent.date) || newEvent.date < leadDate) {
        setError(content.customize.eventDateWarning)
        return
      }
    }

    if (orderMode === 'regular') {
      if (!regularDate) {
        setError(content.customize.requiredField)
        return
      }
      if (regularDate < leadDate) {
        setError(content.customize.regularDateWarning)
        return
      }
    }
    setReviewStep(true)
  }

  function addToCart() {
    let event = orderMode === 'saved' ? chosenSavedEvent : null
    if (orderMode === 'new') {
      try {
        event = createEvent({ name: newEvent.name, date: newEvent.date })
      } catch (createError) {
        console.error('Unable to create event.', createError)
        setError(content.customize.requiredField)
        return
      }
    }
    addLine({
      productId: product.id,
      productSlug: product.slug,
      name: product.name,
      quantity,
      selections,
      lineTotal,
      groupId: event?.id ?? 'personal',
      event,
      neededDate: orderMode === 'regular' ? regularDate : event?.date ?? null,
      neededTime: orderMode === 'regular' ? regularTime : null,
    })
    onClose()
  }

  return (
    <div className="customize-backdrop" onMouseDown={onClose}>
      <section ref={dialogRef} className="customize-modal" role="dialog" aria-modal="true" aria-labelledby="customize-title" onMouseDown={(event) => event.stopPropagation()}>
        <header className="customize-modal__header">
          {reviewStep ? (
            <button type="button" className="customize-modal__back" onClick={() => setReviewStep(false)}>← Back</button>
          ) : (
            <span className="customize-modal__eyebrow">{content.customize.eyebrow}</span>
          )}
          <button type="button" className="customize-modal__close" onClick={onClose} aria-label={content.customize.close}><X size={21} /></button>
          <h2 id="customize-title">{reviewStep ? content.customize.finalReviewTitle : product.name}</h2>
        </header>

        <div className="customize-modal__scroll">
          {!reviewStep ? (
            <>
              <OrderingFor
                mode={orderMode}
                onModeChange={setOrderMode}
                savedEventId={savedEventId}
                onSavedEventChange={setSavedEventId}
                newEvent={newEvent}
                onNewEventChange={setNewEvent}
              />

              {orderMode === 'regular' && (
                <fieldset className="modal-field">
                  <legend>{content.customize.regularOrder}</legend>
                  <div className="regular-date-grid">
                    <label><span>{content.customize.neededBy}</span><input type="date" min={getMinimumNeededDate(product.lead_time_hours)} value={regularDate} onChange={(event) => setRegularDate(event.target.value)} /></label>
                    <label><span>{content.customize.neededAt}</span><input type="time" value={regularTime} onChange={(event) => setRegularTime(event.target.value)} /></label>
                  </div>
                </fieldset>
              )}

              {product.price_model === 'cake' && (
                <>
                  <ChoiceChips label={content.customize.size} choices={Object.keys(customization.cakeTable ?? {})} value={selections.size} onChange={(value) => update('size', value)} prices={Object.fromEntries(Object.entries(customization.cakeTable ?? {}).map(([name, table]) => [name, table[selections.layers ?? 1] ?? 0]))} />
                  <ChoiceChips label={content.customize.layers} choices={[1, 2, 3].filter((layers) => customization.cakeTable?.[selections.size]?.[layers])} value={selections.layers} onChange={(value) => update('layers', value)} />
                  <ChoiceChips label={content.customize.flavour} choices={Object.keys(customization.flavours ?? {})} value={selections.flavour} onChange={(value) => update('flavour', value)} prices={Object.fromEntries(Object.entries(customization.flavours ?? {}).map(([name, config]) => [name, config.price]))} />
                  {selections.flavour === 'Mixed flavours' && (
                    <TextField label={content.customize.flavourNote} hint={content.customize.flavourNoteHint} value={selections.flavourNote} onChange={(value) => update('flavourNote', value)} />
                  )}
                  {selections.flavour === 'Mixed flavours' && <img className="choice-image" src="/images/cake-slice-layers.jpg" alt="Chocolate and red velvet cake layers" />}
                  <ChoiceChips label={content.customize.finish} choices={['Buttercream', 'Fondant']} value={selections.finish} onChange={(value) => update('finish', value)} />
                  <fieldset className="modal-field">
                    <legend>{content.customize.addons}</legend>
                    {Object.entries(customization.addons ?? {}).map(([name, config]) => (
                      <AddonToggle key={name} name={name} selected={Boolean(selections.addons?.[name])} price={config.price} onToggle={() => updateAddon(name, selections.addons?.[name] ? 0 : 1)} />
                    ))}
                  </fieldset>
                  <TextField label={content.customize.messageAge} hint={content.customize.messageHint} value={selections.message} onChange={(value) => update('message', value)} maxLength={40} />
                  <TextField label={content.customize.colourTheme} hint={content.customize.colourHint} value={selections.colourTheme} onChange={(value) => update('colourTheme', value)} />
                  <TextField label={content.customize.note} value={selections.note} onChange={(value) => update('note', value)} type="textarea" maxLength={300} />
                  <label className="photo-field">
                    <span>{content.customize.inspirationPhoto}</span>
                    {selections.inspirationPhoto ? <img src={selections.inspirationPhoto} alt="Inspiration photo thumbnail" /> : <span className="photo-placeholder"><ImagePlus size={22} /> Upload</span>}
                    <input type="file" accept="image/*" onChange={handlePhoto} />
                    <small>{content.customize.photoHint}</small>
                  </label>
                </>
              )}

              {product.price_model === 'wedding' && (
                <>
                  <ChoiceChips label={content.customize.tier} choices={Object.keys(customization.tiers ?? {})} value={selections.tier} onChange={(value) => update('tier', value)} prices={Object.fromEntries(Object.entries(customization.tiers ?? {}).map(([name, config]) => [name, config.price]))} />
                  <fieldset className="modal-field">
                    <legend>{content.customize.tierFlavours}</legend>
                    {Array.from({ length: selections.tier?.includes('3-tier') ? 3 : 2 }, (_, index) => {
                      const tier = String(index + 1)
                      return (
                        <label className="text-field" key={tier}>
                          <span>Tier {tier}</span>
                          <select value={selections.tierFlavours?.[tier] ?? 'Vanilla'} onChange={(event) => update('tierFlavours', { ...(selections.tierFlavours ?? {}), [tier]: event.target.value })}>
                            {['Vanilla', 'Chocolate', 'Red velvet'].map((flavour) => <option key={flavour}>{flavour}</option>)}
                          </select>
                        </label>
                      )
                    })}
                  </fieldset>
                  {Object.entries(customization.addons ?? {}).map(([name, config]) => (
                    <AddonToggle key={name} name={name} selected={Boolean(selections.addons?.[name])} price={config.price} onToggle={() => updateAddon(name, selections.addons?.[name] ? 0 : 1)} />
                  ))}
                  <TextField label={content.customize.weddingDate} type="date" value={selections.weddingDate} onChange={(value) => update('weddingDate', value)} />
                  <TextField label={content.customize.addressEventVenue} value={selections.venue} onChange={(value) => update('venue', value)} />
                  <TextField label={content.customize.colours} value={selections.colours} onChange={(value) => update('colours', value)} />
                  <TextField label={content.customize.note} type="textarea" value={selections.note} onChange={(value) => update('note', value)} />
                </>
              )}

              {product.price_model === 'tray' && (
                <>
                  <ChoiceChips label={content.customize.size} choices={Object.keys(customization.sizes ?? {})} value={selections.size} onChange={(value) => { update('size', value); update('smallChops', []) }} prices={Object.fromEntries(Object.entries(customization.sizes ?? {}).map(([name, config]) => [name, config.price]))} />
                  <ChoiceChips label={content.customize.rice} choices={customization.riceChoices ?? []} value={selections.rice} onChange={(value) => update('rice', value)} />
                  <MultiChoice label={content.customize.smallChops} choices={customization.smallChopsChoices ?? []} selected={selections.smallChops ?? []} max={customization.smallChopsMax?.[selections.size] ?? 3} onToggle={(value) => toggleList('smallChops', value, customization.smallChopsMax?.[selections.size] ?? 3)} />
                  {Object.entries(customization.addons ?? {}).map(([name, config]) => (
                    name === 'Extra peppered chicken'
                      ? <Stepper key={name} label={name} value={selections[name] ?? 0} max={config.max} price={config.price} onChange={(value) => update(name, value)} />
                      : <Stepper key={name} label={name} value={selections[name] ?? 0} max={config.max} price={config.price} onChange={(value) => update(name, value)} />
                  ))}
                  <TextField label={content.customize.deliveryNote} type="textarea" value={selections.deliveryNote} onChange={(value) => update('deliveryNote', value)} />
                  <TextField label={content.customize.note} type="textarea" value={selections.note} onChange={(value) => update('note', value)} />
                </>
              )}

              {product.slug === 'small-chops-platter' && (
                <>
                  <ChoiceChips label={content.customize.size} choices={Object.keys(customization.sizes ?? {})} value={selections.size} onChange={(value) => { update('size', value); update('items', []) }} prices={Object.fromEntries(Object.entries(customization.sizes ?? {}).map(([name, config]) => [name, config.price]))} />
                  {customization.sizes?.[selections.size]?.image && <img className="choice-image" src={customization.sizes[selections.size].image} alt={selections.size} />}
                  <MultiChoice label={content.customize.smallChops} choices={customization.itemChoices ?? []} selected={selections.items ?? []} max={customization.itemMax?.[selections.size] ?? 3} onToggle={(value) => toggleList('items', value, customization.itemMax?.[selections.size] ?? 3)} />
                  <Stepper label="Pepper sauce dip pots" value={selections.pepperSauceDipPots ?? 0} max={4} price={customization.addons?.['Pepper sauce dip pot']?.price ?? 1000} onChange={(value) => update('pepperSauceDipPots', value)} />
                </>
              )}

              {product.slug === 'chinchin' && (
                <>
                  <ChoiceChips label={content.customize.size} choices={Object.keys(customization.sizes ?? {})} value={selections.size} onChange={(value) => update('size', value)} prices={Object.fromEntries(Object.entries(customization.sizes ?? {}).map(([name, config]) => [name, config.price]))} />
                  <img className="choice-image" src="/images/chinchin-gold-ribbon.jpg" alt="Chinchin gift pack" />
                  <AddonToggle name="Gold ribbon gift pack" selected={selections.goldRibbon} price={customization.addons?.['Gold ribbon gift pack']?.price ?? 1000} onToggle={() => update('goldRibbon', !selections.goldRibbon)} />
                  <AddonToggle name="Custom event label" selected={selections.customEventLabel} price={customization.addons?.['Custom event label']?.price ?? 150} onToggle={() => update('customEventLabel', !selections.customEventLabel)} />
                  <QuantityField quantity={quantity} onChange={(value) => update('quantity', value)} />
                </>
              )}

              {product.slug === 'doughnuts' && (
                <>
                  <ChoiceChips label={content.customize.size} choices={Object.keys(customization.sizes ?? {})} value={selections.size} onChange={(value) => update('size', value)} prices={Object.fromEntries(Object.entries(customization.sizes ?? {}).map(([name, config]) => [name, config.price]))} />
                  <ChoiceChips label={content.customize.coating} choices={['Sugar-glazed', 'Chocolate-glazed']} value={selections.coating} onChange={(value) => update('coating', value)} />
                  <QuantityField quantity={quantity} onChange={(value) => update('quantity', value)} />
                </>
              )}

              {product.slug === 'cupcakes' && (
                <>
                  <QuantityField quantity={quantity} onChange={(value) => update('quantity', value)} presets={[6, 12, 24, 50]} />
                  <ChoiceChips label={content.customize.flavour} choices={['Vanilla', 'Chocolate']} value={selections.flavour} onChange={(value) => update('flavour', value)} />
                  <AddonToggle name="Sprinkles or themed cases" selected={selections.decorated} price={50} onToggle={() => update('decorated', !selections.decorated)} />
                </>
              )}

              {product.slug === 'cake-parfait' && (
                <>
                  <ChoiceChips label={content.customize.size} choices={Object.keys(customization.sizes ?? {})} value={selections.size} onChange={(value) => update('size', value)} prices={Object.fromEntries(Object.entries(customization.sizes ?? {}).map(([name, config]) => [name, config.price]))} />
                  <QuantityField quantity={quantity} onChange={(value) => update('quantity', value)} presets={[3, 6, 12, 24]} />
                  <ChoiceChips label={content.customize.flavour} choices={Object.keys(customization.flavours ?? {})} value={selections.flavour} onChange={(value) => update('flavour', value)} prices={Object.fromEntries(Object.entries(customization.flavours ?? {}).map(([name, config]) => [name, config.price]))} />
                  <AddonToggle name="Extra toppings" selected={selections.extraToppings} price={500} onToggle={() => update('extraToppings', !selections.extraToppings)} />
                </>
              )}

              {product.slug === 'instant-puffpuff-mix' && (
                <>
                  <p className="product-description-field">{customization.description}</p>
                  <QuantityField quantity={quantity} onChange={(value) => update('quantity', value)} presets={[1, 2, 4, 6, 12]} />
                </>
              )}

              {error && <p className="modal-error" role="alert">{error}</p>}
            </>
          ) : (
            <div className="modal-review">
              <div className="modal-review__group">
                <span>{content.customize.reviewOrderGroup}</span>
                <strong>
                  {orderMode === 'regular'
                    ? content.customize.personalOrder
                    : orderMode === 'saved'
                      ? chosenSavedEvent ? `${chosenSavedEvent.name} · ${formatDate(chosenSavedEvent.date)}` : content.customize.savedEvent
                      : newEvent.name ? `${newEvent.name} · ${formatDate(newEvent.date)}` : content.customize.newEvent}
                </strong>
              </div>
              <h3>{content.customize.reviewChoices}</h3>
              <ReviewSummary selections={selections} regularDate={regularDate} regularTime={regularTime} />
            </div>
          )}
        </div>

        <footer className="customize-modal__footer">
          <div className="customize-modal__total">
            <span>{content.customize.estimatedTotal}</span>
            <strong>{formatNaira(lineTotal)}</strong>
            {discount > 0 && <small>{discount}% {content.customize.bulkDiscount}</small>}
          </div>
          <div className="customize-modal__quantity">
            <span>{content.customize.quantity}</span>
            <div className="quantity-input">
              <button type="button" onClick={() => update('quantity', Math.max(1, quantity - 1))} aria-label={content.customize.decreaseQuantity}>−</button>
              <input type="number" min="1" value={quantity} onChange={(event) => update('quantity', Math.max(1, Number(event.target.value) || 1))} />
              <button type="button" onClick={() => update('quantity', quantity + 1)} aria-label={content.customize.increaseQuantity}>+</button>
            </div>
          </div>
          {reviewStep ? (
            <button type="button" className="button button--yellow customize-modal__add" onClick={addToCart}>{content.customize.addToCart}</button>
          ) : (
            <button type="button" className="button button--yellow customize-modal__add" onClick={validateAndReview}>{content.customize.reviewButton}</button>
          )}
        </footer>
      </section>
    </div>
  )
}
