const records = Array.isArray(window.APP_DATA?.records) ? window.APP_DATA.records : [];
const labels={all:'Wszystko',sad:'Sądy',areszt_zk:'Areszty i ZK',adwokat:'Adwokaci'};
let activeType='all', activeCity='all', deferredPrompt=null;
const $=id=>document.getElementById(id);
function safe(v){return (v??'').toString();}
function cleanPhone(p){return safe(p).split(/[\/;,]|–|-/)[0].replace(/[^+0-9]/g,'');}
function telHref(p){const n=cleanPhone(p); return n?`tel:${n}`:'#';}
function mailHref(e){const first=safe(e).split(/[;,]/)[0].trim(); return first?`mailto:${first}`:'#';}
function norm(s){return safe(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');}
function hay(r){return norm(Object.values(r).filter(Boolean).join(' '));}
function queryNorm(){return norm($('q').value.trim());}
function typeText(t){return labels[t]||t;}
function countType(t){return t==='all'?records.length:records.filter(r=>r.type===t).length;}
function renderTabs(){
  $('tabs').innerHTML=['all','sad','areszt_zk','adwokat'].map(t=>`<button class="tab ${activeType===t?'active':''}" data-type="${t}">${labels[t]} (${countType(t)})</button>`).join('');
  document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{activeType=b.dataset.type;activeCity='all';render();});
}
function filteredBase(){return records.filter(r=>activeType==='all'||r.type===activeType);}
function renderChips(){
  const cities=[...new Set(filteredBase().map(r=>r.city).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pl'));
  $('chips').innerHTML=`<button class="chip ${activeCity==='all'?'active':''}" data-city="all">Wszystkie miasta</button>`+cities.map(c=>`<button class="chip ${activeCity===c?'active':''}" data-city="${c.replaceAll('"','&quot;')}">${c}</button>`).join('');
  document.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{activeCity=b.dataset.city;render();});
}
function getResults(){const q=queryNorm();return filteredBase().filter(r=>(activeCity==='all'||r.city===activeCity)&&(!q||hay(r).includes(q)));}
function card(r){const phone=safe(r.phone); const email=safe(r.email); const src=safe(r.source||r.website); const address=safe(r.address); const warning=norm(r.verified).includes('ocr')||norm(r.verified).includes('weryfik');
return `<article class="card"><div class="top"><div><h2 class="name">${safe(r.name)}</h2><p class="title">${safe(r.title||r.subtype)}</p><div class="city">📍 ${safe(r.city||'brak miasta')}</div></div><span class="type">${typeText(r.type)}</span></div><div class="meta">${address?`<div><b>Adres:</b> ${address}</div>`:''}${phone?`<div><b>Tel.:</b> ${phone}${r.phone_alt?' / '+r.phone_alt:''}${r.phone_alt_2?' / '+r.phone_alt_2:''}</div>`:''}${email?`<div><b>E-mail:</b> ${email}</div>`:''}${r.phone_notes?`<div><b>Uwagi:</b> ${r.phone_notes}</div>`:''}</div>${warning?`<div class="warn">Dane z OCR / do weryfikacji.</div>`:''}<div class="actions"><a class="btn primary ${phone?'':'off'}" href="${telHref(phone)}">Zadzwoń</a><a class="btn ${email?'':'off'}" href="${mailHref(email)}">E-mail</a><a class="btn ${r.website?'':'off'}" href="${r.website||'#'}" target="_blank" rel="noopener">Strona</a><a class="btn ${src?'':'off'}" href="${src||'#'}" target="_blank" rel="noopener">Źródło</a></div></article>`}
function render(){renderTabs();renderChips();const res=getResults();$('cards').innerHTML=res.map(card).join('');$('empty').hidden=res.length>0;$('cntResults').textContent=res.length;$('cntCourts').textContent=countType('sad');$('cntPrisons').textContent=countType('areszt_zk');$('cntLawyers').textContent=countType('adwokat');}
$('q').addEventListener('input',render);$('clear').onclick=()=>{$('q').value='';render();};
$('info').onclick=()=>{$('infotxt').textContent=(window.APP_DATA?.metadata?.notes||[]).join(' ');$('dlg').showModal();};
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;});
$('install').onclick=async()=>{if(deferredPrompt){deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;}else alert('Na iPhonie: Udostępnij → Dodaj do ekranu początkowego. Na Androidzie: menu przeglądarki → Zainstaluj aplikację.');};
if('serviceWorker' in navigator && location.protocol.startsWith('http')){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js?v=2').catch(()=>{}));}
render();