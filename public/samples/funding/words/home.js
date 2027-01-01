const one = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const clamp = n => Math.min(1, Math.max(0, n))
const ease = n => n * n * (3 - 2 * n)
const sequence = one('.sequence')
const stage = one('.stage')
const slides = all('.slides article')
const headings = all('.slides h2')
const controls = all('.track button')
const [prev, next] = all('.arrows button')
const down = one('.down')
const light = one('.light')
const ribbons = one('.stage .ribbons')
const last = slides.length - 1

// 한 줄씩 간격과 곡률을 바꿔 지폐의 물결무늬를 그린다.
function engraving(node, width, height, count, path, weight, opacity) {
  const lines = Array.from({length:count}, (_,i) => '<path d="'+path(i/(count-1))+'"/>')
  node.innerHTML = '<svg aria-hidden="true" viewBox="0 0 '+width+' '+height+'" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width="'+weight+'" opacity="'+opacity+'">'+lines.join('')+'</svg>'
}
for (const node of all('.ribbons')) {
  engraving(node,1440,820,54, t =>
    `M-70 ${90+t*485} C${235+t*205} ${380+t*65} ${-180+t*540} ${805-t*170} ${590-t*410} 900
     M1510 ${730-t*485} C${1205-t*205} ${440-t*65} ${1620-t*540} ${15+t*170} ${850+t*410} -80`, .87,.49)
}
engraving(one('.response-art'),600,250,40,t =>
  `M${130+340*t} -20 C600 20 ${280+190*t} ${40+210*t} 650 ${130+110*t}`,.8,.48)
engraving(one('.weave'),320,300,57,t => {
  const angle = 2*Math.PI*t
  const x = 58*Math.cos(angle), y = 92*Math.sin(angle)
  return `M160 150 C${-25+x} ${-145+y} ${-25-x} ${445-y} 160 150 C${345+x} ${-145+y} ${345-x} ${445-y} 160 150`
},.8,.78)

