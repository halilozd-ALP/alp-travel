(function(){
'use strict';
setTimeout(()=>{ const sp=document.getElementById('splash'); if(sp){ sp.classList.add('gone'); setTimeout(()=>sp.remove(),600); } }, 1600);
// ---------- yardımcılar ----------
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const load = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch(e){ return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){ toast('Hafıza dolu, kaydedilemedi'); } };
const R = 6371000, rad = d => d*Math.PI/180, deg = r => r*180/Math.PI;
function dist(a, b){ const dLat=rad(b[0]-a[0]), dLon=rad(b[1]-a[1]); const x=Math.sin(dLat/2)**2+Math.cos(rad(a[0]))*Math.cos(rad(b[0]))*Math.sin(dLon/2)**2; return 2*R*Math.asin(Math.sqrt(x)); }
function bearing(a, b){ const y=Math.sin(rad(b[1]-a[1]))*Math.cos(rad(b[0])); const x=Math.cos(rad(a[0]))*Math.sin(rad(b[0]))-Math.sin(rad(a[0]))*Math.cos(rad(b[0]))*Math.cos(rad(b[1]-a[1])); return (deg(Math.atan2(y,x))+360)%360; }
const fmtD = m => m < 1000 ? Math.round(m)+' m' : (m/1000).toFixed(2).replace('.',',')+' km';
const fmtT = s => { s=Math.floor(s/1000); const h=Math.floor(s/3600), m=Math.floor(s%3600/60), x=s%60; return (h?h+':':'')+String(m).padStart(2,'0')+':'+String(x).padStart(2,'0'); };
const dirName = b => ['Kuzey','Kuzeydoğu','Doğu','Güneydoğu','Güney','Güneybatı','Batı','Kuzeybatı'][Math.round(b/45)%8];
const fmtDate = t => new Date(t).toLocaleString('tr-TR',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'});
let toastT;
function toast(msg, ms=2600){ const t=$('toast'); t.textContent=msg; t.hidden=false; clearTimeout(toastT); toastT=setTimeout(()=>t.hidden=true, ms); }
function modal(title, html, btns){
  $('mTitle').textContent = title; $('mBody').innerHTML = html; const b = $('mBtns'); b.innerHTML='';
  btns.forEach(([txt, cls, fn]) => { const e=document.createElement('button'); e.className='big '+(cls||''); e.textContent=txt; e.onclick=()=>{ if(fn && fn()===false) return; $('modal').hidden=true; }; b.appendChild(e); });
  b.className = 'row ' + (btns.length>1?'two':''); $('modal').hidden=false;
}
$('modal').addEventListener('click', e => { if(e.target.id==='modal') $('modal').hidden=true; });
function download(name, text, type){
  const blob = new Blob([text], {type}); const file = new File([blob], name, {type});
  if (navigator.canShare && navigator.canShare({files:[file]})) { navigator.share({files:[file], title:name}).catch(()=>{}); return; }
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click(); setTimeout(()=>{URL.revokeObjectURL(a.href); a.remove();},1000);
}

// ---------- sekmeler ----------
document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => {
  document.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('on', x===b));
  document.querySelectorAll('.view').forEach(v=>v.classList.toggle('on', v.id==='v-'+b.dataset.v));
  if (b.dataset.v==='harita') setTimeout(()=>map.invalidateSize(), 50);
  if (b.dataset.v==='isaret') renderPins();
  if (b.dataset.v==='iz') renderTracks();
  if (b.dataset.v==='magara') { startCompass(); drawCave(); }
});

// ---------- harita ----------
const startView = load('view', {c:[39.0,35.2], z:6});
const map = L.map('map', {zoomControl:false, attributionControl:true}).setView(startView.c, startView.z);
L.control.zoom({position:'bottomleft'}).addTo(map);
const LAYERS = {
  'Standart': {url:'https://tile.openstreetmap.org/{z}/{x}/{y}.png', max:19, attr:'© OpenStreetMap'},
  'Doğa / Yükselti': {url:'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', max:17, attr:'© OpenStreetMap, SRTM | © OpenTopoMap'},
  'Uydu': {url:'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', max:19, attr:'© Esri'}
};
let layerName = load('layer','Standart'); if(!LAYERS[layerName]) layerName='Standart';
let base;
let labels = null;
function setLayer(n){ if(base) map.removeLayer(base); if(labels){ map.removeLayer(labels); labels=null; } layerName=n; save('layer',n); const L1=LAYERS[n]; base=L.tileLayer(L1.url,{maxZoom:L1.max, attribution:L1.attr, subdomains:'abc', crossOrigin:true}).addTo(map); base.bringToBack();
  if (n==='Uydu') labels = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', {maxZoom:19, pane:'overlayPane'}).addTo(map);
}
setLayer(layerName);
// il sınırları ve il adları
let ilOn = load('ilOn', true), ilLayer = null;
const ilNames = L.layerGroup();
let ilGeo = null;
const ilGeoP = fetch('iller.json').then(r=>r.json()).then(g=>{ ilGeo = g; return g; });
ilGeoP.then(g=>{
  ilLayer = L.geoJSON(g, {interactive:true, style:{color:'#b23c17', weight:1.6, opacity:.8, fill:true, fillOpacity:0, dashArray:'5 4'},
    onEachFeature:(f, l)=>{
      const ad = f.properties.ad, c = l.getBounds().getCenter();
      L.marker(c, {interactive:false, icon:L.divIcon({className:'il-ad', html:esc(ad), iconSize:[110,18], iconAnchor:[55,9]})}).addTo(ilNames);
      l.on('click', e => { if (pinMode) return; L.popup().setLatLng(e.latlng).setContent(`<b>${esc(ad)}</b><div class="pop-a"><button data-il="${esc(ad)}">Yöre bilgisi</button></div>`).openOn(map); });
    }});
  showIl();
}).catch(()=>{});
function showIl(){
  if (!ilLayer) return;
  if (ilOn){ ilLayer.addTo(map); ilLayer.bringToBack(); } else map.removeLayer(ilLayer);
  const z = map.getZoom(); if (ilOn && z>=6 && z<=10) ilNames.addTo(map); else map.removeLayer(ilNames);
}
map.on('zoomend', showIl);
map.on('moveend', ()=>save('view',{c:[map.getCenter().lat,map.getCenter().lng], z:map.getZoom()}));
$('btnLayers').onclick = () => modal('Harita türü', Object.keys(LAYERS).map(n=>`<button class="big opt ${n===layerName?'on':''}" data-l="${esc(n)}">${esc(n)}</button>`).join('')+`<button class="big opt ${ilOn?'on':''}" data-iltog="1">İl sınırları ve il adları: ${ilOn?'Açık':'Kapalı'}</button>`+'<p class="muted">Ormanda ve dağda "Doğa / Yükselti" haritası patikaları ve yükseklik eğrilerini gösterir.</p>', [['Kapat']]);
$('mBody').addEventListener('click', e => { const d=e.target.dataset||{}; if(d.l){ setLayer(d.l); $('modal').hidden=true; } if(d.iltog){ ilOn=!ilOn; save('ilOn',ilOn); showIl(); $('modal').hidden=true; toast(ilOn?'İl sınırları açık':'İl sınırları kapalı'); } });

