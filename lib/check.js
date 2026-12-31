// The checks that every contribution goes through. They run on the website while
// somebody types, on the command line, and in pull requests. Each finding is
// { level: 'fix' | 'look', text }: a "fix" has to change, a "look" is a question.
import { meet, broken } from './try.js'
import { readForm } from './form.js'
import { postcodeFits, computerWrites } from './places.js'

const PARTS = ['given-name', 'additional-name', 'family-name', 'honorific-prefix', 'honorific-suffix']
const LINES = ['address-line1', 'address-line2', 'address-line3', 'address-level1', 'address-level2', 'address-level3', 'address-level4', 'postal-code']
const PERSON = ['name', 'latin', 'about', 'parts', 'own', 'call', 'envelope', 'address', 'phone', 'born', 'trips', 'sources', 'by', 'locals']
const PLACE = ['names', 'addresses', 'phones', 'dates', 'other', 'postcode', 'region', 'written', 'by', 'locals']
const MISTAKE = ['title', 'says', 'why', 'instead', 'form', 'code', 'fix', 'does', 'sources', 'by']

const isText = (value) => typeof value === 'string' && value.trim() !== ''
const isThing = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)
const isLatin = (text) => !/[^\p{Script=Latin}\p{Script=Common}\p{Script=Inherited}]/u.test(text)

function notes () {
  const list = []
  return {
    list,
    fix: (text) => { list.push({ level: 'fix', text }) },
    look: (text) => { list.push({ level: 'look', text }) }
  }
}

function strangers (thing, known, where, fix) {
  for (const key of Object.keys(thing)) {
    if (known.includes(key)) continue
    const near = known.find((word) => distance(word, key.toLowerCase()) <= 2)
    fix(`"${key}" isn't a word that ${where} knows.${near ? ` Did you mean "${near}"?` : ` It knows: ${known.join(', ')}.`}`)
  }
}

function distance (a, b) {
  let row = [...Array(b.length + 1).keys()]
  for (let i = 1; i <= a.length; i++) {
    const next = [i]
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    row = next
  }
  return row[b.length]
}

function people (file, what, { fix, look }) {
  if (!Array.isArray(file.by) || !file.by.length || !file.by.every((name) => /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/.test(name))) {
    fix('"by" needs your GitHub name, like "by": ["octocat"]. It goes on the page as your credit.')
  }
  if (file.locals !== undefined && (!Array.isArray(file.locals) || !file.locals.every(isText))) fix('"locals" is a list of GitHub names of people who live there or grew up there, like "locals": ["octocat"].')
  if (!file.locals?.length) look(`Nobody from there has confirmed ${what} yet, and the page will say so. If you live there or grew up there, put your GitHub name in "locals" too.`)
}

function sources (list, file, { fix }, { needed = true } = {}) {
  if (list !== undefined && !Array.isArray(list)) return fix('"sources" is a list of links, like "sources": ["https://…"].')
  for (const link of list ?? []) if (!isLink(link)) fix(`${JSON.stringify(link)} in "sources" isn't a link. A source starts with https://.`)
  if (needed && !list?.length && !file.locals?.length) fix('Somebody has to be able to check this. Add a link in "sources", or your GitHub name in "locals" if you know it because you are from there.')
}

const isLink = (text) => { try { return isText(text) && new URL(text).protocol === 'https:' } catch { return false } }

