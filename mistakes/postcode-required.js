export default {
  title: 'Postal code is required',
  says: 'Please enter your postal code.',
  why: `Some places have no postal codes at all. People there type 00000 or their phone code to get past, and your data fills up with codes that don't exist.`,
  instead: `Ask for the country first, and only ask for a code where there is one.`,
  form: `<label>Postal code <input autocomplete="postal-code" required></label>`,
  fix: `<label>Postal code <input name="postcode" autocomplete="postal-code"></label>`,
  sources: [
    'https://www.w3.org/International/questions/qa-address-formats',
    'https://en.wikipedia.org/wiki/Postal_codes_in_Hong_Kong'
  ],
  by: ['matrixlolz']
}
