(() => {
  const by = id => document.getElementById(id)
  const key = 'nh-jan27:'
  function get(k) { try { return localStorage.getItem(key+k) || '' } catch { return '' } }
  function save(k,v) {
    try { if(v) localStorage.setItem(key+k,v); else localStorage.removeItem(key+k) }
    catch { by('remember').textContent='Storage unavailable. Changes apply to this page only.' }
  }
  const guest = by('guestNo')
  function remember() {
    save('seat',guest.value)
    const result = document.querySelector('#lookup output').textContent
    by('identity').textContent = result ? result.split(' · ').slice(-3).join(' · ') : 'Find my room & van'
  }
  guest.addEventListener('change',remember)
  guest.value=get('seat')
  guest.dispatchEvent(new Event('change'))
  let scale=Number(get('size')) || 100
  function resize(n){
    scale=Math.min(140,Math.max(90,n))
    document.documentElement.style.setProperty('--read',scale/100+'em')
    by('size').textContent=scale+'%'
    by('smaller').disabled=scale<=90
    by('larger').disabled=scale>=140
    save('size',String(scale))
  }
  resize(scale)
  by('smaller').onclick=()=>resize(scale-10)
  by('larger').onclick=()=>resize(scale+10)
  const boxes=[...by('checks').querySelectorAll('input')]
  const ticks=get('packed').split(',')
  function packed(){
    const ids=boxes.filter(c=>c.checked).map(c=>c.value)
    by('count').textContent=ids.length===boxes.length?'All packed!':ids.length+' of '+boxes.length+' packed'
    save('packed',ids.join(','))
  }
  boxes.forEach(c=>c.checked=ticks.includes(c.value))
  by('checks').onchange=packed
  by('clearPack').onclick=()=>{boxes.forEach(c=>c.checked=false);packed()}
  packed()
  const days=['Chiang Mai & Chamcha Market','Doi Inthanon & Wachirathan','Doi Angkhang to Doi Tung','Doi Tung & Mae Sai','White Temple & Singha Park']
  const events=[
    [10,'09:00','Scoot TR676 · Singapore Changi Airport. Arrive in Chiang Mai at 11:05 Chiang Mai time. Check your ticket for boarding details.','+08:00'],
    [10,'11:05','Scoot TR676 · Chiang Mai Airport. Meet the team after customs.'],
    [11,'08:30','Meet in the lobby at Dusit Princess Chiang Mai.'],
    [12,'07:00','Check out of Dusit Princess Chiang Mai before departure. Bring your luggage.'],
    [13,'08:30','Doi Tung Lodge after breakfast. Confirm the meeting spot with your guide.'],
    [14,'08:00','Check out of Doi Tung Lodge before departure. Bring your luggage.']
  ]
  function refresh(){
    const stamp=new Date(Date.now()+7*3600000).toISOString()
    const day=Number(stamp.slice(0,10).replaceAll('-',''))-20270100
    const i=Math.max(0,Math.min(day-10,4))
    const after=day>14
    by('when').textContent=day<10?'Coming up · 10 January':after?'Northern Highlands · 10–14 January':'Today’s Journey · '+day+' January'
    by('journey').textContent=after?'The onward journey':days[i]
    by('where').textContent=after?'See the main group programme for 14–21 January.':'Day '+(i+1)+' of 5 · '+['Arrive in Chiang Mai','Day trip from Chiang Mai','Overnight at Doi Tung Lodge','Overnight at Doi Tung Lodge','Rejoin the main group in Chiang Mai'][i]
    by('dayLink').href=after?'#continue':'#day'+(i+1)
    const event=events.find(([d,time,,offset])=>Date.now()<Date.parse('2027-01-'+d+'T'+time+':00'+(offset||'+07:00')))
    const heading=by('departureTime').previousElementSibling
    heading.textContent=event===events[0]?'Departure · Singapore time':event===events[1]?'Arrival · Chiang Mai time':'Next Departure · Thailand time'
    by('departureTime').textContent=event?event[0]+' Jan · '+event[1]:'Main group'
    by('meet').textContent=event?event[2]:'The last scheduled departure for this programme has passed. See the onward itinerary below.'
  }
  refresh()
  setInterval(refresh,30000)
  document.addEventListener('visibilitychange',refresh)
  const pick=by('pick'),share=by('sharePics'),clear=by('clearPics'),status=by('picStatus')
  let files=[],urls=[]
  function preview(){
    urls.forEach(u=>URL.revokeObjectURL(u))
    files=Array.from(pick.files).filter(f=>f.type.startsWith('image/'))
    urls=files.map(f=>URL.createObjectURL(f))
    by('snaps').replaceChildren(...urls.map((src,i)=>{
      const img=new Image();img.src=src;img.alt=files[i].name;img.loading='lazy';return img
    }))
    clear.hidden=!files.length
    share.hidden=!files.length||!navigator.canShare?.({files})
    status.textContent=files.length&&share.hidden?'For this selection, use Share in your device’s photo app.':''
  }
  pick.onchange=preview
  clear.onclick=()=>{pick.value='';preview()}
  share.onclick=async()=>{try{await navigator.share({files,title:'Northern Highlands Discovery'})}catch(e){if(e.name!=='AbortError')status.textContent='Share these pictures from your photo app.'}}
})()