/** Checks one person. `id` is like "id/suryani". */
export function checkPerson (id, person, { places, mistakes, people: others = [], fictionPhones }) {
  const say = notes()
  const { fix, look } = say
  const [code, slug] = id.split('/')
  const place = places[code]
  if (!place) { fix(`The folder has to be a two-letter country code, like people/id for Indonesia. "${code}" isn't one we know.`); return say.list }
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug ?? '')) fix(`Name the file with small letters a to z and dashes, like suryani.json. "${slug}" doesn't fit.`)
  if (!isThing(person)) { fix('The file has to be one { … } with everything inside.'); return say.list }
  strangers(person, PERSON, 'a person file', fix)

  if (!isText(person.name)) fix('"name" is missing: the full name, the way this person writes it at home.')
  else if (!isLatin(person.name) && !isText(person.latin)) fix('Add "latin": the same name in English letters, the way it would stand in a passport or on a ticket.')
  if (person.latin !== undefined && !isLatin(person.latin)) fix('"latin" has letters in it that aren\'t Latin ones.')
  if (isText(person.name) && isLatin(person.name) && person.latin !== undefined) fix('"latin" is only for names in another script. Leave it out here.')

  if (!isThing(person.parts) || !isText(person.parts['given-name'])) fix('"parts" needs at least a "given-name". Leave "family-name" out if there is none.')
  else {
    strangers(person.parts, PARTS, '"parts"', fix)
    const whole = [person.latin, person.name].find(isText) ?? ''
    for (const [key, text] of Object.entries(person.parts)) {
      if (!isText(text)) fix(`"${key}" in "parts" is empty. Leave it out if this person doesn't have one.`)
      else if (!whole.includes(text)) fix(`"${text}" (${key}) isn't in the full name "${whole}". Write it the same way in both.`)
    }
  }
  if (person.own !== undefined && !isThing(person.own)) fix('"own" holds the parts in the person\'s own script, like { "given-name": "陽" }.')
  else if (person.own) strangers(person.own, [...PARTS, ...LINES, 'reading'], '"own"', fix)

  if (!isThing(person.call) || !isText(person.call.polite) || !isText(person.call.sort)) fix('"call" needs "polite" (how a letter from the bank would address this person) and "sort" (how they stand in a list).')
  else strangers(person.call, ['polite', 'friendly', 'uses', 'sort'], '"call"', fix)
  if (isThing(person.call) && !['given', 'family', 'full'].includes(person.call.uses)) fix('"uses" in "call" says which part of the name a polite letter uses: "given", "family" or "full".')

  if (!isText(person.about)) fix('"about" is missing: two or three sentences on what is special about this name or address, for somebody who has never been there.')
  else {
    if (person.about.length < 60) fix('"about" is very short. Say what somebody from another country wouldn\'t know.')
    if (person.about.length > 420) fix(`"about" has ${person.about.length} letters. Up to 420 fit on the card.`)
    if (/https?:|<[a-z]/i.test(person.about)) fix('Write "about" as plain text. Links go in "sources".')
  }

  if (!Array.isArray(person.envelope) || person.envelope.length < 2 || !person.envelope.every(isText)) fix('"envelope" is a list with one text for each line, exactly as it stands on a letter in that country.')
  else if (person.envelope.length > 8) fix('"envelope" has more than 8 lines. Leave out what the post doesn\'t need.')

  if (!isThing(person.address) || !isText(person.address['address-line1'])) fix('"address" needs at least "address-line1".')
  else {
    strangers(person.address, LINES, '"address"', fix)
    for (const [key, text] of Object.entries(person.address)) {
      if (!isText(text)) fix(`"${key}" in "address" is empty. Leave it out if this address doesn't have one.`)
      else if (!isLatin(text)) fix(`Write "address" in English letters, as for a foreign form. The original goes in "envelope" and "own". (${key})`)
    }
    const postcode = person.address['postal-code']
    if (postcode && place.noPostcode) fix(`Our page says ${place.name} has no postal codes, but this person has one. If the page is wrong, change places/${code}.json too.`)
    else if (postcode && !postcodeFits(place, postcode)) fix(`Postal codes in ${place.name} look like ${place.postcode.examples.join(' or ')} in our table, and "${postcode}" doesn't. If the table is wrong, correct it in places/${code}.json: that helps everybody.`)
    if (!postcode && place.postcode && place.address.needed.includes('postal-code')) look(`Our table says an address in ${place.name} needs a postal code. Is it right that there is none here?`)
  }

  const phone = person.phone
  if (!isThing(phone) || !isText(phone.written) || !isText(phone.world)) fix('"phone" needs "written" (as people write it at home) and "world" (with + and the country code).')
  else if (!safePhone(place, phone, fictionPhones)) fix(phoneHelp(place, fictionPhones))

  const born = person.born
  if (!isThing(born) || !isDate(born.date) || !isText(born.written)) fix('"born" needs "date" (like 1994-03-07) and "written" (the same day the way people write it there, in numbers).')
  else {
    strangers(born, ['date', 'written', 'note'], '"born"', fix)
    const numbers = (born.written.match(/\d+/g) ?? []).map(Number)
    const [year, month, day] = born.date.split('-').map(Number)
    if (!born.note && ![day, month].every((number) => numbers.includes(number))) fix(`"${born.written}" and ${born.date} don't look like the same day. If it is another calendar, explain it in "note".`)
    if (!born.note && !numbers.includes(year) && !numbers.includes(year % 100)) fix(`The year in "${born.written}" isn't ${year}. If years are counted another way, explain it in "note".`)
    if (year < 1920 || year > 2008) fix('Please make this person a grown-up, born between 1920 and 2008.')
  }

  const clean = !say.list.some((note) => note.level === 'fix')
  if (!isThing(person.trips)) fix('"trips" says which mistakes this person runs into and why. See the list of mistakes on the website.')
  else {
    const known = new Map(mistakes.map((mistake) => [mistake.id, mistake]))
    const full = { id, place: code, placeName: place.name, ...person }
    for (const [mistakeId, why] of Object.entries(person.trips)) {
      const mistake = known.get(mistakeId)
      if (!mistake) {
        const near = [...known.keys()].find((word) => distance(word, mistakeId) <= 3)
        fix(`There is no mistake called "${mistakeId}".${near ? ` Did you mean "${near}"?` : ` There are: ${[...known.keys()].join(', ')}.`}`)
      } else if (!isText(why) || why.length < 15) fix(`Say in a sentence why "${mistakeId}" is wrong for this person.`)
      else if (clean && !meet(mistake, full)) fix(`"${mistakeId}" doesn't stop this person: we tried it. Take it out of "trips", or look at the details above it again.`)
    }
    if (clean) {
      const met = mistakes.filter((mistake) => meet(mistake, full)).map((mistake) => mistake.id)
      if (!met.length && !others.some((other) => other.id === id)) fix('This person gets through every form we know. That is good for them, but then they can\'t show anybody a problem. What do forms from abroad get wrong where they live?')
      if (met.length && !Object.keys(person.trips).length) fix(`Pick at least one mistake that stops this person, and say in "trips" why it is wrong. We tried them all, and these do: ${met.join(', ')}.`)
      const more = met.filter((mistakeId) => !person.trips[mistakeId])
      if (more.length) look(`We tried all the mistakes. These stop this person too: ${more.join(', ')}. They show up on the page by themselves. If you know more about one of them, add a sentence to "trips".`)
      const twin = others.find((other) => other.id !== id && (other.name === person.name || (other.place === code && other.about === person.about)))
      if (twin) fix(`"${twin.name}" is already here: people/${twin.id}.json. Pick another name, and show something new about ${place.name}.`)
      const similar = others.find((other) => other.id !== id && other.place === code && sameList(met, mistakes.filter((mistake) => meet(mistake, other)).map((mistake) => mistake.id)))
      if (similar) look(`${similar.latin || similar.name} (${similar.id}) runs into exactly the same mistakes. Say in the pull request what is different about this person.`)
    }
  }
  sources(person.sources, person, say)
  people(person, 'this person', say)
  return say.list
}

