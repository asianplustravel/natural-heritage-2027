'use strict';
const $=id=>document.getElementById(id);
const pin='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13Z"/><circle cx="12" cy="9" r="2.5"/></svg>';
const map=(name,query=name)=>'<a target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(query+', Thailand')+'">'+pin+name+' ↗</a>';
const expand='<button class="expand" aria-label="View full-screen photo" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/></svg></button>';
for(const button of document.querySelectorAll('[data-contact]'))button.onclick=()=>$('contact').showModal();
for(const id of ['viewer','contact']){
 const panel=$(id);
 panel.querySelector('.dismiss').onclick=()=>panel.close();
 panel.onclick=e=>{
  if(e.target!==panel)return;
  const box=panel.getBoundingClientRect();
  if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)panel.close();
 };
}
$('guide').addEventListener('click',e=>{
 const button=e.target.closest('.expand');
 if(!button)return;
 const image=button.parentElement.querySelector('img');
 $('large').src=image.src;
 $('large').alt=image.alt;
 $('caption').textContent=image.alt;
 $('viewer').showModal();
});
function show(d){
 $('team').innerHTML='<small>YOUR GUIDES</small><p>Bangkok <b>'+d.guides[0]+'</b></p><p>Chiang Rai &amp; Chiang Mai <b>'+d.guides[1]+'</b></p><p>Booking reference <b>'+d.ref+'</b></p>';
 const photos=['avani','meridien','ratilanna'];
 const sources=['https://www.avanihotels.com/en/riverside-bangkok','https://www.marriott.com/en-us/hotels/ceimd-le-meridien-chiang-rai-resort-thailand/photos/','https://www.ratilannachiangmai.com/'];
 const now=new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Bangkok'});
 const today=now.startsWith('2027-01-')?Number(now.slice(-2))-18:-1;
 let index=today>=0&&today<11?today:0;
 $('dates').textContent=d.dates;
 $('notes').innerHTML=d.notes.map(s=>'<p>'+s+'</p>').join('')+'<p>Bangkok guide · '+d.guides[0]+'<br>Chiang Rai and Chiang Mai guide · '+d.guides[1]+'</p><p>Asian Plus Travel · '+d.ref+'<br><a href="https://wa.me/66989098262">WhatsApp +66989098262 ↗</a></p>';
 $('pdf').href='Thailand-Itinerary.pdf';
 $('stays').innerHTML=d.hotels.map(([dates,name,tel],i)=>'<article><div class="hotel-photo"><img loading="lazy" alt="'+name+'" src="'+photos[i]+'.webp">'+expand+'</div><small>'+dates+'</small><h2>'+name+'</h2><p>'+d.addresses[i]+'</p><div class="actions">'+map('Open in Maps',name+' '+d.addresses[i])+'<a href="tel:'+tel.replaceAll(' ','')+'">'+tel+'</a></div><a class="credit" href="'+sources[i]+'" target="_blank" rel="noopener noreferrer">Photo courtesy of '+name+' ↗</a></article>').join('');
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
 $('greeting').hidden=v!=='plan'||index!==0;window.scrollTo(0,0);if(v==='plan')center()}
 for(const b of nav){b.disabled=false;b.onclick=()=>view(b.dataset.view)}
 function center(){let a=$('strip').children[index];if(a)$('strip').scrollLeft+=a.getBoundingClientRect().left+a.offsetWidth/2-innerWidth/2}
 function day(i){
 index=i;
 const [title,time,place,body]=d.days[i],h=i<3?0:i<5?1:2,parts=place.split('  ·  ');
 const date=new Date(Date.UTC(2027,0,18+i)).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',timeZone:'UTC'});
 $('day').innerHTML='<figure><img alt="'+d.alt[i]+'" src="'+d.images[i]+'.webp"><figcaption><small>DAY '+String(i+1).padStart(2,'0')+' &nbsp; / &nbsp; '+date+' · '+d.places[i]+'</small><h1>'+title+'</h1></figcaption>'+expand+'</figure>'+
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
fetch('itinerary.json?v=river').then(r=>{if(!r.ok)throw Error();return r.json()}).then(show).catch(()=>{
 $('notice').innerHTML='Please refresh this page or <a href="Thailand-Itinerary.pdf">open the itinerary PDF</a>.';
});
