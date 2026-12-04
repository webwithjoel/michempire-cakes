const roundCurrency = (amount) => Math.round(Number(amount) || 0)

export function cakeBase(size, layers, customization = {}) {
  const cakeTable = customization.cakeTable
  if (cakeTable?.[size]?.[layers] !== undefined) {
    return Number(cakeTable[size][layers])
  }
  return 0
}

export function bulkPercent(product, qty) {
  const rules = product?.bulk_rules ?? []
  if (!rules.length) return 0

  const quantity = Number(qty) || 0
  const matching = rules
    .filter((rule) => quantity >= Number(rule.min))
    .sort((a, b) => Number(b.min) - Number(a.min))
  return matching.length ? Number(matching[0].pct) : 0
}

function addQtyCost(selections, addonKey, addonConfig, key = addonKey) {
  const quantity = Number(selections?.[key] ?? selections?.[addonKey] ?? 0)
  if (!quantity) return 0
  const price = Number(addonConfig?.[addonKey]?.price ?? addonConfig?.[addonKey] ?? 0)
  return quantity * price
}

export function calcLineSubtotal(product, selections = {}) {
  const customization = product?.customization ?? {}
  const qty = Number(selections.quantity ?? 1) || 1

  if (product.price_model === 'cake') {
    const size = selections.size ?? customization.defaults?.size
    const layers = Number(selections.layers ?? customization.defaults?.layers)
    const base = cakeBase(size, layers, customization)
    let subtotal = base
    const flavour = selections.flavour ?? customization.defaults?.flavour
    const flavourPrice = Number(customization.flavours?.[flavour]?.price ?? 0)

    subtotal += flavourPrice
    if ((selections.finish ?? customization.defaults?.finish) === 'Fondant') {
      subtotal += roundCurrency(base * Number(customization.fondantPercent ?? 0.25))
    }

    let addons = 0
    for (const [name, quantity] of Object.entries(selections.addons ?? {})) {
      if (!Number(quantity)) continue
      addons += Number(quantity) * Number(customization.addons?.[name]?.price ?? 0)
    }
    return roundCurrency(subtotal + addons)
  }

  if (product.price_model === 'wedding') {
    let subtotal = Number(customization.tiers?.[selections.tier]?.price ?? 0)
    const tierFlavours = selections.tierFlavours ?? {}
    subtotal += Object.values(tierFlavours).reduce(
      (sum, flavour) => sum + (flavour === 'Red velvet' ? Number(customization.redVelvetPerTier ?? 0) : 0),
      0,
    )
    for (const [name, quantity] of Object.entries(selections.addons ?? {})) {
      if (!Number(quantity)) continue
      subtotal += Number(quantity) * Number(customization.addons?.[name]?.price ?? 0)
    }
    return roundCurrency(subtotal)
  }

  if (product.price_model === 'tray') {
    let subtotal = Number(customization.sizes?.[selections.size]?.price ?? 0)
    subtotal += addQtyCost(selections, 'Extra peppered chicken', customization.addons)
    subtotal += addQtyCost(selections, 'Mini celebration cake', customization.addons)
    subtotal += addQtyCost(selections, 'Chocolates pack', customization.addons)
    subtotal += addQtyCost(selections, 'Juice carton', customization.addons)
    subtotal += addQtyCost(selections, 'Sparkling drink', customization.addons)
    return roundCurrency(subtotal)
  }

  if (product.price_model === 'tiered') {
    if (product.slug === 'small-chops-platter') {
      let subtotal = Number(customization.sizes?.[selections.size]?.price ?? 0)
      const dipQuantity = Number(selections['Pepper sauce dip pot'] ?? 0)
      subtotal += dipQuantity * Number(customization.addons?.['Pepper sauce dip pot']?.price ?? 0)
      return roundCurrency(subtotal)
    }

    if (product.slug === 'chinchin') {
      const size = selections.size ?? customization.defaults?.size
      let subtotal = qty * Number(customization.sizes?.[size]?.price ?? 0)
      if (selections.goldRibbon) {
        subtotal += qty * Number(customization.addons?.['Gold ribbon gift pack']?.price ?? 0)
      }
      if (selections.customEventLabel) {
        subtotal += qty * Number(customization.addons?.['Custom event label']?.price ?? 0)
      }
      return roundCurrency(subtotal)
    }

    if (product.slug === 'doughnuts') {
      let subtotal = qty * Number(customization.sizes?.[selections.size]?.price ?? 0)
      if (selections.coating === 'Chocolate-glazed') {
        subtotal += qty * Number(customization.addons?.['Chocolate-glazed']?.price ?? 0)
      }
      return roundCurrency(subtotal)
    }

    if (product.slug === 'cake-parfait') {
      let subtotal = qty * Number(customization.sizes?.[selections.size]?.price ?? 0)
      if (selections.flavour === 'Red velvet') {
        subtotal += qty * Number(customization.flavours?.['Red velvet']?.price ?? 0)
      }
      if (selections.extraToppings) {
        subtotal += qty * Number(customization.addons?.['Extra toppings']?.price ?? 0)
      }
      return roundCurrency(subtotal)
    }
  }

  if (product.price_model === 'unit') {
    if (product.slug === 'instant-puffpuff-mix') {
      return roundCurrency(qty * Number(customization.unitPrice ?? product.base_price))
    }

    if (product.slug === 'cupcakes') {
      let subtotal = qty * Number(customization.unitPrice ?? product.base_price)
      if (selections.flavour === 'Chocolate') {
        subtotal += qty * Number(customization.flavourAddons?.Chocolate ?? 0)
      }
      if (selections.decorated) {
        subtotal += qty * Number(customization.addonPerUnit ?? 0)
      }
      return roundCurrency(subtotal)
    }
  }

  return roundCurrency(qty * Number(product.base_price))
}

export function calcLineTotal(product, selections = {}, qty = selections.quantity ?? 1) {
  const quantity = Number(qty) || 1
  const normalizedSelections = { ...selections, quantity }
  const subtotal = calcLineSubtotal(product, normalizedSelections)
  const percent = bulkPercent(product, quantity)
  const discount = roundCurrency(subtotal * percent / 100)
  return roundCurrency(subtotal - discount)
}

export function groupTotals(cart = []) {
  const groups = new Map()
  let grandTotal = 0

  for (const line of cart) {
    const groupId = line.groupId ?? 'personal'
    const lineTotal = roundCurrency(line.lineTotal ?? 0)
    const current = groups.get(groupId) ?? {
      groupId,
      event: line.event ?? null,
      subtotal: 0,
      lines: [],
    }
    current.subtotal += lineTotal
    current.lines.push(line)
    groups.set(groupId, current)
    grandTotal += lineTotal
  }

  return {
    groups: Array.from(groups.values()),
    grandTotal: roundCurrency(grandTotal),
  }
}
