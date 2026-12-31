const deck=document.querySelector('#deck'),slide=document.querySelector('#slide')
let page=1
const presentation=document.querySelector('#presentation')
const preview=presentation.querySelector('img')
// Match the inline slide to physical screen pixels. Enlarged slides stay Full HD.
function slideWidth(){
  if(deck.open)return 1920
  const pixels=(preview.clientWidth||window.innerWidth*.88)*(window.devicePixelRatio||1)
  return pixels<=960?960:pixels<=1920?1920:1920
}
const nextImage=new Image()
nextImage.fetchPriority='low'
let nearby=false
function slideURL(n){
  const original=trip.slides[n-1]
  const width=slideWidth()
  return asset(original.replace('assets/slide','assets/slides/').replace(/\.png(?=\?|$)/, '-'+width+'.webp'))
}
function prepareNext(){
  if((!nearby&&!deck.open)||navigator.connection?.saveData||!navigator.onLine)return
  const active=deck.open?slide:preview
  if(!active.complete||!active.naturalWidth)return
  const url=slideURL(page%trip.slides.length+1)
  if(nextImage.src!==url)nextImage.src=url
}
function showImage(img){
  const url=slideURL(page)
  img.alt=trip.title+' · Slide '+page
  if(img.src!==url)img.src=url
}
for(const img of [slide,preview]){
  img.addEventListener('load',prepareNext)
  img.addEventListener('error',()=>{
    if(img.src===slideURL(page))img.src=asset(trip.slides[page-1])
  })
}
if('IntersectionObserver' in window){
  new IntersectionObserver(([entry])=>{
    nearby=entry.isIntersecting
    if(nearby)prepareNext()
  },{rootMargin:'240px'}).observe(preview)
}
window.addEventListener('resize',()=>{
  if(!deck.open&&preview.hasAttribute('src')&&preview.src!==slideURL(page))showImage(preview)
})
function display(n){
  page=(n-1+trip.slides.length)%trip.slides.length+1
  for(const area of [presentation,deck])area.classList.toggle('firstPage',page===1)
  showImage(deck.open?slide:preview)
  for(const area of [presentation,deck])area.querySelector('output').textContent=page+' / '+trip.slides.length
}
let slideOpener
function enlarge(event){
  slideOpener=event.currentTarget
  deck.showModal()
  display(page)
}
deck.addEventListener('close',()=>{
  showImage(preview)
  prepareNext()
  const target=slideOpener?.getClientRects().length ? slideOpener : document.getElementById('more')
  target.focus({preventScroll:true})
})
for(const id of ['openSlides','expandSlides','slidePreview'])document.getElementById(id).onclick=enlarge
for(const id of ['deckFirst','inlineFirst'])document.getElementById(id).onclick=()=>display(1)
for(const id of ['prev','inlinePrev'])document.getElementById(id).onclick=()=>display(page-1)
for(const id of ['next','inlineNext'])document.getElementById(id).onclick=()=>display(page+1)
for(const [area,img] of [[presentation,preview],[deck,slide]]){
  area.onkeydown=e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault()
      display(page+(e.key==='ArrowRight'?1:-1))
    }
  }
  let x,y
  img.ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY}
  img.addEventListener('touchend',e=>{
    const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y
    if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)){
      if(e.cancelable)e.preventDefault()
      display(page+(dx<0?1:-1))
    }
  },{passive:false})
}
if(!document.documentElement.hasAttribute('data-saved-copy'))display(1)
