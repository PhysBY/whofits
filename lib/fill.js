// What a person types into a field. Fields go by the names that browsers use for
// autofill: https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#autofill

const digits = (text) => text.replace(/[^\d]/g, '')

/**
 * Every honest way this person can fill in a field, the most natural one first.
 * undefined: we can't tell. []: they have nothing to put there.
 */
export function ways (person, token) {
  const { parts = {}, address = {}, phone, born } = person
  const one = (text) => text ? [text] : []
  switch (token) {
    case 'name': return [person.latin || person.name]
    case 'given-name': case 'additional-name': case 'family-name': case 'honorific-prefix': case 'honorific-suffix':
      return one(parts[token])
    case 'street-address': return one([1, 2, 3].map((n) => address['address-line' + n]).filter(Boolean).join('\n'))
    case 'address-line1': case 'address-line2': case 'address-line3':
    case 'address-level1': case 'address-level2': case 'address-level3': case 'address-level4':
      return one(address[token])
    case 'postal-code': {
      const code = address['postal-code']
      return code ? unique([code, code.replace(/[ -]/g, '')]) : []
    }
    case 'country': return [person.place.toUpperCase()]
    case 'country-name': return one(person.placeName)
    case 'tel': return phone ? unique([phone.written, phone.world, '+' + digits(phone.world), digits(phone.written)]) : []
    case 'tel-national': return phone ? unique([phone.written, digits(phone.written), national(phone)]) : []
    case 'tel-country-code': return phone ? unique([phone.world.split(' ')[0], phone.world.split(' ')[0].slice(1)]) : []
    case 'email': return [`${person.id.split('/')[1]}@example.com`]
    case 'bday': return one(born?.date)
    case 'bday-year': return one(born?.date.slice(0, 4))
    case 'bday-month': return born ? unique([String(Number(born.date.slice(5, 7))), born.date.slice(5, 7)]) : []
    case 'bday-day': return born ? unique([String(Number(born.date.slice(8, 10))), born.date.slice(8, 10)]) : []
    default: return undefined
  }
}

const national = (phone) => digits(phone.world.split(' ').slice(1).join(''))
const unique = (list) => [...new Set(list.filter(Boolean))]

/** The same person, for forms in their own language and script. */
export function atHome (person) {
  const own = person.own
  if (!own) return person
  const pick = (from, keys) => Object.fromEntries(keys.filter((key) => own[key]).map((key) => [key, own[key]]))
  return {
    ...person,
    latin: undefined,
    parts: { ...person.parts, ...pick(own, ['given-name', 'additional-name', 'family-name', 'honorific-prefix', 'honorific-suffix']) },
    address: { ...person.address, ...pick(own, Object.keys(own).filter((key) => key.startsWith('address-'))) }
  }
}

/** A person in the short words that the mistakes in mistakes/ use. */
export function who (person) {
  return {
    name: person.latin || person.name,
    given: person.parts['given-name'] || '',
    middle: person.parts['additional-name'] || '',
    family: person.parts['family-name'] || '',
    call: person.call,
    born: person.born,
    place: person.place,
    person
  }
}
