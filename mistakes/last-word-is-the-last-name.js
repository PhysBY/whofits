export default {
  title: 'The last word is the last name',
  why: `The last word can be half of a last name, half of a first name, or a word like Neto that only means grandson.`,
  instead: `Keep the full name in one piece. Where the parts matter, ask for them.`,
  code: `const lastName = fullName.split(' ').pop()`,
  fix: `<label>Full name <input name="name" autocomplete="name" required></label>`,
  does (who) {
    const last = who.name.split(' ').pop()
    if (last !== who.family) return { shows: last, right: who.family || 'no last name' }
  },
  sources: [
    'https://www.w3.org/International/questions/qa-personal-names',
    'https://en.wikipedia.org/wiki/Spanish_naming_customs'
  ],
  by: ['matrixlolz']
}
