export const formatLocalTime = (unixSeconds, timezoneOffset) => {
  const date = new Date((unixSeconds + timezoneOffset) * 1000)
  const hours = String(date.getUTCHours()).padStart(2, "0")
  const minutes = String(date.getUTCMinutes()).padStart(2, "0")
  return `${hours}:${minutes}`
}

// Unix (secondi) → "6 ore fa" / "tra 2 ore"
export const getRelativeHours = (unixSeconds) => {
  const diffHours = Math.round((unixSeconds * 1000 - Date.now()) / 3600000)
  if (diffHours === 0) return "adesso"

  const absHours = Math.abs(diffHours)
  const word = absHours === 1 ? "ora" : "ore"
  return diffHours < 0 ? `${absHours} ${word} fa` : `tra ${absHours} ${word}`
}

export const formatShortDate = (unixSeconds, timezoneOffset) => {
  const date = new Date((unixSeconds + timezoneOffset) * 1000)
  const day = String(date.getUTCDate()).padStart(2, "0")
  const month = String(date.getUTCMonth() + 1).padStart(2, "0")
  return `${day}/${month}`}