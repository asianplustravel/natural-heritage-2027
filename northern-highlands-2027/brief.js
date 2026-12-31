(()=>{
 const $=id=>document.getElementById(id), all=sel=>Array.from(document.querySelectorAll(sel))
 const plans=all('.planDay'), dates=document.querySelector('.dates')
 const dayNow=()=>Math.floor((Date.now()-Date.parse('2027-01-10T00:00:00+07:00'))/86400000)
 const clamp=i=>Math.max(0,Math.min(4,i))
 let selected,calendar=dayNow(),mode='date'
 plans.forEach((el,i)=>{
   const weekday=el.querySelector('h3').textContent.slice(0,3)
   $('briefDate').add(new Option(weekday+', '+(10+i)+' Jan 2027',i))
   const btn=document.createElement('button')
   btn.innerHTML='<strong>'+(10+i)+' Jan</strong> '+weekday
   btn.onclick=()=>choose(i)
   dates.append(btn)
 })
 function displayDay(n,m){
   mode=m
   selected=clamp(n)
   const now=dayNow()
   $('period').textContent=(now<0?'Trip starts 10 January 2027':now>4?'Trip completed · 10–14 January 2027':'Today · '+plans[now].querySelector('h3').textContent)+' · Thailand time'
   $('planMessage').textContent=m==='tomorrow'&&(n<0||n>4)?'No tour tomorrow. Showing Day '+(selected+1)+'.':''
   $('briefDate').value=selected
   $('earlierDay').disabled=selected===0
   $('laterDay').disabled=selected===4
   plans.forEach((el,i)=>{
     el.hidden=i!==selected
     $('day'+(i+1)).hidden=i!==selected
     dates.children[i].setAttribute('aria-pressed',i===selected)
   })
   document.querySelector('.backPrefix').hidden=now<0||now>4||now===selected
   for(const b of all('[data-plan]'))b.setAttribute('aria-pressed',b.dataset.plan===mode)
   $('copyStatus').textContent=''
 }
 function choose(i,m='date'){
   displayDay(i,m)
   const url=new URL(location.href)
   if(m==='today')url.searchParams.delete('day');else url.searchParams.set('day',selected+1);url.hash='itinerary'
   history.pushState({},'',url)
   $('itinerary').scrollIntoView()
 }
 function restore(){
   const deep=/^#day([1-5])$/.exec(location.hash)
   const n=Number(deep?.[1]||new URLSearchParams(location.search).get('day'))
   if(Number.isInteger(n)&&n>0&&n<=5)displayDay(n-1,'date')
   else if(selected===undefined||!location.hash||location.hash==='#itinerary')displayDay(dayNow(),'today')
 }
 restore()
 if(!location.hash&&(calendar>=0&&calendar<=4||new URLSearchParams(location.search).has('day')))requestAnimationFrame(()=>$('itinerary').scrollIntoView({behavior:'instant'}))
 window.addEventListener('popstate',restore)
 window.addEventListener('hashchange',restore)
 $('earlierDay').onclick=()=>choose(selected-1)
 $('laterDay').onclick=()=>choose(selected+1)
 $('briefDate').onchange=e=>choose(Number(e.target.value))
 all('[data-plan]').forEach(b=>b.onclick=()=>choose(dayNow()+(b.dataset.plan==='tomorrow'?1:0),b.dataset.plan))
 function tick(){
   if(calendar===dayNow())return
   calendar=dayNow()
   displayDay(mode==='date'?selected:calendar+(mode==='tomorrow'?1:0),mode)
 }
 setInterval(tick,30000);document.addEventListener('visibilitychange',tick)
 async function copy(value,out){
   try{await navigator.clipboard.writeText(value);out.textContent='Copied'}
   catch{const input=document.createElement('input');input.value=value;input.readOnly=true;out.replaceChildren(input);input.select()}
 }
 all('.copyDate').forEach(btn=>btn.onclick=()=>copy(location.origin+location.pathname+'?day='+(selected+1)+'#itinerary',$('copyStatus')))
 const input=$('guestSearch'),sel=$('guestNo'),options=Array.from(sel.options)
 function filter(){
   const q=input.value.trim().toLowerCase()
   const hits=options.slice(1).filter(opt=>/^\d+$/.test(q)?Number(opt.value)===Number(q):q.split(/\s+/).every(part=>opt.text.toLowerCase().includes(part)))
   sel.replaceChildren(options[0],...hits)
   sel.value=hits.length===1?hits[0].value:''
   sel.dispatchEvent(new Event('change'))
   $('searchStatus').textContent=q?(hits.length?hits.length+' found':'No matches. Try a name or number.'):''
 }
 input.oninput=filter
 $('clearGuest').onclick=()=>{input.value='';filter();input.focus()}
 let font=100
 all('.nextPlan').forEach(b=>b.onclick=()=>{
   choose(Number(b.dataset.next))
   const title=$('itinerary').querySelector('h2')
   title.tabIndex=-1
   title.focus({preventScroll:true})
 })
 const song=$('tourLyrics')
 $('songOpen').onclick=()=>song.showModal()
 song.addEventListener('click',e=>{
   if(e.target!==song)return
   const r=song.getBoundingClientRect()
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)song.close()
 })
 all('.wordTools>button').forEach((b,i)=>b.onclick=()=>{
   font=Math.max(90,Math.min(160,font+(i?10:-10)))
   $('tourLyrics').style.setProperty('--words',font+'%')
 })
 all('.hotels>div').forEach(card=>{
   const btn=document.createElement('button'),status=document.createElement('output')
   btn.textContent='Copy address';btn.onclick=()=>copy(card.querySelector('h3').textContent+', '+card.querySelector('p').textContent,status)
   card.querySelector('.paths').append(btn,status)
 })
})()
;(()=>{
 const save=document.getElementById('saveTrip'),info=document.getElementById('saveInfo')
 const name='apt-highlands-2027-guide-1'
 const abs=path=>new URL(path,new URL('./',location.href)).href
 const urls=new Set(['./','index.html','daily-briefing.pdf','program.pdf?v=canva69','Northern-Highlands-2027-Slides.pdf?v=canva69','offline.html?v=trim1','../apt-icons.woff'].map(abs))
 for(let i=1;i<=11;i++)for(const w of [960,1440,1920])urls.add(abs('slides69/'+i+'-'+w+'.webp'))
 for(const el of document.querySelectorAll('link[href],script[src],img[src]')){
   const u=new URL(el.src||el.href,location.href)
   if(u.origin===location.origin&&!u.hash&&u.pathname!==location.pathname)urls.add(u.href)
 }
 const supported='serviceWorker' in navigator&&'caches' in window
 if(!supported){save.hidden=true;return}
 const stamp=abs('saved-date')
 async function refresh(){
   save.disabled=!navigator.onLine
   if(!await caches.has(name))return
   const date=await (await caches.open(name)).match(stamp)
   if(date){info.textContent='Saved '+await date.text()+' · Thailand time';save.textContent='Update saved copy'}
 }
 save.onclick=async()=>{
   save.disabled=true;info.textContent='Saving this guide. Please keep the page open.'
   try{
     const reg=await navigator.serviceWorker.register('./guide-worker.js',{scope:'./'})
     await navigator.serviceWorker.ready
     if(!reg.active)throw Error('Not active')
     const cache=await caches.open(name)
     await cache.addAll([...urls].map(u=>new Request(u,{cache:'reload'})))
     await cache.put(stamp,new Response(new Date().toLocaleString('en-GB',{timeZone:'Asia/Bangkok'})))
     await refresh()
   }catch{info.textContent='Unable to save. Check your connection or download the PDFs below.'}
   finally{save.disabled=!navigator.onLine}
 }
 addEventListener('online',refresh);addEventListener('offline',refresh);refresh().catch(()=>{save.hidden=true})
})()