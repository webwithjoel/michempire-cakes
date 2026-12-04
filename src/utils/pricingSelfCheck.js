import { products } from '../data/products.js'
import { calcLineTotal, groupTotals } from './pricing.js'

export function runPricingSelfCheck() {
  const bySlug = (slug) => products.find((product) => product.slug === slug)
  const checks = [
    {
      name: 'Milestone Birthday Cake default',
      total: calcLineTotal(bySlug('milestone-birthday-cake'), {
        size: '8"',
        layers: 2,
        flavour: 'Vanilla',
        finish: 'Fondant',
        addons: { 'Acrylic or glitter topper': 1 },
      }),
      expected: 37500,
    },
    {
      name: 'Birthday Cake red velvet',
      total: calcLineTotal(bySlug('birthday-cake'), {
        size: '6"',
        layers: 1,
        flavour: 'Red velvet',
        finish: 'Buttercream',
        addons: {},
      }),
      expected: 12000,
    },
    {
      name: 'Bride-to-Be Cake default',
      total: calcLineTotal(bySlug('bride-to-be-cake'), {
        size: '8"',
        layers: 2,
        flavour: 'Vanilla',
        finish: 'Buttercream',
        addons: {
          'Acrylic or glitter topper': 1,
          'Gold, white or colour spheres': 1,
          'Pearl border': 1,
        },
      }),
      expected: 35500,
    },
    {
      name: 'Wedding cake with flowers',
      total: calcLineTotal(bySlug('wedding-cake'), {
        tier: '2-tier 6"+8"',
        tierFlavours: { 1: 'Vanilla', 2: 'Vanilla' },
        addons: { 'Mr & Mrs topper': 1, 'Cascading sugar flowers': 1 },
      }),
      expected: 120000,
    },
    {
      name: 'Family food tray',
      total: calcLineTotal(bySlug('food-tray'), {
        size: 'Family tray (5 to 6 people)',
        rice: 'Half and half',
        'Extra peppered chicken': 2,
        'Mini celebration cake': 1,
        'Juice carton': 6,
      }),
      expected: 53400,
    },
    {
      name: 'Small Chops Classic tray',
      total: calcLineTotal(bySlug('small-chops-platter'), {
        size: 'Classic tray',
        'Pepper sauce dip pot': 2,
      }),
      expected: 14000,
    },
    {
      name: 'Chinchin medium jar x12',
      total: calcLineTotal(bySlug('chinchin'), {
        size: 'Medium jar',
        goldRibbon: false,
        customEventLabel: true,
      }, 12),
      expected: 47310,
    },
    {
      name: 'Instant Puffpuff Mix x6',
      total: calcLineTotal(bySlug('instant-puffpuff-mix'), {}, 6),
      expected: 19950,
    },
  ]

  const failures = checks.filter((check) => check.total !== check.expected)
  checks.forEach((check) => {
    console.log(
      `[pricing self-check] ${check.name}: ₦${check.total.toLocaleString('en-NG')} ${
        check.total === check.expected ? 'PASS' : `FAIL (expected ₦${check.expected.toLocaleString('en-NG')})`
      }`,
    )
  })

  const eventLines = [
    { lineTotal: checks[0].total },
    { lineTotal: checks[4].total },
    { lineTotal: checks[5].total },
  ]
  const eventTotal = groupTotals(eventLines).grandTotal
  const eventPass = eventTotal === 104900
  console.log(
    `[pricing self-check] Tolu's 40th event total: ₦${eventTotal.toLocaleString('en-NG')} ${
      eventPass ? 'PASS' : 'FAIL (expected ₦104,900)'
    }`,
  )

  if (failures.length || !eventPass) {
    console.error('[pricing self-check] Worked examples contain mismatches.', { failures, eventTotal })
  }

  return !failures.length && eventPass
}
