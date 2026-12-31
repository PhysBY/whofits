const find = document.getElementById('find')
const items = [...document.querySelectorAll('#album > [data-find]')]
const plain = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
find.addEventListener('input', () => {
  const wanted = plain(find.value)
  for (const item of items) item.hidden = !plain(item.dataset.find).includes(wanted)
})

// The search stays in the address, so a reload, the Back button and a shared link show it again.
find.addEventListener('input', () => {
  const address = new URL(location.href)
  if (find.value.trim()) address.searchParams.set('find', find.value.trim())
  else address.searchParams.delete('find')
  history.replaceState(history.state, '', address)
})
const asked = new URLSearchParams(location.search).get('find')
if (asked) {
  find.value = asked
  find.dispatchEvent(new Event('input'))
}