// ---------- konum ----------
let me = null, meAcc = 0, meMarker = null, meCircle = null, watchId = null, follow = false;
const meIcon = L.divIcon({className:'', html:'<div class="me-dot"></div>', iconSize:[18,18], iconAnchor:[9,9]});
let geoDenied = false;
function startWatch(){
  if (watchId!==null) return true;
  geoDenied = false;
  if (!navigator.geolocation){ toast('Bu cihazda konum yok'); return false; }
  const onErr = err => {
    if (err.code===1){ geoDenied = true; if(watchId!==null){ navigator.geolocation.clearWatch(watchId); watchId=null; } toast('Konum izni yok. iPhone: Ayarlar > Gizlilik > Konum Servisleri > Safari: "Uygulamayı Kullanırken". Android: Ayarlar > Uygulamalar > Chrome > İzinler > Konum: İzin ver. Sonra uygulamayı yeniden açın.', 9000); }
    else if (!me) toast('Konum aranıyor... Açık bir alana çıkın veya telefonun konum (GPS) ayarının açık olduğunu kontrol edin.', 5000);
  };
  // önce hızlı (yaklaşık) konum, sonra GPS ile hassas konum
  navigator.geolocation.getCurrentPosition(p => { if (!me) onPos(p); }, ()=>{}, {enableHighAccuracy:false, maximumAge:120000, timeout:10000});
  watchId = navigator.geolocation.watchPosition(onPos, onErr, {enableHighAccuracy:true, maximumAge:2000, timeout:30000});
  return true;
}
function onPos(p){
  me = [p.coords.latitude, p.coords.longitude]; meAcc = p.coords.accuracy;
  if (!meMarker){ meMarker=L.marker(me,{icon:meIcon, zIndexOffset:1000}).addTo(map); meCircle=L.circle(me,{radius:meAcc, color:'#1a73e8', weight:1, fillOpacity:.08}).addTo(map); }
  else { meMarker.setLatLng(me); meCircle.setLatLng(me).setRadius(meAcc); }
  if (follow) map.setView(me, Math.max(map.getZoom(), 15));
  $('stAcc').textContent = '±'+Math.round(meAcc)+' m';
  if (rec) addTrackPoint(p);
  if (backOn) updateBack();
}
$('btnLocate').onclick = () => {
  if (!startWatch()) return;
  follow = !follow; $('btnLocate').classList.toggle('on', follow);
  if (me && follow) map.setView(me, Math.max(map.getZoom(),15));
  else if (!me) toast('Konum aranıyor...');
};
map.on('dragstart', ()=>{ if(follow){ follow=false; $('btnLocate').classList.remove('on'); } });

// ---------- simgeler (beyaz çizgili küçük resimler) ----------
const ICONS = {
  kamp:'<path d="M12 4 3 20h18L12 4z"/><path d="M12 20l-3-6h6l-3 6"/><path d="M10.5 4 12 1.5 13.5 4"/>',
  restoran:'<path d="M7 2v8a2 2 0 0 0 2 2v10M5 2v6M9 2v6M5 8h4"/><path d="M17 22V2c-2 1-3 4-3 7v4h3"/>',
  tarih:'<path d="M3 9 12 3l9 6H3z"/><path d="M5 9v9M9.5 9v9M14.5 9v9M19 9v9M3 21h18M4 18h16"/>',
  gorulecek:'<path d="M3 8h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="13.5" r="3.6"/>',
  otel:'<path d="M2 18V6M2 14h20v4M22 14v-3a3 3 0 0 0-3-3h-8v6"/><circle cx="6.5" cy="10.5" r="2"/>',
  su:'<path d="M12 2.5S5.5 10 5.5 14.5a6.5 6.5 0 0 0 13 0C18.5 10 12 2.5 12 2.5z"/>',
  arac:'<path d="M3 16v-4l2.5-5h13L21 12v4H3z"/><path d="M3 12h18"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
  tehlike:'<path d="M12 3 2 20h20L12 3z"/><path d="M12 9v5M12 17v.5"/>',
  gol:'<path d="M2 9c2.5-2 5-2 7.5 0s5 2 7.5 0 3.5-1.5 5 0M2 14c2.5-2 5-2 7.5 0s5 2 7.5 0 3.5-1.5 5 0M2 19c2.5-2 5-2 7.5 0s5 2 7.5 0 3.5-1.5 5 0"/>',
  avlak:'<path d="M12 2v4M12 18v4M2 12h4M18 12h4"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1.5"/>',
  diger:'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3z"/>'
};
const svgIc = (k, sz=18) => `<svg viewBox="0 0 24 24" width="${sz}" height="${sz}" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[k]||ICONS.diger}</svg>`;
const poiIcon = (k, renk) => L.divIcon({className:'', html:`<div class="poi-ic" style="background:${renk}">${svgIc(k,17)}</div>`, iconSize:[30,30], iconAnchor:[15,15], popupAnchor:[0,-14]});

// ---------- yerler (OpenStreetMap / Overpass) ----------
const tq = (k, vals, types='nwr') => vals.map(v=>`${types}["${k}"="${v}"]`);
const CATS = [
  {id:'kamp', ad:'Kamp alanı', renk:'#2e7d32', q:tq('tourism',['camp_site','caravan_site'])},
  {id:'tarih', ad:'Tarihi yer', renk:'#8d4e2a', q:tq('historic',['castle','ruins','archaeological_site','monument','fort','tomb','city_gate']).concat(tq('tourism',['museum']))},
  {id:'gorulecek', ad:'Görülecek yer', renk:'#6a1b9a', q:tq('tourism',['attraction','viewpoint']).concat(tq('natural',['waterfall','cave_entrance','spring'],'node'))},
  {id:'otel', ad:'Otel / pansiyon', renk:'#1565c0', q:tq('tourism',['hotel','guest_house','hostel','motel','chalet'])},
  {id:'restoran', ad:'Restoran', renk:'#c62828', q:tq('amenity',['restaurant'])},
  {id:'gol', ad:'Göl / baraj', renk:'#00838f', q:tq('water',['lake','reservoir','pond','lagoon'],'wr').concat(tq('landuse',['reservoir'],'wr'), tq('waterway',['dam'],'way'))},
  {id:'avlak', ad:'Avlak / koruma alanı', renk:'#5d4037', q:['nwr["name"~"[Aa]vla[kğ]"]','nwr["boundary"="hunting"]','node["leisure"="hunting_stand"]','wr["boundary"="national_park"]','wr["boundary"="protected_area"]','wr["leisure"="nature_reserve"]']},
  {id:'su', ad:'Su / çeşme', renk:'#0288d1', q:tq('amenity',['drinking_water'],'node').concat(tq('man_made',['water_well'],'node'))}
];
let catOn = load('cats', ['kamp','tarih','gorulecek','gol']);
const catLayers = {}; CATS.forEach(c => catLayers[c.id] = L.layerGroup().addTo(map));
function renderChips(){
  const open = $('chips').classList.contains('open');
  $('chips').innerHTML = `<div class="chipbar"><button class="chip drop" id="chipDrop" aria-expanded="${open}">Yerler (${catOn.length}) <span class="car">${open?'▲':'▼'}</span></button><button class="chip search" id="chipSearch">Bu bölgede ara</button></div>
    <div class="catpanel" ${open?'':'hidden'}>${CATS.map(c=>`<button class="catrow ${catOn.includes(c.id)?'on':''}" data-c="${c.id}"><i style="background:${c.renk}">${svgIc(c.id,16)}</i><span>${c.ad}</span><b class="tick">${catOn.includes(c.id)?'✓':''}</b></button>`).join('')}
    <button class="catrow done" data-done="1">Tamam</button></div>`;
}
renderChips();
$('chips').addEventListener('click', e => {
  const b = e.target.closest('button'); if(!b) return;
  if (b.id==='chipSearch'){ $('chips').classList.remove('open'); renderChips(); return searchPlaces(); }
  if (b.id==='chipDrop'){ $('chips').classList.toggle('open'); return renderChips(); }
  if (b.dataset.done){ $('chips').classList.remove('open'); renderChips(); if (map.getZoom()>=10) searchPlaces(); return; }
  const id=b.dataset.c; if(!id) return;
  catOn = catOn.includes(id) ? catOn.filter(x=>x!==id) : catOn.concat(id); save('cats',catOn); renderChips();
  CATS.forEach(c => { if(catOn.includes(c.id)) map.addLayer(catLayers[c.id]); else map.removeLayer(catLayers[c.id]); });
  drawStatic();
});
CATS.forEach(c => { if(!catOn.includes(c.id)) map.removeLayer(catLayers[c.id]); });
setTimeout(drawStatic, 300);
const OVERPASS = ['https://overpass-api.de/api/interpreter','https://overpass.private.coffee/api/interpreter','https://maps.mail.ru/osm/tools/overpass/api/interpreter','https://overpass.kumi.systems/api/interpreter'];
let searching = false;
async function askOverpass(q){
  // tüm sunuculara aynı anda sor, ilk gelen doğru cevabı al, diğerlerini iptal et
  const acs = OVERPASS.map(()=>new AbortController()), tm = setTimeout(()=>acs.forEach(a=>a.abort()), 30000);
  const errs = [];
  try {
    const data = await Promise.any(OVERPASS.map((u,i) => fetch(u, {method:'POST', body:'data='+encodeURIComponent(q), headers:{'Content-Type':'application/x-www-form-urlencoded'}, signal:acs[i].signal})
      .then(async r => { if(!r.ok){ errs.push('kod '+r.status); throw 0; } const j = await r.json(); if(!j || !Array.isArray(j.elements) || (j.remark && /runtime error/i.test(j.remark) && !j.elements.length)){ errs.push('bozuk yanıt'); throw 0; } acs.forEach((a,k)=>{ if(k!==i) a.abort(); }); return j; })
      .catch(e => { if (e && e.name==='AbortError') errs.push('zaman aşımı'); else if (e!==0) errs.push('bağlantı hatası'); throw e; })));
    return {data};
  } catch(e){ return {err: errs.find(x=>x!=='zaman aşımı') || errs[0] || 'zaman aşımı'}; }
  finally { clearTimeout(tm); }
}
// son aramaları hafızada tut (aynı yere tekrar bakınca anında gelir, internetsiz de görünür)
let placeCache = load('placeCache', {});
function cacheKey(ids, c){ return ids.join(',')+'@'+(Math.round(c.lat*20)/20).toFixed(2)+','+(Math.round(c.lng*20)/20).toFixed(2); }
function cachePut(k, els){ placeCache[k] = {t:Date.now(), els}; const ks = Object.keys(placeCache).sort((a,b)=>placeCache[b].t-placeCache[a].t); ks.slice(25).forEach(x=>delete placeCache[x]); save('placeCache', placeCache); }
function makePoi(c, ll, t){
  const avNot = c.id==='avlak' ? (t.boundary==='national_park' ? 'Milli park: avlanmak yasaktır' : t.leisure==='hunting_stand' ? 'Avcı kulesi' : (/[Aa]vla[kğ]/.test(t.name||'')||t.boundary==='hunting') ? 'Avlak: avlanma izin ve kurallara bağlıdır' : 'Koruma alanı: avlanmak yasak olabilir') : '';
  const name = t['name:tr'] || t.name || (c.id==='avlak' ? avNot : null) || (c.id==='gol' ? ({reservoir:'Baraj gölü',pond:'Gölet',lake:'Göl',lagoon:'Lagün'}[t.water] || (t.waterway==='dam'?'Baraj':t.landuse==='reservoir'?'Baraj gölü':'Su birikintisi')) : c.ad);
  const extra = [avNot, t.description, t.opening_hours && ('Açık: '+t.opening_hours), t.phone && ('Tel: '+t.phone), t.website, t.fee==='no'&&'Ücretsiz', t.drinking_water==='yes'&&'İçme suyu var', t.toilets==='yes'&&'Tuvalet var'].filter(Boolean).map(esc).join('<br>');
  return L.marker(ll, {icon:poiIcon(c.id, c.renk)}).bindPopup(
    `<b>${esc(name)}</b><br><small>${esc(c.ad)}</small>${extra?'<br>'+extra:''}<div class="pop-a"><a href="https://www.google.com/maps/dir/?api=1&destination=${ll[0]},${ll[1]}" target="_blank" rel="noopener">Yol tarifi</a><button data-save="${ll[0]},${ll[1]}" data-name="${esc(name)}" data-tip="${({kamp:'kamp',restoran:'yemek',otel:'otel',tarih:'tarih',su:'su',gol:'gol'})[c.id]||'yer'}">İşaretlerime ekle</button></div>`);
}

