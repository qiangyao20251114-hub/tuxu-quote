if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) location.replace('./play/')
const quick = document.querySelector('#quick')
const apk = document.querySelector('#apk')
const pwa = document.querySelector('#pwa')
const hint = document.querySelector('#hint')
const ua = navigator.userAgent
const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
const android = /Android/i.test(ua)
const embedded = window.self !== window.top || /MicroMessenger|; wv\)|Instagram|FBAN|FBAV|QQ\/|DingTalk|Weibo|BytedanceWebview|Aweme|AlipayClient|TikTok|XiaoHongShu/i.test(ua)
let offer, busy = false, installed = false, nativeAvailable = !embedded && typeof navigator.install === 'function'
const text = (zh, en) => document.documentElement.lang === 'en' ? en : zh
const show = message => { hint.textContent = message; hint.hidden = !message }
function render() {
  const useApk = android && !embedded && !offer && !nativeAvailable && !installed
  quick.toggleAttribute('download', useApk)
  quick.href = useApk ? apk.href : pwa.href
  quick.querySelector('span').textContent = useApk ? text('下载安卓版 APK', 'Download APK') : text('立即安装', 'Install now')
  apk.hidden = ios || useApk
  pwa.hidden = !useApk
  quick.hidden = installed
  show(installed ? text('已安装', 'Installed') : '')
}
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault()
  offer = event
  installed = false
  render()
})
function finish() { installed = true; offer = null; render() }
window.addEventListener('appinstalled', finish)
function openBrowser() {
  show(text('点右上角 ··· → 在浏览器中打开', 'Tap ··· → Open in browser'))
  const copy = document.createElement('button')
  copy.textContent = text('复制链接', 'Copy link')
  copy.onclick = async () => {
    const url = new URL('./', location.href).href
    try {
      await navigator.clipboard.writeText(url)
      copy.textContent = text('已复制', 'Copied')
    } catch {
      const input = document.createElement('input')
      input.value = url
      input.readOnly = true
      copy.replaceWith(input)
      input.select()
    }
  }
  hint.append(copy)
}
const downloaded = () => show(text('下载完成后，打开 APK 确认安装。', 'Open the downloaded APK and confirm.'))
apk.addEventListener('click', downloaded)
quick.addEventListener('click', async event => {
  if (quick.hasAttribute('download')) { downloaded(); return }
  if (busy) { event.preventDefault(); return }
  if (!offer && !nativeAvailable) {
    if (embedded || ios) event.preventDefault()
    if (embedded) openBrowser()
    else if (ios) show(text('点「共享」→「添加到主屏幕」→「添加」', 'Share → Add to Home Screen → Add'))
    return
  }
  event.preventDefault()
  busy = true
  const current = offer
  offer = null
  try {
    // Invoke the system UI synchronously within the tap, before any network work.
    const response = current ? current.prompt() : navigator.install()
    try { navigator.serviceWorker?.register('./play/sw.js').catch(() => {}) } catch { /* restricted storage */ }
    const result = (await response) ?? (current && await current.userChoice)
    if (!current || result?.outcome === 'accepted') finish()
    else render()
  } catch (error) {
    if (error.name === 'AbortError') render()
    else {
      nativeAvailable = false
      render()
      if (embedded) openBrowser()
      else if (!android) location.assign(pwa.href)
    }
  } finally { busy = false }
})

const language = document.querySelector('#language')
const labels = [...document.querySelectorAll('[data-en]')]
const title = document.title
for (const item of labels) item.dataset.zh = item.textContent

function setLanguage(en) {
  document.documentElement.lang = en ? 'en' : 'zh-CN'
  document.title = en ? 'Puffbrew · Play online or download the free Android game' : title
  language.textContent = en ? '中文' : 'EN'
  render()
  for (const item of labels) item.textContent = en ? item.dataset.en : item.dataset.zh
  for (const button of document.querySelectorAll('.close')) button.ariaLabel = en ? 'Close' : '关闭'
  const logo = document.querySelector('h1 img')
  const badge = document.querySelector('.small-logo')
  if (en !== (logo.alt === 'Puffbrew')) {
    const src = badge.src
    const alt = badge.alt
    badge.src = logo.src
    badge.alt = logo.alt
    logo.src = src
    logo.alt = alt
  }
}
setLanguage(!navigator.language.toLowerCase().startsWith('zh'))
language.addEventListener('click', () => setLanguage(document.documentElement.lang !== 'en'))
for (const button of document.querySelectorAll('[data-open]')) {
  button.addEventListener('click', () => document.getElementById(button.dataset.open).showModal())
}
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return
    const r = dialog.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close()
  })
}
