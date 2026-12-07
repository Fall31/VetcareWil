export function formatDateForDatabase(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function getFutureReservationSlots(rows, reservationDate, now = new Date()) {
  const today = formatDateForDatabase(now)
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`

  return (rows || [])
    .map((row) => String(row?.hora_reserva || '').slice(0, 5))
    .filter((slot) => slot && (reservationDate !== today || slot > currentTime))
}
