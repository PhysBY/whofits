export default {
  title: 'Every postal code has five digits',
  says: 'Please enter a valid ZIP code.',
  why: `Five digits fit the United States, Germany, Spain and some others. Iceland has three, Hungary four, India six, and Britain has letters.`,
  instead: `Check the code against the country, or not at all. Take spaces, dashes and small letters.`,
  form: `<label>ZIP code <input autocomplete="postal-code" pattern="\\d{5}"></label>`,
  fix: `<label>Postal code <input name="postcode" autocomplete="postal-code"></label>`,
  sources: [
    'https://www.w3.org/International/questions/qa-address-formats',
    'https://design-system.service.gov.uk/patterns/addresses'
  ],
  by: ['matrixlolz']
}
