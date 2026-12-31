// Reads people, places and mistakes from their folders.
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { mergePlace } from './places.js'

export const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'))
const files = (folder, end) => existsSync(folder) ? readdirSync(folder).filter((name) => name.endsWith(end)).sort() : []

export const tables = readJson(join(root, 'tables', 'places.json'))
export const fictionPhones = readJson(join(root, 'tables', 'fiction-phones.json'))

export function loadPlaces (from = root) {
  const places = {}
  for (const [code, table] of Object.entries(tables)) {
    const path = join(from, 'places', code + '.json')
    places[code] = mergePlace(code, table, existsSync(path) ? readJson(path) : null)
  }
  return places
}

export function loadPeople (from = root) {
  const people = []
  for (const code of readdirSync(join(from, 'people')).filter((name) => /^[a-z]{2}$/.test(name)).sort()) {
    for (const file of files(join(from, 'people', code), '.json')) {
      people.push({ id: `${code}/${file.slice(0, -5)}`, place: code, placeName: tables[code]?.name, ...readJson(join(from, 'people', code, file)) })
    }
  }
  return people
}

export async function loadMistakes (from = root) {
  const mistakes = []
  for (const file of files(join(from, 'mistakes'), '.js')) {
    const { default: mistake } = await import(pathToFileURL(join(from, 'mistakes', file)))
    mistakes.push({ id: file.slice(0, -3), ...mistake })
  }
  return mistakes
}
