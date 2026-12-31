// A place is what the published tables say, plus what people from there told us.
// Where the two differ, people win.

export function mergePlace (code, table, told) {
  const place = { code, ...table, told: Boolean(told), by: told?.by ?? [], locals: told?.locals ?? [] }
  if (!told) return place
  for (const part of ['names', 'addresses', 'phones', 'dates', 'other', 'written', 'region']) if (told[part]) place[part] = told[part]
  if (told.postcode === null) {
    delete place.postcode
    place.noPostcode = true
  } else if (told.postcode) {
    if (table.postcode && told.postcode.pattern && told.postcode.pattern !== table.postcode.pattern) place.tableSaid = table.postcode
    place.postcode = { ...table.postcode, ...told.postcode }
  }
  if (told.region?.needed === false) {
    place.address = { ...place.address, needed: place.address.needed.filter((token) => token !== 'address-level1') }
  }
  return place
}

const DAY = new Date(Date.UTC(2026, 11, 31, 13, 45))

/** How the standard tables in browsers and phones write things in this place. */
export function computerWrites (place) {
  const make = (options) => new Intl.DateTimeFormat(place.locale, { timeZone: 'UTC', ...options }).format(DAY).replace(/[\u200e\u200f]/g, '')
  return {
    date: make({ year: 'numeric', month: '2-digit', day: '2-digit' }),
    longDate: make({ dateStyle: 'long' }),
    time: make({ timeStyle: 'short' }),
    number: new Intl.NumberFormat(place.locale).format(1234567.89)
  }
}

export const postcodeFits = (place, code) => !place.postcode?.pattern || new RegExp(`^(?:${place.postcode.pattern})$`).test(code)
