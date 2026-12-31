// Makes tables/places.json from published tables. Only needed when those tables change:
//   node scripts/tables.js <folder with address data> <folder of libphonenumber-js>
// Address data: the folder i18naddress/data of google-i18n-address, which holds a copy of Google's
//   Address Data Service (data under CC BY 4.0): https://github.com/mirumee/google-i18n-address
//   Don't use the countryinfo.txt in the libaddressinput repository. It is an old copy for tests.
// libphonenumber-js: npm pack libphonenumber-js (carries the tables of Google's libphonenumber, Apache 2.0)
// Names, dates and numbers come from the Unicode CLDR, through the Intl functions of Node.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'

const [addressFolder, phoneFolder] = process.argv.slice(2)
if (!addressFolder || !phoneFolder) {
  console.error('Use: node scripts/tables.js <folder with address data> <folder of libphonenumber-js>')
  process.exit(1)
}
const require = createRequire(import.meta.url)
const { parsePhoneNumberFromString, getCountryCallingCode } = require(join(resolve(phoneFolder), 'max'))
const examples = JSON.parse(readFileSync(join(phoneFolder, 'examples.mobile.json'), 'utf8'))
const english = new Intl.DisplayNames('en', { type: 'region' })
const languageName = new Intl.DisplayNames('en', { type: 'language' })

const address = {}
for (const file of readdirSync(addressFolder)) {
  const code = file.slice(0, -5).toUpperCase()
  if (/^[a-z]{2}\.json$/i.test(file)) address[code] = JSON.parse(readFileSync(join(addressFolder, file), 'utf8'))[code]
}
const standard = address.ZZ
// Codes that Google's table doesn't have yet, each one read off the address sheet of the postal union.
const newer = JSON.parse(readFileSync(new URL('../tables/newer-postcodes.json', import.meta.url), 'utf8'))
const tokens = { N: 'name', O: 'organization', A: 'street-address', D: 'address-level3', C: 'address-level2', S: 'address-level1', Z: 'postal-code' }

const slug = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, 'and').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const places = {}
for (const code of Object.keys(address).sort()) {
  if (code === 'ZZ') continue
  const name = english.of(code)?.replace(/ SAR China$| \(.*\)$/, '')
  if (!name || name === code) continue
  const own = address[code]
  const guess = new Intl.Locale('und-' + code).maximize()
  const locale = guess.language === 'zh' ? `${guess.language}-${guess.script}-${code}` : `${guess.language}-${code}`
  const order = [...(own.fmt || standard.fmt).matchAll(/%([NOADCSZ])/g)].map((m) => tokens[m[1]])
  const place = { name, slug: slug(name), locale, language: languageName.of(guess.language) }
  place.address = {
    order,
    needed: [...(own.require || standard.require)].map((letter) => tokens[letter]).filter(Boolean),
  }
  if (own.zip) {
    const examples = (own.zipex || (/^\d+$/.test(own.zip) ? own.zip : '')).split(',').filter(Boolean).slice(0, 3)
    // Without an example, write one down from the pattern: \d{4} becomes 0000.
    if (!examples.length) examples.push(own.zip.replace(/\\d\{(\d+)\}/g, (_, times) => '0'.repeat(times)).replace(/\\d/g, '0').replace(/[()?:]/g, ''))
    place.postcode = { pattern: own.zip, examples }
  } else if (newer[code]) place.postcode = newer[code]
  try {
    place.phone = { code: '+' + getCountryCallingCode(code) }
    if (examples[code]) {
      const number = parsePhoneNumberFromString(examples[code], code)
      place.phone.example = { world: number.formatInternational(), written: number.formatNational() }
    }
  } catch { /* no phone table for this place */ }
  places[code.toLowerCase()] = place
}
writeFileSync(new URL('../tables/places.json', import.meta.url), '{\n' + Object.entries(places).map(([code, place]) => `  ${JSON.stringify(code)}: ${JSON.stringify(place)}`).join(',\n') + '\n}\n')
console.log(Object.keys(places).length + ' places written')
