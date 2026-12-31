export default {
  title: 'Last name is required',
  says: 'Please enter your last name.',
  why: `Many people have one name. When the form insists, they type a dot, a dash or their name a second time, and from then on every ticket, invoice and passport check has the wrong name on it.`,
  instead: `Ask for the full name in one box. If you really need the parts, let people leave the last name empty.`,
  form: `<label>First name <input autocomplete="given-name" required></label>
<label>Last name <input autocomplete="family-name" required></label>`,
  fix: `<label>Full name <input name="name" autocomplete="name" required></label>`,
  sources: [
    'https://design-system.service.gov.uk/patterns/names',
    'https://www.w3.org/International/questions/qa-personal-names',
    'https://developer.apple.com/forums/thread/768526'
  ],
  by: ['matrixlolz']
}
