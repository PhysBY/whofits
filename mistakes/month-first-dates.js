export default {
  title: 'Dates are read with the month first',
  why: `Written with numbers only, 7-3 is the third of July in the United States and the seventh of March nearly everywhere else. Nobody notices until a birthday is wrong.`,
  instead: `Show months as words, and keep dates as year-month-day. Let people pick the day, the month and the year in separate boxes.`,
  code: `new Date(typed)  // reads 07/03/1994 as 3 July`,
  fix: `<label>Date of birth <input name="born" type="date" autocomplete="bday"></label>`,
  does (who) {
    const numbers = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/.exec(who.born.written)
    if (!numbers) return
    const [, month, day, year] = numbers.map(Number)
    if (month > 12 || year !== Number(who.born.date.slice(0, 4))) return
    const read = (month, day) => `${day} ${'January February March April May June July August September October November December'.split(' ')[month - 1]}`
    const [, rightMonth, rightDay] = who.born.date.split('-').map(Number)
    if (month !== rightMonth) return { shows: read(month, day), right: read(rightMonth, rightDay) }
  },
  sources: [
    'https://en.wikipedia.org/wiki/List_of_date_formats_by_country'
  ],
  by: ['matrixlolz']
}
