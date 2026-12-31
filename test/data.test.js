import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { loadPeople, loadPlaces, loadMistakes, fictionPhones, tables, root } from '../lib/load.js'
import { checkPerson, checkPlace, checkMistake, safePhone } from '../lib/check.js'
import { parseJson } from '../lib/json.js'
import { meet } from '../lib/try.js'
import { computerWrites, postcodeFits } from '../lib/places.js'
import { few } from './few.js'

const people = loadPeople()
const places = loadPlaces()
const mistakes = await loadMistakes()
const context = { people, places, mistakes, fictionPhones }
const read = (path) => JSON.parse(readFileSync(join(root, path), 'utf8'))
const fixes = (notes) => notes.filter((note) => note.level === 'fix').map((note) => note.text)

test('every person passes the check', () => {
  for (const person of people) assert.deepEqual(fixes(checkPerson(person.id, read(`people/${person.id}.json`), context)), [], person.id)
})

test('every place passes the check', () => {
  for (const place of Object.values(places)) if (place.told) assert.deepEqual(fixes(checkPlace(place.code, read(`places/${place.code}.json`), context)), [], place.code)
})

test('every mistake passes the check', () => {
  for (const { id, ...mistake } of mistakes) assert.deepEqual(fixes(checkMistake(id, mistake, context)), [], id)
})

test('only one person gets through everything', () => {
  const easy = people.filter((person) => !mistakes.some((mistake) => meet(mistake, person)))
  assert.deepEqual(easy.map((person) => person.id), ['us/emily-carter'])
})

test('all places have what their page needs', () => {
  const slugs = new Set(['people', 'places', 'mistakes', 'try', 'add', 'lib', 'data', 'fonts'])
  for (const place of Object.values(places)) {
    assert.ok(!slugs.has(place.slug), `${place.slug} is taken`)
    slugs.add(place.slug)
    for (const text of Object.values(computerWrites(place))) assert.ok(text, place.code)
    for (const code of place.postcode?.examples ?? []) if (tables[place.code].postcode?.pattern !== place.postcode.pattern || place.told) assert.ok(postcodeFits(place, code), `${place.code} ${code}`)
  }
})

// The rest works with a few people and with the plain tables, so that it doesn't change when somebody adds a file.
const plain = { people: few, places: loadPlaces(join(root, 'test')), mistakes, fictionPhones }
const good = () => read('people/is/thorunn-bjornsdottir.json')
const say = (change, id = 'is/somebody-new') => {
  const person = good()
  person.name = 'Ásdís Jónsdóttir'
  person.about = 'Her last name says that her father is called Jón. It is not the name of a family, and nobody would call her by it.'
  person.parts = { 'given-name': 'Ásdís', 'family-name': 'Jónsdóttir' }
  change?.(person)
  return fixes(checkPerson(id, person, plain)).join('\n')
}

test('a new person like the ones we have is fine', () => assert.equal(say(), ''))

