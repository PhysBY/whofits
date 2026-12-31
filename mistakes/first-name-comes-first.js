export default {
  title: 'The first name comes first',
  why: `In China, Hungary, Japan, Korea and Vietnam the family name goes first. A template that puts it last turns people's names around.`,
  instead: `Show the name the way it was typed. For names in parts, let people choose the order.`,
  code: 'const fullName = `${first} ${last}`',
  fix: `<label>Full name, the way you write it <input name="name" autocomplete="name" required></label>`,
  does (who) {
    if (!who.family) return
    if (who.name.startsWith(who.family + ' ')) return { shows: `${who.given} ${who.family}`, right: who.name }
  },
  sources: [
    'https://www.w3.org/International/questions/qa-personal-names'
  ],
  by: ['matrixlolz']
}
