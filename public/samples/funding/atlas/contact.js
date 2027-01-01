(() => {
  const form = document.getElementById('request-form')
  const scene = document.querySelector('.request')
  const receipt = document.querySelector('.receipt')
  const fields = Array.from(form.querySelectorAll('.floor input, .floor select'))
  const agree = document.getElementById('agree')
  const controls = [...fields, agree]
  let attempted = false

  function complete(field) {
    if (field === agree) return agree.checked
    const value = field.value.trim()
    if (field.id === 'phone') {
      return /^\+?[\d ()-]+$/.test(value) && /^\d{8,15}$/.test(value.replace(/\D/g, ''))
    }
    return value.length > 0
  }

  function refresh() {
    if (form.hidden) return
    let lit = 0
    let first = null
    for (const field of controls) {
      const valid = complete(field)
      if (field !== agree) {
        field.closest('.floor').classList.toggle('lit', valid)
        if (valid) lit++
      }
      if (!valid && !first) first = field
      const error = document.getElementById(field.id + '-error')
      error.hidden = !attempted || valid
      if (error.hidden) {
        field.removeAttribute('aria-invalid')
        field.removeAttribute('aria-describedby')
      } else {
        field.setAttribute('aria-invalid', 'true')
        field.setAttribute('aria-describedby', error.id)
      }
    }
    scene.style.setProperty('--light', String(lit / fields.length))
    scene.classList.toggle('ready', lit === fields.length)
    return first
  }

  function reveal(target, box) {
    target.focus({ preventScroll: true })
    box.scrollIntoView({ block: 'nearest', behavior: 'instant' })
  }

  form.addEventListener('input', refresh)
  form.addEventListener('change', refresh)
  form.addEventListener('submit', event => {
    event.preventDefault()
    if (form.hidden) return
    attempted = true
    const first = refresh()
    if (first) {
      reveal(first, first.closest('.floor, .permission'))
      return
    }
    form.reset()
    form.hidden = true
    receipt.hidden = false
    reveal(receipt, receipt)
  })
  form.noValidate = true
  window.addEventListener('pageshow', refresh)
  refresh()

  for (const link of document.querySelectorAll('footer a')) {
    const dialog = document.querySelector(link.hash)
    if (!dialog || !dialog.showModal) continue
    link.addEventListener('click', event => {
      event.preventDefault()
      if (!dialog.open) dialog.showModal()
    })
    dialog.querySelector('.close').addEventListener('click', event => {
      if (!dialog.open) return
      event.preventDefault()
      dialog.close()
    })
  }
})()