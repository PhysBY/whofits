import { people } from './data/people.js'
import { mistakes } from './data/mistakes.js'
import { meet } from './lib/try.js'

const pile = document.getElementById('pile')
const boxes = [...document.querySelectorAll('.rules input')]
const byId = new Map(mistakes.map((mistake) => [mistake.id, mistake]))
const text = (mistake) => mistake.says.replace(/^\((.*)\)$/, '$1')

function show (event) {
  const on = boxes.filter((box) => box.checked).map((box) => byId.get(box.value))
  let away = 0
  for (const person of people) {
    const letter = pile.querySelector(`[data-id="${person.id}"]`)
    const stopped = on.find((mistake) => meet(mistake, person))
    if (stopped) away++
    letter.classList.toggle('just', Boolean(event && stopped && !letter.classList.contains('returned')))
    letter.classList.toggle('returned', Boolean(stopped))
    letter.querySelector('.why').textContent = stopped ? text(stopped) : ''
  }
  document.getElementById('count').textContent = away ? `${away} of ${people.length} are turned away` : `All ${people.length} get in`
  if (event) history.replaceState(null, '', on.length ? '#' + on.map((mistake) => mistake.id).join(',') : '#none')
}

const wanted = location.hash.slice(1).split(',')
if (wanted[0] === 'none' || wanted.some((id) => byId.has(id))) for (const box of boxes) box.checked = wanted.includes(box.value)
for (const box of boxes) box.addEventListener('change', show)
show()