// ---------- hazır veri (uygulamayla gelen Türkiye geneli liste: anında görünür, internetsiz çalışır) ----------
const STATIC = {}; // id -> dizi veya null(yok)
const staticLoading = {};
function loadStatic(id){
  if (id in STATIC) return Promise.resolve(STATIC[id]);
  if (staticLoading[id]) return staticLoading[id];
  return staticLoading[id] = fetch('veri/'+id+'.json').then(r => r.ok ? r.json() : null).catch(()=>null).then(d => { STATIC[id] = Array.isArray(d) && d.length ? d : null; return STATIC[id]; });
}
function rowTags(r){ const t = {name:r[2]}; if (r[3]){ const [k,v] = r[3].split('='); t[k]=v; } const x = r[4]||{}; if(x.tel) t.phone=x.tel; if(x.web) t.website=x.web; if(x.saat) t.opening_hours=x.saat; if(x.ucret) t.fee=x.ucret; if(x.su) t.drinking_water=x.su; if(x.wc) t.toilets=x.wc; return t; }
function lowerIdx(arr, lat){ let lo=0, hi=arr.length; while(lo<hi){ const m=(lo+hi)>>1; if(arr[m][0]<lat) lo=m+1; else hi=m; } return lo; }
let staticDrawT;
function drawStatic(){
  clearTimeout(staticDrawT);
  staticDrawT = setTimeout(async () => {
    const z = map.getZoom(), b = map.getBounds().pad(0.15), c0 = map.getCenter();
    for (const c of CATS){
      if (!catOn.includes(c.id)) continue;
      const d = await loadStatic(c.id); if (!d) continue;
      catLayers[c.id].clearLayers();
      if (z < 8) continue;
      const out = [];
      for (let i = lowerIdx(d, b.getSouth()); i < d.length && d[i][0] <= b.getNorth(); i++){ const r = d[i]; if (r[1] >= b.getWest() && r[1] <= b.getEast()) out.push(r); }
      if (out.length > 350){ out.sort((p,q)=>((p[0]-c0.lat)**2+(p[1]-c0.lng)**2)-((q[0]-c0.lat)**2+(q[1]-c0.lng)**2)); out.length = 350; }
      out.forEach(r => makePoi(c, [r[0],r[1]], rowTags(r)).addTo(catLayers[c.id]));
    }
  }, 250);
}
map.on('moveend', drawStatic);
async function searchPlaces(force){
  if (searching) return;
  if (map.getZoom() < 10){ toast('Aramak için haritayı biraz daha yakınlaştırın (bir ilçe büyüklüğüne)'); return; }
  const on = CATS.filter(c=>catOn.includes(c.id)); if(!on.length){ toast('Önce bir kategori seçin'); return; }
  await Promise.all(on.map(c=>loadStatic(c.id)));
  const act = on.filter(c=>!STATIC[c.id]);
  if (!act.length){ drawStatic(); toast('Seçili yerler uygulamadaki hazır bilgiden gösteriliyor'); return; }
  // arama alanı: ekranın ortası çevresinde yaklaşık 15 km
  const b = map.getBounds(), c0 = map.getCenter(), H = 0.07, W = 0.09;
  const bb = [Math.max(b.getSouth(), c0.lat-H), Math.max(b.getWest(), c0.lng-W), Math.min(b.getNorth(), c0.lat+H), Math.min(b.getEast(), c0.lng+W)].map(x=>x.toFixed(3)).join(',');
  const key = cacheKey(act.map(c=>c.id), c0), hit = placeCache[key];
  let data;
  if (hit && Date.now()-hit.t < 30*864e5) data = {elements: hit.els};
  else {
    if (!force){
      const names = act.map(c=>c.ad).join(', ');
      drawStatic();
      modal('İnternetten arayayım mı?', `<p><b>${esc(names)}</b> için uygulamada hazır bilgi yok.</p><p>İnternetten canlı arama yapabilirim. Ücretsiz sunucular yoğun olduğu için <b>yavaş gelebilir, 10-30 saniye beklemeniz gerekebilir</b>. Sonuçlar telefona kaydedilir, bir dahaki sefere aynı yerde anında görünür.</p>`,
        [['Hayır'],['Evet, ara','green',()=>{ setTimeout(()=>searchPlaces(true), 50); }]]);
      return;
    }
    if (navigator.onLine === false){ toast('Telefon internete bağlı değil. Yer arama için internet gerekir; haritadaki işaretleriniz ve iz kaydı internetsiz çalışır.', 5000); return; }
    const q = `[out:json][timeout:20][bbox:${bb}];(${act.map(c=>c.q.join(';')).join(';')};);out center qt 300;`;
    searching = true; toast('İnternetten aranıyor, lütfen bekleyin...', 60000);
    const res = await askOverpass(q); searching = false;
    if (!res.data){ toast('Yer sunucusu şu an cevap vermedi ('+res.err+'). Bir dakika sonra tekrar deneyin veya daha az kategori seçin.', 6000); return; }
    data = res.data;
    cachePut(key, data.elements.map(el=>({lat:el.lat, lon:el.lon, center:el.center, tags:el.tags})));
  }
  act.forEach(c=>catLayers[c.id].clearLayers());
  let n = 0;
  data.elements.forEach(el => {
    const t = el.tags||{}, ll = el.lat!=null ? [el.lat,el.lon] : (el.center ? [el.center.lat, el.center.lon] : null); if(!ll) return;
    const c = act.find(c => matches(c.id, t)); if(!c) return;
    makePoi(c, ll, t).addTo(catLayers[c.id]); n++;
  });
  toast(n ? n+' yer bulundu' : 'Bu bölgede kayıtlı yer bulunamadı');
}
function matches(id, t){
  switch(id){
    case 'kamp': return /^(camp_site|caravan_site)$/.test(t.tourism);
    case 'tarih': return !!t.historic || t.tourism==='museum';
    case 'gorulecek': return /^(attraction|viewpoint)$/.test(t.tourism) || /^(waterfall|cave_entrance|spring)$/.test(t.natural);
    case 'otel': return /^(hotel|guest_house|hostel|motel|chalet)$/.test(t.tourism);
    case 'restoran': return t.amenity==='restaurant';
    case 'gol': return (t.natural==='water' && /^(lake|reservoir|pond|lagoon|oxbow)$/.test(t.water)) || t.landuse==='reservoir' || t.waterway==='dam';
    case 'avlak': return /[Aa]vla[kğ]/.test(t.name||'') || t.boundary==='hunting' || t.leisure==='hunting_stand' || t.boundary==='national_park' || t.boundary==='protected_area' || t.leisure==='nature_reserve';
    case 'su': return t.amenity==='drinking_water' || t.man_made==='water_well';
  }
}
map.on('popupopen', e => {
  const ib = e.popup.getElement().querySelector('[data-il]');
  if (ib) ib.onclick = () => { map.closePopup(); ilSec.value = ib.dataset.il; renderBilgi(); document.querySelector('.tabs [data-v=bilgi]').click(); };
  const btn = e.popup.getElement().querySelector('[data-save]'); if(!btn) return;
  btn.onclick = () => { const [la,lo]=btn.dataset.save.split(',').map(Number); addPin([la,lo], btn.dataset.name, '', btn.dataset.tip||'yer'); map.closePopup(); toast('İşaretlerinize eklendi'); };
});

