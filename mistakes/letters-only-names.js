export default {
  title: 'Names may only have the letters A to Z',
  says: 'Please use letters only.',
  why: `This was meant to keep out nonsense. What it keeps out is hyphens, apostrophes, spaces, dots and every accent, so most of the names in the world.`,
  instead: `Take whatever people type. A name can't be checked with a pattern.`,
  form: `<label>First name <input autocomplete="given-name" pattern="[A-Za-z]+"></label>
<label>Last name <input autocomplete="family-name" pattern="[A-Za-z]+"></label>`,
  fix: `<label>Full name <input name="name" autocomplete="name" required></label>`,
  sources: [
    'https://design-system.service.gov.uk/patterns/names',
    'https://alistapart.com/article/hello-my-name-is-error'
  ],
  by: ['matrixlolz']
}
