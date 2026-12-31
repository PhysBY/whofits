export default {
  title: '“Dear Ms. + last name” is always polite',
  why: `In Iceland, Indonesia, Ethiopia, Thailand, Vietnam and Brazil polite letters use the first name. In Korea the last name alone is rude.`,
  instead: `Ask people what you should call them, and use exactly that.`,
  code: 'const greeting = `Dear ${title} ${user.lastName},`',
  fix: `<label>What should we call you? <input name="nickname" autocomplete="nickname"></label>`,
  does (who) {
    if (who.call.uses === 'family') return
    return { shows: `Dear ${who.family || '(nothing)'}`, right: who.call.polite }
  },
  sources: [
    'https://www.w3.org/International/questions/qa-personal-names'
  ],
  by: ['matrixlolz']
}
