const menuSymbols={
 'program-files':'M5 2h9l5 5v15H5zM14 2v6h5M8 12h8M8 16h6',
 home:'M3 11 12 3l9 8M5 10v11h5v-7h4v7h5V10',
 itinerary:'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4m-8 7h2m4 0h2m-8 4h2',
 'trip-info':'M9 7V4h6v3M3 7h18v13H3zM7 7v13M17 7v13',
 'trip-guidelines':'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 gallery:'M3 4h18v16H3zM4 17l5-5 4 4 3-3 5 5M16 8a1 1 0 1 0 .1 0',
 'van-allocation':'M2 17V5h14l5 7v5h-2M8 17h7M2 12h19M8 5v7m6-7v7M8 17a2 2 0 1 0-4 0 2 2 0 1 0 4 0M19 17a2 2 0 1 0-4 0 2 2 0 1 0 4 0',
 care:'M12 21 4 13C-2 5 7 0 12 7c5-7 14-2 8 6Z',
 faq:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 9a3 3 0 1 1 4 3q-1 .5-1 2m0 3v.2',
 about:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v6m0-10v.3',
 presentation:'M2 4h20M4 4v13h16V4M12 17v4m-3 0h6M8 12l3-3 2 2 3-3',
 included:'M3 12l6 6L21 5',
 video:'M3 5h18v14H3zM10 9v6l5-3z',
 directory:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'
}
function menuIcon(id){
 return '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"><path d="'+menuSymbols[id]+'"/></svg>'
}
const primaryLinks={home:'Home',itinerary:'Daily Briefing','trip-info':'Trip Info','trip-guidelines':'Trip Guidelines',gallery:'Gallery'}
const moreLinks={'van-allocation':'Van & Room List',care:'Comfort & Care',faq:'Travel FAQ',about:'About APT',presentation:'Tour Slides',included:'What’s Included',video:'Tour Video'}
const links=obj=>Object.entries(obj).map(([id,label])=>'<a href="#'+id+'">'+esc(label)+'</a>').join('')
const panel=one('#menuPanel'),toggle=one('#more'),menu=one('#tripMenu'),bar=one('header'),actions=one('.actions')
const compact=matchMedia('(max-width: 1199px)')
function setOpen(open){panel.hidden=!open;toggle.setAttribute('aria-expanded',String(open))}
const mobileLinks={home:'Home',itinerary:'Daily Briefing','van-allocation':'Van & Room List','trip-info':'Trip Info','trip-guidelines':'Trip Guidelines',gallery:'Gallery'}
const mobileMore={presentation:'Tour Slides',video:'Tour Video',included:'What’s Included','program-files':'Program PDFs'}
const phoneMenu=matchMedia('(max-width:720px)')
phoneMenu.addEventListener('change',layout)
function layout(){
 setOpen(false)
 toggle.querySelector('span').textContent=compact.matches?'Menu':'More'
 bar.append(actions)
 write('#primaryLinks',compact.matches?'':links(primaryLinks))
 panel.innerHTML=(compact.matches?links(primaryLinks)+'<small>More</small>':'')+links(moreLinks)+`<a href="../">All trips</a>`
 if(compact.matches){
  panel.innerHTML=phoneMenu.matches
   ?links({home:'Home',itinerary:'Daily Briefing','van-allocation':'Van & Room List','program-files':'Program PDFs','trip-info':'Trip Info','trip-guidelines':'Trip Guidelines',presentation:'Tour Slides',gallery:'Gallery',video:'Tour Video',included:'What’s Included'})
   :links(mobileLinks)+'<small>More</small>'+links(mobileMore)
  for(const link of panel.querySelectorAll('a')){
   const id=link.hash.slice(1)||'directory'
   if(menuSymbols[id])link.insertAdjacentHTML('afterbegin',menuIcon(id))
  }
  panel.append(actions)
 }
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
 if(e.defaultPrevented||!link||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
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

document.querySelectorAll('.guideTopic').forEach(topic=>{
 const summary=topic.querySelector('summary')
 topic.querySelector('.closeGuide').onclick=()=>{
  topic.open=false
  summary.focus({preventScroll:true})
  topic.scrollIntoView({block:'start'})
 }
 topic.addEventListener('toggle',()=>{
  if(topic.open && topic.getBoundingClientRect().top < bar.getBoundingClientRect().bottom)
   topic.scrollIntoView({block:'start'})
 })
})
