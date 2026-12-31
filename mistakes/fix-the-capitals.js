export default {
  title: 'Every word gets one capital letter',
  why: `Programs that tidy up names write O'connor and Van Den Berg. The people who typed them knew how to spell them.`,
  instead: `Leave names as they were typed.`,
  code: `name.toLowerCase().replace(/(^|\\s)\\S/g, (letter) => letter.toUpperCase())`,
  fix: `<input name="name" autocomplete="name" autocapitalize="words">`,
  does (who) {
    const tidy = who.name.toLowerCase().replace(/(^|\s)\S/g, (letter) => letter.toUpperCase())
    if (tidy !== who.name) return { shows: tidy, right: who.name }
  },
  sources: [
    'https://en.wikipedia.org/wiki/Dutch_name'
  ],
  by: ['matrixlolz']
}
