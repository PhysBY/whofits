export default {
  title: 'An address line ends after 35 letters',
  says: '(The box simply stops taking letters.)',
  why: `The number comes from old shipping labels. Where an address starts with a building, a block and a flat, or is a description of the way, the important half is cut off.`,
  instead: `Give the address a box with several lines and enough room.`,
  form: `<label>Address line 1 <input autocomplete="address-line1" maxlength="35"></label>`,
  fix: `<label>Address <textarea name="address" autocomplete="street-address" rows="4" required></textarea></label>`,
  sources: [
    'https://www.w3.org/International/questions/qa-address-formats',
    'https://design-system.service.gov.uk/patterns/addresses'
  ],
  by: ['matrixlolz']
}