// ---------- işaretlerim ----------
const PIN_TYPES = {kamp:['Kamp yeri','#2e7d32','kamp'], yemek:['Restoran / yemek','#c62828','restoran'], otel:['Otel / konaklama','#1565c0','otel'], tarih:['Tarihi yer','#8d4e2a','tarih'], yer:['Güzel yer','#6a1b9a','gorulecek'], su:['Su kaynağı','#0288d1','su'], gol:['Göl / gölet','#00838f','gol'], arac:['Aracım','#37474f','arac'], tehlike:['Tehlike','#e8742a','tehlike'], diger:['Diğer','#795548','diger']};
let pins = load('pins', []);
const pinLayer = L.layerGroup().addTo(map);
function pinIcon(t){ const P=PIN_TYPES[t]||PIN_TYPES.diger; return L.divIcon({className:'', html:`<div class="pin-ic" style="background:${P[1]}"><span>${svgIc(P[2],18)}</span></div>`, iconSize:[34,34], iconAnchor:[17,40], popupAnchor:[0,-36]}); }
function drawPins(){
  pinLayer.clearLayers();
  pins.forEach(p => L.marker(p.ll, {icon:pinIcon(p.tip)}).bindPopup(`<b>${esc(p.ad)}</b><br><small>${esc((PIN_TYPES[p.tip]||PIN_TYPES.diger)[0])} · ${fmtDate(p.t)}</small>${p.not?'<br>'+esc(p.not):''}<div class="pop-a"><a href="https://www.google.com/maps/dir/?api=1&destination=${p.ll[0]},${p.ll[1]}" target="_blank" rel="noopener">Yol tarifi</a></div>`).addTo(pinLayer));
}
function addPin(ll, ad, not, tip){ pins.unshift({id:Date.now()+''+Math.random().toString(36).slice(2,6), ll:[+ll[0].toFixed(6), +ll[1].toFixed(6)], ad:ad||'İşaret', not:not||'', tip:tip||'diger', t:Date.now()}); save('pins',pins); drawPins(); }
drawPins();
let pinMode = false;
$('btnPin').onclick = () => {
  if (!pinMode){
    pinMode = true; $('cross').hidden = false; $('btnPin').textContent='Buraya koy'; $('btnPin').classList.add('on');
    if (me) map.setView(me, Math.max(map.getZoom(),15));
    toast('Haritayı kaydırıp ortadaki halkayı istediğiniz yere getirin, sonra "Buraya koy"a basın', 4500);
  } else {
    const c = map.getCenter(); pinMode=false; $('cross').hidden=true; $('btnPin').textContent='+ İşaret'; $('btnPin').classList.remove('on');
    pinForm([c.lat, c.lng]);
  }
};
function pinForm(ll){
  modal('Yeni işaret', `<input type="text" id="fAd" placeholder="Ad (ör. Göl kenarı kamp)" maxlength="60"><div class="tipgrid" id="fTipG">${Object.entries(PIN_TYPES).map(([k,v],i)=>`<button type="button" class="tipb ${i?'':'on'}" data-tip="${k}"><i style="background:${v[1]}">${svgIc(v[2],20)}</i>${v[0]}</button>`).join('')}</div><input type="hidden" id="fTip" value="kamp"><textarea id="fNot" placeholder="Not (isteğe bağlı)"></textarea><p class="muted">${ll[0].toFixed(5)}, ${ll[1].toFixed(5)}</p>`,
    [['Vazgeç'], ['Kaydet','green', ()=>{ addPin(ll, $('fAd').value.trim(), $('fNot').value.trim(), $('fTip').value); toast('İşaret kaydedildi'); }]]);
  $('fTipG').onclick = e => { const b=e.target.closest('[data-tip]'); if(!b) return; $('fTipG').querySelectorAll('.tipb').forEach(x=>x.classList.toggle('on',x===b)); $('fTip').value=b.dataset.tip; };
}
function renderPins(){
  $('pinList').innerHTML = pins.length ? pins.map(p=>`<li><div class="t"><i class="li-ic" style="background:${(PIN_TYPES[p.tip]||PIN_TYPES.diger)[1]}">${svgIc((PIN_TYPES[p.tip]||PIN_TYPES.diger)[2],15)}</i>${esc(p.ad)}</div><div class="s">${esc((PIN_TYPES[p.tip]||PIN_TYPES.diger)[0])} · ${fmtDate(p.t)}${me?' · '+fmtD(dist(me,p.ll))+' uzakta':''}</div>${p.not?`<div>${esc(p.not)}</div>`:''}<div class="a"><button class="small" data-go="${p.id}">Haritada göster</button><button class="small" data-del="${p.id}">Sil</button></div></li>`).join('') : '<li class="muted">Henüz işaret yok. Haritada "+ İşaret" düğmesine basın.</li>';
}
$('pinList').addEventListener('click', e => {
  const go=e.target.dataset.go, del=e.target.dataset.del;
  if (go){ const p=pins.find(x=>x.id===go); if(p){ document.querySelector('.tabs [data-v=harita]').click(); map.setView(p.ll, 16); } }
  if (del){ const p=pins.find(x=>x.id===del); modal('Silinsin mi?', `<p>${esc(p&&p.ad)}</p>`, [['Vazgeç'],['Sil','red',()=>{ pins=pins.filter(x=>x.id!==del); save('pins',pins); drawPins(); renderPins(); }]]); }
});
$('btnExport').onclick = () => download('kamp-isaretlerim.json', JSON.stringify({uygulama:'ALP TRAVEL', isaretler:pins, izler:tracks}, null, 1), 'application/json');
$('fileImport').onchange = async e => {
  const f = e.target.files[0]; if(!f) return; const txt = await f.text(); e.target.value='';
  try {
    let addP=0, addT=0;
    if (/^\s*</.test(txt)) { // GPX
      const x = new DOMParser().parseFromString(txt,'application/xml');
      x.querySelectorAll('wpt').forEach(w=>{ addPin([+w.getAttribute('lat'),+w.getAttribute('lon')], (w.querySelector('name')||{}).textContent||'İşaret', (w.querySelector('desc')||{}).textContent||'', 'diger'); addP++; });
      const pts=[...x.querySelectorAll('trkpt')].map(p=>[+p.getAttribute('lat'),+p.getAttribute('lon'),0]);
      if (pts.length>1){ tracks.unshift({id:'i'+Date.now(), ad:f.name.replace(/\.gpx$/i,''), t:Date.now(), dur:0, dist:lineDist(pts), pts}); addT++; }
    } else {
      const d = JSON.parse(txt);
      (d.isaretler||[]).forEach(p=>{ if(Array.isArray(p.ll) && !pins.some(q=>q.id===p.id)){ pins.push({id:String(p.id), ll:[+p.ll[0],+p.ll[1]], ad:String(p.ad||'İşaret').slice(0,60), not:String(p.not||'').slice(0,500), tip:PIN_TYPES[p.tip]?p.tip:'diger', t:+p.t||Date.now()}); addP++; } });
      (d.izler||[]).forEach(t=>{ if(Array.isArray(t.pts) && !tracks.some(q=>q.id===t.id)){ tracks.push({id:String(t.id), ad:String(t.ad||'İz').slice(0,60), t:+t.t||Date.now(), dur:+t.dur||0, dist:+t.dist||0, pts:t.pts.map(p=>[+p[0],+p[1],+p[2]||0])}); addT++; } });
    }
    save('pins',pins); save('tracks',tracks); drawPins(); renderPins(); toast(addP+' işaret, '+addT+' iz eklendi', 3500);
  } catch(err){ toast('Dosya okunamadı'); }
};

