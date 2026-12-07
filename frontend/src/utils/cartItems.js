export function mapLocalCartItems(items) {
  return items.map((item) => ({
    ...item,
    id: item.id ?? item.id_producto,
    subtotal: item.precio * item.cantidad,
  }))
}

export function getCartTotal(items) {
  return items.reduce((sum, item) => (
    sum + (item.subtotal ?? item.precio * item.cantidad)
  ), 0)
}
