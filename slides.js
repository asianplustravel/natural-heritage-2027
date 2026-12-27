const deck=document.querySelector('#deck'),slide=document.querySelector('#slide')
let page=1
const presentation=document.querySelector('#presentation')
const preview=presentation.querySelector('img')
function display(n){
  page=(n-1+trip.slides.length)%trip.slides.length+1
  preview.src=asset(trip.slides[page-1])
  preview.alt=trip.title+' · Slide '+page
  if(deck.open){slide.src=preview.src;slide.alt=preview.alt}
  for(const area of [presentation,deck])area.querySelector('output').textContent=page+' / '+trip.slides.length
}
let slideOpener
function enlarge(event){
  slideOpener=event.currentTarget
  deck.showModal()
  display(page)
}
deck.addEventListener('close',()=>{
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
