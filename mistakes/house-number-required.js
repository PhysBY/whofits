export default {
  title: 'The address must have a house number',
  says: 'Please include your house number.',
  why: `Houses can have a name, or only a description. In a third of all Irish addresses there is neither a number nor a name.`,
  instead: `Take the address as people write it. The person who brings the parcel knows more than the pattern.`,
  form: `<label>Street and number <input autocomplete="address-line1" pattern=".*[0-9].*"></label>`,
  fix: `<label>Address <textarea name="address" autocomplete="street-address" rows="4" required></textarea></label>`,
  sources: [
    'https://www.w3.org/International/questions/qa-address-formats',
    'https://www.gov.ie/en/department-of-culture-communications-and-sport/policy-information/eircode/'
  ],
  by: ['matrixlolz']
}