// ---------- iz kaydı ----------
let tracks = load('tracks', []);
let rec = null; // {t, pts:[[lat,lon,time]], dist}
let recLine = null, startMk = null, recTimer = null, wakeLock = null;
const trackLayer = L.layerGroup().addTo(map);
const lineDist = pts => pts.reduce((s,p,i)=> i? s+dist(pts[i-1],p) : 0, 0);
const saved = load('recNow', null); // uygulama kapanırsa kaldığı yerden
if (saved && saved.pts) { rec = saved; setTimeout(()=>{ startWatch(); resumeRecUI(); toast('Yarım kalan iz kaydı devam ediyor'); }, 300); }
async function keepAwake(){ try { if('wakeLock' in navigator){ wakeLock = await navigator.wakeLock.request('screen'); } } catch(e){} }
document.addEventListener('visibilitychange', ()=>{ if(document.visibilityState==='visible' && (rec||cave||sahra) ) keepAwake(); });
function resumeRecUI(){
  $('btnRec').textContent='Kaydı bitir'; $('btnRec').className='big red'; $('recBadge').hidden=false;
  if (!recLine) recLine = L.polyline(rec.pts.map(p=>[p[0],p[1]]), {color:'#e8742a', weight:5}).addTo(trackLayer);
  if (!startMk && rec.pts[0]) startMk = L.circleMarker(rec.pts[0], {radius:9, color:'#fff', weight:3, fillColor:'#2e7d32', fillOpacity:1}).bindPopup('Başlangıç').addTo(trackLayer);
  clearInterval(recTimer); recTimer = setInterval(updRecStats, 1000); updRecStats(); keepAwake();
}
function updRecStats(){ if(!rec) return; $('stDist').textContent=fmtD(rec.dist); $('stTime').textContent=fmtT(Date.now()-rec.t); $('recBadgeTxt').textContent=fmtD(rec.dist); }
function addTrackPoint(p){
  if (p.coords.accuracy > 50) return; // kötü ölçümleri at
  const pt = [+p.coords.latitude.toFixed(6), +p.coords.longitude.toFixed(6), Date.now()];
  const last = rec.pts[rec.pts.length-1];
  if (last){ const d = dist(last, pt); if (d < Math.max(5, p.coords.accuracy/2)) return; rec.dist += d; }
  rec.pts.push(pt); recLine.addLatLng([pt[0],pt[1]]);
  if (!startMk) startMk = L.circleMarker(pt, {radius:9, color:'#fff', weight:3, fillColor:'#2e7d32', fillOpacity:1}).bindPopup('Başlangıç').addTo(trackLayer);
  save('recNow', rec);
}
$('btnRec').onclick = () => {
  if (!rec){
    if (!startWatch()) return;
    rec = {t:Date.now(), pts:[], dist:0}; trackLayer.clearLayers(); recLine=null; startMk=null;
    if (me && meAcc<=50) rec.pts.push([me[0],me[1],Date.now()]);
    save('recNow', rec); resumeRecUI(); toast('İz kaydı başladı. İyi yürüyüşler!');
  } else {
    modal('Kaydı bitir', `<input type="text" id="fTr" placeholder="İz adı" value="${esc('Yürüyüş '+fmtDate(rec.t))}" maxlength="60"><p class="muted">${fmtD(rec.dist)} · ${fmtT(Date.now()-rec.t)}</p>`,
      [['Devam et'], ['Kaydet ve bitir','green', ()=>{
        if (rec.pts.length>1) tracks.unshift({id:'i'+rec.t, ad:$('fTr').value.trim()||'İz', t:rec.t, dur:Date.now()-rec.t, dist:rec.dist, pts:rec.pts});
        save('tracks',tracks); rec=null; localStorage.removeItem('recNow'); clearInterval(recTimer);
        $('btnRec').textContent='İz kaydını başlat'; $('btnRec').className='big green'; $('recBadge').hidden=true;
        if (wakeLock){ wakeLock.release().catch(()=>{}); wakeLock=null; } renderTracks(); toast('İz kaydedildi');
      }]]);
  }
};
function renderTracks(){
  $('trackList').innerHTML = tracks.length ? tracks.map(t=>`<li><div class="t">${esc(t.ad)}</div><div class="s">${fmtDate(t.t)} · ${fmtD(t.dist)}${t.dur?' · '+fmtT(t.dur):''}</div><div class="a"><button class="small" data-show="${t.id}">Haritada göster</button><button class="small" data-follow="${t.id}">Bu izden geri dön</button><button class="small" data-gpx="${t.id}">GPX</button><button class="small" data-tdel="${t.id}">Sil</button></div></li>`).join('') : '<li class="muted">Henüz kayıtlı iz yok.</li>';
}
$('trackList').addEventListener('click', e => {
  const d = e.target.dataset, id = d.show||d.follow||d.gpx||d.tdel; if(!id) return; const t = tracks.find(x=>x.id===id); if(!t) return;
  if (d.show){ showTrack(t); document.querySelector('.tabs [data-v=harita]').click(); }
  if (d.follow){ showTrack(t); backTrack = t.pts; startBack(); }
  if (d.gpx) download(t.ad.replace(/[^\wçğıöşüÇĞİÖŞÜ -]/g,'')+'.gpx', toGPX(t), 'application/gpx+xml');
  if (d.tdel) modal('İz silinsin mi?', `<p>${esc(t.ad)}</p>`, [['Vazgeç'],['Sil','red',()=>{ tracks=tracks.filter(x=>x.id!==id); save('tracks',tracks); renderTracks(); }]]);
});
function showTrack(t){
  if (rec) { toast('Kayıt sürerken başka iz gösterilemez'); return; }
  trackLayer.clearLayers(); const l = L.polyline(t.pts.map(p=>[p[0],p[1]]), {color:'#e8742a', weight:5}).addTo(trackLayer);
  L.circleMarker(t.pts[0], {radius:9, color:'#fff', weight:3, fillColor:'#2e7d32', fillOpacity:1}).bindPopup('Başlangıç').addTo(trackLayer);
  setTimeout(()=>map.fitBounds(l.getBounds(), {padding:[40,40]}), 80);
}
const toGPX = t => `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="ALP TRAVEL" xmlns="http://www.topografix.com/GPX/1/1"><trk><name>${esc(t.ad)}</name><trkseg>${t.pts.map(p=>`<trkpt lat="${p[0]}" lon="${p[1]}">${p[2]?`<time>${new Date(p[2]).toISOString()}</time>`:''}</trkpt>`).join('')}</trkseg></trk></gpx>`;

// "Buraya not bırak": iz üzerinde nokta işareti
$('btnMark').onclick = () => {
  if (!me){ startWatch(); toast('Önce konum bulunmalı, birkaç saniye bekleyin'); return; }
  pinForm(me);
};

