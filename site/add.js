import { people } from './data/people.js'
import { places, fictionPhones } from './data/places.js'
import { mistakes } from './data/mistakes.js'
import { checkPerson, checkPlace } from './lib/check.js'
import { computerWrites } from './lib/places.js'
import { meet } from './lib/try.js'

const REPO = 'https://github.com/matrixlolz/whofits'
const asked = new URLSearchParams(location.search)
const what = asked.get('what') === 'place' ? 'place' : 'person'
const form = document.getElementById('make')
const side = document.getElementById('side')
const sorted = Object.values(places).sort((a, b) => a.name.localeCompare(b.name, 'en'))
const KEY = 'whofits-' + what

const make = (tag, props = {}, ...children) => {
  const element = document.createElement(tag)
  for (const [key, value] of Object.entries(props)) key in element && key !== 'list' ? element[key] = value : element.setAttribute(key, value)
  element.append(...children.filter((child) => child !== null && child !== undefined))
  return element
}
const field = (id, label, help, props = {}) => {
  const control = props.options
    ? make('select', { id, name: id }, ...props.options.map(([value, text]) => make('option', { value }, text)))
    : make(props.rows ? 'textarea' : 'input', { id, name: id, ...props })
  return make('label', { className: 'f' }, make('span', {}, label), help ? make('em', {}, help) : null, control)
}
const group = (title, ...children) => make('fieldset', {}, make('legend', {}, title), ...children)
const grid = (...children) => make('div', { className: 'grid2' }, ...children)
const get = (id) => (form.elements[id]?.value ?? '').trim()
const lines = (id) => get(id).split('\n').map((line) => line.trim()).filter(Boolean)
const placeField = () => field('place', 'Where', '', { options: [['', 'Choose…'], ...sorted.map((place) => [place.code, place.name])] })

// Leaves out everything that is empty.
const full = (thing) => Object.fromEntries(Object.entries(thing).filter(([, value]) => value !== '' && value !== undefined))

