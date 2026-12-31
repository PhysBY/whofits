const find = document.getElementById('find')
const items = [...document.querySelectorAll('#album > [data-find]')]
const plain = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
find.addEventListener('input', () => {
  const wanted = plain(find.value)
  for (const item of items) item.hidden = !plain(item.dataset.find).includes(wanted)
})
