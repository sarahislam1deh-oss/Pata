const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const CATS={cough:'Cough & cold',skin:'Skin',diabetes:'Blood sugar',memory:'Memory',heart:'Heart',ulcers:'Ulcers & wounds',digestion:'Digestion',fever:'Fever',pain:'Pain',immunity:'Immunity',urinary:'Urinary'};
const HAB={H:'Homestead',G:'Garden & roadside',F:'Forest & hill',W:'Wetland'};
const WORLD={S:'South Asia',E:'Southeast Asia',A:'Africa',M:'Americas',U:'Europe & Mediterranean'};
const P=RAW.map(s=>{const a=s.split('|');return{id:a[0],bn:a[1],en:a[2],la:a[3],fam:a[4],cats:a[5].split(','),use:a[6],part:a[7],hab:a[8],world:a[9].split('')}});
const ls={get:(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const cache=ls.get('pata-img',{});
const LOCAL_IMG_IDS=new Set('ada,akondo,amloki,anantamul,arjun,ashwagandha,ashwattha,babla,basak,bel,bhat,bohera,bot,brahmi,chirata,curry-pata,daruchini,dhonia,dumur,durba,elach,gada,ghritakumari,golmorich,gulancha,haritaki,holud,isabgul,jam,jira,kalmegh,kalo-kachu,kalojira,katanote,kesut,kola,korola,kulekhara,labongo,lajjaboti,lebu,methi,mutha,narkel,neem,paan,pathorkuchi,pepe,pudina,punarnava,roshun,sajna,sarpagandha,shatamuli,shiuli,talmuli,tejpata,tetul,thankuni,tulsi'.split(','));
const LOCAL_IMG_EXT=Object.fromEntries('ada:jpg,akondo:jpg,amloki:jpg,anantamul:svg,arjun:jpg,ashwagandha:jpg,ashwattha:svg,babla:svg,basak:jpg,bel:jpg,bhat:svg,bohera:jpg,bot:svg,brahmi:svg,chirata:jpg,curry-pata:jpg,daruchini:jpg,dhonia:svg,dumur:svg,durba:svg,elach:jpg,gada:svg,ghritakumari:jpg,golmorich:jpg,gulancha:svg,haritaki:jpg,holud:jpg,isabgul:svg,jam:svg,jira:svg,kalmegh:jpg,kalo-kachu:svg,kalojira:jpg,katanote:svg,kesut:svg,kola:svg,korola:svg,kulekhara:svg,labongo:jpg,lajjaboti:svg,lebu:svg,methi:jpg,mutha:svg,narkel:svg,neem:jpg,paan:jpg,pathorkuchi:jpg,pepe:svg,pudina:svg,punarnava:svg,roshun:jpg,sajna:svg,sarpagandha:svg,shatamuli:jpg,shiuli:jpg,talmuli:svg,tejpata:jpg,tetul:svg,thankuni:jpg,tulsi:jpg'.split(',').map(x=>x.split(':')));
['bohera','chirata','golmorich','holud','pathorkuchi','shatamuli'].forEach(id=>{LOCAL_IMG_IDS.delete(id);delete LOCAL_IMG_EXT[id]});
const imageSearchTerms=p=>[p.la];
async function commonsImage(p){
  for(const term of imageSearchTerms(p)){
    try{
      const url='https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch='+encodeURIComponent('File:'+term)+'&gsrnamespace=6&gsrlimit=6&prop=imageinfo&iiprop=url|mime&iiurlwidth=640&format=json&origin=*';
      const r=await fetch(url); if(!r.ok)continue;
      const pages=Object.values((await r.json()).query?.pages||{});
      const hit=pages.find(x=>/image\/jpeg/.test(x.imageinfo?.[0]?.mime||''));
      if(hit){const info=hit.imageinfo[0];return info.thumburl||info.url}
    }catch(e){}
  }
  return '';
}
async function remoteImg(p){
  if(cache[p.id])return cache[p.id];
  try{const r=await fetch('https://en.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(p.la.replace(/ /g,'_')));
    if(r.ok){const u=(await r.json()).thumbnail?.source;if(u&&!/\.svg|map|diagram/i.test(u)){const big=u.replace(/\/\d+px-/,'/640px-');cache[p.id]=big;ls.set('pata-img',cache);return big}}}catch(e){}
  const u=await commonsImage(p);if(u){cache[p.id]=u;ls.set('pata-img',cache)}return u||'';
}
const localPath=p=>LOCAL_IMG_IDS.has(p.id)?'assets/plants/'+p.id+'.'+LOCAL_IMG_EXT[p.id]:'';
async function getImg(p,real){
  if(LOCAL_IMG_EXT[p.id]==='jpg')return localPath(p);
  const r=await remoteImg(p);if(r)return r;
  return real?'':localPath(p);
}
function fallback(box,p){box.classList.add('fallback');box.innerHTML=`<span class="fallback-leaf" aria-hidden="true">${p.bn[0]}</span>`}
function fillImg(box,p){
  const put=(u,bad)=>{const i=new Image();i.alt=p.en+' ('+p.la+')';i.referrerPolicy='no-referrer';i.onload=()=>{box.textContent='';box.classList.remove('fallback');box.append(i)};i.onerror=bad;i.src=u};
  const svg=LOCAL_IMG_EXT[p.id]==='svg'?localPath(p):'';
  const last=()=>svg?put(svg,()=>fallback(box,p)):fallback(box,p);
  getImg(p,true).then(u=>u?put(u,last):last());
}
function card(p){const b=document.createElement('button');b.className='card';b.innerHTML=`<div class="ph"><span>${p.bn[0]}</span></div><div class="cb"><div class="bn">${p.bn}</div><div class="en">${p.en}</div><i>${p.la}</i></div>`;fillImg(b.firstChild,p);b.onclick=()=>openPlant(p);return b}
function openPlant(p){const el=$('#dlg-body');el.innerHTML=`<div class="ph"><span>${p.bn[0]}</span></div><div class="cb"><h2>${p.bn} · ${p.en}</h2><dl><dt>Latin name</dt><dd><i>${p.la}</i></dd><dt>Family</dt><dd>${p.fam}</dd><dt>Traditional use</dt><dd>${p.use}</dd><dt>Part used</dt><dd>${p.part}</dd><dt>Themes</dt><dd>${p.cats.map(c=>CATS[c]).join(', ')}</dd><dt>Habitat</dt><dd>${HAB[p.hab]}</dd><dt>Find it in</dt><dd>${regionsOf(p).map(r=>r.n).join(', ')}</dd><dt>Range</dt><dd>${p.world.map(w=>WORLD[w]).join(', ')}</dd></dl><p class="note">Cultural record, not medical advice. Photo: Wikipedia / Wikimedia Commons.</p></div>`;fillImg(el.firstChild,p);$('#dlg').showModal()}
function chips(box,map,sel,fn,all='All'){box.innerHTML='';const mk=(k,l)=>{const c=document.createElement('button');c.className='chip'+(sel.v===k?' on':'');c.textContent=l;c.onclick=()=>{sel.v=k;chips(box,map,sel,fn,all);fn()};box.append(c)};mk('',all);Object.entries(map).forEach(([k,l])=>mk(k,l))}
function route(){const h=(location.hash||'#home').slice(1).replace('heritage','quotes');const id=['home','archive','atlas','quiz','guide','quotes','about'].includes(h)?h:'home';$$('.page').forEach(s=>s.classList.toggle('on',s.id==='p-'+id));$$('#nav a').forEach(a=>a.classList.toggle('on',a.hash==='#'+id));scrollTo(0,0);if(id==='quiz'&&!quiz.n)startQuiz();if(id==='guide'&&!$('#chat').children.length)say('a','Hello! Ask me about a plant or a traditional use. For example: “Which plants are used for cough?”');if(id==='quotes')renderQuotes()}
addEventListener('hashchange',route);
const f={cat:{v:''},sort:'en'};
function searchText(p){return[p.bn,p.en,p.la,p.fam,p.use,p.part,HAB[p.hab],...p.world.map(w=>WORLD[w]),...p.cats.map(c=>CATS[c]+' '+c)].join(' ').toLowerCase()}
function renderArchive(){const q=$('#q').value.trim().toLowerCase();let r=P.filter(p=>(!f.cat.v||p.cats.includes(f.cat.v))&&(!q||searchText(p).includes(q)));const k=$('#sort').value;r.sort((a,b)=>String(a[k]).localeCompare(String(b[k])));$('#count').textContent=`${r.length} of ${P.length} plants${q?' matching “'+q+'”':''}`;const g=$('#grid');g.textContent='';if(!r.length)g.innerHTML='<div class="empty panel"><h3>No plants match</h3><p>Try a Bangla name, Latin name, use, habitat, or clear the search.</p></div>';r.forEach(p=>g.append(card(p)))}
$('#q').oninput=renderArchive;$('#sort').onchange=renderArchive;chips($('#cat-chips'),CATS,f.cat,renderArchive);$('#n-plants').textContent=P.length;
const heroSel={v:null};chips($('#hero-chips'),{cough:'Cough & cold',diabetes:'Blood sugar',skin:'Skin',memory:'Memory',digestion:'Digestion'},heroSel,()=>{});$$('#hero-chips .chip').slice(1).forEach(c=>c.onclick=()=>{f.cat.v=Object.keys(CATS).find(k=>CATS[k]===c.textContent);chips($('#cat-chips'),CATS,f.cat,renderArchive);$('#q').value='';renderArchive();location.hash='archive'});$$('#hero-chips .chip')[0].remove();
function runSearch(value){$('#q').value=value.trim();f.cat.v='';chips($('#cat-chips'),CATS,f.cat,renderArchive);renderArchive();location.hash='archive'}
$('#hero-search').onsubmit=e=>{e.preventDefault();runSearch($('#hero-q').value)};
const A={h:{v:''},w:{v:''}};function renderAtlas(){const r=P.filter(p=>(!A.h.v||p.hab===A.h.v)&&(!A.w.v||p.world.includes(A.w.v)));$('#atlas-count').textContent=`${r.length} plants`;const g=$('#atlas-grid');g.textContent='';r.forEach(p=>g.append(card(p)));$('#hab-bars').innerHTML=Object.entries(HAB).map(([k,l])=>{const n=P.filter(p=>p.hab===k).length;return`<div class="bar"><b>${l}</b><span style="width:${n/P.length*100}%"></span><em>${n}</em></div>`}).join('')}
const REG=[
{id:'dhaka',n:'Dhaka',note:'National Botanical Garden and city gardens hold plants from every habitat.',lat:23.81,lon:90.41,hab:'GHFW'},
{id:'natore',n:'Natore',note:'Oushodhi Gram, the medicinal-plant village, and nearby homesteads.',lat:24.42,lon:89.0,hab:'GH'},
{id:'mymensingh',n:'Mymensingh',note:'Homesteads, fields and ponds around Phulpur.',lat:24.75,lon:90.4,hab:'HW'},
{id:'sylhet',n:'Sylhet',note:'Hill forests, tea estates and haor wetlands.',lat:24.9,lon:91.87,hab:'FW'},
{id:'cht',n:'Chittagong Hill Tracts',note:'Hill forests of Rangamati, Bandarban and Khagrachari.',lat:22.65,lon:92.17,hab:'F'}];
const regionsOf=p=>REG.filter(r=>r.hab.includes(p.hab));
const M={r:'',p:''};
function renderMap(){
  const svg=$('#bdmap');if(!svg.dataset.built){svg.dataset.built=1;
    svg.innerHTML=`<path class="bd" d="${BD_PATH}"/>`+REG.map(r=>{const[x,y]=proj(r.lat,r.lon),L=x>330;return`<g class="pin" data-r="${r.id}" tabindex="0" role="button" aria-label="${r.n}"><circle cx="${x}" cy="${y}" r="13"/><text x="${L?x-19:x+19}" y="${y+6}" text-anchor="${L?'end':'start'}">${r.n==='Chittagong Hill Tracts'?'CHT':r.n}</text></g>`}).join('');
    $$('#bdmap .pin').forEach(g=>{const go=()=>{M.r=M.r===g.dataset.r?'':g.dataset.r;renderMap()};g.onclick=go;g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}});
    const s=$('#map-plant');s.innerHTML='<option value="">Choose a plant…</option>'+[...P].sort((x,y)=>x.en.localeCompare(y.en)).map(p=>`<option value="${p.id}">${p.en} · ${p.bn}</option>`).join('');
    s.onchange=()=>{M.p=s.value;M.r='';renderMap()}}
  const plant=P.find(p=>p.id===M.p),reg=REG.find(r=>r.id===M.r),on=new Set(plant?regionsOf(plant).map(r=>r.id):[]);
  $$('#bdmap .pin').forEach(g=>{g.classList.toggle('on',on.has(g.dataset.r));g.classList.toggle('sel',g.dataset.r===M.r)});
  const info=$('#map-info'),grid=$('#map-grid');grid.textContent='';
  if(reg){const list=P.filter(p=>reg.hab.includes(p.hab));info.innerHTML=`<b>${reg.n}</b>: ${reg.note} ${list.length} plants.`;list.forEach(p=>grid.append(card(p)))}
  else if(plant){info.innerHTML=`<b>${plant.en}</b> (${plant.bn}) grows in: ${regionsOf(plant).map(r=>r.n).join(', ')}. ${plant.hab==='H'?'It is also common in rural homesteads across Bangladesh.':''}`;grid.append(card(plant))}
  else info.textContent='Pick a plant to light up where it grows, or tap a pin to see its plants.'}
chips($('#hab-chips'),HAB,A.h,renderAtlas,'All habitats');chips($('#world-chips'),WORLD,A.w,renderAtlas,'Everywhere');
const quiz={n:0,score:0,qs:[]};const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const probe=(u,ms=8000)=>u?new Promise(res=>{const i=new Image();let d=0;const f=v=>{if(!d){d=1;res(v?u:'')}};i.onload=()=>f(1);i.onerror=()=>f(0);setTimeout(()=>f(0),ms);i.referrerPolicy='no-referrer';i.src=u}):Promise.resolve('');
const GEN=new Set(['leaf','plant','grass','black','holy','water','sacred','giant','indian','green']);
function mask(t,p){const w=[p.en,...p.en.split(' ').filter(x=>x.length>3&&!GEN.has(x.toLowerCase())),p.bn];return w.reduce((s,x)=>s.replace(new RegExp(x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'gi'),'…'),t)}
async function startQuiz(){Object.assign(quiz,{n:1,score:0});const box=$('#quiz-box');box.textContent='Loading photos…';
  const pick=shuffle(P).slice(0,10);const urls=await Promise.all(pick.map(async p=>probe(await getImg(p,true))));
  quiz.qs=pick.map((p,i)=>({p,u:urls[i],opts:shuffle([p,...shuffle(P.filter(x=>x!==p)).slice(0,3)])}));showQ()}
function showQ(){const box=$('#quiz-box'),i=quiz.n-1;
  if(i>=quiz.qs.length){box.innerHTML=`<h3>Score: ${quiz.score} / ${quiz.qs.length}</h3><button id="again">Play again</button>`;$('#again').onclick=()=>{quiz.n=0;startQuiz()};return}
  const q=quiz.qs[i];
  const head=q.u?`<div class="qimg"><img src="${q.u}" alt="Plant to identify" referrerpolicy="no-referrer"></div>`:`<div class="clue"><b>No photo loaded. Use the clue:</b><p>${mask(q.p.use,q.p)}</p><p class="muted">Family: ${q.p.fam} · Part used: ${q.p.part}</p></div>`;
  box.innerHTML=`<p class="muted">Question ${quiz.n} of ${quiz.qs.length}</p>${head}`;
  q.opts.forEach(o=>{const b=document.createElement('button');b.className='opt';b.textContent=`${o.bn} · ${o.en}`;
    b.onclick=()=>{$$('.opt').forEach(x=>x.disabled=true);const right=o===q.p;if(right)quiz.score++;b.classList.add(right?'ok':'no');
      if(!right)$$('.opt')[q.opts.indexOf(q.p)].classList.add('ok');const n=document.createElement('button');n.textContent=quiz.n===quiz.qs.length?'See score':'Next';n.onclick=()=>{quiz.n++;showQ()};box.append(n)};box.append(b)})}
const SYN={cold:'cough',flu:'cough',sugar:'diabetes',stomach:'digestion',gas:'digestion',wound:'ulcers',cut:'ulcers',brain:'memory',bp:'heart',pressure:'heart',kidney:'urinary',hair:'skin',tooth:'pain',throat:'cough'};
function retrieve(q){const t=q.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(x=>x.length>2).flatMap(x=>SYN[x]?[x,SYN[x]]:[x]);return P.map(p=>{const h=searchText(p);return[t.filter(x=>h.includes(x)).length,p]}).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]).slice(0,6).map(x=>x[1])}
function say(w,t){const m=document.createElement('div');m.className='msg '+w;m.textContent=t;$('#chat').append(m);m.scrollIntoView({block:'nearest'});return m}
function plantMention(q){const n=q.toLowerCase();return P.find(p=>[p.bn,p.en,p.la].some(v=>n.includes(String(v).toLowerCase())))}
function localAnswer(q){const n=q.toLowerCase(),bn=/[\u0980-\u09ff]/.test(q),hello=/^(hi|hello|hey|হাই|হ্যালো|আসসালামু)/i.test(q.trim());if(hello)return bn?'হ্যালো! এই archive-এর গাছ, ব্যবহার, habitat বা category সম্পর্কে প্রশ্ন করুন।':'Hello! Ask me about a plant, traditional use, habitat, or archive category.';const p=plantMention(q),hits=retrieve(q),list=(p?[p,...hits.filter(x=>x!==p)]:hits).slice(0,4);if(!list.length)return bn?'এই archive-এ প্রশ্নটির জন্য কোনো matching record পাইনি। নিম, তুলসী, turmeric/হলুদ, cough, skin বা digestion-এর মতো শব্দ দিয়ে চেষ্টা করুন।':'I could not find a matching record in this archive. Try a plant name or a topic such as cough, skin, or digestion.';const rows=list.map(x=>`• ${x.bn} (${x.en}): ${x.use} Part: ${x.part}. Habitat: ${HAB[x.hab]}.`).join('\n');if(p){return bn?`${p.bn} (${p.en}) সম্পর্কে archive record:\nFamily: ${p.fam}\nTraditional use: ${p.use}\nPart used: ${p.part}\nHabitat: ${HAB[p.hab]}\nRange: ${p.world.map(w=>WORLD[w]).join(', ')}\n\nএটি সাংস্কৃতিক তথ্য, চিকিৎসা পরামর্শ নয়।`:`${p.bn} (${p.en}) — archive record:\nFamily: ${p.fam}\nTraditional use: ${p.use}\nPart used: ${p.part}\nHabitat: ${HAB[p.hab]}\nRange: ${p.world.map(w=>WORLD[w]).join(', ')}\n\nThis is cultural information, not medical advice.`}return bn?`এই archive-এ matching গাছগুলো:\n${rows}\n\nএটি সাংস্কৃতিক তথ্য, চিকিৎসা পরামর্শ নয়।`:`Matching plants in this archive:\n${rows}\n\nThis is cultural information, not medical advice.`}
$('#chat-form').onsubmit=e=>{e.preventDefault();const q=$('#chat-q').value.trim();if(!q)return;$('#chat-q').value='';say('u',q);say('a',localAnswer(q))};
const defaultQuotes=[];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function quotes(){return ls.get('pata-quotes',defaultQuotes)}
function renderQuotes(){const items=quotes(),list=$('#quote-list');list.innerHTML='';if(!items.length){list.innerHTML='<p class="muted">You have not saved any quotes yet.</p>';return}items.forEach((q,i)=>{const a=document.createElement('article');a.className='quote-card';a.innerHTML=`<blockquote>“${esc(q.text)}</blockquote><p><b>${esc(q.source||'Unknown source')}</b>${q.plant?' · '+esc(q.plant):''}</p><div class="quote-actions"><button data-copy="${i}">Copy citation</button><button class="quiet" data-remove="${i}">Remove</button></div>`;list.append(a)});$$('[data-copy]').forEach(b=>b.onclick=()=>{const q=quotes()[+b.dataset.copy];navigator.clipboard?.writeText(`“${q.text}” — ${q.source||'Unknown source'}${q.plant?' ('+q.plant+')':''}`);b.textContent='Copied';setTimeout(()=>b.textContent='Copy citation',1200)});$$('[data-remove]').forEach(b=>b.onclick=()=>{const a=quotes();a.splice(+b.dataset.remove,1);ls.set('pata-quotes',a);renderQuotes()})}
$('#quote-form').onsubmit=e=>{e.preventDefault();const text=$('#quote-text').value.trim();if(!text)return;const a=quotes();a.push({text,source:$('#quote-source').value.trim()||'User-submitted',plant:$('#quote-plant').value.trim()});ls.set('pata-quotes',a);e.target.reset();renderQuotes()};$('#clear-quotes').onclick=()=>{if(confirm('Remove all of your saved quotes from this browser?')){ls.set('pata-quotes',defaultQuotes);renderQuotes()}};
function dl(name,type,text){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();URL.revokeObjectURL(a.href)}
$('#dl-json').onclick=()=>dl('pata-medicinal-plants.json','application/json',JSON.stringify(P.map(p=>({...p,habitat:HAB[p.hab],range:p.world.map(w=>WORLD[w])})),null,1));$('#dl-csv').onclick=()=>{const e=v=>'"'+String(v).replace(/"/g,'""')+'"';dl('pata-medicinal-plants.csv','text/csv;charset=utf-8','\ufeffbangla_name,english_name,latin_name,family,themes,traditional_use,part_used,habitat,range\n'+P.map(p=>[p.bn,p.en,p.la,p.fam,p.cats.map(c=>CATS[c]).join('; '),p.use,p.part,HAB[p.hab],p.world.map(w=>WORLD[w]).join('; ')].map(e).join(',')).join('\n'))};

const KIND={khona:'খনার বচন · Khonar Bochon',prob:'প্রবাদ · Proverb or idiom',cust:'প্রচলিত কথা · Customary phrase'};
const QF={v:''};
function renderQuoteCards(){const ids=[...new Set(QUOTES.map(q=>q.plant))];
  const box=$('#quote-filter');box.innerHTML='';[['','All plants'],...ids.map(id=>[id,P.find(p=>p.id===id).bn+' '+P.find(p=>p.id===id).en])].forEach(([k,l])=>{const c=document.createElement('button');c.className='chip'+(QF.v===k?' on':'');c.textContent=l;c.onclick=()=>{QF.v=k;renderQuoteCards()};box.append(c)});
  const g=$('#quote-cards');g.textContent='';
  QUOTES.filter(q=>!QF.v||q.plant===QF.v).forEach(q=>{const p=P.find(x=>x.id===q.plant),a=document.createElement('article');a.className='qcard';
    a.innerHTML=`<p class="qkind">${KIND[q.kind]}</p><blockquote>${esc(q.bn)}</blockquote><p class="qen">${esc(q.en)}</p><p class="muted">${esc(q.note)}</p>`;
    const b=document.createElement('button');b.className='chip';b.textContent=`${p.bn} · ${p.en}`;b.onclick=()=>openPlant(p);a.append(b);g.append(a)})}
renderArchive();renderAtlas();renderMap();renderQuoteCards();renderQuotes();route();
