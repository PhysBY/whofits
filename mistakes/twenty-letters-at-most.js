export default {
  title: 'The name box ends after 20 letters',
  says: '(The box simply stops taking letters.)',
  why: `Nobody sees a message here. The letters stop appearing, and the name on the ticket no longer matches the passport.`,
  instead: `Make room for at least 100 characters. If a label or a card has less space, shorten it there and keep the full name.`,
  form: `<label>Full name <input autocomplete="name" maxlength="20"></label>`,
  fix: `<label>Full name <input name="name" autocomplete="name" maxlength="200" required></label>`,
  sources: [
    'https://design-system.service.gov.uk/patterns/names',
    'https://en.wikipedia.org/wiki/Thai_name'
  ],
  by: ['matrixlolz']
}
