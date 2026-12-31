#!/usr/bin/env node
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'
import { join, relative, resolve, basename, dirname } from 'node:path'
import { pathToFileURL } from 'node:url'
import { loadPeople, loadPlaces, loadMistakes, fictionPhones, root } from '../lib/load.js'
import { tryForm, meet, broken } from '../lib/try.js'
import { computerWrites } from '../lib/places.js'
import { checkPerson, checkPlace, checkMistake } from '../lib/check.js'
import { parseJson } from '../lib/json.js'

const color = (process.stdout.isTTY || process.env.FORCE_COLOR) && !process.env.NO_COLOR
const paint = (code) => (text) => color ? `\u001b[${code}m${text}\u001b[0m` : String(text)
const [bold, dim, red, green, yellow] = [1, 2, 31, 32, 33].map(paint)
const say = (...lines) => console.log(lines.join('\n'))
const shown = (person) => person.latin && person.latin !== person.name ? `${person.latin} (${person.name})` : person.name
const stop = (text) => { console.error(text); process.exit(2) }

const HELP = `${bold('whofits')} shows who your sign-up form turns away.

  whofits signup.html              try everybody in a form
  whofits https://example.com/join the same with a page on the web
  cat form.html | whofits -        the same with text from another program
  whofits rule family-name "[A-Za-z]+"
                                   try one rule (a pattern, as in HTML)
  whofits people [country]         everybody, or everybody from one country
  whofits place iceland            how things are written in a place
  whofits mistakes                 the mistakes that forms make

  --json     answers as data
  --home     people fill in the form in their own script
  --only is,id,in   only people from these countries

For contributors:
  whofits new person is my-person  starts a file for a new person
  whofits new place no             starts a file for a place
  whofits check [files]            checks what you wrote`

const args = process.argv.slice(2)
const flags = {}
const words = []
while (args.length) {
  const word = args.shift()
  if (word === '--only') flags.only = args.shift()?.toLowerCase().split(',')
  else if (word.startsWith('--')) flags[word.slice(2)] = true
  else words.push(word)
}

const places = loadPlaces()
const everybody = loadPeople()
const people = flags.only ? everybody.filter((person) => flags.only.includes(person.place)) : everybody

const [command, ...rest] = words
if (flags.help || flags.h || command === 'help' || !command) say(HELP)
else if (command === 'people') listPeople(rest[0])
else if (command === 'place') showPlace(rest.join(' '))
else if (command === 'mistakes') await listMistakes()
else if (command === 'rule') tryRule(rest[0], rest[1])
else if (command === 'check') await check(rest)
else if (command === 'new') start(rest)
else await tryIt(command)

function findPlace (text) {
  const wanted = (text ?? '').toLowerCase().trim()
  return places[wanted] ?? Object.values(places).find((place) => place.slug === wanted.replace(/ /g, '-') || place.name.toLowerCase() === wanted) ??
    stop(`We don't know a place called "${text}". Use its English name or its two-letter code, like is for Iceland.`)
}

async function tryIt (source) {
  let html
  if (source === '-') html = readFileSync(0, 'utf8')
  else if (/^https?:\/\//.test(source)) {
    try {
      const answer = await fetch(source, { signal: AbortSignal.timeout(20000) })
      if (!answer.ok) stop(`${source} answered with ${answer.status}.`)
      html = await answer.text()
    } catch (error) { stop(`Can't open ${source}: ${error.cause?.code ?? error.message}`) }
  } else if (existsSync(source)) html = readFileSync(source, 'utf8')
  else stop(`There is no file called ${source}, and no command either. See whofits help.`)
  report(tryForm(html, people, { home: flags.home }))
}

function tryRule (token, pattern) {
  if (!token || pattern === undefined) stop('Use: whofits rule family-name "[A-Za-z]+"')
  const wrong = broken(pattern)
  if (wrong) stop(wrong)
  const field = { type: 'text', token, label: token, pattern }
  report(tryForm([field], people, { home: flags.home }))
}

