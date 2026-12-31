// WhoFits as a library, for your own tests:
//
//   import { people, tryForm, everybody } from 'whofits'
//   const { turnedAway } = tryForm(html)
//   await everybody((person, type) => signUp({ name: type('name'), phone: type('tel') }))
import { loadPeople, loadPlaces, loadMistakes } from './lib/load.js'
import { tryForm as tryWith, meet } from './lib/try.js'
import { ways, atHome } from './lib/fill.js'

export { readForm } from './lib/form.js'
export { meet, ways, atHome }

export const people = loadPeople()
export const places = loadPlaces()
export const mistakes = await loadMistakes()

/** Tries a form (HTML) with everybody, or with the people you give. */
export const tryForm = (html, who = people, options) => tryWith(html, who, options)

/**
 * Runs your own code with every person, one after the other. Your function gets the
 * person and a helper: type('family-name') is what this person would type, '' if
 * there is nothing to type. When your function throws or gives back false, the
 * person counts as turned away. Gives back a list of { person, error }.
 */
export async function everybody (run, who = people) {
  const turnedAway = []
  for (const person of who) {
    try {
      if (await run(person, (token) => ways(person, token)?.[0] ?? '') === false) turnedAway.push({ person })
    } catch (error) {
      turnedAway.push({ person, error })
    }
  }
  return turnedAway
}