const kinds = {
  person: {
    title: 'Add somebody from your country',
    draw: () => [
      group('Who is it?', make('div', { className: 'stack' },
        placeField(),
        field('name', 'Full name', 'Made up, but one that could stand on a letterbox in your street. In the letters that people use there.'),
        field('latin', 'The same name in English letters', 'Only if the name is in another script. The way it stands in a passport.'),
        grid(field('given', 'First name'), field('middle', 'Middle name', '', {}), field('family', 'Last name')),
        make('p', { className: 'small soft' }, 'Leave out what doesn\'t exist. If the name is in another script, write these parts in English letters.'),
        field('about', 'What should a stranger know?', 'Two or three sentences. What is normal about this name or address where you live, and surprising somewhere else?', { rows: 4, maxLength: 420 }))),
      group('How do you call them?', make('div', { className: 'stack' },
        grid(field('polite', 'In a letter from the bank'), field('friendly', 'Among friends'), field('sort', 'In a long list')),
        field('uses', 'A polite letter uses', '', { options: [['family', 'the last name'], ['given', 'the first name'], ['full', 'the full name']] }))),
      group('Where do they live?', make('div', { className: 'stack' },
        field('envelope', 'The address, exactly as it stands on a letter', 'One line for each line. Invent the street or the number, so that nobody really lives there.', { rows: 6 }),
        make('p', { className: 'small soft' }, 'And now the same address typed into a form in English:'),
        field('line1', 'Address line 1'),
        grid(field('line2', 'Address line 2'), field('town', 'Town'), field('region', 'State or region'), field('postcode', 'Postal code')))),
      group('Phone and birthday', make('div', { className: 'stack' },
        make('p', { className: 'small soft', id: 'phonehelp' }, 'Choose the place first. Then we fill in a number that belongs to nobody.'),
        grid(field('phone', 'The way people write it at home'), field('world', 'From abroad, with +')),
        grid(field('date', 'Birthday', '', { type: 'date', min: '1920-01-01', max: '2008-12-31' }), field('written', 'The way people write that day', 'In numbers.')),
        field('note', 'Something to explain about the date?', 'Only if you count years or months another way.'))),
      group('What do forms get wrong?', make('div', { className: 'stack' }, make('p', { className: 'small soft' }, 'These stop your person. We tried it. Tick the ones that you want to explain, and say in a sentence why they are wrong.'), make('div', { id: 'trips', className: 'stack' }))),
      group('How do you know?', make('div', { className: 'stack' },
        field('sources', 'Links', 'The post office, a law, Wikipedia. One for each line.', { rows: 3 }),
        field('by', 'Your GitHub name', 'It goes on the page as your credit.'),
        make('label', { className: 'row', style: 'flex-wrap:nowrap' }, make('input', { type: 'checkbox', id: 'local', name: 'local', style: 'width:24px;height:24px;flex:none' }), make('span', {}, 'I live there, or I grew up there.'))))
    ],
    build () {
      const parts = full({ 'given-name': get('given'), 'additional-name': get('middle'), 'family-name': get('family') })
      const trips = {}
      for (const box of form.querySelectorAll('[data-trip]:checked')) trips[box.dataset.trip] = document.getElementById('why-' + box.dataset.trip)?.value.trim() ?? ''
      return {
        ...full({ name: get('name'), latin: get('latin'), about: get('about') }),
        parts,
        call: full({ polite: get('polite'), friendly: get('friendly'), uses: get('uses'), sort: get('sort') }),
        envelope: lines('envelope'),
        address: full({ 'address-line1': get('line1'), 'address-line2': get('line2'), 'address-level2': get('town'), 'address-level1': get('region'), 'postal-code': get('postcode') }),
        phone: { written: get('phone'), world: get('world') },
        born: full({ date: get('date'), written: get('written'), note: get('note') }),
        trips,
        sources: lines('sources'),
        by: get('by') ? [get('by')] : [],
        locals: form.elements.local.checked && get('by') ? [get('by')] : []
      }
    },
    needed: () => ['place', 'name', ...(/[^\p{Script=Latin}\p{Script=Common}\p{Script=Inherited}]/u.test(get('name')) ? ['latin'] : []), 'given', 'about', 'polite', 'sort', 'envelope', 'line1', 'phone', 'world', 'date', 'written', 'by'],
    path: (data) => `people/${get('place')}/${slug(data.latin || data.name || '')}.json`,
    check: (data) => checkPerson(`${get('place')}/${slug(data.latin || data.name || '') || 'x'}`, data, { places, people, mistakes, fictionPhones })
  },
  place: {
    title: 'Write the page of your country',
    draw: () => [
      group('Which place?', placeField()),
      group('What should people who make forms know?', make('div', { className: 'stack' },
        make('p', { className: 'small soft' }, 'At least four facts, each in a sentence or two. Add a link where somebody can check it, or leave the link empty if you know it because you are from there.'),
        ...[1, 2, 3, 4, 5, 6].map((n) => make('div', { className: 'note' },
          grid(field('part' + n, 'About', '', { options: [['names', 'Names'], ['addresses', 'Addresses'], ['phones', 'Phone numbers'], ['dates', 'Dates and times'], ['other', 'Something else']] }), field('source' + n, 'Link')),
          field('say' + n, `Fact ${n}`, '', { rows: 3, maxLength: 320 }))))),
      group('Codes and dates', make('div', { className: 'stack' },
        make('p', { className: 'small soft', id: 'tablesays' }, 'Choose the place first. Then you see what the tables say.'),
        grid(field('called', 'What do you call the postal code?'), field('examples', 'What does one look like?', 'One or two, with a comma between them.')),
        make('label', { className: 'row', style: 'flex-wrap:nowrap' }, make('input', { type: 'checkbox', id: 'nocode', name: 'nocode', style: 'width:24px;height:24px;flex:none' }), make('span', {}, 'There are no postal codes.')),
        grid(field('date', '31 December 2026, in numbers'), field('time', 'A quarter to two in the afternoon'), field('number', '1234567.89'), field('money', 'A price')))),
      group('Who are you?', make('div', { className: 'stack' },
        field('by', 'Your GitHub name', 'It goes on the page as your credit.'),
        make('label', { className: 'row', style: 'flex-wrap:nowrap' }, make('input', { type: 'checkbox', id: 'local', name: 'local', style: 'width:24px;height:24px;flex:none' }), make('span', {}, 'I live there, or I grew up there.'))))
    ],
    build () {
      const data = {}
      for (const n of [1, 2, 3, 4, 5, 6]) if (get('say' + n)) (data[get('part' + n)] ??= []).push({ say: get('say' + n), source: get('source' + n) || 'local' })
      const table = places[get('place')]?.postcode
      const examples = get('examples').split(',').map((text) => text.trim()).filter(Boolean)
      if (form.elements.nocode.checked) data.postcode = null
      else if (get('called') || examples.length) {
        data.postcode = full({ called: get('called') })
        if (examples.length) data.postcode.examples = examples
        if (examples.length && (!table || !examples.every((code) => new RegExp(`^(?:${table.pattern})$`).test(code)))) {
          data.postcode.pattern = [...new Set(examples.map((code) => code.replace(/\d+/g, (run) => `\\d{${run.length}}`).replace(/[A-Z]+/g, (run) => `[A-Z]{${run.length}}`)))].join('|')
          data.postcode.source = [1, 2, 3, 4, 5, 6].filter((n) => get('part' + n) === 'addresses').map((n) => get('source' + n)).find(Boolean) ?? ''
        }
      }
      data.written = full({ date: get('date'), time: get('time'), number: get('number'), money: get('money') })
      data.by = get('by') ? [get('by')] : []
      data.locals = form.elements.local.checked && get('by') ? [get('by')] : []
      return data
    },
    needed: () => ['place', 'say1', 'say2', 'say3', 'say4', 'by'],
    path: () => `places/${get('place')}.json`,
    check: (data) => checkPlace(get('place'), data, { places: { ...places, [get('place')]: data.postcode ? { ...places[get('place')], postcode: { ...places[get('place')].postcode, ...data.postcode } } : places[get('place')] } })
  }
}

