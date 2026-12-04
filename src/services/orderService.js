export async function saveOrder(order) {
  if (import.meta.env.VITE_DATA_SOURCE !== 'supabase') return order

  try {
    const { getSupabase } = await import('../lib/supabase.js')
    const supabase = await getSupabase()
    if (!supabase) return order

    const { data, error } = await supabase
      .from('orders')
      .insert({
        customer_name: order.customerName,
        phone: order.phone,
        fulfilment: order.fulfilment,
        address: order.address,
        note: order.note,
        estimated_total: order.estimatedTotal,
        status: 'new',
      })
      .select('id')
      .single()

    if (error || !data?.id) return order

    await supabase.from('order_items').insert(
      order.lines.map((line) => ({
        order_id: data.id,
        product_slug: line.productSlug,
        product_name: line.name,
        qty: line.quantity,
        selections: line.selections,
        line_total: line.lineTotal,
        group_label: line.event?.name ?? 'Personal Orders',
        event_date: line.event?.date ?? null,
      })),
    )
  } catch (error) {
    console.error('Unable to save order to Supabase.', error)
  }
  return order
}