test('the check says what to change', () => {
  assert.match(say(null, 'xx/somebody'), /two-letter country code/)
  assert.match(say(null, 'is/Somebody'), /small letters/)
  assert.match(say((p) => { p.nmae = 'x' }), /Did you mean "name"/)
  assert.match(say((p) => { p.parts['family-name'] = 'Jonsdottir' }), /isn't in the full name/)
  assert.match(say((p) => { p.address['postal-code'] = '22000' }), /Postal codes in Iceland look like \d+/)
  assert.match(say((p) => { p.trips = { 'last-name-required': 'This is wrong because it is.' } }), /doesn't stop this person/)
  assert.match(say((p) => { p.trips = { 'last-name-requird': 'This is wrong because it is.' } }), /Did you mean "last-name-required"/)
  assert.match(say((p) => { p.trips = {} }), /Pick at least one mistake/)
  assert.match(say((p) => { p.about = 'Short.' }), /very short/)
  assert.match(say((p) => { p.about = 'See <b>this</b> and https://example.com for more about her and her family and town.' }), /plain text/)
  assert.match(say((p) => { p.born = { date: '1987-05-12', written: '13.5.1987' } }), /same day/)
  assert.match(say((p) => { p.born = { date: '2015-05-12', written: '12.5.2015' } }), /grown-up/)
  assert.match(say((p) => { p.sources = ['javascript:alert(1)'] }), /isn't a link/)
  assert.match(say((p) => { p.sources = [] }), /able to check this/)
  assert.equal(say((p) => { p.sources = []; p.locals = ['octocat'] }), '')
  assert.match(say((p) => { p.by = ['not a login'] }), /your GitHub name/)
  assert.match(say((p) => { p.name = good().name; p.parts = good().parts }), /already here/)
  assert.match(say((p) => { p.name = '王小明' }), /Add "latin"/)
})

test('real phone numbers are refused', () => {
  assert.match(say((p) => { p.phone = { written: '555 1234', world: '+354 555 1234' } }), /real person/)
  assert.match(say((p) => { p.phone = { written: '611 9999', world: '+354 611 1234' } }), /real person/)
  const uk = (written, world) => safePhone(places.gb, { written, world }, fictionPhones)
  assert.ok(uk('020 7946 0123', '+44 20 7946 0123'))
  assert.ok(uk('07700 900123', '+44 7700 900123'))
  assert.ok(!uk('020 7946 1123', '+44 20 7946 1123'))
  assert.ok(!uk('07400 123456', '+44 7400 123456'))
  for (const person of people) assert.ok(safePhone(places[person.place], person.phone, fictionPhones), person.id)
})

test('the example number of every place can be used', () => {
  for (const place of Object.values(places)) {
    if (!place.phone?.example || fictionPhones.ranges[place.code]) continue
    assert.ok(safePhone(place, place.phone.example, fictionPhones), `${place.code} ${JSON.stringify(place.phone.example)}`)
  }
})

test('nothing makes the check fall over', () => {
  const odd = [null, 1, 'x', [], {}, { name: 5, parts: [], call: 1, envelope: {}, address: 'x', phone: 7, born: [], trips: 3, by: 'me', sources: 'x', locals: 1, own: 2, about: {} }, { name: {}, latin: [], parts: { 'given-name': 7 }, born: { date: 5 } }]
  for (const value of odd) {
    assert.ok(checkPerson('is/x', value, plain).length)
    assert.ok(checkPlace('is', value, plain).length)
    assert.ok(checkMistake('some-thing', value, plain).length)
  }
  for (const key of Object.keys(good())) for (const value of odd) say((p) => { p[key] = value })
})

test('a place needs sources', () => {
  const place = (told) => fixes(checkPlace('no', { by: ['octocat'], locals: [], ...told }, plain)).join('\n')
  const fact = (source) => ({ say: 'This is a fact that is long enough.', source })
  assert.equal(place({ names: [fact('https://a.no'), fact('https://a.no')], addresses: [fact('https://a.no'), fact('https://a.no')] }), '')
  assert.match(place({ names: [fact('https://a.no')] }), /1 point so far/)
  assert.match(place({ names: [fact('local')] }), /somebody from there/)
  assert.match(place({ names: [fact('http://a.no')] }), /starts with https/)
  assert.match(place({ postcode: { pattern: '\\d{5}', examples: ['1234'] } }), /Add a "source"/)
  assert.match(place({ postcode: { pattern: '(' } }), /rule that browsers can read/)
})

test('a mistake has to stop somebody, but not everybody', () => {
  const base = { title: 'x', says: 'x', why: 'x', instead: 'x', fix: '<input autocomplete="name">', sources: ['https://a.no'], by: ['octocat'] }
  const check = (more) => fixes(checkMistake('some-thing', { ...base, ...more }, plain)).join('\n')
  assert.match(check({ form: '<input autocomplete="name">' }), /Nobody runs into this/)
  assert.match(check({ form: '<input autocomplete="name" pattern="x">' }), /stops everybody/)
  assert.match(check({ form: '<input name="q">' }), /can't see a field/)
  assert.match(check({ form: '<input autocomplete="family-name" required>', fix: '<input autocomplete="family-name" required>' }), /still turns/)
  assert.match(check({ code: 'x', does: () => { throw new Error('oh') } }), /It breaks for/)
  assert.match(check({ code: 'x', does: () => ({ shows: 'a', right: 'a' }) }), /are the same/)
  assert.match(check({}), /either a "form"/)
})

test('broken JSON is explained', () => {
  const says = (text) => parseJson(text).error
  assert.match(says('{\n  "a": 1\n  "b": 2\n}'), /line [23].*comma is missing/)
  assert.match(says('{ "a": [1, 2, ] }'), /comma before \]/)
  assert.match(says('{ “a”: 1 }'), /straight quotes/)
  assert.match(says("{ 'a': 1 }"), /double quotes/)
  assert.match(says('{ "a": 1'), /ends too early/)
  assert.match(says(''), /ends too early/)
  assert.deepEqual(parseJson('\uFEFF{"a":1}').data, { a: 1 })
})