function report ({ fields, understood, fits, turnedAway }) {
  if (flags.json) {
    say(JSON.stringify({
      people: people.length,
      fields: fields.map(({ label, token }) => ({ label, asksFor: token })),
      turnedAway: turnedAway.map(({ person, problems }) => ({ id: person.id, name: person.name, latin: person.latin, place: person.placeName, problems }))
    }, null, 2))
  } else if (!understood.length) {
    say(fields.length
      ? `There are ${fields.length} fields, but we can't tell what they ask for. Give them an autocomplete attribute, like autocomplete="family-name".`
      : 'There is no form field in this page. If a program draws the form in the browser, save the finished page first, or see "In your own tests" in the README.')
    process.exitCode = 2
    return
  } else {
    if (!turnedAway.length) say(green(bold(`All ${people.length} people get through.`)))
    else say(red(bold(`This form turns away ${turnedAway.length} of ${people.length} people.`)), '')
    for (const { person, problems } of turnedAway) {
      say(`${bold(shown(person))}, ${person.placeName}`)
      for (const problem of problems) say(`  ${problem.field}: ${problem.value === null ? `${problem.what}, but there is nothing to type` : `${problem.what} (${JSON.stringify(problem.value)})`}`)
      say(dim(`  ${page('people/' + person.id)}`))
    }
    const unknown = fields.filter((field) => !field.token)
    if (unknown.length) say('', dim(`Not tried, because we can't tell what they ask for: ${unknown.map((field) => field.label).join(', ')}.`))
    for (const field of fields) if (broken(field.pattern)) say('', yellow(`${field.label}: ${broken(field.pattern)}`))
  }
  process.exitCode = turnedAway.length ? 1 : 0
}

function page (path) { return `https://matrixlolz.github.io/whofits/${path}/` }

function listPeople (country) {
  const list = country ? everybody.filter((person) => person.place === findPlace(country).code) : people
  if (flags.json) return say(JSON.stringify(list, null, 2))
  if (!list.length) return say(`Nobody from ${findPlace(country).name} is here yet. Do you know somebody? whofits new person ${findPlace(country).code} their-name`)
  for (const person of list) say(`${bold(shown(person))}, ${person.placeName} ${dim(person.id)}`, country ? `  ${person.about}\n\n${person.envelope.map((line) => '    ' + line).join('\n')}\n` : '')
}

function showPlace (text) {
  const place = findPlace(text)
  if (flags.json) return say(JSON.stringify(place, null, 2))
  const computer = computerWrites(place)
  say(bold(place.name), '')
  const row = (name, value) => value && say(`  ${name.padEnd(13)}${value}`)
  row('Postal code', place.noPostcode ? 'there are none' : place.postcode && `${place.postcode.examples.join(' or ')}${place.postcode.called ? `, called ${place.postcode.called}` : ''}`)
  row('Phone', place.phone && `${place.phone.code}, written ${place.phone.example?.written ?? '?'}`)
  row('Date', place.written?.date ?? computer.date)
  row('Time', place.written?.time ?? computer.time)
  row('Number', place.written?.number ?? computer.number)
  for (const part of ['names', 'addresses', 'phones', 'dates', 'other']) {
    if (!place[part]) continue
    say('', bold(part[0].toUpperCase() + part.slice(1)))
    for (const fact of place[part]) say(`  - ${fact.say}`)
  }
  if (!place.told) say('', yellow(`This is only what the standard tables say. Nobody from ${place.name} has told us more yet.`), `Are you from there? whofits new place ${place.code}`)
  else if (!place.locals.length) say('', yellow(`Nobody from ${place.name} has confirmed this yet.`))
}

async function listMistakes () {
  const mistakes = await loadMistakes()
  if (flags.json) return say(JSON.stringify(mistakes.map(({ does, ...mistake }) => ({ ...mistake, people: everybody.filter((person) => meet({ ...mistake, does }, person)).map((person) => person.id) })), null, 2))
  for (const mistake of mistakes) {
    const met = everybody.filter((person) => meet(mistake, person))
    say(`${bold(mistake.title)} ${dim(mistake.id)}`, `  Goes wrong for ${met.length} of ${everybody.length}. ${mistake.instead}`, '')
  }
}

