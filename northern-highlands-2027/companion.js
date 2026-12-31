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
})()
