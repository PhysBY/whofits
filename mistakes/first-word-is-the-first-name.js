export default {
  title: 'The first word is the first name',
  why: `Splitting a full name at the first space goes wrong for double first names, for initials, and everywhere the family name comes first.`,
  instead: `Don't split names. Ask what people like to be called.`,
  code: `const firstName = fullName.split(' ')[0]`,
  fix: `<label>What should we call you? <input name="nickname" autocomplete="nickname"></label>`,
  does (who) {
    const first = who.name.split(' ')[0]
    if (first !== who.given) return { shows: `Hi ${first}!`, right: `Hi ${who.call.friendly || who.call.polite}!` }
  },
  sources: [
    'https://www.w3.org/International/questions/qa-personal-names'
  ],
  by: ['matrixlolz']
}
