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
one('#home').style.setProperty('--hero','url("'+asset(trip.hero)+'")')
one('#home').style.setProperty('--art','url("'+asset(trip.art)+'")')
write('#cover','<small>'+range(0,days.length-1)+'</small><h1>'+esc(trip.title)+'<i>'+esc(trip.subtitle)+'</i></h1>'+days.length+' days &nbsp;·&nbsp; '+(days.length-1)+' nights &nbsp; / &nbsp; '+esc(trip.route))
all('a[href="#pdf"]').forEach(a=>a.href=asset(trip.pdf))
if(!trip.video)one('#video').hidden=true
if(trip.video&&!document.documentElement.hasAttribute('data-saved-copy')&&navigator.onLine)one('#video iframe').src='https://www.youtube-nocookie.com/embed/'+trip.video+'?start=0&playsinline=1&rel=0'
one('#video iframe').title=trip.title+' '+trip.subtitle
one('.videoIntro p').textContent=trip.videoIntro
one('.videoIntro a').href='https://www.youtube.com/watch?v='+trip.video+'&t=0s'
write('#flights tbody',trip.flights.map(f=>'<tr><td>'+fmt(f.day-1,{...full,month:'short'})+'</td><th scope="row">'+esc(f.number)+'</th><td>'+esc(f.route)+'</td><td>'+esc(f.hours)+'</td></tr>').join(''))
const fields=rows=>'<dl>'+rows.filter(([,v])=>v).map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl>'
const firstHotel=trip.hotels[days[0].hotel] || trip.hotels[0]
if(firstHotel)one('#firstStay').textContent='First night · '+firstHotel.name
function hotelImages(h,id){
 if(!h.photos?.length)return ''
 return '<div class="hotelImages">'+h.photos.map((photo,k)=>
 '<button type="button" data-hotel="'+id+'" data-photo="'+k+'" aria-haspopup="dialog" aria-label="Enlarge '+esc(h.name)+' · '+esc(photo.label)+'"><img loading="lazy" decoding="async" src="'+esc(asset(photo.file))+'" alt="'+esc(photo.alt)+'"><span>'+esc(photo.label)+' <i aria-hidden="true">⤢</i></span></button>'
 ).join('')+'<a target="_blank" rel="noopener noreferrer" href="'+esc(h.photoSource)+'">Photos: '+esc(h.credit)+'</a></div>'
}
write('#stays','<p>'+esc(trip.hotelNote)+'</p><p>Tap a photo to enlarge it. Photos are for reference. Your room and bed layout may vary.</p>'+trip.hotels.map((h,id)=>{
 const dates=days.flatMap((d,i)=>d.hotel===id?[i]:[])
 if(!dates.length)return ''
 return '<div class="stay"><div class="stayBody"><small>'+range(dates[0],dates.at(-1)+1)+' · '+esc(h.location)+'</small><strong>'+esc(h.name)+'</strong><address>'+esc(h.address)+'</address><a class="hotelPhone" href="tel:'+esc(h.tel)+'">'+esc(h.label)+'</a>'+(Object.keys(h.arrival).length?'<div class="arrivalFields"><h4>First night · Arrival card details</h4>'+fields(Object.entries(h.arrival))+'</div>':'')+'</div>'+hotelImages(h,id)+'<div class="hotelTools"><a href="'+esc(h.map)+'" target="_blank" rel="noopener">Google Maps</a><button type="button" class="copyStay">Copy address</button><output aria-live="polite"></output></div></div>'
}).join(''))
write('#terms',['included','excluded'].map(k=>'<h4>'+k[0].toUpperCase()+k.slice(1)+'</h4><ul>'+trip[k].map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>').join(''))
write('#transfer','<h3>'+esc(trip.arrival)+'</h3><p>'+esc(trip.transport)+'</p>'+fields([['Meeting point',trip.meeting||pending],['Luggage allowance',trip.luggage||pending]]))
const call=(label,n)=>'<a class="pill" href="tel:'+n.replace(/[^+0-9]/g,'')+'">'+esc(label)+' · '+esc(n)+'</a>'
write('#team','<div class="tools">'+call('Call APT',trip.teamPhone)+'<a class="pill chat" target="_blank" rel="noopener">WhatsApp APT</a>'+(trip.guidePhone?call('Call guide',trip.guidePhone):'')+'</div><p>'+esc(trip.hours||'Office enquiries only. For an emergency, use the numbers above.')+'</p>')
all('.chat,[aria-label="WhatsApp"]').forEach(a=>a.href=trip.whatsapp)
one('#insurance').textContent=trip.insurance
write('.albums',days.map((d,i)=>d.album?'<a target="_blank" rel="noopener noreferrer" href="'+esc(d.album)+'"><img loading="lazy" src="'+esc(asset(d.photo))+'" alt=""><small>Day '+(i+1)+' · '+fmt(i)+'</small><strong>'+esc(d.albumTitle)+'</strong></a>':'').join(''))
const stay=d=>trip.hotels[d.hotel]?.name
const when=i=>fmt(i,{...full,weekday:'long'})
write('.dates',days.map((d,i)=>'<button aria-label="'+when(i)+'"><strong>'+fmt(i)+'</strong>'+fmt(i,{weekday:'short'})+'</button>').join(''))
write('#details',days.map((d,i)=>{
 const f=trip.flights.filter(f=>f.day===i+1).map(f=>'<div class="flight"><strong>'+esc(f.number)+'</strong> · '+esc(f.route)+' · '+esc(f.hours)+'</div>').join('')
 return '<article><img loading="lazy" src="'+esc(asset(d.photo))+'" alt=""><div><b>Day '+(i+1)+' · '+fmt(i)+' · '+esc(d.place)+'</b><h3>'+esc(d.title)+'</h3>'+f+d.paragraphs.map((line,j)=>'<p>'+(!j&&(d.briefing.departure||d.briefing.scheduled)?esc(d.briefing.departure||d.briefing.scheduled)+' Hrs. ':'')+line+'</p>').join('')+'<aside>'+(stay(d)?'Overnight at '+esc(stay(d))+'<br>':'')+esc(d.meals.join(' · '))+'</aside></div></article>'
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
 fields([['Meeting point',b.meeting||(i===0?trip.meeting:'')||pending],['Departure time',b.departure||pending],['Key activities',b.highlights],['Meals',d.meals.join(' · ')],['Overnight',stay(d)],['Walking',b.walking],['What to bring',b.bring],['Comfort tip',b.comfort],['Last updated',b.updated]])+dayGuide(d,i)+'<a href="#details">Full itinerary for Day '+(i+1)+' ↓</a>')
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
  next.onclick=()=>choosePlan('date',selectedDay+1)
  message.append(next)
 }
 message.hidden=!message.textContent
 for(const btn of all('.planActions button'))btn.setAttribute('aria-pressed',String(btn.dataset.plan===mode))
}
all('.dates button').forEach((el,i)=>el.onclick=()=>choosePlan('date',i))
all('[data-plan]').forEach(el=>el.addEventListener('click',()=>{
 choosePlan(el.dataset.plan)
 if(el.tagName==='BUTTON')one('#itinerary').scrollIntoView({block:'start'})
}))
choosePlan('today')
function checkDay(){
 if(todayIndex()!==calendarDay)choosePlan(activePlan,selectedDay)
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
