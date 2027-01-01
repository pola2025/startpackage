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

const form = document.querySelector('#request-form')
if (form) {
  const controls = Array.from(form.querySelectorAll('[required]'))
  const windows = document.querySelectorAll('.street-lamps i')
  const receipt = document.querySelector('.receipt')
  const phone = document.querySelector('#phone')
  form.noValidate = true
  let attempted = false

  function complete(field) {
    if (field.type === 'checkbox') return field.checked
    const value = field.value.trim()
    if (field === phone) return /^\+?[\d ()-]+$/.test(value) && /^\d{8,15}$/.test(value.replace(/\D/g, ''))
    return value.length > 0
  }
  function refresh() {
    let count = 0
    windows.forEach((lamp, index) => {
      const on = complete(controls[index])
      lamp.classList.toggle('on', on)
      if (on) count++
    })
    document.querySelector('.street-lamps').style.setProperty('--lit', count)
  }
  function validate(field) {
    if (complete(field)) field.removeAttribute('aria-invalid')
    else field.setAttribute('aria-invalid', 'true')
  }
  form.addEventListener('input', event => {
    if (attempted) validate(event.target)
    refresh()
  })
  form.addEventListener('submit', event => {
    event.preventDefault()
    attempted = true
    controls.forEach(validate)
    const invalid = form.querySelector('[aria-invalid]')
    if (invalid) {
      invalid.focus()
      return
    }
    refresh()
    form.reset()
    form.hidden = true
    receipt.hidden = false
    receipt.focus({ preventScroll: true })
    receipt.scrollIntoView({ block: 'center' })
  })
  addEventListener('pageshow', refresh)
}

const services = Array.from(document.querySelectorAll('.service'))
if (services.length) {
  const links = document.querySelectorAll('.field-links a')
  const bar = document.querySelector('.field-links')
  let active
  function showService() {
    const top = getComputedStyle(bar).position === 'sticky' ? bar.getBoundingClientRect().bottom : document.querySelector('header').offsetHeight
    const line = top + (innerHeight - top) * .4
    const current = services.find(section => {
      const rect = section.getBoundingClientRect()
      return rect.top <= line && rect.bottom > line
    })
    if (active === current) return
    active?.classList.remove('near')
    active = current
    active?.classList.add('near')
    links.forEach(link => {
      if (current && link.hash === '#' + current.id) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    })
  }
  addEventListener('scroll', showService, { passive: true })
  addEventListener('resize', showService)
  showService()
}

const street = document.querySelector('.milestones')
if (street) {
  const markers = Array.from(street.querySelectorAll('a'))
  const steps = Array.from(document.querySelectorAll('.path li'))
  const head = document.querySelector('header')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let queued = false
  let lastIndex = -1
  function trace() {
    queued = false
    const line = head.offsetHeight + (innerHeight - head.offsetHeight) * .42
    const bounds = steps.map(step => step.getBoundingClientRect())
    const index = Math.max(0, bounds.findLastIndex(box => box.top <= line))
    if (lastIndex !== index) {
      steps.forEach((step, i) => {
        step.classList.toggle('active', i === index)
        if (i === index) markers[i].setAttribute('aria-current', 'step')
        else markers[i].removeAttribute('aria-current')
      })
      const marker = getComputedStyle(markers[index])
      const left = parseFloat(marker.getPropertyValue('--left'))
      const width = parseFloat(marker.getPropertyValue('--width'))
      street.style.setProperty('--left', left + '%')
      street.style.setProperty('--right', (100 - left - width) + '%')
      street.style.setProperty('--rise', 1 - Math.abs(index - 2) / 2)
      lastIndex = index
    }
    bounds.forEach((box, i) => {
      const pass = Math.max(0, Math.min(1, (innerHeight * .77 - box.top) / box.height))
      steps[i].style.setProperty('--pass', reduce.matches ? 1 : pass)
    })
  }
  function queueTrace() {
    if (queued) return
    queued = true
    requestAnimationFrame(trace)
  }
  addEventListener('scroll', queueTrace, { passive: true })
  addEventListener('resize', queueTrace)
  reduce.addEventListener('change', queueTrace)
  trace()
}
