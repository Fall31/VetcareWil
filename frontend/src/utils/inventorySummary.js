export function summarizeInventory(items) {
  return {
    total: items.length,
    lowStock: items.filter((item) => (
      (item.stock_actual ?? 0) <= (item.stock_minimo ?? 0)
    )).length,
  }
}
