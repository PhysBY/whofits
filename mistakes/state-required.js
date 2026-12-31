export default {
  title: 'State or province is required',
  says: 'Please select your state.',
  why: `In many countries nobody writes a state, a county or a province in an address. Some don't have any.`,
  instead: `Leave the box out where it isn't used, and never make it a must for the whole world.`,
  form: `<label>State / Province <input autocomplete="address-level1" required></label>`,
  fix: `<label>State or province, if you use one <input name="region" autocomplete="address-level1"></label>`,
  sources: [
    'https://www.w3.org/International/questions/qa-address-formats',
    'https://design-system.service.gov.uk/patterns/addresses'
  ],
  by: ['matrixlolz']
}
