const one = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const clamp = n => Math.min(1, Math.max(0, n))
const ease = n => n * n * (3 - 2 * n)

// 홈에서 쓰는 세 가지 선 무늬
function engraving(node, width, height, count, path, weight, opacity) {
  const lines = Array.from({length:count}, (_,i) => '<path d="'+path(i/(count-1))+'"/>')
  node.innerHTML = '<svg aria-hidden="true" viewBox="0 0 '+width+' '+height+'" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width="'+weight+'" opacity="'+opacity+'">'+lines.join('')+'</svg>'
}
for (const node of all('.ribbons')) {
  engraving(node,1440,820,54, t =>
    `M-70 ${90+t*485} C${235+t*205} ${380+t*65} ${-180+t*540} ${805-t*170} ${590-t*410} 900
     M1510 ${730-t*485} C${1205-t*205} ${440-t*65} ${1620-t*540} ${15+t*170} ${850+t*410} -80`, .87,.49)
}
for (const node of all('.weave')) engraving(node,320,300,57,t => {
  const angle = 2*Math.PI*t
  const x = 58*Math.cos(angle), y = 92*Math.sin(angle)
  return `M160 150 C${-25+x} ${-145+y} ${-25-x} ${445-y} 160 150 C${345+x} ${-145+y} ${345-x} ${445-y} 160 150`
},.8,.78)

all('[data-open]').forEach(button => button.addEventListener('click',() => document.getElementById(button.dataset.open).showModal()))
document.body.classList.add('enhanced')

const form = one('#request-form')
if (form) {
  const fields = all('.field input, .field select')
  const consent = one('#consent')
  const lamps = all('.lamps i')
  const valid = field => {
    if (field === consent) return field.checked
    const text = field.value.trim()
    if (field.type !== 'tel') return text.length > 0
    return /^\+?[\d ()-]+$/.test(text) && /^\d{8,15}$/.test(text.replace(/\D/g, ''))
  }

  function updatePoster() {
    let count = 0
    fields.forEach((field, i) => {
      const filled = valid(field)
      lamps[i].classList.toggle('lit', filled)
      if (filled) count++
    })
    one('.poster').style.setProperty('--growth', reduced.matches ? 1 : 1 + count * .045)
  }

  function check(field) {
    const ok = valid(field)
    field.setAttribute('aria-invalid', !ok)
    document.getElementById(field.id + '-error').hidden = ok
    return ok
  }

  form.addEventListener('input', event => {
    if (event.target.hasAttribute('aria-invalid')) check(event.target)
    updatePoster()
  })
  form.addEventListener('submit', event => {
    event.preventDefault()
    const missing = [...fields, consent].filter(field => !check(field))
    if (missing.length) {
      missing[0].focus()
      return
    }
    updatePoster()
    form.reset()
    form.hidden = true
    const received = one('.received')
    received.hidden = false
    received.focus({preventScroll:true})
    if (received.getBoundingClientRect().top < one('header').offsetHeight) {
      received.scrollIntoView({block:'center'})
    }
  })
  form.querySelector('button').hidden = false
  updatePoster()
}

const panels = all('.subjects article')
if (panels.length) {
  const links = all('.switcher a')
  const arrows = one('.selector .arrows')
  const currentIndex = () => Math.max(0, links.findIndex(link => link.hash === location.hash))
  let active = currentIndex()

  function select(index, animate = true) {
    active = (index + panels.length) % panels.length
    arrows.hidden = reduced.matches
    panels.forEach((panel, i) => {
      panel.hidden = !reduced.matches && i !== active
      if (i === active) links[i].setAttribute('aria-current','true')
      else links[i].removeAttribute('aria-current')
    })
    if (!animate || reduced.matches) return
    history.replaceState(null, '', links[active].hash)
    const panel = panels[active]
    panel.querySelector('h2').animate(
      [{transform:'scale(.76)'}, {transform:'scale(1)'}],
      {duration:430,easing:'cubic-bezier(.22,.86,.25,1)'})
    panel.querySelector('.ribbons').animate(
      [{transform:'scale(1.5)',opacity:.25}, {transform:'scale(1)',opacity:1}],
      {duration:580,easing:'ease-out'})
  }

  links.forEach((link,i) => link.addEventListener('click',event => {
    if (reduced.matches || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    if (i !== active) select(i)
  }))
  arrows.children[0].onclick = () => select(active - 1)
  arrows.children[1].onclick = () => select(active + 1)
  window.addEventListener('hashchange', () => select(currentIndex(), false))
  reduced.addEventListener('change', () => select(currentIndex(), false))
  select(active, false)
  one('.subjects').setAttribute('aria-live','polite')
}

const steps = all('.journey section')
if (steps.length) {
  const header = one('header')
  const weave = one('.intro .weave')
  const scenes = steps.map(step => ({
    word: step.querySelector('.verb strong'),
    lines: step.querySelector('.ribbons'),
    roles: step.querySelector('.roles')
  }))
  let frame = 0
  function paint() {
    frame = 0
    const top = header.offsetHeight
    const view = innerHeight - top
    const center = top + view * .52
    const motion = !reduced.matches
    const boxes = scenes.map(({word, roles}) => ({
      title: word.parentElement.getBoundingClientRect(),
      text: roles.getBoundingClientRect()
    }))
    const intro = weave.getBoundingClientRect()
    weave.style.transform = motion ? 'scale(' + (1 + .16 * clamp((top - intro.top) / intro.height)) + ')' : ''
    scenes.forEach(({word, lines, roles}, i) => {
      const {title, text} = boxes[i]
      const progress = clamp((center - text.top) / text.height)
      const reveal = ease(clamp((innerHeight - title.top) / Math.min(view * .75, title.height * 1.4)))
      word.style.transform = motion ? 'scale(' + (.67 + .33 * reveal) + ')' : ''
      lines.style.transform = motion ? 'scale(' + (1.32 - .32 * reveal + .18 * progress) + ')' : ''
      roles.style.setProperty('--filled', motion ? ease(progress) : 1)
    })
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint)
  }
  window.addEventListener('scroll', schedule, {passive:true})
  window.addEventListener('resize', schedule)
  reduced.addEventListener('change', schedule)
  document.fonts.ready.then(schedule)
  paint()
}
