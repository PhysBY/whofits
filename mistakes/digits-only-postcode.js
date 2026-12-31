export default {
  title: 'Postal codes are numbers',
  says: 'Please enter numbers only.',
  why: `Postal codes in Britain, Canada, Ireland and the Netherlands have letters. Others have a dash in the middle. Kept as a number, a code that starts with zero also loses its first digit.`,
  instead: `Use a plain text box, and keep the code as text in your database too.`,
  form: `<label>Postal code <input autocomplete="postal-code" type="number"></label>`,
  fix: `<label>Postal code <input name="postcode" autocomplete="postal-code"></label>`,
  sources: [
    'https://www.w3.org/International/questions/qa-address-formats',
    'https://design-system.service.gov.uk/patterns/addresses'
  ],
  by: ['matrixlolz']
}
