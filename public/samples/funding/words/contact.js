(() => {
  const byId = id => document.getElementById(id)
  const form = byId('request-form')
  const scene = form.closest('.request')
  const fields = [...form.querySelectorAll('.field input, .field select')]
  const consent = byId('consent')
  const controls = [...fields, consent]
  const inputs = fields.filter(field => field.tagName === 'INPUT')
  const received = byId('received')

  if (typeof byId('privacy').showModal === 'function') {
    document.querySelectorAll('[data-open]').forEach(button => {
      button.addEventListener('click', () => byId(button.dataset.open).showModal())
    })
    document.body.classList.add('enhanced')
  }

  function valid(field) {
    if (field === consent) return field.checked
    const value = field.value.trim()
    if (field.type !== 'tel') return value.length > 0
    return /^\+?[\d ()-]+$/.test(value) && /^\d{8,15}$/.test(value.replace(/\D/g, ''))
  }

  function check(field) {
    const ok = valid(field)
    field.setAttribute('aria-invalid', String(!ok))
    byId(field.id + '-error').hidden = ok
    return ok
  }

  function fit(input) {
    input.style.fontSize = ''
    if (!input.value || !input.clientWidth) return
    const style = getComputedStyle(input)
    const size = parseFloat(style.fontSize)
    const room = input.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
    const width = input.scrollWidth - input.clientWidth + room
    if (width > room) {
      const floor = parseFloat(style.getPropertyValue('--small'))
      input.style.fontSize = Math.max(floor, Math.floor(size * (room - 2) / width)) + 'px'
    }
  }

  function paint() {
    let count = 0
    for (const field of fields) {
      const filled = valid(field)
      field.closest('.field').classList.toggle('filled', filled)
      if (filled) count++
    }
    const company = byId('company').value.replace(/\s/g, '')
    byId('prefix').textContent = company === '창업준비중' ? '지금은' : '회사명은'
    const digits = byId('phone').value.replace(/\D/g, '')
    byId('particle').textContent = /[036]$/.test(digits) ? '으로' : '로'
    scene.classList.toggle('complete', count === fields.length)
    scene.classList.toggle('ready', count === fields.length && consent.checked)
  }

  function refresh() {
    if (form.hidden) return
    paint()
    inputs.forEach(fit)
  }

  function edit(event) {
    const field = event.target
    if (!controls.includes(field) || event.isComposing) return
    if (field.hasAttribute('aria-invalid')) check(field)
    paint()
    if (inputs.includes(field)) fit(field)
  }

  function focusHere(node) {
    node.focus({preventScroll: true})
    const rect = node.getBoundingClientRect()
    const top = document.querySelector('header').offsetHeight
    if (rect.top < top + 32 || rect.bottom > window.innerHeight - 32) {
      node.scrollIntoView({block: 'center', behavior: 'instant'})
    }
  }

  form.addEventListener('input', edit)
  form.addEventListener('change', edit)
  form.addEventListener('compositionend', edit)
  form.addEventListener('submit', event => {
    event.preventDefault()
    refresh()
    const missing = controls.filter(field => !check(field))
    if (missing.length) {
      focusHere(missing[0])
      return
    }
    form.reset()
    form.hidden = true
    received.hidden = false
    focusHere(received)
  })
  window.addEventListener('resize', refresh)
  window.addEventListener('pageshow', refresh)
  if (document.fonts) document.fonts.ready.then(refresh)
  refresh()
  form.querySelector('[type="submit"]').disabled = false
})()