// ---------- geri dön ----------
let backOn = false, backTrack = null, heading = null;
function startBack(){
  if (!backTrack || backTrack.length<1){ toast('Önce iz kaydı yapın veya kayıtlı bir iz seçin'); return; }
  startWatch(); startCompass(); backOn = true; $('backBox').hidden=false; $('btnBack').classList.add('on');
  document.querySelector('.tabs [data-v=iz]').click(); updateBack(); keepAwake();
}
$('btnBack').onclick = () => { if (backOn) return stopBack(); backTrack = rec ? rec.pts : (tracks[0] && tracks[0].pts); startBack(); };
$('btnBackStop').onclick = () => stopBack();
function stopBack(){ backOn=false; $('backBox').hidden=true; $('btnBack').classList.remove('on'); }
function updateBack(){
  if (!backOn) return;
  if (!me){ $('backDist').textContent='Konum aranıyor'; return; }
  const pts = backTrack, start = pts[0];
  // en yakın iz noktasını bul, oradan başlangıca doğru biraz ilerideki noktayı hedefle
  let best=0, bd=Infinity; pts.forEach((p,i)=>{ const d=dist(me,p); if(d<bd){bd=d;best=i;} });
  let target = start, hint = 'Başlangıç noktasına';
  if (bd > 40){ target = pts[best]; hint = 'İzinizden uzaklaştınız. Önce en yakın iz noktasına gidin'; }
  else { let acc=0, i=best; while(i>0 && acc<30){ acc+=dist(pts[i],pts[i-1]); i--; } target = pts[i]; hint = 'İzi takip edin. Başlangıca kalan: '+fmtD(lineDist(pts.slice(0,best+1))); }
  const d = dist(me, start), b = bearing(me, target);
  $('backDist').textContent = d < 20 ? 'Başlangıca vardınız' : fmtD(d);
  $('backHint').textContent = hint + ' (kuş uçuşu: ' + fmtD(d) + ')';
  const rot = heading==null ? b : b - heading;
  $('arrow').style.transform = `rotate(${rot}deg)`;
  $('backComp').textContent = heading==null ? `Ok kuzeye göre: ${dirName(b)} (${Math.round(b)}°). Telefonu kuzeye çevirin.` : `Yön: ${dirName(b)} (${Math.round(b)}°)`;
}

// ---------- pusula ----------
let compassOn = false;
function startCompass(){
  if (compassOn) return; compassOn = true;
  const handler = e => {
    let h = null;
    if (e.webkitCompassHeading != null) h = e.webkitCompassHeading;
    else if (e.absolute && e.alpha != null) h = 360 - e.alpha;
    if (h == null) return;
    h = (h + (screen.orientation && screen.orientation.angle || 0)) % 360;
    heading = h; $('needle').style.transform = `rotate(${-h}deg)`; $('cdeg').textContent = Math.round(h)+'° '+dirName(h);
    if (backOn) updateBack();
  };
  const go = () => { window.addEventListener('deviceorientationabsolute', handler); window.addEventListener('deviceorientation', handler); };
  if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function'){
    // iPhone: izin bir dokunuşla istenmeli
    const ask = () => DeviceOrientationEvent.requestPermission().then(r=>{ if(r==='granted') go(); else toast('Pusula izni verilmedi'); }).catch(()=>{});
    ask(); document.addEventListener('click', function once(){ ask(); document.removeEventListener('click', once); }, {once:true});
  } else go();
}

// ---------- mağara modu (adım + pusula) ----------
let cave = load('caveNow', null); // {t, segs:[{h,steps,note}], cur:{steps}}
let motionOn = false, lastPeak = 0, accAvg = 9.8;
function caveSave(){ save('caveNow', cave); }
function startMotion(){
  if (motionOn) return; motionOn = true;
  const onM = e => {
    if (!cave) return; const a = e.accelerationIncludingGravity; if(!a || a.x==null) return;
    const m = Math.sqrt(a.x*a.x + a.y*a.y + a.z*a.z); accAvg = accAvg*0.9 + m*0.1;
    const now = Date.now();
    if (m - accAvg > 1.6 && now - lastPeak > 330){ lastPeak = now; cave.cur.steps++; caveUI(); if(cave.cur.steps%5===0) caveSave(); }
  };
  const go = () => window.addEventListener('devicemotion', onM);
  if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') DeviceMotionEvent.requestPermission().then(r=>{ if(r==='granted') go(); }).catch(()=>{});
  else go();
}
function caveUI(){
  const segs = cave ? cave.segs : [], cur = cave ? cave.cur.steps : 0;
  $('cvSteps').textContent = cur; $('cvSegs').textContent = segs.length;
  $('cvTotal').textContent = segs.reduce((s,x)=>s+x.steps,0) + cur;
  $('btnCave').textContent = cave ? 'Mağaradan çıktım (bitir)' : 'Mağara kaydını başlat'; $('btnCave').className = 'big ' + (cave?'red':'green');
  // çıkış talimatı: ters sıra, ters yön
  const all = cave ? segs.concat(cave.cur.steps ? [{h: heading==null?null:Math.round(heading), steps: cave.cur.steps, cur:true}] : []) : [];
  $('caveReturn').innerHTML = all.length ? all.slice().reverse().map(s => {
    const rb = s.h==null ? null : (s.h+180)%360;
    return `<li><div><b>${s.steps} adım</b> ${rb==null?'(yön yok)':`${dirName(rb)} yönüne (${rb}°)`}${s.note?`<div class="s">Not: ${esc(s.note)}</div>`:''}</div></li>`;
  }).join('') + '<li><div><b>Giriş</b></div></li>' : '<li class="muted">Henüz kayıt yok.</li>';
  drawCave();
}
function drawCave(){
  const cv = $('caveCanvas'), ctx = cv.getContext('2d'); const W = cv.width, H = cv.height; ctx.clearRect(0,0,W,H);
  const segs = cave ? cave.segs.concat([{h:heading==null?0:heading, steps:cave.cur.steps}]) : [];
  if (!segs.length){ ctx.fillStyle='#888'; ctx.font='22px system-ui'; ctx.textAlign='center'; ctx.fillText('Mağara krokisi burada çizilecek', W/2, H/2); return; }
  let x=0,y=0; const P=[[0,0]]; segs.forEach(s=>{ if(s.h==null) return; x+=Math.sin(rad(s.h))*s.steps; y-=Math.cos(rad(s.h))*s.steps; P.push([x,y]); });
  const xs=P.map(p=>p[0]), ys=P.map(p=>p[1]); const minX=Math.min(...xs), maxX=Math.max(...xs), minY=Math.min(...ys), maxY=Math.max(...ys);
  const sc = Math.min((W-60)/Math.max(1,maxX-minX), (H-60)/Math.max(1,maxY-minY), 6);
  const tx = p => [30 + (p[0]-minX)*sc + ((W-60)-(maxX-minX)*sc)/2, 30 + (p[1]-minY)*sc + ((H-60)-(maxY-minY)*sc)/2];
  ctx.strokeStyle='#e8742a'; ctx.lineWidth=5; ctx.lineJoin='round'; ctx.beginPath(); P.forEach((p,i)=>{ const [a,b]=tx(p); i?ctx.lineTo(a,b):ctx.moveTo(a,b); }); ctx.stroke();
  const [sx,sy]=tx(P[0]); ctx.fillStyle='#2e7d32'; ctx.beginPath(); ctx.arc(sx,sy,10,0,7); ctx.fill();
  const [ex,ey]=tx(P[P.length-1]); ctx.fillStyle='#1a73e8'; ctx.beginPath(); ctx.arc(ex,ey,9,0,7); ctx.fill();
  ctx.fillStyle='#888'; ctx.font='18px system-ui'; ctx.textAlign='left'; ctx.fillText('Yeşil: giriş   Mavi: siz   Yukarısı kuzey', 12, H-10);
}
$('btnCave').onclick = () => {
  if (!cave){
    startCompass(); startMotion(); cave = {t:Date.now(), segs:[], cur:{steps:0}}; caveSave(); caveUI(); keepAwake();
    toast('Kayıt başladı. Telefonu elinizde düz tutarak yürüyün.', 4000);
    if (me) addPin(me, 'Mağara girişi', fmtDate(Date.now()), 'tehlike');
  } else modal('Mağara kaydı bitsin mi?', '<p>Çıkış talimatları silinecek. Mağaradan çıktıysanız bitirin.</p>', [['Vazgeç'],['Bitir','red',()=>{ cave=null; localStorage.removeItem('caveNow'); caveUI(); }]]);
};
$('btnStep').onclick = () => { if(!cave) return toast('Önce kaydı başlatın'); cave.cur.steps++; caveSave(); caveUI(); };
$('btnTurn').onclick = () => {
  if (!cave) return toast('Önce kaydı başlatın');
  if (!cave.cur.steps) return toast('Bu bölümde henüz adım yok');
  modal('Dönemeç', `<p>Az önce yürüdüğünüz bölüm: <b>${cave.cur.steps} adım</b>, ${heading==null?'yön bilinmiyor':dirName(heading)+' ('+Math.round(heading)+'°)'}</p><input type="text" id="fSteps" inputmode="numeric" value="${cave.cur.steps}"><input type="text" id="fCnote" placeholder="Not: ör. büyük kaya, sağ kol">`,
    [['Vazgeç'],['Kaydet','green',()=>{ cave.segs.push({h: heading==null?null:Math.round(heading), steps: Math.max(0,parseInt($('fSteps').value)||cave.cur.steps), note: $('fCnote').value.trim()}); cave.cur.steps=0; caveSave(); caveUI(); }]]);
};
$('btnCaveNote').onclick = () => { if(!cave) return toast('Önce kaydı başlatın'); $('btnTurn').click(); };
if (cave) { setTimeout(()=>{ startMotion(); caveUI(); }, 200); }

