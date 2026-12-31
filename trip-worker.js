const guideCache='apt-natural-heritage-2027-guide-v1'
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url)
 if(req.cache==='reload'&&req.redirect==='error')return
 if(req.method!=='GET'||url.origin!==location.origin||!url.href.startsWith(self.registration.scope))return
 event.respondWith((async()=>{
  const cached=await caches.match(req,{cacheName:guideCache,ignoreSearch:req.mode==='navigate'})
  const options=req.mode==='navigate'&&url.pathname.includes('/natural-heritage-2027/')?{cache:'no-cache'}:{}
  if(!cached)return fetch(req,options)
  const controller=new AbortController()
  const timer=setTimeout(()=>controller.abort(),5000)
  try{
   const result=await fetch(req,{...options,signal:controller.signal})
   if(result.status<500)return result
  }catch{}finally{clearTimeout(timer)}
  if(req.mode==='navigate'&&cached.headers.get('Content-Type')?.includes('text/html')){
   const html=(await cached.text()).replace('<html lang="en">','<html lang="en" data-saved-copy>')
   return new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8'}})
  }
  return cached
 })())
})
