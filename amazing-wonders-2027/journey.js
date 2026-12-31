(() => {
  const by = id => document.getElementById(id)
  const key = 'aw-jan27:'
  function get(k) { try { return localStorage.getItem(key+k) || '' } catch { return '' } }
  function save(k,v) {
    try { if(v) localStorage.setItem(key+k,v); else localStorage.removeItem(key+k) }
    catch { by('count').textContent='Storage unavailable. Changes apply to this page only.' }
  }
  let scale=Number(get('size')) || 100
  function resize(n){
    scale=Math.min(140,Math.max(90,n))
    document.documentElement.style.setProperty('--read',scale/100+'em')
    by('size').textContent=scale+'%'
    by('smaller').disabled=scale<=90
    by('larger').disabled=scale>=140
    by('typeUp').disabled=scale>=140
    by('typeDown').disabled=scale<=90
    document.documentElement.classList.toggle('large-type',scale>=120)
    save('size',String(scale))
  }
  resize(scale)
  by('smaller').onclick=()=>resize(scale-10)
  by('larger').onclick=()=>resize(scale+10)
  function adjust(step){
    const anchor=document.elementFromPoint(innerWidth/2,Math.min(135,innerHeight/2))?.closest('p,li,h2,h3,.album-cards a,.hotels>div,article,section')
    const top=anchor?.getBoundingClientRect().top
    resize(scale+step)
    if(anchor&&scrollY>0)window.scrollBy(0,anchor.getBoundingClientRect().top-top)
  }
  by('typeDown').onclick=()=>adjust(-10)
  by('typeUp').onclick=()=>adjust(10)
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>by('home').classList.toggle('offscreen',!entry.isIntersecting)).observe(by('home'))
  }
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

 const continuing=new URLSearchParams(location.search).get('from')==='highlands'
 const events=days.map((d,i)=>[14+i,d.time,i===0?'Scoot TR696 · Meet the team after customs at Chiang Mai Airport.':d.title+' · Confirm the departure point with your guide.'])
 if(continuing)events[0]=[14,'08:00','Follow Day 5 of Northern Highlands Discovery from Doi Tung. Confirm your meeting time with your guide.']
 events.push([21,'16:40','Scoot TR699 · Chiang Mai to Singapore'])
 function refresh(){
  const date=new Date(Date.now()+7*3600000).toISOString().slice(0,10)
  const day=Math.floor((Date.parse(date)-Date.parse('2027-01-14'))/86400000)
  const i=Math.max(0,Math.min(7,day))
  by('when').textContent=day<0?'Coming up · 14 January':day>7?'14–21 January 2027':'Today · '+(14+i)+' January'
  by('journey').textContent=day>7?'Amazing Wonders of Northern Thailand':days[i].city
  by('where').textContent=day>7?'Thank you for travelling with us.':'Day '+(i+1)+' of 8 · '+(continuing&&!i?'Northern Highlands Discovery to Chiang Mai':days[i].title)
  by('dayLink').href=day>7?'#itinerary':'#day'+(i+1)
  const event=events.find(([d,time])=>Date.now()<Date.parse('2027-01-'+d+'T'+time+':00+07:00'))
  by('departureTime').previousElementSibling.textContent=event===events[0]&&!continuing?'Arrival · Chiang Mai time':event?'Next departure · Thailand time':'Singapore time'
  by('departureTime').textContent=event?event[0]+' Jan · '+event[1]:'21 Jan · 20:55'
  by('meet').textContent=event?event[2]:'Scoot TR699 · Arrival in Singapore.'
 }
 refresh()
 setInterval(refresh,30000)
 document.addEventListener('visibilitychange',refresh)
})()