// ---------- çevrimdışı harita indir ----------
function tileXY(lat, lon, z){ const n=2**z; return [Math.floor((lon+180)/360*n), Math.floor((1-Math.log(Math.tan(rad(lat))+1/Math.cos(rad(lat)))/Math.PI)/2*n)]; }
$('btnOffline').onclick = () => {
  const z0 = map.getZoom(); if (z0 < 11) return toast('Önce kamp yapacağınız bölgeye yakınlaşın');
  const b = map.getBounds(), L1 = LAYERS[layerName]; const zMax = Math.min(L1.max, z0+3, 17); const urls=[];
  for (let z=z0; z<=zMax; z++){ const [x1,y1]=tileXY(b.getNorth(),b.getWest(),z), [x2,y2]=tileXY(b.getSouth(),b.getEast(),z);
    for(let x=x1;x<=x2;x++) for(let y=y1;y<=y2;y++) urls.push(L1.url.replace('{s}','abc'[(x+y)%3]).replace('{z}',z).replace('{x}',x).replace('{y}',y)); }
  if (urls.length > 800) return toast('Alan çok büyük. Biraz daha yakınlaşıp tekrar deneyin.', 3500);
  modal('Bu bölgeyi çevrimdışı kaydet', `<p>Ekrandaki alan ${urls.length} parça olarak telefona kaydedilecek (${layerName} haritası). İnternet yokken de bu alanı görebilirsiniz. Wi-Fi ile yapmanız önerilir.</p>`,
    [['Vazgeç'],['İndir','green',()=>{ prefetch(urls); }]]);
};
async function prefetch(urls){
  let done=0, fail=0; const go = async () => { while(urls.length){ const u=urls.shift(); try{ const r = await fetch(u, {mode:'cors'}); if(!r.ok) fail++; }catch(e){ fail++; } done++; if(done%10===0) toast('İndiriliyor: '+done, 10000); } };
  await Promise.all([go(),go(),go()]);
  toast(fail ? `Bitti, ${fail} parça indirilemedi` : 'Bölge kaydedildi, artık çevrimdışı da görünür', 4000);
}

// ---------- acil durum ----------
$('sosBtn').onclick = () => {
  startWatch();
  const show = () => {
    const txt = me ? `Yardıma ihtiyacım var. Konumum: ${me[0].toFixed(5)}, ${me[1].toFixed(5)} (±${Math.round(meAcc)} m) https://maps.google.com/?q=${me[0].toFixed(5)},${me[1].toFixed(5)}` : '';
    modal('Acil durum', `<p style="font-size:20px"><b>112</b> Acil Çağrı (jandarma, AFAD, ambulans, itfaiye tek numara)</p>
      ${me?`<p>Konumunuz:<br><b style="font-size:20px">${me[0].toFixed(5)}, ${me[1].toFixed(5)}</b><br><small>Doğruluk ±${Math.round(meAcc)} m</small></p>`:'<p>Konum aranıyor... Açık alana çıkın.</p>'}
      <p class="muted">Kaybolduysanız: olduğunuz yerde kalın, sıcak tutun, telefonu idareli kullanın. Görüldüğünüz açık bir yere geçin.</p>
      <a class="big red opt" style="display:block;text-decoration:none" href="tel:112">112'yi ara</a>
      ${me?`<a class="big opt" style="display:block;text-decoration:none" href="sms:?&body=${encodeURIComponent(txt)}">Konumumu SMS ile gönder</a>`:''}`,
      me ? [['Kapat'],['Konumu kopyala','',()=>{ navigator.clipboard && navigator.clipboard.writeText(txt).then(()=>toast('Kopyalandı')).catch(()=>{}); }]] : [['Kapat']]);
  };
  if (me) show(); else { toast('Konum aranıyor...'); setTimeout(show, 2500); }
};

// ---------- yöre rehberi ----------
const ilSec = $('ilSec');
ilSec.innerHTML = '<option value="">İl seçin</option>' + Object.keys(ILLER).sort((a,b)=>a.localeCompare(b,'tr')).map(i=>`<option>${esc(i)}</option>`).join('');
ilSec.value = load('il','');
function renderBilgi(){
  const il = ilSec.value; save('il', il);
  if (!il){ $('bilgiOut').innerHTML = '<p class="muted">Bir il seçin veya "Bulunduğum yer" düğmesine basın. Yöresel yemekler, bitki örtüsü ve görülmeye değer yerler gösterilir.</p>' + Object.keys(BOLGELER).map(b=>`<button class="big opt" data-b="${esc(b)}">${esc(b)} Bölgesi</button>`).join(''); return; }
  const [bol, lez] = ILLER[il]; showRegion(bol, il, lez);
}
function showRegion(bol, il, lez){
  const B = BOLGELER[bol], HY = BOLGE_HAYVAN[bol];
  $('bilgiOut').innerHTML = `<h3>${il?esc(il)+' · ':''}${esc(bol)} Bölgesi</h3>
    ${lez?`<div class="card"><h4>${esc(il)} denince akla gelen</h4><p style="margin:0">${esc(lez)}</p></div>`:''}
    <div class="card"><h4>${il ? esc(il)+' ilinde görülecek yerler' : 'Bölgede görülmeye değer yerler'}</h4><ul>${(il ? (IL_GEZI[il]||[]) : B.gorulecek).map(x=>`<li>${esc(x)}</li>`).join('') || '<li>Bu il için liste henüz yok. Haritada "Görülecek yer" ve "Tarihi yer" ile arayabilirsiniz.</li>'}</ul></div>
    <div class="card"><h4>${il ? esc(bol)+" mutfağından (bölge geneli)" : "Yöresel yemekler"}</h4><ul>${B.yemek.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
    <div class="card"><h4>Bitki örtüsü</h4><p style="margin:0">${esc(B.bitki)}</p></div>
    <div class="card"><h4>Dikkat edilmesi gereken hayvanlar</h4><ul>${HY.h.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><p class="muted" style="margin:8px 0 0">${esc(HAYVAN_GENEL)}</p></div>
    <div class="card"><h4>Avcılık ve balıkçılık</h4><p style="margin:0">Kara avcılığı, tatlı su ve deniz balıkçılığı bilgileri için alttaki <b>Avcılık</b> sekmesine bakın.</p></div>
    <p class="muted">Yakındaki kamp alanları, oteller ve restoranlar için Harita sekmesinde "Bu bölgede ara"ya basın.</p>`;
}
ilSec.onchange = () => { renderBilgi(); if (typeof avIl!=='undefined'){ avIl.value = ilSec.value; renderAv(); } };
$('bilgiOut').addEventListener('click', e => { const b = e.target.dataset.b; if(b) showRegion(b, '', ''); });
// nokta hangi ilin içinde? (internetsiz, il sınırlarından)
function inRing(pt, ring){ let x=pt[1], y=pt[0], inside=false; for(let i=0,j=ring.length-1;i<ring.length;j=i++){ const xi=ring[i][0], yi=ring[i][1], xj=ring[j][0], yj=ring[j][1]; if(((yi>y)!==(yj>y)) && (x < (xj-xi)*(y-yi)/(yj-yi)+xi)) inside=!inside; } return inside; }
function findIl(pt){
  if (!ilGeo) return null;
  for (const f of ilGeo.features){
    const polys = f.geometry.type==='Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
    for (const poly of polys){ if (inRing(pt, poly[0]) && !poly.slice(1).some(h=>inRing(pt,h))) return f.properties.ad; }
  }
  return null;
}
function waitPos(ms){ return new Promise(res => { if (me) return res(me); startWatch(); const t0=Date.now(); const iv=setInterval(()=>{ if(me || geoDenied || Date.now()-t0>ms){ clearInterval(iv); res(me); } }, 300); }); }
$('btnWhere').onclick = async () => {
  toast('Konumunuz alınıyor...', 15000);
  await ilGeoP.catch(()=>{});
  const pos = await waitPos(15000);
  let c = pos, fromMap = false;
  if (!c){ c = [map.getCenter().lat, map.getCenter().lng]; fromMap = true; }
  const il = findIl(c);
  if (il && ILLER[il]){ ilSec.value = il; renderBilgi(); toast(fromMap ? (geoDenied ? 'Konum izni verilmemiş. Şimdilik haritanın ortasındaki il gösteriliyor: '+il+'. İzin için: iPhone Ayarlar > Gizlilik > Konum Servisleri; Android Chrome > Site ayarları > Konum.' : 'Konum alınamadı, haritanın ortasındaki il gösteriliyor: '+il) : 'Bulunduğunuz il: '+il, fromMap ? 8000 : 4000); }
  else toast(fromMap ? 'Konum alınamadı. Telefon ayarlarından konumu açın ve tarayıcıya izin verin, ya da ili listeden seçin.' : 'Türkiye sınırları içinde değilsiniz gibi görünüyor. İli listeden seçin.', 6000);
};

