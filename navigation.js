/* Add [section ID, label] here. Items after the first five appear in More. */
const tripSections = [
  ['home','Home'],
  ['flights','Flights'],
  ['itinerary','Itinerary'],
  ['gallery','Photo Gallery'],
  ['hotels','Hotels'],
  ['video','Tour video'],
  ['presentation','Tour slides'],
  ['included','Inclusions & exclusions'],
  ['contact','Contact us']
]
const menu = document.querySelector('#tripMenu')
const toggle = menu.querySelector('#more')
const panel = menu.querySelector('#menuPanel')
const primary = menu.querySelector('#primaryLinks')
const compact = matchMedia('(max-width: 1100px)')
const actions = document.querySelector('header .actions')
const bar = document.querySelector('header')
const entries = tripSections.filter(([id])=>document.getElementById(id)).map(([id,label])=>{
  const link = document.createElement('a')
  link.href = '#'+id
  link.textContent = label
  return link
})
const rosterLink=document.createElement('a')
rosterLink.href='van-room.html'
rosterLink.textContent='Van & Room List'
entries.splice(3,0,rosterLink)
function setOpen(open){
  toggle.setAttribute('aria-expanded',String(open))
  panel.hidden = !open
}
function layoutMenu(){
  setOpen(false)
  toggle.querySelector('span').textContent = compact.matches ? 'Menu' : 'More'
  entries.forEach((link,i)=>(compact.matches || i>=5 ? panel : primary).append(link))
  ;(compact.matches ? panel : bar).append(actions)
  toggle.hidden = !panel.children.length
}
layoutMenu()
compact.addEventListener('change',layoutMenu)
toggle.onclick=()=>setOpen(panel.hidden)
document.addEventListener('click',e=>{
  if(!menu.contains(e.target) || e.target.closest('a,#openSlides'))setOpen(false)
})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && !panel.hidden){setOpen(false);toggle.focus()}
})
document.addEventListener('focusin',e=>{if(!menu.contains(e.target))setOpen(false)})
function goToSection(){
  const id = location.hash.slice(1)
  if(!tripSections.some(([key])=>key===id))return
  const target=document.getElementById(id)
  if(!target)return
  if(target.tagName==='DETAILS')target.open=true
  target.tabIndex=-1
  target.focus({preventScroll:true})
  target.scrollIntoView({block:'start'})
}
for(const area of [bar,document.querySelector('#quick-access')])area.addEventListener('click',e=>{
  const link=e.target.closest('a[href^="#"]')
  if(!link)return
  e.preventDefault()
  setOpen(false)
  if(location.hash!==link.hash)history.pushState(null,'',link.hash)
  goToSection()
})
window.addEventListener('hashchange',goToSection)
if(location.hash)goToSection()
document.querySelector('.arrivalLink').addEventListener('click',e=>{
  e.preventDefault()
  if(location.hash!=='#hotels')history.pushState(null,'','#hotels')
  goToSection()
})
document.querySelectorAll('.copyStay').forEach(button=>{
  const stay=button.closest('.stay')
  const hotel=stay.querySelector('strong').textContent
  const address=stay.querySelector('address')
  const status=stay.querySelector('output')
  button.setAttribute('aria-label','Copy address for '+hotel)
  button.onclick=async()=>{
    try{
      await navigator.clipboard.writeText(hotel+', '+address.textContent)
      status.textContent='Address copied'
    }catch{
      const selection=window.getSelection()
      const range=document.createRange()
      range.setStartBefore(stay.querySelector('strong'))
      range.setEndAfter(address)
      selection.removeAllRanges()
      selection.addRange(range)
      status.textContent='Select Copy to save this address.'
    }
  }
})
