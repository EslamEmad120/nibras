export function trackGA(eventName, params = {}) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') {
    return
  }

  window.gtag('event', eventName, params)
}

export function getGAItems(items = []) {
  return items.map((item) => ({
    item_id: String(item.id),
    item_name: item.arabicName || item.name || 'منتج',
    item_category: item.collection || 'men',
    item_variant: [
      item.fabricName,
      item.color,
      item.size,
    ].filter(Boolean).join(' / '),
    price: Number(item.price || 0),
    quantity: Number(item.quantity || 1),
  }))
}
