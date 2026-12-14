const guide = document.querySelector('dialog')
document.getElementById('open').addEventListener('click', () => guide.showModal())
guide.addEventListener('click', (event) => {
  if (event.target !== guide) return
  const rect = guide.getBoundingClientRect()
  if (
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom
  )
    guide.close()
})
