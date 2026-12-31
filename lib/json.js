// Reads JSON and says in plain words where it breaks.
export function parseJson (text) {
  try {
    return { data: JSON.parse(text.replace(/^\uFEFF/, '')) }
  } catch (error) {
    const place = locate(text)
    const near = place === undefined ? '' : ` near line ${text.slice(0, place).split('\n').length}`
    return { error: `This isn't valid JSON yet${near}: ${hint(text, place)}` }
  }
}

function hint (text, at) {
  if (at === undefined) return 'compare it with one of the other files.'
  const before = text.slice(0, at).trimEnd()
  const next = text.slice(at).trimStart()[0]
  if (!next) return 'the file ends too early. Is a } or a " missing at the end?'
  if (/[“”„]/.test(next) || /[“”„]$/.test(before)) return 'use straight quotes ("), not curly ones.'
  if (next === "'" ) return 'use double quotes ("), not single ones.'
  if (before.endsWith(',') && (next === '}' || next === ']')) return `there is a comma before ${next} that has to go.`
  if (/["\]}0-9el]$/.test(before) && (next === '"' || next === '{' || next === '[')) return 'a comma is missing at the end of the line before.'
  return `the problem starts at ${JSON.stringify(text.slice(at, at + 20))}.`
}

// Walks through the text the way a JSON reader does and stops where it can't go on.
function locate (text) {
  let at = 0
  const space = () => { while (/\s/.test(text[at] ?? '')) at++ }
  const fail = () => { throw new Error('stop') }
  const string = () => {
    if (text[at] !== '"') fail()
    const start = at++
    while (at < text.length && text[at] !== '"') {
      if (text[at] === '\n') { at = start; fail() }
      at += text[at] === '\\' ? 2 : 1
    }
    if (at >= text.length) { at = text.length; fail() }
    at++
  }
  const list = (end, item) => {
    at++; space()
    if (text[at] === end) { at++; return }
    for (;;) {
      space(); item(); space()
      if (text[at] === ',') { at++; space(); if (text[at] === end) fail(); continue }
      if (text[at] === end) { at++; return }
      fail()
    }
  }
  const value = () => {
    space()
    if (text[at] === '{') return list('}', () => { string(); space(); if (text[at] !== ':') fail(); at++; value() })
    if (text[at] === '[') return list(']', value)
    if (text[at] === '"') return string()
    const word = /^(?:true|false|null|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/.exec(text.slice(at))
    if (!word) fail()
    at += word[0].length
  }
  try { value(); space(); if (at < text.length) fail() } catch { return at }
}
