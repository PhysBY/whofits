export default {
  title: 'Phone numbers have ten digits',
  says: 'Please enter a 10-digit phone number.',
  why: `Ten digits fit North America and India. Elsewhere it can be seven or eight, or eleven, and many people start with + and the country code.`,
  instead: `Take what people type, with +, spaces and dashes. Check it with libphonenumber if you have to call it.`,
  form: `<label>Phone <input type="tel" autocomplete="tel" pattern="[0-9]{10}"></label>`,
  fix: `<label>Phone <input name="phone" type="tel" autocomplete="tel"></label>`,
  sources: [
    'https://github.com/google/libphonenumber/blob/master/FALSEHOODS.md'
  ],
  by: ['matrixlolz']
}
