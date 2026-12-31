// Builds the website into dist/. Plain templates, no packages.
import { mkdirSync, writeFileSync, rmSync, cpSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { loadPeople, loadPlaces, loadMistakes, fictionPhones, root } from '../lib/load.js'
import { makePages } from '../site/pages.js'

const dist = process.env.OUT || join(root, 'dist')
const people = loadPeople()
const places = loadPlaces()
const mistakes = await loadMistakes()

rmSync(dist, { recursive: true, force: true })
const write = (path, text) => {
  mkdirSync(dirname(join(dist, path)), { recursive: true })
  writeFileSync(join(dist, path), text)
}
const { pages, base } = makePages({ people, places, mistakes })
for (const [path, html] of Object.entries(pages)) write(path === '404' ? '404.html' : join(path, 'index.html'), html)

// The website runs the same code as the command line tool.
for (const file of readdirSync(join(root, 'lib'))) if (file !== 'load.js') cpSync(join(root, 'lib', file), join(dist, 'lib', file))
for (const mistake of mistakes) cpSync(join(root, 'mistakes', mistake.id + '.js'), join(dist, 'mistakes-code', mistake.id + '.js'))
for (const file of ['style.css', 'home.js', 'try.js', 'add.js', 'album.js', 'icon.svg', 'share.png']) cpSync(join(root, 'site', file), join(dist, file))
cpSync(join(root, 'site', 'fonts'), join(dist, 'fonts'), { recursive: true })
write('data/people.js', `export const people = ${JSON.stringify(people)}\n`)
write('data/places.js', `export const places = ${JSON.stringify(places)}\nexport const fictionPhones = ${JSON.stringify(fictionPhones)}\n`)
write('data/mistakes.js', mistakes.map((mistake, index) => `import m${index} from '../mistakes-code/${mistake.id}.js'`).join('\n') + `\nexport const mistakes = [${mistakes.map((mistake, index) => `{ id: '${mistake.id}', ...m${index} }`).join(', ')}]\n`)

// The same data for other programs.
write('people.json', JSON.stringify(people, null, 1) + '\n')
write('places.json', JSON.stringify(Object.values(places), null, 1) + '\n')
const cell = (text) => /[",\n]/.test(text ?? '') ? `"${text.replace(/"/g, '""')}"` : text ?? ''
const columns = {
  id: (p) => p.id, country: (p) => p.place.toUpperCase(), name: (p) => p.name, name_in_latin_letters: (p) => p.latin || p.name,
  first_name: (p) => p.parts['given-name'], middle_name: (p) => p.parts['additional-name'], last_name: (p) => p.parts['family-name'],
  address_line_1: (p) => p.address['address-line1'], address_line_2: (p) => p.address['address-line2'], town: (p) => p.address['address-level2'],
  region: (p) => p.address['address-level1'], postal_code: (p) => p.address['postal-code'], phone: (p) => p.phone.world, phone_as_written: (p) => p.phone.written,
  birthday: (p) => p.born.date, birthday_as_written: (p) => p.born.written
}
write('people.csv', '\uFEFF' + [Object.keys(columns).join(','), ...people.map((person) => Object.values(columns).map((get) => cell(get(person))).join(','))].join('\r\n') + '\r\n')

const link = (path) => base + (path ? path + '/' : '')
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.keys(pages).filter((path) => path !== '404').map((path) => `<url><loc>${link(path)}</loc></url>`).join('\n')}\n</urlset>\n`)
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${base}sitemap.xml\n`)
write('llms.txt', `# WhoFits

> Made-up but true-to-life people from around the world, to find out who a sign-up form turns away. Names, addresses, phone numbers and dates written the way people write them at home, plus a page on every country.

When you write a form, a greeting, a list of names or a date for people in more than one country, check it against these.

- [All people as JSON](${base}people.json): name, parts, address, phone, birthday, how to address them, and the mistakes they run into
- [All places as JSON](${base}places.json): postal codes, phone codes, order of an address, how dates are written
- [People as CSV](${base}people.csv)
- [The mistakes that forms make](${link('mistakes')}), each with a better way
- Command line: npx github:matrixlolz/whofits signup.html

## Mistakes
${mistakes.map((mistake) => `- [${mistake.title}](${link('mistakes/' + mistake.id)}): ${mistake.instead}`).join('\n')}

## Places that people have written about
${Object.values(places).filter((place) => place.told).map((place) => `- [${place.name}](${link(place.slug)})`).join('\n')}
`)
console.log(`${Object.keys(pages).length} pages in ${dist}`)
