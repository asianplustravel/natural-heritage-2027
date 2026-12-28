// Reading preferences stay on this device.
const sizes=[1,1.15,1.3,1.5]
let scaleIndex=0,hideScale
try{scaleIndex=Number(localStorage.getItem('apt-reading-size'))}catch{}
function setReading(level,feedback=true){
 scaleIndex=sizes[level]?level:0
 const root=document.documentElement
 root.style.setProperty('--reading',sizes[scaleIndex])
 root.toggleAttribute('data-reading',scaleIndex>0)
 one('#smaller').disabled=scaleIndex===0
 one('#larger').disabled=scaleIndex===sizes.length-1
 if(feedback){
  try{localStorage.setItem('apt-reading-size',String(scaleIndex))}catch{}
  const label=one('#scaleFeedback')
  label.textContent='Text '+Math.round(sizes[scaleIndex]*100)+'%'
  label.hidden=false
  clearTimeout(hideScale)
  hideScale=setTimeout(()=>label.hidden=true,1400)
 }
}
one('#smaller').onclick=()=>setReading(scaleIndex-1)
one('#larger').onclick=()=>setReading(scaleIndex+1)
setReading(scaleIndex,false)
for(const id of ['help','offline']){
 const sheet=one('#'+id+'Sheet')
 one('#'+id+'Open').onclick=()=>sheet.showModal()
 sheet.querySelector('.sheetTitle button').onclick=()=>sheet.close()
 sheet.addEventListener('click',e=>{if(e.target.closest('a[href^="#"]'))sheet.close()})
}
for(const item of one('#team').children)one('#officeCall').append(item.cloneNode(true))
const offlineBtn=one('#offlineOpen'),saveButton=one('#saveTrip'),offlineNote=one('#offlineNote')
const cacheName='apt-natural-heritage-2027-guide-v1'
const supported=window.isSecureContext&&'serviceWorker' in navigator&&'caches' in window
const cachedPage=document.documentElement.hasAttribute('data-saved-copy')
const mediaPaths=['natural-heritage-2027/trip.webmanifest','natural-heritage-2027/sakura-180.png','natural-heritage-2027/sakura-192.png','natural-heritage-2027/sakura-512.png',trip.hero,trip.art,'natural-heritage-2027/hills-mobile.webp','natural-heritage-2027/sakura-mobile.avif','natural-heritage-2027/garden-mobile.webp',trip.pdf,'apt-logo-offwhite.svg','apt-favicon.svg','natural-heritage-2027/social.woff',
 ...days.map(d=>d.photo),...trip.hotels.flatMap(h=>(h.photos||[]).flatMap(p=>[p.file,p.preview]))]
const localAssets=[...new Set([
 asset('./'),asset('index.html'),asset('trips.js?v=3'),asset('Montserrat-Variable.woff2'),asset('PlayfairDisplay-Variable.woff2'),asset('natural-heritage-2027/'),asset('natural-heritage-2027/index.html'),
 ...mediaPaths.filter(Boolean).map(asset),...all('script[src]').map(s=>s.src),...all('link[rel="stylesheet"]').map(l=>l.href)
])].filter(url=>new URL(url).origin===location.origin)
const savedKey=asset('offline-snapshot-date')
let savedAt='',saving=false
function offlineUI(){
 const offline=cachedPage||!navigator.onLine
 const note=one('#connectionNote')
 note.hidden=!offline
 note.textContent=cachedPage?'You’re reading a saved copy. Check with your guide for the latest changes.':'You’re offline. External services need internet.'
 one('#video').hidden=offline||!trip.video
 one('#presentation').hidden=offline
 one('#openSlides').hidden=offline
 all('#tripMenu a[href="#presentation"],#tripMenu a[href="#video"]').forEach(a=>a.hidden=offline)
 offlineBtn.classList.toggle('ready',!!savedAt)
 offlineBtn.querySelector('span').textContent=savedAt?'Saved':'Offline'
 offlineBtn.setAttribute('aria-label',savedAt?'Offline guide saved':'Offline guide')
 offlineNote.classList.toggle('good',!!savedAt)
 saveButton.hidden=!supported
 saveButton.disabled=saving||offline
 saveButton.textContent=saving?'Saving…':savedAt?'Update saved copy':'Save for offline use'
 if(!supported)offlineNote.textContent='Offline storage needs HTTPS and a supported browser. Download the PDF while online.'
 else if(saving)offlineNote.textContent='Saving your guide. Keep this window open.'
 else if(savedAt)offlineNote.textContent='Saved '+savedAt+'. '+(offline?'Reconnect and reload for updates.':'Update this copy before travelling.')
 else offlineNote.textContent=offline?'Connect to the internet to save the guide.':'Save now while online. Reopen this link in the same browser to read it offline.'
}
async function readSnapshot(){
 savedAt=''
 if(supported&&await caches.has(cacheName)){
  const cache=await caches.open(cacheName)
  const stamp=await cache.match(savedKey)
  if(stamp&&(await Promise.all(localAssets.map(u=>cache.match(u)))).every(Boolean))savedAt=await stamp.text()
 }
 offlineUI()
}
async function saveOffline(){
 saving=true
 offlineUI()
 try{
  const registration=await navigator.serviceWorker.register(asset('trip-worker.js'),{scope:asset('./')})
  let timer
  try{
   await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>{
    timer=setTimeout(()=>reject(Error('Worker activation timed out')),20000)
   })])
  }finally{clearTimeout(timer)}
  if(!registration.active)throw Error('Worker unavailable')
  const cache=await caches.open(cacheName)
  await cache.addAll(localAssets.map(url=>new Request(url,{cache:'reload',redirect:'error'})))
  const stamp=new Date().toLocaleString('en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone:trip.zone})+' ('+trip.timeLabel+' time)'
  await cache.put(savedKey,new Response(stamp))
  saving=false
  await readSnapshot()
  if(!savedAt)throw Error('Incomplete copy')
 }catch{
  saving=false
  offlineUI()
  offlineNote.classList.remove('good')
  offlineNote.textContent='Could not save the latest guide. Check your connection and available storage, then try again or download the PDF.'
 }
}
saveButton.onclick=saveOffline
offlineUI()
readSnapshot().catch(()=>{offlineNote.textContent='Storage is unavailable. Download the PDF instead.'})
window.addEventListener('online',offlineUI)
window.addEventListener('offline',offlineUI)
compact.addEventListener('change',offlineUI)
