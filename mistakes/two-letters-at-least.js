export default {
  title: 'A name needs at least two letters',
  says: 'This name is too short.',
  why: `There are last names with one letter, and people whose last name on forms is an initial. In Chinese and Japanese, one character is an ordinary first name.`,
  instead: `Don't set a shortest length. An empty box is the only thing worth asking about.`,
  form: `<label>First name <input autocomplete="given-name" minlength="2"></label>
<label>Last name <input autocomplete="family-name" minlength="2"></label>`,
  fix: `<label>Full name <input name="name" autocomplete="name" required></label>`,
  sources: [
    'https://en.wikipedia.org/wiki/Oh_(surname)',
    'https://en.wikipedia.org/wiki/Tamil_name'
  ],
  by: ['matrixlolz']
}