function appear(element) {
  if (!reduced.matches) element.animate([{opacity:.45,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'})
}
const questions = all('.questions button')
const answers = all('.answers article')
function answer(index) {
  if (questions[index].getAttribute('aria-pressed') === 'true') return
  questions.forEach((button,i) => {
    button.setAttribute('aria-pressed',i===index)
    answers[i].setAttribute('aria-hidden',i!==index)
  })
  appear(answers[index])
}
questions.forEach((button,i) => {
  button.addEventListener('pointermove', e => {if(e.pointerType==='mouse' && (e.movementX || e.movementY)) answer(i)})
  button.addEventListener('focus',() => answer(i))
  button.addEventListener('click',() => {
    answer(i)
    if (innerWidth<=900 && one('.answers').getBoundingClientRect().top>innerHeight*.64) {
      one('.cases').scrollIntoView({block:'start'})
    }
  })
  headings[i].querySelector('a').addEventListener('click',event => {
    event.preventDefault()
    answer(i)
    one('.cases').scrollIntoView({block:'start'})
    button.focus({preventScroll:true})
  })
})
answer(Math.max(0,answers.findIndex(el => '#'+el.id===location.hash)))
const topics = all('.topics button')
const topic = one('.closing strong')
const prompts = ['언제 어떤 비용을 쓰실 예정인가요?', '제품을 어디에 판매할 계획인가요?', '시제품을 누구에게 보여 주고 싶으세요?', '거래처가 요청한 인증이 있나요?']
topics.forEach((button,i) => button.addEventListener('click',() => {
  topics.forEach(b => b.setAttribute('aria-pressed',b===button))
  topic.className = ['', 'long','medium',''][i]
  topic.textContent = button.textContent
  one('.closing p').textContent = prompts[i]
  appear(topic)
}))
all('[data-open]').forEach(button => button.addEventListener('click',() => document.getElementById(button.dataset.open).showModal()))
document.body.classList.add('enhanced')

// 스크롤 좌표는 바꾸지 않는다. 손을 뗀 뒤에는 가까운 낱말이 완전히 읽히는 상태로 마친다.
let active = -1, offset = 0, stride = 0, frame = 0, previousTime = 0
let current = 0, goal = 0, running = false
const verbs = all('.process h3')
function paint(progress) {
  const base = Math.floor(progress)
  const part = progress-base
  const index = Math.round(progress)
  const entering = index!==base
  const phase = entering ? 1-part : part
  const zoom = clamp((phase-.18)/.32)
  const ink = ease(clamp((phase-.34)/.16))
  if (active!==index) {
    active=index
    slides.forEach((s,i) => {
      s.classList.toggle('current',i===index)
      controls[i].setAttribute('aria-pressed',i===index)
    })
    stage.classList.toggle('dark',!!(index%2))
    stage.classList.toggle('third',index===2)
    one('.track span').textContent = '0'+(index+1)
    prev.disabled=index===0
    next.disabled=index===last
    down.style.visibility = index===last ? 'hidden' : ''
  }
  const scale = entering ? 1-.34*ease(zoom) : 1 + .42*phase + 8.6*zoom**3
  const heading = headings[index]
  const rise = entering ? 31*zoom*zoom : 0
  heading.style.transform = 'translateY(calc(-50% + '+rise+'svh)) scale('+scale+')'
  heading.style.opacity = entering ? 1-.7*ink : 1
  heading.nextElementSibling.style.opacity = 1-ease(clamp((phase-.19)/.07))
  one('.stage h1').style.opacity = 1-ease(clamp((phase-.18)/.065))
  stage.style.setProperty('--plate',ease(clamp((phase-.23)/.07)))
  light.style.transform = 'scale('+(1+phase*1.8)+')'
  ribbons.style.transform = 'scale('+(1+phase*.7)+')'
  ribbons.style.opacity = 1-zoom
  light.style.opacity = 1-zoom
  stage.style.setProperty('--wash',entering ? 0 : ink)
}
function tick(time) {
  frame = 0
  if (!running) return
  const delta = previousTime ? Math.min(40,time-previousTime) : 16
  const distance = goal-current
  const step = delta * (Math.abs(distance) > .11 ? .00185 : .00125)
  current += Math.sign(distance)*Math.min(Math.abs(distance),step)
  paint(current)
  previousTime = time
  if (current!==goal) frame=requestAnimationFrame(tick)
  else previousTime=0
}
function update() {
  if(!running) return
  const p = Math.max(0,Math.min(last,(scrollY-offset)/stride))
  // 손이 경계에서 조금 오가도 같은 전환을 되풀이하지 않는다.
  let index = Math.round(goal)
  if (p>index+.46 || p<index-.6) index = Math.round(p+.06)
  goal = index+Math.max(0,Math.min(.174,(p-index)*.38))
  if (Math.abs(current-goal)>1.19 || active===-1) {
    current=goal
    paint(current)
  }
  if (!frame && current!==goal) frame=requestAnimationFrame(tick)
}
function layout() {
  const head = one('header').offsetHeight
  running = !reduced.matches && innerHeight-head>=(innerWidth<=365?465:520) && innerWidth>=320 &&
    (innerWidth>680 || innerHeight-head>=innerWidth*1.34)
  sequence.classList.toggle('live',running)
  active=-1
  if(!running){
    stage.classList.remove('dark','third')
    for(const node of [stage,light,ribbons,one('.stage h1'),...headings,...all('.slides article>div')]) node.removeAttribute('style')
    return
  }
  offset = sequence.getBoundingClientRect().top + scrollY - head
  stride = (sequence.offsetHeight-stage.offsetHeight)/3.1
  update()
}
function choose(i) {
  if(i<0 || i>last) return
  window.scrollTo({top:offset+stride*i,behavior:'instant'})
  update()
}
prev.onclick=()=>choose(active-1)
next.onclick=down.onclick=()=>choose(active+1)
controls.forEach((button,i) => button.onclick=()=>choose(i))
function emphasize() {
  const distances=verbs.map(v=>{
    const row=v.parentElement.getBoundingClientRect()
    return Math.abs(row.top+row.height/2-innerHeight*.53)
  })
  const focus=distances.indexOf(Math.min(...distances))
  const wave = one('.weave')
  const y=clamp(1-wave.getBoundingClientRect().top/innerHeight)
  wave.style.transform=reduced.matches?'none':'scale('+(.72+.36*ease(y))+')'
  verbs.forEach((v,i) => {
    const amount = reduced.matches ? 1 : clamp(1-distances[i]/(innerHeight*.52))
    v.style.transform='scale('+(.77+.23*amount)+')'
    v.parentElement.classList.toggle('picked',i===(reduced.matches?0:focus))
  })
}
let verbFrame
window.addEventListener('scroll',() => {
  update()
  if (!verbFrame) verbFrame=requestAnimationFrame(()=>{emphasize();verbFrame=0})
},{passive:true})
window.addEventListener('resize',()=>{layout();emphasize()})
reduced.addEventListener('change',()=>{layout();emphasize()})
layout()
emphasize()
