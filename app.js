const gallery = document.querySelector('section')
const slides = [
  ['hero-natal-campanha','A ceia'],
  ['sobremesa-natal','Doces momentos'],
  ['presente-natal','Para presentear']
]
let current = 0
const cards = slides.map(([photo,title],index) => {
  const card = document.createElement('figure')
  card.innerHTML = '<img alt="" src="assets/'+photo+'.webp"><figcaption>'+title+'</figcaption>'
  card.onclick = () => show(index === current ? current+1 : index)
  gallery.append(card)
  return card
})
function show(index){
  current = (index+3)%3
  cards.forEach((card,i)=>{
    const side = (i-current+4)%3-1
    card.style.zIndex = side ? 0 : 1
    card.style.clipPath = side ? "circle(0% at 50% 50%)" : "circle(75% at 50% 50%)"
    card.style.opacity = side ? 0 : 1
    card.style.transition = side ? "opacity .6s .6s" : "clip-path 1.2s ease, opacity .1s"
  })
  document.querySelector('nav span').textContent = slides[current][1]
}
show(0)
let timer
const play = document.querySelector('#play')
function toggle(){
  if(timer){
    clearInterval(timer)
    timer = null
  }else{
    timer = setInterval(()=>show(current+1),4200)
  }
  play.textContent = timer ? 'Pausar' : 'Ativar 3D'
}
play.onclick = toggle
toggle()
document.querySelector('nav button').onclick = ()=>show(current-1)
document.querySelector('nav button:nth-of-type(2)').onclick = ()=>show(current+1)
const guests = document.querySelector('input')
function render(){
  const count = Math.min(100,Math.max(1,guests.valueAsNumber||1))
  document.querySelector('#items').innerHTML = ['Assado','Arroz cru','Farofa','Sobremesa'].map((food,i)=>
    '<label><input type="checkbox"> '+food+' · '+count*[250,60,50,120][i]+' g</label>'
  ).join('')
}
guests.oninput = render
render()

{
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let explicitMotion = true
  play.addEventListener('click', () => {
    explicitMotion = Boolean(timer)
    schedule()
  })
  const title = document.querySelector('h1')
  const stage = document.querySelector('section')

  const scenes = Array.from(document.querySelectorAll('.scene'), element => ({
    element,
    image: element.querySelector('img'),
    words: element.querySelector('.words')
  }))
  let pending = false
  function paint() {
    pending = false
    if (!explicitMotion) {
      stage.style.transform = ""
      title.style.removeProperty("--rise")
      for (const {element,image,words} of scenes) {
        element.style.removeProperty("--pop")
        image.style.transform = ""
        if (words) words.style.transform = ""
      }
      return
    }
    const height = innerHeight
    const offset = Math.min(scrollY, height)
    title.style.setProperty('--rise', -offset * .38 + 'px')
    const exit = offset / height
    stage.style.transform = "perspective(1100px) rotateX(" + (-exit * 5) + "deg) scale(" + (1 + exit * .18) + ")"
    for (const {element,image,words} of scenes) {
      const rect = element.getBoundingClientRect()
      if (rect.bottom < 0 || rect.top > height) continue
      const progress = (height - rect.top) / (height + rect.height)
      const depth = progress - .5
      const direction = element.classList.contains("gift") ? -1 : 1
      const angle = Math.sin(depth * Math.PI)
      const pop = Math.pow(Math.cos(depth * Math.PI), 4)
      element.style.setProperty("--pop", pop)

      const distance = Math.max(rect.width, rect.height) * 1.8
      image.style.transform = [
        "perspective(" + distance + "px)",
        "rotateY(" + direction * angle * 9 + "deg)",
        "rotateX(" + angle * -6 + "deg)",
        "translate3d(" + direction * angle * 1 + "%," + angle * 4 + "%," + distance * .035 * pop + "px)",
        "scale(" + (1.18 - .05 * pop) + ")"
      ].join(" ")
      if (words) words.style.transform = 'translateY(' + (-depth * 48) + 'px)'
    }
  }
  function schedule() {
    if (!pending) requestAnimationFrame(paint)
    pending = true
  }
  window.addEventListener('scroll', schedule, {passive:true})
  window.addEventListener('resize', schedule)
  reduced.addEventListener('change', schedule)
  paint()
}





const copyNote = document.querySelector('#copyNote')
copyNote.onclick = async () => {
  const name = document.querySelector('#recipient').value.trim()
  const message = document.querySelector('#note textarea')
  try {
    await navigator.clipboard.writeText((name ? 'Para ' + name + ',\n\n' : '') + message.value)
    copyNote.textContent = 'Bilhete copiado ✓'
  } catch {
    message.select()
    copyNote.textContent = 'Copie o texto selecionado'
  }
}
document.querySelector('#note').oninput = () => {
  copyNote.textContent = 'Copiar bilhete'
}
