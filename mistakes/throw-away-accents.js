export default {
  title: 'Letters that are not English are thrown away',
  why: `Somewhere between the form and the label, a program drops everything it doesn't know. What is left is no longer a name.`,
  instead: `Use UTF-8 from the form to the database to the printer. If a machine can only do English letters, write ß as ss and Þ as Th there, and keep the real name.`,
  code: `name.replace(/[^\\x00-\\x7F]/g, '')`,
  fix: `<meta charset="utf-8">`,
  does (who) {
    const left = who.name.replace(/[^\x00-\x7F]/g, '').replace(/\s+/g, ' ').trim()
    if (left !== who.name) return { shows: left, right: who.name }
  },
  sources: [
    'https://www.w3.org/International/questions/qa-personal-names'
  ],
  by: ['matrixlolz']
}
