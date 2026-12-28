const assetRoot = new URL('.', document.currentScript.src)
const asset = path => new URL(path, assetRoot).href
const one=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const pending='To be confirmed'
const dateAt=i=>new Date(Date.parse(trip.start+'T00:00:00Z')+86400000*i)
const fmt=(i,opts={day:'numeric',month:'short'})=>dateAt(i).toLocaleDateString('en-GB',{...opts,timeZone:'UTC'})
const full={day:'numeric',month:'long',year:'numeric'}
const range=(a,b)=>fmt(a,{day:'numeric',...(dateAt(a).getUTCMonth()!==dateAt(b).getUTCMonth()?{month:'long'}:{})})+' – '+fmt(b,full)
const todayIndex=(now=new Date())=>{
 const parts=new Intl.DateTimeFormat('en-US',{timeZone:trip.zone,year:'numeric',month:'numeric',day:'numeric'}).formatToParts(now)
 const get=k=>Number(parts.find(p=>p.type===k).value)
 return (Date.UTC(get('year'),get('month')-1,get('day'))-dateAt(0))/86400000
}
const clampDay=i=>Math.min(days.length-1,Math.max(0,i))
const write=(selector,markup)=>one(selector).innerHTML=markup
document.title=[trip.title,trip.subtitle].filter(Boolean).join(' ')+' | Asian Plus Travel'
all('a[href="#pdf"]').forEach(a=>a.href=asset(trip.pdf))
if(!trip.video)one('#video').hidden=true
// Reserve the poster's space, but only fetch it close to the viewport.
const posterImage=one('#tourPoster img')
function loadPoster(){
 if(!trip.video||!posterImage.isConnected||posterImage.hasAttribute('src'))return
 posterImage.srcset=posterImage.dataset.mobile+' 720w, '+posterImage.dataset.poster+' 1080w'
 posterImage.sizes='(max-width:600px) min(88vw, 360px), 650px'
 posterImage.src=posterImage.dataset.poster
}
if('IntersectionObserver' in window){
 const posterObserver=new IntersectionObserver(entries=>{
  if(!entries.some(entry=>entry.isIntersecting))return
  posterObserver.disconnect()
  loadPoster()
 },{rootMargin:'160px'})
 posterObserver.observe(posterImage)
}else loadPoster()
const tourPlayer=one('#video iframe')
tourPlayer.title=trip.title+' '+trip.subtitle
one('#tourPoster').addEventListener('click',event=>{
 if(!trip.video||!navigator.onLine||document.documentElement.hasAttribute('data-saved-copy'))return
 tourPlayer.src='https://www.youtube-nocookie.com/embed/'+trip.video+'?autoplay=1&start=0&playsinline=1&rel=0'
 event.currentTarget.remove()
 tourPlayer.hidden=false
 tourPlayer.focus({preventScroll:true})
})
one('.videoIntro p').textContent=trip.videoIntro
one('.videoIntro a').href='https://www.youtube.com/watch?v='+trip.video+'&t=0s'
write('#flights tbody',trip.flights.map(f=>'<tr><td>'+fmt(f.day-1,{...full,month:'short'})+'</td><th scope="row">'+esc(f.number)+'</th><td>'+esc(f.route)+'</td><td>'+esc(f.hours)+'</td></tr>').join(''))
const fields=rows=>'<dl>'+rows.filter(([,v])=>v).map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl>'
function hotelImages(h,id){
 if(!h.photos?.length)return ''
 return '<div class="hotelImages">'+h.photos.map((photo,k)=>
 '<button type="button" data-hotel="'+id+'" data-photo="'+k+'" aria-haspopup="dialog" aria-label="Enlarge '+esc(h.name)+' · '+esc(photo.label)+'"><img loading="lazy" decoding="async" src="'+esc(asset(photo.preview||photo.file))+'" alt="'+esc(photo.alt)+'"><span>'+esc(photo.label)+' <i aria-hidden="true">⤢</i></span></button>'
 ).join('')+'<a target="_blank" rel="noopener noreferrer" href="'+esc(h.photoSource)+'">Photos: '+esc(h.credit)+'</a></div>'
}
write('#stays','<p>'+esc(trip.hotelNote)+'</p><p>Tap a photo to enlarge it. Photos are for reference. Your room and bed layout may vary.</p>'+trip.hotels.map((h,id)=>{
 const dates=days.flatMap((d,i)=>d.hotel===id?[i]:[])
 if(!dates.length)return ''
 return '<div class="stay"><div class="stayBody"><small>'+range(dates[0],dates.at(-1)+1)+' · '+esc(h.location)+'</small><strong>'+esc(h.name)+'</strong><address>'+esc(h.address)+'</address><a class="hotelPhone" href="tel:'+esc(h.tel)+'">'+esc(h.label)+'</a>'+'</div>'+hotelImages(h,id)+'<div class="hotelTools"><a href="'+esc(h.map)+'" target="_blank" rel="noopener">Google Maps</a><button type="button" class="copyStay">Copy address</button><output aria-live="polite"></output></div></div>'
}).join(''))
write('#terms',['included','excluded'].map(k=>'<h4>'+k[0].toUpperCase()+k.slice(1)+'</h4><ul>'+trip[k].map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>').join(''))
write('#transfer','<h3>'+esc(trip.arrival)+'</h3><p>'+esc(trip.transport)+'</p>'+fields([['Meeting point',trip.meeting||pending],['Luggage allowance',trip.luggage||pending]]))
const call=(label,n)=>'<a class="pill" href="tel:'+n.replace(/[^+0-9]/g,'')+'">'+esc(label)+' · '+esc(n)+'</a>'
write('#team',call('Asian Plus Travel office',trip.teamPhone)+(trip.guidePhone?call('Tour guide',trip.guidePhone):'')+(trip.hours?'<p>'+esc(trip.hours)+'</p>':''))
all('.chat,[aria-label="WhatsApp"]').forEach(a=>a.href=trip.whatsapp)
one('#insurance').textContent=trip.insurance
write('.albums',days.map((d,i)=>d.album?'<a target="_blank" rel="noopener noreferrer" href="'+esc(d.album)+'"><img loading="lazy" src="'+esc(asset(d.photo))+'" alt=""><small>Day '+(i+1)+' · '+fmt(i)+'</small><strong>'+esc(d.albumTitle)+'</strong></a>':'').join(''))
const stay=d=>trip.hotels[d.hotel]?.name
const when=i=>fmt(i,{...full,weekday:'long'})
write('.dates',days.map((d,i)=>'<button aria-label="'+when(i)+'"><strong>'+fmt(i)+'</strong>'+fmt(i,{weekday:'short'})+'</button>').join(''))
function departureFields(b){
 if(b.departure)return [['Confirmed departure',b.departure]]
 return [['Planned departure',b.scheduled],['Confirmed departure',pending]]
}
function mealLabel(meals){return meals.length < 2 ? meals.join('') : meals.slice(0,-1).join(', ') + ' & ' + meals[meals.length-1]}
function departureNote(b){
 if(b.departure)return '<p class="departureNote"><strong>Confirmed departure · '+esc(b.departure)+'</strong></p>'
 if(!b.scheduled)return ''
 return '<p class="departureNote"><strong>Planned departure · '+esc(b.scheduled)+'</strong><br>Check the final time with your guide.</p>'
}
write('#details',days.map((d,i)=>{
 return '<article><img loading="lazy" src="'+esc(asset(d.photo))+'" alt=""><div><b>Day '+(i+1)+' · '+fmt(i)+' · '+esc(d.place)+'</b><h3>'+esc(d.title)+'</h3>'+departureNote(d.briefing)+d.paragraphs.map(line=>'<p>'+line+'</p>').join('')+'<aside>'+(stay(d)?'Overnight at '+esc(stay(d))+'<br>':'')+esc(mealLabel(d.meals))+'</aside></div></article>'
}).join(''))
function dayGuide(d,i){
 if(!d.route?.length)return ''
 const prev=days[i-1],checkout=prev&&prev.hotel!==d.hotel
 const note=checkout?'Check out of '+stay(prev)+'. Return your key and check your luggage.':prev?'You’re staying at '+stay(prev)+' again tonight. Leave your main luggage in your room.':'Keep your travel documents handy for arrival.'
 return '<details class="routeBox"><summary>Route &amp; travel notes</summary><ol class="stops">'+d.route.map(stop=>'<li>'+esc(stop)+'</li>').join('')+'</ol><p>'+esc(note)+'</p>'+'</details>'
}

function show(i){
 const d=days[i],b=d.briefing,t=todayIndex()
 one('#period').textContent=(t<0?'Trip starts on '+fmt(0,full):t>=days.length?'Trip completed · '+range(0,days.length-1):'Today · '+when(t))+' · '+trip.timeLabel+' time'
 all('.dates button').forEach((el,j)=>el.setAttribute('aria-pressed',String(j===i)))
 all('#details article').forEach((a,j)=>a.hidden=j!==i)
 write('#brief','<div class="briefHead"><small>Daily Briefing</small><span>Day '+(i+1)+' of '+days.length+'</span></div><h3>'+when(i)+'</h3>'+(b.notice&&b.updated?'<p class="notice">'+esc(b.notice)+'</p>':'')+
 fields([['Meeting point',b.meeting||(i===0?trip.meeting:'')||pending],...departureFields(b),['Key activities',b.highlights],['Meals',mealLabel(d.meals)],['Overnight',stay(d)],['Walking',b.walking],['What to bring',b.bring],['Comfort tip',b.comfort],['Last updated',b.updated]])+dayGuide(d,i)+'<div class="dayActions"><a href="'+esc(dayURL(i,'details').href)+'">Full itinerary for Day '+(i+1)+' ↓</a><button type="button" id="copyDay">Copy Day '+(i+1)+' link</button></div><div id="dayStatus" role="status"></div>')
 const copy=one('#copyDay')
 copy.onclick=async()=>{
  const url=dayURL(i)
  url.search=''
  url.searchParams.set('day',String(i+1))
  const status=one('#dayStatus')
  try{
   await navigator.clipboard.writeText(url.href)
   status.textContent='Day '+(i+1)+' link copied.'
  }catch{
   const input=document.createElement('input')
   input.readOnly=true
   input.value=url.href
   input.setAttribute('aria-label','Day '+(i+1)+' link')
   status.replaceChildren('Select and copy this link.',input)
   input.focus()
   input.select()
  }
 }
}
let activePlan='today',selectedDay=0,calendarDay=todayIndex()
function choosePlan(mode,index,now=todayIndex()){
 activePlan=mode
 calendarDay=now
 const desired=mode==='today'?now:mode==='tomorrow'?now+1:index
 selectedDay=clampDay(desired)
 show(selectedDay)
 const message=one('#planMessage')
 message.replaceChildren()
 if(mode==='tomorrow'){
  if(desired<0)message.textContent='No tour tomorrow. Previewing Day 1, '+when(0)+'.'
  else if(desired>=days.length)message.textContent='No tour tomorrow. The last day is '+when(days.length-1)+'. Showing the final day.'
  else message.textContent='Tomorrow · '+when(selectedDay)+' · '+days[selectedDay].place
 }
 if(mode==='today'&&(now<0||now>=days.length))message.textContent=now<0?'Previewing the first day of your trip.':'Showing the last day of your trip.'
 if(selectedDay<days.length-1){
  const next=document.createElement('button')
  next.type='button'
  next.textContent='Next day · '+fmt(selectedDay+1)+' →'
  next.onclick=()=>openPlan('date',selectedDay+1)
  message.append(next)
 }
 message.hidden=!message.textContent
 for(const btn of all('.planActions button'))btn.setAttribute('aria-pressed',String(btn.dataset.plan===mode))
}
function dayURL(i,section='itinerary'){
 const url=new URL(location.href)
 url.searchParams.set('day',String(i+1))
 url.hash=section
 return url
}
function linkedDay(){
 const value=new URL(location.href).searchParams.get('day')
 return /^[1-9]\d*$/.test(value)&&Number(value)<=days.length?Number(value)-1:null
}
function openPlan(mode,index){
 choosePlan(mode,index)
 const url=dayURL(selectedDay)
 if(location.href!==url.href)history.pushState(null,'',url)
 one('#itinerary').scrollIntoView({block:'start'})
}
function restorePlan(){
 const day=linkedDay()
 if(day===null)choosePlan('today')
 else choosePlan('date',day)
}
all('.dates button').forEach((el,i)=>el.onclick=()=>openPlan('date',i))
all('[data-plan]').forEach(el=>el.addEventListener('click',event=>{
 if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
 event.preventDefault()
 openPlan(el.dataset.plan)
}))
restorePlan()
if(!location.hash&&linkedDay()!==null)requestAnimationFrame(()=>one('#itinerary').scrollIntoView({block:'start'}))
window.addEventListener('popstate',()=>{
 const day=linkedDay()
 if(day!==null&&day!==selectedDay)choosePlan('date',day)
 else if(day===null&&activePlan!=='today')restorePlan()
})
function checkDay(){
 if(todayIndex()===calendarDay)return
 choosePlan(activePlan,selectedDay)
 if(linkedDay()!==null&&activePlan!=='date')history.replaceState(null,'',dayURL(selectedDay,location.hash||'itinerary'))
}
document.addEventListener('visibilitychange',checkDay)
window.addEventListener('pageshow',checkDay)
setInterval(checkDay,60000)

document.body.dataset.print=document.title+' · '+range(0,days.length-1)

const hotelViewer=one('#hotelViewer')
let selectedHotel,photoNumber,photoTrigger
function displayPhoto(n){
 const hotel=trip.hotels[selectedHotel],count=hotel.photos.length
 photoNumber=(n+count)%count
 const photo=hotel.photos[photoNumber]
 one('#hotelPhotoTitle').textContent=hotel.name
 const img=hotelViewer.querySelector('img')
 img.alt=photo.alt
 img.src=asset(photo.file)
 hotelViewer.querySelector('output').textContent=photo.label+' · '+(photoNumber+1)+' / '+count
}
one('#stays').addEventListener('click',e=>{
 const button=e.target.closest('button[data-photo]')
 if(!button)return
 photoTrigger=button
 selectedHotel=Number(button.dataset.hotel)
 displayPhoto(Number(button.dataset.photo))
 hotelViewer.showModal()
})
one('#photoClose').onclick=()=>hotelViewer.close()
one('#photoPrev').onclick=()=>displayPhoto(photoNumber-1)
one('#photoNext').onclick=()=>displayPhoto(photoNumber+1)
hotelViewer.addEventListener('keydown',e=>{
 if(['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault()
  displayPhoto(photoNumber+(e.key==='ArrowRight'?1:-1))
 }
})
hotelViewer.addEventListener('close',()=>photoTrigger?.focus({preventScroll:true}))

// Fetch separately so personal data is not included in saved offline guides.
async function loadVanAllocation(){
 const fallback=one('#vanFallback')
 try{
  const response=await fetch(asset('natural-heritage-2027/van-allocation.json?v=20261228'),{cache:'no-store',credentials:'omit'})
  if(!response.ok)throw Error('Allocation unavailable')
  const vans=await response.json()
  if(!Array.isArray(vans)||!vans.length)throw Error('Empty allocation')
  renderVanAllocation(vans)
  if(location.hash==='#van-allocation')one('#van-allocation').scrollIntoView({block:'start'})
 }catch{
  fallback.hidden=false
  fallback.textContent='Connect to the internet and reload to see your van and room. You can also contact the tour team below.'
 }
}
function renderVanAllocation(vans){
 const input=one('#vanSearch'),groups=one('#vanGroups')
 const normalize=value=>value.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
 function filter(){
  const words=input.value.trim().split(/\s+/).map(normalize).filter(Boolean)
  let count=0
  groups.replaceChildren()
  vans.forEach((rooms,k)=>{
   const matches=name=>words.every(word=>normalize(name).includes(word))
   const selected=rooms.filter(room=>room.guests.some(matches))
   if(!selected.length)return
   const total=rooms.flatMap(room=>room.guests).length
   const block=document.createElement('details')
   const summary=document.createElement('summary')
   const icon=(id,width,height)=>'<svg aria-hidden="true" width="'+width+'" height="'+height+'"><use href="#'+id+'"/></svg>'
   summary.innerHTML=icon('minivan',37,25)+'<strong>Van '+(k+1)+'</strong><span>'+total+' travellers</span>'
   block.append(summary)
   for(const room of selected){
    const row=document.createElement('div')
    row.className='roomRow'
    const guests=document.createElement('div')
    for(const name of room.guests){
     const found=matches(name)
     if(found)count++
     const person=document.createElement(found&&words.length?'mark':'span')
     person.textContent=name
     guests.append(person)
    }
    const bed=document.createElement('div')
    bed.className='bedType'
    const single=icon('narrow',26,24)
    const beds={Twin:[single+single,'2 beds'],Double:[icon('wide',40,24),'1 large bed'],Single:[single,'1 bed']}
    const [picture,description]=beds[room.type]
    bed.innerHTML='<div>'+picture+'</div><strong>'+room.type+'</strong><span>'+description+'</span>'
    row.append(guests,bed)
    block.append(row)
   }
   block.open=!!words.length
   groups.append(block)
  })
  one('#vanResult').textContent=!words.length?'Select a van to see who shares each room and the bed type.':count?count+(count===1?' match':' matches'):'No matches. Check the spelling or ask your guide.'
 }
 input.oninput=filter
 filter()
 one('#vanRoster').hidden=false
 one('#vanFallback').hidden=true
}
loadVanAllocation()
window.addEventListener('online',()=>{if(one('#vanRoster').hidden)loadVanAllocation()})