renderBilgi();

// ---------- avcılık sekmesi ----------
const avIl = $('avIl');
avIl.innerHTML = ilSec.innerHTML;
const li = arr => '<ul>'+arr.map(x=>`<li>${esc(x)}</li>`).join('')+'</ul>';
function renderAv(){
  const il = avIl.value;
  if (!il){ $('avOut').innerHTML = '<p class="muted">Bir il seçin. Kara avcılığı, tatlı su balıkçılığı ve denizi olan illerde deniz balıkçılığı bilgileri gösterilir.</p>'; return; }
  save('il', il); if (ilSec.value !== il){ ilSec.value = il; renderBilgi(); }
  const bol = ILLER[il][0], K = KARA_AV[bol], BL = BOLGE_BALIK[bol], seas = IL_DENIZ[il] || [];
  $('avOut').innerHTML = `<h3>${esc(il)} · ${esc(bol)} Bölgesi</h3>
    <div class="card"><h4 class="sec">Kara avcılığı</h4>
      <p style="margin:0 0 4px"><b>Avlanan başlıca türler</b></p>${li(K.tur)}
      <p style="margin:8px 0 0"><b>Avlanılan yerler:</b> ${esc(K.yer)}</p>
      <p style="margin:8px 0 0"><b>Korunan türler:</b> ${esc(KORUNAN)}</p>
      <button class="big avbtn" id="btnAvMap">Haritada avlak ve koruma alanlarını göster</button></div>
    ${seas.map(sea => { const D = DENIZ[sea]; return `<div class="card"><h4 class="sec">Deniz balıkçılığı: ${esc(sea)}</h4>
      <p style="margin:0 0 4px"><b>Balık türleri</b></p>${li(D.tur)}
      <p style="margin:8px 0 4px"><b>Avlanma şekilleri</b></p>${li(D.yontem)}
      <p style="margin:8px 0 4px"><b>Kullanılan yemler</b></p>${li(D.yem)}</div>`; }).join('')}
    <div class="card"><h4 class="sec">Tatlı su balıkçılığı</h4>
      ${IL_BALIK[il] ? `<p style="margin:0 0 6px"><b>${esc(il)} suları:</b> ${esc(IL_BALIK[il])}</p>` : ''}<p style="margin:0 0 6px"><b>Bölgede nerede:</b> ${esc(BL.yer)}</p>
      <p style="margin:0 0 4px"><b>Balık türleri</b></p>${li(BL.tur)}
      <p style="margin:8px 0 4px"><b>Avlanma şekilleri</b></p>${li(BL.yontem)}
      <p style="margin:8px 0 4px"><b>Kullanılan yemler</b></p>${li(BL.yem)}</div>
    <div class="card"><h4 class="sec">Kurallar</h4>
      <p style="margin:0 0 6px"><b>Kara avı:</b> Avcılık belgesi, av tezkeresi ve ruhsatlı silah gerekir. Hangi türün, hangi tarihlerde ve günlerde avlanacağı her yıl Merkez Av Komisyonu kararıyla belirlenir. Devlet avlaklarında izin gerekir. Milli parklarda ve yaban hayatı geliştirme sahalarında avlanmak yasaktır.</p>
      <p style="margin:0 0 6px"><b>Balık avı:</b> Av yasağı dönemleri, en küçük boy ölçüleri ve günlük av miktarı amatör balıkçılık tebliğinde yazar. İç sularda çoğu tür ilkbaharda üreme döneminde korunur, bazı göl ve barajlarda avlanmak yasaktır. Gitmeden önce il tarım ve orman müdürlüğüne sorun.</p>
      <p class="muted" style="margin:0"><a href="https://www.tarimorman.gov.tr/DKMP" target="_blank" rel="noopener">Doğa Koruma ve Milli Parklar</a> · <a href="https://www.tarimorman.gov.tr/DKMP/Link/25/Avbis" target="_blank" rel="noopener">AVBİS</a> · <a href="https://www.resmigazete.gov.tr/eskiler/2024/08/20240811-3.htm" target="_blank" rel="noopener">Amatör balıkçılık tebliği</a></p></div>`;
  $('btnAvMap').onclick = () => { if (!catOn.includes('avlak')){ catOn = catOn.concat('avlak'); save('cats',catOn); map.addLayer(catLayers.avlak); renderChips(); }
    document.querySelector('.tabs [data-v=harita]').click(); if (ilGeo){ const f = ilGeo.features.find(f=>f.properties.ad===il); if (f) setTimeout(()=>map.fitBounds(L.geoJSON(f).getBounds()), 100); } drawStatic(); };
}
avIl.onchange = renderAv;
$('btnAvWhere').onclick = async () => { await $('btnWhere').onclick(); if (ilSec.value){ avIl.value = ilSec.value; renderAv(); } };
avIl.value = ilSec.value; renderAv();

// ---------- sahra (arazi) modu ----------
let sahra = load('sahra', false), sahraPrevLayer = null;
function setSahra(on, quiet){
  sahra = on; save('sahra', on); document.body.classList.toggle('sahra', on); $('sahraBtn').setAttribute('aria-pressed', on);
  document.querySelector('meta[name=theme-color]').content = on ? '#3b3a1e' : '#1f4d3a';
  if (on){ if (layerName !== 'Doğa / Yükselti'){ sahraPrevLayer = layerName; setLayer('Doğa / Yükselti'); } startWatch(); startCompass(); keepAwake(); }
  else if (sahraPrevLayer){ setLayer(sahraPrevLayer); sahraPrevLayer = null; }
  if (!quiet) toast(on ? 'Sahra modu açık: büyük düğmeler, doğa haritası, ekran açık kalır. İnternetsiz de çalışır.' : 'Sahra modu kapandı', 4000);
}
$('sahraBtn').onclick = () => setSahra(!sahra);
if (sahra) setSahra(true, true);

// ---------- çevrimdışı çalışma ----------
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  // yeni sürüm gelince kendiliğinden yenile (iz veya mağara kaydı sürmüyorsa)
  const hadCtrl = !!navigator.serviceWorker.controller; let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadCtrl || reloaded) return;
    if (rec || cave) { toast('Yeni sürüm hazır. Kaydı bitirince uygulamayı yeniden açın.', 5000); return; }
    reloaded = true; location.reload();
  });
  navigator.serviceWorker.register('sw.js', {updateViaCache:'none'}).then(reg => {
    reg.update().catch(()=>{});
    document.addEventListener('visibilitychange', () => { if (document.visibilityState==='visible') reg.update().catch(()=>{}); });
  }).catch(()=>{});
}
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(()=>{});
caveUI();
})();
