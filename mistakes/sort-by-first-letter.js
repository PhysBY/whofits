export default {
  title: 'Lists go by the first letter of the last name',
  why: `Dutch lists skip the van and den. Icelandic, Thai and Ethiopian ones go by first name. On a long list, people don't find themselves.`,
  instead: `Give people a search box as well. If you sort, sort by the full name as it is written.`,
  code: `people.sort((a, b) => a.lastName.localeCompare(b.lastName))`,
  fix: `<input type="search" name="q" aria-label="Find a person">`,
  does (who) {
    if (!/^[\p{Script=Latin}'’]/u.test(who.call.sort)) return
    const [shows, right] = [who.family || '?', who.call.sort].map((text) => text[0].toUpperCase())
    if (shows !== right) return { shows: `under ${shows}`, right: `under ${right}` }
  },
  sources: [
    'https://www.w3.org/International/questions/qa-personal-names',
    'https://en.wikipedia.org/wiki/Dutch_name'
  ],
  by: ['matrixlolz']
}
