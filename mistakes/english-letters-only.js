export default {
  title: 'Accents and other letters are refused',
  says: 'Please use English letters.',
  why: `The form knows spaces, hyphens and apostrophes, but not é, ü, ñ, ß or Þ. People then have to spell their own name wrong to get in.`,
  instead: `Store text as UTF-8 and take every letter. If an old system behind the form can't, change the letters there, not in front of the person.`,
  form: `<label>Full name <input autocomplete="name" pattern="[A-Za-z .'\\-]+"></label>`,
  fix: `<label>Full name <input name="name" autocomplete="name" required></label>`,
  sources: [
    'https://design-system.service.gov.uk/patterns/names',
    'https://www.w3.org/International/questions/qa-personal-names'
  ],
  by: ['matrixlolz']
}
