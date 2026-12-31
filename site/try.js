import { people } from './data/people.js'
import { tryForm, broken } from './lib/try.js'

const SAMPLE = `<form>
  <label>First name
    <input name="first" autocomplete="given-name" required minlength="2">
  </label>
  <label>Last name
    <input name="last" autocomplete="family-name" required minlength="2">
  </label>
  <label>Address
    <input name="street" autocomplete="address-line1" required>
  </label>
  <label>ZIP code
    <input name="zip" autocomplete="postal-code" required pattern="[0-9]{5}">
  </label>
  <label>Phone
    <input name="phone" type="tel" maxlength="12">
  </label>
</form>`

const form = document.getElementById('form')
const home = document.getElementById('home')
const answer = document.getElementById('answer')
const fields = document.getElementById('fields')
const names = { 'given-name': 'first name', 'family-name': 'last name', 'additional-name': 'middle name', name: 'full name', 'postal-code': 'postal code', tel: 'phone', 'tel-national': 'phone', 'address-line1': 'address', 'address-line2': 'address', 'address-line3': 'address', 'street-address': 'address', 'address-level1': 'state or region', 'address-level2': 'town', 'address-level3': 'district', bday: 'birthday' }

const make = (tag, className, text) => {
  const element = document.createElement(tag)
  if (className) element.className = className
  if (text !== undefined) element.textContent = text
  return element
}

function show () {
  const result = tryForm(form.value, people, { home: home.checked })
  answer.replaceChildren()
  fields.replaceChildren()
  if (!result.understood.length) {
    answer.append(make('h2', '', form.value.trim() ? 'We can\'t find a field yet' : 'Paste a form to start'), make('p', '', result.fields.length ? 'We see fields, but not what they ask for. Give them an autocomplete attribute, like autocomplete="family-name".' : 'It needs at least one <input>, <select> or <textarea>.'))
    return
  }
  const away = result.turnedAway
  answer.append(make('h2', '', away.length ? `${away.length} of ${people.length} can't get through` : `All ${people.length} get through`))
  if (!away.length) answer.append(make('p', '', 'Nobody here is stopped by these fields. The code behind the form can still say no, so try it with real submissions too. The GitHub page shows how.'))
  const list = make('ul', 'meet')
  for (const { person, problems } of away) {
    const item = make('li')
    const name = make('strong')
    const link = make('a', '', person.latin || person.name)
    link.href = `../people/${person.id}/`
    name.append(link)
    item.append(name, `, ${person.placeName}`)
    for (const problem of problems) {
      item.append(make('br'), make('span', 'said', `${problem.field}:`), ' ', problem.value === null ? 'must be filled in, but there is nothing to type' : `${problem.value} ${problem.what}`)
    }
    list.append(item)
  }
  answer.append(list)
  fields.append(make('p', '', 'What we understood: ' + result.understood.map((field) => `“${field.label}” asks for the ${names[field.token] ?? field.token}`).join(', ') + '.'))
  const unknown = result.fields.filter((field) => !field.token)
  if (unknown.length) fields.append(make('p', '', `Not tried: ${unknown.map((field) => `“${field.label}”`).join(', ')}. We can't tell what they ask for. An autocomplete attribute helps us, and it helps browsers fill them in.`))
  for (const field of result.fields) if (broken(field.pattern)) fields.append(make('p', '', `“${field.label}”: ${broken(field.pattern)}`))
}

form.value = sessionStorage.getItem('form') ?? SAMPLE
form.addEventListener('input', () => { sessionStorage.setItem('form', form.value); show() })
home.addEventListener('change', show)
show()