const sameList = (a, b) => a.length === b.length && a.every((item) => b.includes(item))
const isDate = (text) => /^\d{4}-\d{2}-\d{2}$/.test(text ?? '') && !Number.isNaN(Date.parse(text)) && new Date(text).toISOString().startsWith(text)
const digits = (text) => text.replace(/\D/g, '')

/** Only numbers that can't ring at somebody's home. */
export function safePhone (place, phone, fictionPhones) {
  const world = digits(phone.world)
  const example = place.phone?.example
  const ranges = fictionPhones.ranges[place.code]?.numbers
  const allowed = ranges
    ? ranges.some((range) => new RegExp('^' + range.replace(/[^\d#]/g, '').replace(/#/g, '\\d') + '$').test(world))
    : example && digits(example.world) === world
  if (!allowed || !phone.world.startsWith('+')) return false
  if (!ranges && digits(phone.written) === digits(example.written)) return true
  // The local way of writing it has to be the same number.
  const local = digits(phone.written)
  return world.endsWith(local.replace(/^(?:0|8(?=\d{10}$)|06(?=\d{9}$))/, '')) || world.endsWith(local)
}

function phoneHelp (place, fictionPhones) {
  const ranges = fictionPhones.ranges[place.code]?.numbers
  if (ranges) return `The phone number could belong to a real person. For ${place.name}, take one that was set aside for films and books: ${ranges.slice(0, 3).join(', ')} (# is any digit). "written" has to be the same number.`
  if (place.phone?.example) return `The phone number could belong to a real person. For ${place.name}, take the example number of Google's phone table: "written": "${place.phone.example.written}", "world": "${place.phone.example.world}". You can change the spaces and dashes in "written".`
  return `We have no safe phone number for ${place.name} yet. Say so in the pull request, and we'll find one together.`
}

/** Checks what somebody told us about a place. */
export function checkPlace (code, told, { places }) {
  const say = notes()
  const { fix, look } = say
  const place = places[code]
  if (!place) { fix(`Name the file with a two-letter country code, like places/id.json. "${code}" isn't one we know.`); return say.list }
  if (!isThing(told)) { fix('The file has to be one { … } with everything inside.'); return say.list }
  strangers(told, PLACE, 'a place file', fix)
  let facts = 0
  for (const part of ['names', 'addresses', 'phones', 'dates', 'other']) {
    if (told[part] === undefined) continue
    if (!Array.isArray(told[part])) { fix(`"${part}" is a list, like [{ "say": "…", "source": "https://…" }].`); continue }
    told[part].forEach((fact, index) => {
      const where = `Point ${index + 1} in "${part}"`
      if (!isThing(fact) || !isText(fact.say)) return fix(`${where} needs a "say": the fact in one or two sentences.`)
      strangers(fact, ['say', 'source'], 'a point', fix)
      facts++
      if (fact.say.length < 20) fix(`${where} is very short. Write a full sentence, for somebody who has never been there.`)
      if (fact.say.length > 320) fix(`${where} has ${fact.say.length} letters. Up to 320 are easy to read. Can it be two points?`)
      if (fact.source === 'local') {
        if (!told.locals?.length) fix(`${where} has "source": "local". That needs the GitHub name of somebody from there in "locals".`)
      } else if (!isLink(fact.source)) fix(`${where} needs a "source": a link that starts with https://, or "local" if you know it because you are from there.`)
    })
  }
  if (facts < 4) fix(`This page has ${facts} ${facts === 1 ? 'point' : 'points'} so far. Please add at least 4, and think of names and addresses first.`)
  if (told.postcode) {
    strangers(told.postcode, ['called', 'pattern', 'examples', 'source'], '"postcode"', fix)
    const wrong = broken(told.postcode.pattern)
    if (wrong) fix(wrong)
    else for (const example of place.postcode?.examples ?? []) if (!postcodeFits(place, example)) fix(`The example "${example}" in "postcode" doesn't fit its own "pattern".`)
    if (told.postcode.pattern && !isLink(told.postcode.source)) fix('You changed the shape of the postal code. Add a "source" with a link to the post office, so that others can check it.')
  }
  if (told.region) strangers(told.region, ['called', 'needed'], '"region"', fix)
  if (told.written) {
    strangers(told.written, ['date', 'time', 'number', 'money'], '"written"', fix)
    const computer = computerWrites(place)
    for (const part of ['date', 'time', 'number']) {
      const text = told.written[part]
      if (text && plain(text) !== plain(computer[part])) look(`You write ${asked[part]} as "${text}". Browsers write "${computer[part]}" for ${place.language} there. Both can be right, and the page shows both.`)
    }
    const { date } = told.written
    if (date && !/12/.test(date)) fix('"date" in "written" shows the last day of 2026 (31 December) in numbers, the way people write it there.')
  }
  people(told, 'this page', say)
  return say.list
}

const asked = { date: '31 December 2026', time: 'a quarter to two in the afternoon', number: '1234567.89' }
const plain = (text) => text.replace(/\s/g, ' ').toLowerCase()

/** Checks a mistake: it has to stop somebody, and let somebody through. */
export function checkMistake (id, mistake, { people: everybody }) {
  const say = notes()
  const { fix } = say
  if (!/^[a-z0-9]+(-[a-z0-9]+)+$/.test(id)) fix(`Name the file with a few small words and dashes, like last-name-required.js. "${id}" doesn't fit.`)
  if (!isThing(mistake)) { fix('The file has to end in "export default { … }".'); return say.list }
  strangers(mistake, MISTAKE, 'a mistake', fix)
  for (const key of ['title', 'why', 'instead', 'fix']) if (!isText(mistake[key])) fix(`"${key}" is missing.`)
  if (Boolean(mistake.form) === Boolean(mistake.does)) { fix('A mistake has either a "form" (HTML that turns people away) or a "does" (a function that shows what goes wrong), not both.'); return say.list }
  if (mistake.form) {
    if (!isText(mistake.says)) fix('"says" is missing: the message that people see.')
    if (!readForm(mistake.form).some((field) => field.token)) fix('We can\'t see a field in "form" that we know. Give it an autocomplete attribute, like autocomplete="family-name".')
  } else if (typeof mistake.does !== 'function') { fix('"does" has to be a function that gets a person and gives back { shows, right }, or nothing.'); return say.list } else if (!isText(mistake.code)) fix('"code" is missing: the line of program code that makes this mistake.')
  const met = []
  for (const person of everybody) {
    let result
    try { result = meet(mistake, person) } catch (error) { fix(`It breaks for ${person.latin || person.name} (${person.id}): ${error.message}`); return say.list }
    if (!result) continue
    met.push(person)
    if (mistake.does && (!isText(result.shows) || !isText(result.right))) { fix(`For ${person.latin || person.name}, "does" has to give back both "shows" and "right" as text.`); return say.list }
    if (mistake.does && result.shows === result.right) { fix(`For ${person.latin || person.name}, "shows" and "right" are the same. Then nothing is wrong, so give back nothing.`); return say.list }
  }
  if (!met.length) fix('Nobody runs into this yet. Add a person who does, in the same pull request, or look at the rule again.')
  if (met.length === everybody.length) fix('This stops everybody, Emily Carter too. A mistake is interesting when it works for some people and not for others.')
  if (isText(mistake.fix)) {
    const still = everybody.filter((person) => readForm(mistake.fix).length && meet({ form: mistake.fix, says: '' }, person))
    if (still.length) fix(`"fix" still turns ${still.length} people away, ${still[0].latin || still[0].name} for example.`)
  }
  sources(mistake.sources, mistake, say, { needed: true })
  if (!Array.isArray(mistake.by) || !mistake.by.length) fix('"by" needs your GitHub name, like by: [\'octocat\'].')
  return say.list
}
