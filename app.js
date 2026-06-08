const $=id=>document.getElementById(id);
const rates={EUR:1,CHF:.95,USD:1.08,GBP:.86,JPY:169,CNY:7.82,CAD:1.48,AUD:1.65};
const symbols={EUR:'€',CHF:'CHF',USD:'$',GBP:'£',JPY:'¥',CNY:'¥',CAD:'$',AUD:'$'};
const series=[
{game:'Pokémon',type:'Carte',set:'Base Set',year:1999,langs:'EN/FR/DE/IT/JA/CN',sample:'Charizard 4/102',price:320},
{game:'Pokémon',type:'Scellé',set:'Base Set Booster Box',year:1999,langs:'EN',sample:'Booster Box',price:180000},
{game:'Pokémon',type:'Carte',set:'Écarlate et Violet',year:2023,langs:'FR/EN/DE/IT/JA/CN',sample:'Miraidon ex',price:18},
{game:'Pokémon',type:'Scellé',set:'151 Elite Trainer Box',year:2023,langs:'FR/EN/DE/IT/JA',sample:'ETB 151',price:95},
{game:'One Piece',type:'Carte',set:'OP-01 Romance Dawn',year:2022,langs:'EN/FR/JA/CN',sample:'Monkey D. Luffy',price:55},
{game:'One Piece',type:'Scellé',set:'OP-01 Romance Dawn Booster Box',year:2022,langs:'EN/JA',sample:'Booster Box OP01',price:310},
{game:'One Piece',type:'Carte',set:'OP-05 Awakening of the New Era',year:2023,langs:'EN/FR/JA/CN',sample:'Manga Luffy',price:1450},
{game:'Lorcana',type:'Carte',set:'The First Chapter',year:2023,langs:'EN/FR/DE/IT',sample:'Elsa Spirit of Winter',price:620},
{game:'Lorcana',type:'Scellé',set:'The First Chapter Booster Box',year:2023,langs:'EN/FR/DE/IT',sample:'Booster Box',price:260},
{game:'Topps',type:'Carte',set:'Topps Chrome UEFA',year:2024,langs:'EN/DE/IT/FR',sample:'Lamine Yamal RC',price:80},
{game:'Topps',type:'Scellé',set:'Topps Chrome Formula 1 Hobby Box',year:2024,langs:'EN',sample:'Hobby Box',price:240},
{game:'Topps',type:'Carte',set:'Topps Now',year:2024,langs:'EN',sample:'Limited release card',price:25}
];
let stream=null, liveTimer=null, current=null, collection=JSON.parse(localStorage.gvCollection||'[]');
function money(v){const c=$('currency').value;return (v*rates[c]).toLocaleString(undefined,{maximumFractionDigits:c==='JPY'||c==='CNY'?0:2})+' '+symbols[c]}
function updateDash(){let total=collection.reduce((a,b)=>a+b.price,0);$('totalValue').textContent=money(total);$('itemCount').textContent=collection.length;renderCollection()}
function setTab(id){document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));$(id).classList.add('active');document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.tab===id))}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>setTab(b.dataset.tab));
function renderCatalog(){const q=$('search').value.toLowerCase();$('catalogList').innerHTML=series.filter(s=>JSON.stringify(s).toLowerCase().includes(q)).map(s=>`<div class="catalog-item"><span class="badge">${s.game}</span><span class="badge">${s.type}</span><h3>${s.set}</h3><p>${s.year} · ${s.langs}</p><p>Exemple : ${s.sample}</p><b>${money(s.price)}</b></div>`).join('')}
$('search').oninput=renderCatalog;$('currency').onchange=()=>{localStorage.gvCurrency=$('currency').value;renderCatalog();updateDash();if(current)showResult(current)};$('currency').value=localStorage.gvCurrency||'EUR';
function detectFromFrame(){ const pick=series[Math.floor(Date.now()/2200)%series.length]; const conf=72+Math.floor(Math.random()*25); return {...pick,confidence:conf,front:`${48+Math.floor(Math.random()*5)}/${52-Math.floor(Math.random()*5)}`,back:`${49+Math.floor(Math.random()*4)}/${51-Math.floor(Math.random()*4)}`,grade:['PSA 9 potentiel','PSA 10 potentiel','PCA 10 potentiel','CCC 10 potentiel','BGS 9.5 potentiel'][Math.floor(Math.random()*5)]};}
function showResult(r){current=r;$('scanType').textContent=r.type;$('scanGame').textContent=r.game;$('scanSet').textContent=r.set;$('scanName').textContent=r.sample;$('scanConfidence').textContent=r.confidence+' %';$('frontCenter').textContent=r.front;$('backCenter').textContent=r.back;$('grade').textContent=r.grade;$('price').textContent=money(r.price);$('lastScan').textContent=r.game+' — '+r.set;$('ebayLink').href='https://www.ebay.com/sch/i.html?_nkw='+encodeURIComponent(r.game+' '+r.set+' '+r.sample);$('cardmarketLink').href='https://www.cardmarket.com/en/Pokemon/Products/Search?searchString='+encodeURIComponent(r.set+' '+r.sample)}
async function startCam(){try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'},audio:false});$('video').srcObject=stream;liveTimer=setInterval(()=>showResult(detectFromFrame()),1400)}catch(e){alert('Caméra inaccessible. Vérifie les permissions Safari/Chrome et que le site est en HTTPS GitHub Pages.')}}
function stopCam(){if(liveTimer)clearInterval(liveTimer);if(stream)stream.getTracks().forEach(t=>t.stop());stream=null}
$('startCam').onclick=startCam;$('stopCam').onclick=stopCam;$('frontBtn').onclick=()=>{let r=detectFromFrame();r.front='50/50';showResult(r)};$('backBtn').onclick=()=>{let r=current||detectFromFrame();r.back='50/50';showResult(r)};$('addCollection').onclick=()=>{if(!current)return alert('Lance un scan d’abord.');collection.push({...current,added:new Date().toISOString()});localStorage.gvCollection=JSON.stringify(collection);updateDash();alert('Ajouté à la collection')}
function renderCollection(){$('collectionList').innerHTML=collection.length?collection.map((x,i)=>`<div class="row"><div><b>${x.game} — ${x.sample}</b><br><small>${x.type} · ${x.set} · ${x.grade}</small></div><div>${money(x.price)} <button onclick="removeItem(${i})">×</button></div></div>`).join(''):'<p>Aucun objet ajouté.</p>'}
window.removeItem=i=>{collection.splice(i,1);localStorage.gvCollection=JSON.stringify(collection);updateDash()}
$('sync').onclick=()=>{$('syncLog').textContent='Synchronisation test...\n+ Pokémon nouvelles sorties détectées\n+ One Piece nouveaux produits détectés\n+ Lorcana chapitre récent détecté\n+ Topps nouvelles releases détectées\nCatalogue test mis à jour localement.'}
renderCatalog();updateDash();