function start ([kind, code, name]) {
  if (kind === 'person') {
    const place = findPlace(code)
    if (!name) stop('Give the file a name too: whofits new person is my-person')
    const path = join(root, 'people', place.code, name + '.json')
    if (existsSync(path)) stop(`${relative(process.cwd(), path)} is already there.`)
    const [postcode] = place.postcode?.examples ?? []
    const phone = place.phone?.example ?? { written: '', world: '' }
    write(path, {
      name: '',
      about: '',
      parts: { 'given-name': '', 'family-name': '' },
      call: { polite: '', friendly: '', uses: 'family', sort: '' },
      envelope: ['', '', ''],
      address: { 'address-line1': '', 'address-level2': '', ...(postcode && { 'postal-code': postcode }) },
      phone,
      born: { date: '1990-02-07', written: '' },
      trips: { 'last-name-required': '' },
      sources: ['https://'],
      by: [''],
      locals: []
    })
  } else if (kind === 'place') {
    const place = findPlace(code)
    const path = join(root, 'places', place.code + '.json')
    if (existsSync(path)) stop(`${relative(process.cwd(), path)} is already there. You are welcome to make it better.`)
    const computer = computerWrites(place)
    write(path, {
      names: [{ say: '', source: 'https://' }, { say: '', source: 'https://' }],
      addresses: [{ say: '', source: 'https://' }, { say: '', source: 'https://' }],
      postcode: place.postcode ? { called: '', ...place.postcode } : null,
      written: { date: computer.date, time: computer.time, number: computer.number },
      by: [''],
      locals: []
    })
  } else stop('Use: whofits new person is my-person, or: whofits new place no')
}

function write (path, data) {
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, JSON.stringify(data, null, 2) + '\n')
  const file = relative(process.cwd(), path)
  say(`${green('Made')} ${file}`, `Fill it in, then run: whofits check ${file}`)
}

async function check (files) {
  const mistakes = await loadMistakes()
  const context = { places, people: everybody, mistakes, fictionPhones }
  const all = files.length
    ? files.map((file) => resolve(file))
    : [...everybody.map((person) => join(root, 'people', person.id + '.json')), ...Object.values(places).filter((place) => place.told).map((place) => join(root, 'places', place.code + '.json')), ...mistakes.map((mistake) => join(root, 'mistakes', mistake.id + '.js'))]
  let wrong = 0
  for (const path of all) {
    const name = basename(path).replace(/\.(json|js)$/, '')
    const folder = basename(dirname(path))
    let notes
    if (path.endsWith('.js')) {
      try { notes = checkMistake(name, (await import(pathToFileURL(path))).default, context) } catch (error) { notes = [{ level: 'fix', text: `This file can't run: ${error.message}` }] }
    } else {
      if (!existsSync(path)) stop(`There is no file ${path}.`)
      const { data, error } = parseJson(readFileSync(path, 'utf8'))
      if (error) notes = [{ level: 'fix', text: error }]
      else notes = folder === 'places' ? checkPlace(name, data, context) : checkPerson(`${folder}/${name}`, data, context)
    }
    const fixes = notes.filter((note) => note.level === 'fix')
    if (fixes.length) wrong++
    if (!files.length && !fixes.length) continue
    say(`${fixes.length ? red('✗') : green('✓')} ${relative(process.cwd(), path)}`)
    for (const note of notes) say(`  ${note.level === 'fix' ? red('Please fix:') : dim('Have a look:')} ${note.text}`)
  }
  say(wrong ? red(`${wrong} of ${all.length} files need another look.`) : green(`${all.length} ${all.length === 1 ? 'file is' : 'files are'} fine.`))
  process.exitCode = wrong ? 1 : 0
}
