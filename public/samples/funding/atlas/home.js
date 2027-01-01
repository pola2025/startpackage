const district = document.querySelector('.district')
const stage = district.querySelector('.stage')
const skyline = stage.querySelector('.skyline')
const sites = [...stage.querySelectorAll('.site')]
const rail = [...stage.querySelectorAll('.rail a')]
const night = document.querySelector('.dusk')
const header = document.querySelector('header')
const dawn = stage.querySelector('.dawn')
const stops = [...document.querySelectorAll('.route li')]
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const clamp = x => Math.max(0, Math.min(1, x))
let active = -2, live = false, scheduled = false

function display(index) {
  if (index === active) return
  active = index
  stage.classList.toggle('exploring', index >= 0)
  dawn.inert = index >= 0
  sites.forEach((site, i) => site.classList.toggle('active', index === i))
  rail.forEach((link, i) => {
    if (index + 1 === i) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  })
}

function paint() {
  scheduled = false
  if (!live) return
  const height = stage.offsetHeight
  const bounds = district.getBoundingClientRect()
  const unit = (bounds.height - height) / sites.length
  const progress = Math.max(0, Math.min(sites.length, (header.offsetHeight - bounds.top) / unit))
  const t = clamp(progress / .52)
  const index = Math.min(sites.length - 1, Math.floor(progress - .52))
  display(Math.max(-1, index))
  if (index < 0) {
    stage.classList.toggle('approach', t > .12)
    skyline.style.setProperty('--city', 1 + .042 * t)
    stage.style.setProperty('--rise', t)
  } else {
    const part = clamp(progress - index - .52)
    const glow = 1 - (1 - clamp(part * 2.7)) ** 3
    const model = sites[index].querySelector('.model')
    model.style.setProperty('--zoom', .84 + .16 * glow + .015 * part)
    model.style.setProperty('--glow', .35 + glow * .65)
    model.style.setProperty('--light', .48 + .52 * glow)
  }
  const dusk = night.getBoundingClientRect()
  if (dusk.top < innerHeight && dusk.bottom > 0) {
    const fall = clamp((innerHeight - dusk.top) / dusk.height)
    night.style.setProperty('--night-scale', .94 + .06 * fall)
    night.style.setProperty('--fall', clamp((fall-.63)*3.8))
  }
  for (const stop of stops) {
    const rect = stop.getBoundingClientRect()
    if (rect.top < innerHeight && rect.bottom > 0) {
      stop.style.setProperty('--pass', clamp((innerHeight * .94 - rect.top) / rect.height))
    }
  }
}
function schedule() {
  if (!live || scheduled) return
  scheduled = true
  requestAnimationFrame(paint)
}
function resize() {
  const room = innerHeight - header.offsetHeight
  live = !motion.matches && (innerWidth > 760 ? room >= 495 : room >= 565 && innerWidth >= 355)
  document.documentElement.classList.toggle('live', live)
  active = -2
  if (!live) {
    stage.querySelectorAll('[style]').forEach(item => item.removeAttribute('style'))
    stage.removeAttribute('style')
    night.removeAttribute('style')
    stops.forEach(stop => stop.removeAttribute('style'))
    stage.classList.remove('exploring', 'approach')
    dawn.inert = false
    return
  }
  paint()
}
stage.addEventListener('click', event => {
  const link = event.target.closest('a')
  if (!live || !link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  const dest = rail.findIndex(anchor => anchor.hash === link.hash)
  if (dest < 0) return
  event.preventDefault()
  const head = header.offsetHeight
  const distance = (district.offsetHeight - stage.offsetHeight) / sites.length
  scrollTo(0, scrollY + district.getBoundingClientRect().top - head + dest * distance)
  paint()
  const target = dest ? rail[dest] : stage.querySelector('.pin')
  target.focus({preventScroll:true})
})
addEventListener('scroll', schedule, {passive:true})
addEventListener('resize', resize)
motion.addEventListener('change', resize)
addEventListener('pageshow', resize)
resize()
for (const link of document.querySelectorAll('footer a')) {
  const dialog = document.querySelector(link.hash)
  link.addEventListener('click', event => {
    if (!dialog.showModal) return
    event.preventDefault()
    dialog.showModal()
  })
  dialog.querySelector('.close').addEventListener('click', event => {
    event.preventDefault()
    dialog.close()
  })
}