const slug = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss').replace(/þ/gi, 'th').replace(/ð/gi, 'd').replace(/ø/gi, 'o').replace(/æ/gi, 'ae').replace(/đ/gi, 'd').replace(/ł/gi, 'l').replace(/ı/g, 'i').toLowerCase().replace(/['’.]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const kind = kinds[what]

let lastTrips = ''
function trips (data) {
  const box = document.getElementById('trips')
  if (!box) return
  const place = places[get('place')]
  let met = []
  if (place && data.parts['given-name'] && data.address['address-line1'] && data.born.date && data.born.written && data.call.polite && data.call.sort) {
    const person = { id: `${place.code}/x`, place: place.code, placeName: place.name, ...data }
    try { met = mistakes.filter((mistake) => meet(mistake, person)) } catch { met = [] }
  }
  const now = met.map((mistake) => mistake.id).join() || 'none'
  if (now === lastTrips) return
  const kept = new Map([...box.querySelectorAll('[data-trip]')].map((input) => [input.dataset.trip, [input.checked, document.getElementById('why-' + input.dataset.trip).value]]))
  for (const [id, value] of Object.entries(saved.trips ?? {})) if (!kept.has(id)) kept.set(id, [true, value])
  lastTrips = now
  box.replaceChildren(...met.map((mistake) => {
    const [on, why] = kept.get(mistake.id) ?? [false, '']
    const text = make('textarea', { id: 'why-' + mistake.id, rows: 2, value: why, hidden: !on, 'aria-label': `Why is this wrong: ${mistake.title}` })
    text.style.minHeight = '70px'
    const input = make('input', { type: 'checkbox', checked: on, 'data-trip': mistake.id, style: 'width:22px;height:22px;flex:none' })
    input.addEventListener('change', () => { text.hidden = !input.checked; if (input.checked) text.focus() })
    return make('div', {}, make('label', { className: 'row', style: 'flex-wrap:nowrap' }, input, make('span', {}, mistake.title)), text)
  }))
  if (!met.length) box.append(make('p', { className: 'small' }, 'Fill in the name, the address and the birthday first. Then we can try.'))
}

function envelope (data, place) {
  const letter = make('div', { className: 'env big' })
  const stamp = make('span', { className: 'stamp' }, place ? place.code.toUpperCase() : '??', make('small', {}, place?.name ?? ''))
  letter.append(stamp, make('span', { className: 'lines' }, ...(data.envelope.length ? data.envelope : [data.name || 'Your person', 'Street', 'Town']).flatMap((line) => [make('bdi', {}, line), make('br')])))
  return letter
}

// The check talks about the file. Here people look at boxes, so say it in their words.
function forBoxes (note) {
  const text = note.text
    .replace(/^Pick at least one mistake .*/s, 'Tick at least one mistake under “What do forms get wrong?”, and say in a sentence why it is wrong.')
    .replace(/^We tried all the mistakes\. .*/s, 'More mistakes stop this person. They show up on the page by themselves, and you can tick them too if you have something to say about them.')
    .replace(/If you live there or grew up there, put your GitHub name in "locals" too\./, 'If you live there or grew up there, tick the last box.')
    .replace(/^Say in a sentence why "([a-z-]+)" is/, (_, id) => `Say in a sentence why “${mistakes.find((mistake) => mistake.id === id)?.title ?? id}” is`)
  return { ...note, text }
}

