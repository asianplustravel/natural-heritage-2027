'use strict';
const $=id=>document.getElementById(id);
const pin='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13Z"/><circle cx="12" cy="9" r="2.5"/></svg>';
const map=(name,query=name)=>'<a target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(query+', Thailand')+'">'+pin+name+' ↗</a>';
function show(d){
 const now=new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Bangkok'});
 const today=now.startsWith('2027-01-')?Number(now.slice(-2))-18:-1;
 let index=today>=0&&today<11?today:0;
 $('welcome').textContent=d.guests;
 $('dates').textContent=d.dates;
 $('notes').innerHTML=d.notes.map(s=>'<p>'+s+'</p>').join('')+'<p>Bangkok guide · '+d.guides[0]+'<br>Chiang Rai and Chiang Mai guide · '+d.guides[1]+'</p><p>Asian Plus Travel · '+d.ref+'<br><a href="https://wa.me/66989098262">WhatsApp +66989098262 ↗</a></p>';
 $('pdf').href=URL.createObjectURL(new Blob([Uint8Array.from(atob(d.pdf),v=>v.charCodeAt(0))],{type:'application/pdf'}));
 $('stays').innerHTML=d.hotels.map(([dates,name,tel],i)=>'<article><small>'+dates+'</small><h2>'+name+'</h2><p>'+d.addresses[i]+'</p><div class="actions">'+map('Open in Maps',name+' '+d.addresses[i])+'<a href="tel:'+tel.replaceAll(' ','')+'">'+tel+'</a></div></article>').join('');
 $('air').innerHTML=d.flights.map(([date,flight,route,time],i)=>'<article><small>'+date+' · '+flight+'</small><h2>'+route+'</h2><p>'+time+'</p></article>').join('');
 $('checks').replaceChildren();
 const storageKey='pack:'+location.pathname;
 let saved=[];
 try{saved=JSON.parse(localStorage.getItem(storageKey)||'[]')}catch{}
 const items=['Passport, flight details and hotel confirmations','Phone, charger and a saved copy of your itinerary','Personal medication and travel insurance details','Light, breathable clothing and sun protection','A sleeved top and loose, full-length pants or a long skirt for temples','A warm layer and a windproof jacket','Walking shoes with good grip and socks','Insect repellent and a small daypack','A change of clothes and a bag for wet items'];
 items.forEach((item,i)=>{
 const l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.checked=!!saved[i];
 c.onchange=()=>{saved[i]=c.checked;try{localStorage.setItem(storageKey,JSON.stringify(saved))}catch{}};
 l.append(c,item);$('checks').append(l);
 });
 $('clear').onclick=()=>{saved=[];document.querySelectorAll('#checks input').forEach(c=>c.checked=false);try{localStorage.removeItem(storageKey)}catch{}};
 $('reminders').innerHTML=d.tips.map((s,i)=>'<p><strong>Jan '+(18+i)+' · '+d.days[i][0]+'</strong><br>'+s+'</p>').join('');
 const nav=[...document.querySelectorAll('[data-view]')];
 function view(v){for(const b of nav){const active=b.dataset.view===v;b.setAttribute('aria-pressed',active);$(b.dataset.view).hidden=!active}
 window.scrollTo(0,0);if(v==='plan')center()}
 for(const b of nav){b.disabled=false;b.onclick=()=>view(b.dataset.view)}
 function center(){let a=$('strip').children[index];if(a)$('strip').scrollLeft+=a.getBoundingClientRect().left+a.offsetWidth/2-innerWidth/2}
 function day(i){
 index=i;
 const [title,time,place,body]=d.days[i],h=i<3?0:i<5?1:2,parts=place.split('  ·  ');
 const date=new Date(Date.UTC(2027,0,18+i)).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',timeZone:'UTC'});
 $('day').innerHTML='<figure><img alt="'+d.alt[i]+'" src="'+d.images[i]+'.webp"><figcaption><small>DAY '+String(i+1).padStart(2,'0')+' &nbsp; / &nbsp; '+date+' · '+d.places[i]+'</small><h1>'+title+'</h1></figcaption></figure>'+
 '<div class="meet"><div><small>'+(i===0?'Arrival':i===3?'Planned':'Pickup')+'</small><b>'+time+'</b></div><div>'+parts.shift()+'<em>'+parts.join(' · ')+(i===3?'Your guide will reconfirm the pickup time.':'')+'</em></div></div>'+
 '<div><p class="story">'+body+'</p></div><div class="side"><small>What to bring</small><p>'+d.tips[i]+'</p><small>'+(i===10?'Departure hotel':'Your hotel')+'</small><div class="maps">'+map(d.hotels[h][1],d.hotels[h][1]+' '+d.addresses[h])+'</div></div>';
 for(const k of ['strip','rows'])Array.from($(k).children).forEach((b,n)=>b.setAttribute('aria-current',n===i));
 $('prev').disabled=i===0;$('next').disabled=i===10;
 view('plan');
 }
 d.days.forEach(([title,time],i)=>{
 const w=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i%7];
 for(const n of ['strip','rows']){
 const b=document.createElement('button');
 b.innerHTML=n==='strip'?(i===today?'Today':w)+'<b>'+(i+18)+'</b>':'<div>Jan '+(i+18)+'<b>'+time+'</b></div><span>'+title+'</span>';
 b.setAttribute('aria-label','January '+(18+i)+' · '+title);
 b.onclick=()=>{$('list').close();day(i)};$(n).append(b)
 }});
 $('next').onclick=()=>day(index+1);$('prev').onclick=()=>day(index-1);
 $('all').onclick=()=>$('list').showModal();$('closeList').onclick=()=>$('list').close();
 $('lock').hidden=true;$('guide').hidden=false; day(index);
}
async function unlock(key){
 if(!key)return;
 $('notice').textContent='Opening your itinerary…';
 try{
 if(!/^[\w-]{43}$/.test(key))throw Error();
 const raw=Uint8Array.from(atob(key.replaceAll('-','+').replaceAll('_','/')+'='),v=>v.charCodeAt(0));
 const k=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);
 const r=await fetch('journey-v2.bin');if(!r.ok)throw Error();
 const bytes=new Uint8Array(await r.arrayBuffer());
 const clear=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},k,bytes.slice(12));
 show(JSON.parse(new TextDecoder().decode(clear)));
 $('entry').reset();
 }catch{$('notice').textContent='Unable to open this guide. Check your internet connection and use the full link from your email, or contact us on WhatsApp.'}
}
$('entry').onsubmit=e=>{e.preventDefault();unlock(e.target.elements[0].value.trim().split('#').pop())};
window.addEventListener('hashchange',()=>location.reload());
unlock(location.hash.slice(1));