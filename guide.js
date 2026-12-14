const install = document.querySelector('a.install')
const apk = document.querySelector('a.apk')
if (apk && /Android/i.test(navigator.userAgent)) {
  document.querySelector('.action .primary').classList.remove('primary')
  apk.classList.add('primary')
  if (/MicroMessenger/i.test(navigator.userAgent)) document.querySelector('.wechat-hint').hidden = false
}
let promptEvent
let busy = false
let installed = false

if (typeof navigator.install === 'function') install.lastChild.textContent = '安装 PWA'

function openAppLink() {
  installed = true
  promptEvent = null
  install.href = 'app/'
  install.lastChild.textContent = '打开图序'
}

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault()
  promptEvent = event
  if (!installed) install.lastChild.textContent = '安装 PWA'
})
window.addEventListener('appinstalled', openAppLink)
install.addEventListener('click', async (event) => {
  if (installed || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  if (busy) return event.preventDefault()
  const offer = promptEvent
  // The link itself leads to device instructions when the browser has no install API.
  if (!offer && (install.dataset.manual || typeof navigator.install !== 'function')) return
  event.preventDefault()
  busy = true
  promptEvent = null
  try {
    if (offer) {
      const choice = (await offer.prompt()) ?? (await offer.userChoice)
      if (choice.outcome !== 'accepted') return
    } else {
      await navigator.install({ manifest: './app/manifest.webmanifest', manifestId: './app/' })
    }
    openAppLink()
  } catch (error) {
    if (installed) return
    if (error?.name !== 'AbortError') location.assign(install.href)
    else {
      install.lastChild.textContent = 'PWA 指南'
      install.dataset.manual = 'true'
    }
  } finally {
    busy = false
  }
})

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