function show () {
  const data = kind.build()
  const place = places[get('place')]
  trips(data)
  const text = JSON.stringify(data, null, 2) + '\n'
  localStorage.setItem(KEY, JSON.stringify({ values: Object.fromEntries([...form.elements].filter((element) => element.name).map((element) => [element.name, element.type === 'checkbox' ? element.checked : element.value])), trips: data.trips }))
  const empty = kind.needed().filter((id) => !get(id)).map((id) => document.getElementById(id).closest('label').firstElementChild.textContent)
  if (what === 'person' && !get('sources') && !(form.elements.local.checked && get('by'))) empty.push('Links')
  let notes = place ? kind.check(data) : []
  // While boxes are still empty, name them the way they are called on this page.
  if (empty.length) notes = [{ level: 'fix', text: `Still empty: ${empty.join(', ')}.` }, ...notes.filter((note) => /^(Postal codes in|The phone number|".*" and \d|The year in|".*" \(.*isn't in the full|Point \d)/.test(note.text) && !/phone number/.test(note.text && !get('phone') ? note.text : ''))]
  const fixes = notes.filter((note) => note.level === 'fix')
  side.replaceChildren()
  if (what === 'person') side.append(envelope(data, place))
  side.append(make('h2', {}, empty.length ? 'Fill it in, and look here' : fixes.length ? `${fixes.length} ${fixes.length === 1 ? 'thing' : 'things'} left to do` : 'Ready to send'))
  const shownNotes = [...fixes.slice(0, 6), ...(fixes.length ? [] : notes)]
  side.append(make('ul', { className: 'checks' }, ...(shownNotes.length ? shownNotes : [{ level: 'good', text: 'Everything fits.' }]).map((note) => make('li', { className: note.level }, forBoxes(note).text))))
  if (!fixes.length) {
    const path = kind.path(data)
    const link = `${REPO}/new/main?filename=${encodeURIComponent(path)}&value=${encodeURIComponent(text)}`
    const long = link.length > 7800
    const send = make('a', { className: 'button', href: long ? `${REPO}/new/main?filename=${encodeURIComponent(path)}` : link, target: '_blank', rel: 'noopener' }, long ? 'Copy it and open GitHub' : 'Send it on GitHub')
    if (long) send.addEventListener('click', () => { navigator.clipboard?.writeText(text) })
    side.append(send, make('p', { className: 'small soft' }, long ? 'Your file is too long for a link, so we copy it. Paste it into the empty file on GitHub, then press Commit changes, Propose changes and Create pull request.' : 'GitHub opens with your file in it. Press Commit changes, Propose changes and Create pull request. You need a free GitHub account.'))
  }
  const file = make('details', {}, make('summary', {}, 'The file'), make('pre', {}, make('code', {}, text)))
  side.append(file)
}

function placeChanged () {
  const place = places[get('place')]
  if (!place) return
  if (what === 'person') {
    const range = fictionPhones.ranges[place.code]?.numbers[0]
    const example = place.phone?.example
    document.getElementById('phonehelp').textContent = range
      ? `In ${place.name} some numbers are kept free for films: ${fictionPhones.ranges[place.code].numbers.slice(0, 3).join(', ')}. Put any digit for #.`
      : example ? `${example.world} is the published example for ${place.name}. Keep the digits, and put the spaces and dashes the way people do.` : `We have no safe number for ${place.name} yet. Leave this empty and send it anyway.`
    if (example && !range) { form.elements.phone.value ||= example.written; form.elements.world.value ||= example.world }
    if (place.postcode) form.elements.postcode.placeholder = place.postcode.examples[0]
  } else {
    const computer = computerWrites(place)
    document.getElementById('tablesays').textContent = `The tables say: ${place.postcode ? `postal codes look like ${place.postcode.examples.join(' or ')}` : 'there are no postal codes'}, and in ${place.language} the date is ${computer.date}, the time ${computer.time} and the number ${computer.number}. Correct what isn't true.`
    for (const part of ['date', 'time', 'number']) form.elements[part].value ||= computer[part]
  }
}

document.querySelector('h1').textContent = kind.title
form.append(...kind.draw())
form.addEventListener('submit', (event) => event.preventDefault())
let saved = {}
try { saved = JSON.parse(localStorage.getItem(KEY)) ?? {} } catch { /* start fresh */ }
const wanted = asked.get('place')?.toLowerCase()
if (wanted && saved.values?.place && saved.values.place !== wanted) saved = {}
for (const [name, value] of Object.entries(saved.values ?? {})) {
  const element = form.elements[name]
  if (!element) continue
  if (element.type === 'checkbox') element.checked = value
  else element.value = value
}
if (places[wanted]) form.elements.place.value = wanted
placeChanged()
form.elements.place.addEventListener('change', () => {
  for (const name of ['phone', 'world', 'postcode', 'date', 'time', 'number']) if (form.elements[name] && !(what === 'person' && name === 'date')) form.elements[name].value = ''
  placeChanged()
  show()
})
form.addEventListener('input', show)
show()
