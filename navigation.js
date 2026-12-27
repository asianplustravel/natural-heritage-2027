const primaryLinks={home:'Home',itinerary:'Itinerary','trip-info':'Trip Info',essentials:'Travel Essentials',safety:'Safety & Contacts',gallery:'Gallery'}
const moreLinks={care:'Comfort & Care',faq:'Travel FAQ',about:'About APT',presentation:'Tour Slides',included:'What’s Included',video:'Tour Video'}
const links=obj=>Object.entries(obj).map(([id,label])=>'<a href="#'+id+'">'+esc(label)+'</a>').join('')
const panel=one('#menuPanel'),toggle=one('#more'),menu=one('#tripMenu'),bar=one('header'),actions=one('.actions')
const compact=matchMedia('(max-width: 1199px)')
function setOpen(open){panel.hidden=!open;toggle.setAttribute('aria-expanded',String(open))}
function layout(){
 setOpen(false)
 toggle.querySelector('span').textContent=compact.matches?'Menu':'More'
 bar.append(actions)
 write('#primaryLinks',compact.matches?'':links(primaryLinks))
 panel.innerHTML=(compact.matches?links(primaryLinks)+'<small>More</small>':'')+links(moreLinks)+`<a href="../">All trips</a>`
 if(compact.matches)panel.append(actions)
}
layout()
compact.addEventListener('change',layout)
toggle.onclick=()=>setOpen(panel.hidden)
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){setOpen(false);toggle.focus()}})
document.addEventListener('focusin',e=>{if(!menu.contains(e.target))setOpen(false)})
function go(hash){
 const el=document.getElementById(hash.slice(1)||'home')
 if(!el)return
 if(el.tagName==='DETAILS')el.open=true
 const target=el.tagName==='DETAILS'?el.querySelector('summary'):el
 if(target!==el||target.tabIndex>=0)target.focus({preventScroll:true})
 else{target.tabIndex=-1;target.focus({preventScroll:true})}
 el.scrollIntoView({block:'start'})
}
document.addEventListener('click',e=>{
 const link=e.target.closest('a')
 if(!menu.contains(e.target)||link||e.target.closest('#openSlides'))setOpen(false)
 if(!link||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
 const href=link.getAttribute('href')
 if(!href?.startsWith('#'))return
 e.preventDefault()
 const hash=href==='#'?'#home':href
 if(location.hash!==hash)location.hash=hash
 go(hash)
})
window.addEventListener('hashchange',()=>go(location.hash))
if(location.hash)requestAnimationFrame(()=>go(location.hash))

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
