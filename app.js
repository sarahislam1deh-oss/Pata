const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
// Learning-demo convenience: this public browser key is intentionally preconfigured for the class site.
// Do not reuse this pattern for a private or production application.
const AUTO_DEMO_AI_KEY='AQ.Ab8RN6JxPwrUsXbi1QNDg3aQXCoBfIblvdBiulVHq_YPIZxhHg';
const CATS={cough:'Cough & cold',skin:'Skin',diabetes:'Blood sugar',memory:'Memory',heart:'Heart',ulcers:'Ulcers & wounds',digestion:'Digestion',fever:'Fever',pain:'Pain',immunity:'Immunity',urinary:'Urinary'};
const HAB={H:'Homestead',G:'Garden & roadside',F:'Forest & hill',W:'Wetland'};
const WORLD={S:'South Asia',E:'Southeast Asia',A:'Africa',M:'Americas',U:'Europe & Mediterranean'};
const P=RAW.map(s=>{const a=s.split('|');return{id:a[0],bn:a[1],en:a[2],la:a[3],fam:a[4],cats:a[5].split(','),use:a[6],part:a[7],hab:a[8],world:a[9].split('')}});
const ls={get:(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const IMG_CACHE_KEY='pata-img-v2';
const cache=ls.get(IMG_CACHE_KEY,{});
const LOCAL_IMG_IDS=new Set('ada,akondo,amloki,anantamul,arjun,ashwagandha,ashwattha,babla,basak,bel,bhat,bohera,bot,brahmi,chirata,curry-pata,daruchini,dhonia,dumur,durba,elach,gada,ghritakumari,golmorich,gulancha,haritaki,holud,isabgul,jam,jira,kalmegh,kalo-kachu,kalojira,katanote,kesut,kola,korola,kulekhara,labongo,lajjaboti,lebu,methi,mutha,narkel,neem,paan,pathorkuchi,pepe,pudina,punarnava,roshun,sajna,sarpagandha,shatamuli,shiuli,talmuli,tejpata,tetul,thankuni,tulsi'.split(','));
const LOCAL_IMG_EXT=Object.fromEntries('ada:jpg,akondo:jpg,amloki:jpg,anantamul:svg,arjun:jpg,ashwagandha:jpg,ashwattha:svg,babla:svg,basak:jpg,bel:jpg,bhat:svg,bohera:svg,bot:svg,brahmi:svg,chirata:svg,curry-pata:jpg,daruchini:jpg,dhonia:svg,dumur:svg,durba:svg,elach:jpg,gada:svg,ghritakumari:jpg,golmorich:svg,gulancha:svg,haritaki:jpg,holud:svg,isabgul:svg,jam:svg,jira:svg,kalmegh:jpg,kalo-kachu:svg,kalojira:jpg,katanote:svg,kesut:svg,kola:svg,korola:svg,kulekhara:svg,labongo:jpg,lajjaboti:svg,lebu:svg,methi:jpg,mutha:svg,narkel:svg,neem:jpg,paan:jpg,pathorkuchi:svg,pepe:svg,pudina:svg,punarnava:svg,roshun:jpg,sajna:svg,sarpagandha:svg,shatamuli:svg,shiuli:jpg,talmuli:svg,tejpata:jpg,tetul:svg,thankuni:jpg,tulsi:jpg'.split(',').map(x=>x.split(':')));
const BAD_IMG=/\.svg|map|diagram|icon|logo|structure|molecule|formula|cover|flag/i;
const WIKI_TITLES={kola:['Musa × paradisiaca','Banana'],bhat:['Clerodendrum infortunatum','Clerodendrum viscosum']};
const wikiTitles=p=>WIKI_TITLES[p.id]||[p.la];
const imageSearchTerms=p=>[...new Set([...wikiTitles(p),p.en])];
const inflight=new Map();
let activeFetches=0;
const fetchQueue=[];
function runQueued(fn){
  return new Promise((res,rej)=>{
    const next=()=>{
      activeFetches++;
      Promise.resolve().then(fn).then(res,rej).finally(()=>{
        activeFetches--;
        if(fetchQueue.length)fetchQueue.shift()();
      });
    };
    if(activeFetches<4)next();else fetchQueue.push(next);
  });
}
async function fetchJson(url,retries=1){
  for(let i=0;i<=retries;i++){
    try{
      const r=await fetch(url);
      if(r.ok)return await r.json();
      if(r.status===429&&i<retries)await new Promise(t=>setTimeout(t,500*(i+1)));
      else return null;
    }catch(e){
      if(i===retries)return null;
    }
  }
  return null;
}
async function wikiSummaryImage(p){
  for(const title of wikiTitles(p)){
    const d=await fetchJson('https://en.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(title.replace(/ /g,'_')));
    const u=d?.thumbnail?.source;
    if(u&&!BAD_IMG.test(u))return u;
  }
  return '';
}
async function commonsImage(p){
  for(const term of imageSearchTerms(p)){
    const url='https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch='+encodeURIComponent('File:'+term)+'&gsrnamespace=6&gsrlimit=6&prop=imageinfo&iiprop=url|mime&iiurlwidth=500&format=json&origin=*';
    const d=await fetchJson(url);
    const pages=Object.values(d?.query?.pages||{});
    const hit=pages.find(x=>{
      const info=x.imageinfo?.[0];
      const u=info?.thumburl||info?.url||'';
      return /^image\/(jpeg|png|webp)$/i.test(info?.mime||'')&&u&&!BAD_IMG.test(x.title||'')&&!BAD_IMG.test(u);
    });
    if(hit){const info=hit.imageinfo[0];return info.thumburl||info.url}
  }
  return '';
}
function remoteImg(p){
  if(cache[p.id])return Promise.resolve(cache[p.id]);
  if(inflight.has(p.id))return inflight.get(p.id);
  const task=runQueued(async()=>{
    const u=(await wikiSummaryImage(p))||(await commonsImage(p));
    if(u){cache[p.id]=u;ls.set(IMG_CACHE_KEY,cache)}
    return u||'';
  }).finally(()=>inflight.delete(p.id));
  inflight.set(p.id,task);
  return task;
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
  const onRemoteFail=()=>{if(cache[p.id]){delete cache[p.id];ls.set(IMG_CACHE_KEY,cache)}last()};
  getImg(p,true).then(u=>u?put(u,onRemoteFail):last());
}
const speechEngine=()=>window.speechSynthesis||window.webkitSpeechSynthesis;
const speechUtterance=()=>window.SpeechSynthesisUtterance||window.webkitSpeechSynthesisUtterance;
function speakName(p,control){
  const speech=speechEngine(),Utterance=speechUtterance();
  if(!speech||!Utterance){if(control){control.textContent='Use Chrome';control.title='This mobile browser does not support speech';}return}
  speech.cancel();const u=new Utterance(p.la);u.lang='en-US';u.rate=.78;u.pitch=1;
  if(control){control.classList.add('speaking');control.setAttribute('aria-label','Stop pronunciation');control.textContent='Stop';u.onend=()=>{control.classList.remove('speaking');control.setAttribute('aria-label','Pronounce scientific name');control.textContent='Listen'}}
  let started=false;const start=()=>{if(started)return;started=true;speech.onvoiceschanged=null;speech.speak(u)};
  speech.onvoiceschanged=start;setTimeout(start,250);if(speech.getVoices().length)start();
}
function voiceControl(p){const s=document.createElement('span');s.className='speak-name';s.setAttribute('role','button');s.setAttribute('tabindex','0');s.setAttribute('aria-label','Pronounce scientific name');s.title='Pronounce scientific name';s.textContent='Listen';const go=e=>{e.preventDefault();e.stopPropagation();speakName(p,s)};s.onclick=go;s.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){go(e)}};return s}
function card(p){const b=document.createElement('button');b.className='card';b.innerHTML=`<div class="ph"><span>${p.bn[0]}</span></div><div class="cb"><div class="bn">${p.bn}</div><div class="en">${p.en}</div><div class="latin-line"><i>${p.la}</i></div></div>`;b.querySelector('.latin-line').append(voiceControl(p));fillImg(b.firstChild,p);b.onclick=()=>openPlant(p);return b}
function openPlant(p){const el=$('#dlg-body');el.innerHTML=`<div class="ph"><span>${p.bn[0]}</span></div><div class="cb"><h2>${p.bn} · ${p.en}</h2><dl><dt>Latin name</dt><dd><i>${p.la}</i></dd><dt>Family</dt><dd>${p.fam}</dd><dt>Traditional use</dt><dd>${p.use}</dd><dt>Part used</dt><dd>${p.part}</dd><dt>Themes</dt><dd>${p.cats.map(c=>CATS[c]).join(', ')}</dd><dt>Habitat</dt><dd>${HAB[p.hab]}</dd><dt>Find it in</dt><dd>${regionsOf(p).map(r=>r.n).join(', ')}</dd><dt>Range</dt><dd>${p.world.map(w=>WORLD[w]).join(', ')}</dd></dl><p class="note">Cultural record, not medical advice. Photo: Wikipedia / Wikimedia Commons.</p></div>`;const latin=el.querySelector('dd');latin.append(voiceControl(p));fillImg(el.firstChild,p);$('#dlg').showModal()}
function chips(box,map,sel,fn,all='All'){box.innerHTML='';const mk=(k,l)=>{const c=document.createElement('button');c.className='chip'+(sel.v===k?' on':'');c.textContent=l;c.onclick=()=>{sel.v=k;chips(box,map,sel,fn,all);fn()};box.append(c)};mk('',all);Object.entries(map).forEach(([k,l])=>mk(k,l))}
function route(){const h=(location.hash||'#home').slice(1).replace('heritage','quotes');const id=['home','archive','atlas','quiz','guide','quotes','about'].includes(h)?h:'home';$$('.page').forEach(s=>s.classList.toggle('on',s.id==='p-'+id));$$('#nav a').forEach(a=>a.classList.toggle('on',a.hash==='#'+id));scrollTo(0,0);if(id==='quiz'&&!quiz.n)startQuiz();if(id==='guide'&&!$('#chat').children.length)resetChat()}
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
const SYN={cold:'cough',flu:'cough',sugar:'diabetes',stomach:'digestion',gas:'digestion',wound:'ulcers',cut:'ulcers',brain:'memory',bp:'heart',pressure:'heart',kidney:'urinary',hair:'skin',tooth:'pain',throat:'cough',কাশি:'cough',সর্দি:'cough',গলা:'cough',জ্বর:'fever',ত্বক:'skin',চুল:'skin',ডায়াবেটিস:'diabetes',ডায়াবেটিস:'diabetes',চিনি:'diabetes',পেট:'digestion',হজম:'digestion',গ্যাস:'digestion',ক্ষত:'ulcers',ঘা:'ulcers',স্মৃতি:'memory',হৃদরোগ:'heart',হৃদপিণ্ড:'heart',রক্তচাপ:'heart',ব্যথা:'pain',দাঁত:'pain',প্রস্রাব:'urinary',রোগ:'immunity'};
const AI_KEY_LS='pata-ai-key',AI_MODEL_LS='pata-ai-model',DEFAULT_AI_MODEL='gemini-3.5-flash-lite';
const RETIRED_MODELS=new Set(['gemini-2.5-flash','gemini-2.5-flash-lite']);
const AI_SAMPLES=['Which plants are used for cough?','Tell me about তুলসী (Holy basil)','নিম গাছের ব্যবহার কী?','Plants for skin & wounds'];
let chatHistory=[],lastPlants=[];
function retrieve(q){const t=q.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(x=>x.length>1).flatMap(x=>SYN[x]?[x,SYN[x]]:[x]);return P.map(p=>{const h=searchText(p);return[t.filter(x=>h.includes(x)).length,p]}).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]).slice(0,6).map(x=>x[1])}
function plantMention(q){const n=q.toLowerCase();return P.filter(p=>[p.bn,p.en,p.la].some(v=>n.includes(String(v).toLowerCase())))}
function findMatchingPlants(q){
  const direct=plantMention(q),hits=retrieve(q);
  const combined=[...direct,...hits.filter(x=>!direct.includes(x))].slice(0,5);
  return combined.length?combined:lastPlants;
}
function say(w,t,plants=[]){
  const m=document.createElement('div');m.className='msg '+w;
  const body=document.createElement('div');body.className='msg-text';body.textContent=t;m.append(body);
  if(w==='a'&&plants.length){
    const row=document.createElement('div');row.className='chips msg-plants';
    plants.slice(0,4).forEach(p=>{const b=document.createElement('button');b.type='button';b.className='chip';b.textContent=`${p.bn} · ${p.en}`;b.onclick=()=>openPlant(p);row.append(b)});
    m.append(row);
  }
  $('#chat').append(m);m.scrollIntoView({block:'nearest'});return m;
}
function setMsg(m,t,plants=[]){
  m.querySelector('.msg-text').textContent=t;
  m.querySelector('.msg-plants')?.remove();
  if(plants.length){
    const row=document.createElement('div');row.className='chips msg-plants';
    plants.slice(0,4).forEach(p=>{const b=document.createElement('button');b.type='button';b.className='chip';b.textContent=`${p.bn} · ${p.en}`;b.onclick=()=>openPlant(p);row.append(b)});
    m.append(row);
  }
  m.scrollIntoView({block:'nearest'});
}
function localAnswer(q,list){
  const bn=/[\u0980-\u09ff]/.test(q),hello=/^(hi|hello|hey|হাই|হ্যালো|আসসালামু)/i.test(q.trim());
  if(hello)return{text:bn?'হ্যালো! এই archive-এর গাছ, ব্যবহার, habitat বা প্রবাদ সম্পর্কে প্রশ্ন করুন।':'Hello! Ask me about a plant, traditional use, habitat, or Bangla saying from this archive.',plants:[]};
  const direct=plantMention(q),shown=(direct.length?direct:list).slice(0,4);
  if(!shown.length)return{text:bn?'এই archive-এ প্রশ্নটির জন্য কোনো matching record পাইনি। নিম, তুলসী, হলুদ, cough, skin বা digestion-এর মতো শব্দ দিয়ে চেষ্টা করুন।':'I could not find a matching record in this archive. Try a plant name or topic such as cough, skin, or digestion.',plants:[]};
  if(direct.length===1){
    const p=direct[0];
    return{text:bn?`${p.bn} (${p.en} · ${p.la}) — archive record:\nFamily: ${p.fam}\nTraditional use: ${p.use}\nPart used: ${p.part}\nHabitat: ${HAB[p.hab]}\nRange: ${p.world.map(w=>WORLD[w]).join(', ')}\n\nএটি সাংস্কৃতিক তথ্য, চিকিৎসা পরামর্শ নয়।`:`${p.bn} (${p.en} · ${p.la}) — archive record:\nFamily: ${p.fam}\nTraditional use: ${p.use}\nPart used: ${p.part}\nHabitat: ${HAB[p.hab]}\nRange: ${p.world.map(w=>WORLD[w]).join(', ')}\n\nThis is cultural information, not medical advice.`,plants:[p]};
  }
  const rows=shown.map(x=>`• ${x.bn} (${x.en}): ${x.use} Part: ${x.part}. Habitat: ${HAB[x.hab]}.`).join('\n');
  return{text:bn?`এই archive-এ matching গাছগুলো:\n${rows}\n\nএটি সাংস্কৃতিক তথ্য, চিকিৎসা পরামর্শ নয়।`:`Matching plants in this archive:\n${rows}\n\nThis is cultural information, not medical advice.`,plants:shown};
}
function buildPrompt(q,list){
  const records=list.map(p=>`- ${p.bn} | ${p.en} | ${p.la} | Family: ${p.fam} | Themes: ${p.cats.map(c=>CATS[c]).join(', ')} | Use: ${p.use} | Part: ${p.part} | Habitat: ${HAB[p.hab]} | Regions: ${regionsOf(p).map(r=>r.n).join(', ')} | Range: ${p.world.map(w=>WORLD[w]).join(', ')}`).join('\n');
  const ids=new Set(list.map(p=>p.id));
  const relQuotes=QUOTES.filter(x=>ids.has(x.plant)).slice(0,4).map(x=>`- "${x.bn}" (${x.en})`).join('\n');
  const hist=chatHistory.slice(-4).map(h=>`${h.role==='u'?'Visitor':'Brikkho-AI'}: ${h.text.slice(0,300)}`).join('\n');
  return`You are Brikkho-AI, a helpful bilingual ethnobotanical guide for Pata (Bangladesh's Medicinal Plant Archive).
Rules:
1. Answer using ONLY the archive records and sayings provided below. If the archive lacks the answer, say so honestly.
2. Reply in Bangla if the visitor writes in Bangla, otherwise in clear English.
3. Always include Bangla, English, and Latin names when citing plants.
4. Never diagnose, prescribe, or suggest dosages. End with a short note that this is cultural knowledge, not medical advice.

Archive records (${P.length} total plants; matching entries below):
${records||'(No direct plant match found.)'}
${relQuotes?'\nRelated Bangla sayings:\n'+relQuotes:''}
${hist?'\nRecent conversation:\n'+hist:''}

Visitor question: ${q}`;
}
function aiMode(){
  const proxy=(window.PATA_AI?.proxy||'').trim().replace(/\/+$/,'');
  if(proxy)return{type:'proxy',proxy};
  let key=(ls.get(AI_KEY_LS,'')||'').trim();
  if(!key&&AUTO_DEMO_AI_KEY){key=AUTO_DEMO_AI_KEY;ls.set(AI_KEY_LS,key)}
  const rawModel=ls.get(AI_MODEL_LS,DEFAULT_AI_MODEL)||DEFAULT_AI_MODEL;
  const model=RETIRED_MODELS.has(rawModel)?DEFAULT_AI_MODEL:rawModel;
  if(model!==rawModel)ls.set(AI_MODEL_LS,model);
  if(key)return{type:'key',key,model};
  return{type:'local'};
}
async function askLiveAI(prompt,mode){
  if(mode.type==='proxy'){
    const r=await fetch(mode.proxy,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt})});
    const j=await r.json().catch(()=>({}));
    if(!r.ok||!j.text)throw new Error(j.error||'Proxy request failed.');
    return j.text.trim();
  }
  const url=`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(mode.model)}:generateContent`;
  const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':mode.key},body:JSON.stringify({contents:[{role:'user',parts:[{text:prompt}]}],generationConfig:{maxOutputTokens:800,temperature:0.4}})});
  const j=await r.json().catch(()=>({}));
  if(!r.ok)throw new Error(j.error?.message||'API request failed.');
  const text=(j.candidates?.[0]?.content?.parts||[]).map(p=>p.text||'').join('').trim();
  if(!text)throw new Error('Empty AI response.');
  return text;
}
function refreshAIStatus(){
  const mode=aiMode(),badge=$('#ai-status'),box=$('#ai-settings');
  if(mode.type==='proxy'){badge.textContent='Live AI · Cloudflare proxy';badge.className='ai-badge live';box.hidden=true}
  else if(mode.type==='key'){badge.textContent=`Live AI · ${mode.model}`;badge.className='ai-badge live';box.hidden=false}
  else{badge.textContent='Archive mode (offline)';badge.className='ai-badge';box.hidden=false}
}
function resetChat(){
  chatHistory=[];lastPlants=[];$('#chat').textContent='';
  say('a','Hello! Ask me about a plant, traditional use, habitat, or Bangla saying in English or বাংলা.');
}
function renderAIPrompts(){
  const box=$('#ai-prompts');box.innerHTML='';
  AI_SAMPLES.forEach(s=>{const b=document.createElement('button');b.type='button';b.className='chip';b.textContent=s;b.onclick=()=>{if(!$('#chat-send').disabled)sendChat(s)};box.append(b)});
}
async function sendChat(q){
  const text=q.trim();if(!text)return;
  $('#chat-q').value='';$('#chat-send').disabled=true;
  say('u',text);
  const list=findMatchingPlants(text);
  if(list.length)lastPlants=list;
  const mode=aiMode();
  const pending=say('a',mode.type==='local'?'Searching archive…':'Thinking…');
  let reply='',plants=list;
  if(mode.type!=='local'){
    try{
      reply=await askLiveAI(buildPrompt(text,list),mode);
      const mentioned=plantMention(reply);
      if(mentioned.length)plants=mentioned;
    }catch(err){
      const fb=localAnswer(text,list);
      reply=`(Live AI unavailable: ${err.message}. Showing offline archive record.)\n\n${fb.text}`;
      plants=fb.plants;
    }
  }else{
    const fb=localAnswer(text,list);
    reply=fb.text;plants=fb.plants;
  }
  setMsg(pending,reply,plants);
  chatHistory.push({role:'u',text},{role:'a',text:reply});
  $('#chat-send').disabled=false;$('#chat-q').focus();
}
$('#chat-form').onsubmit=e=>{e.preventDefault();sendChat($('#chat-q').value)};
$('#chat-clear').onclick=resetChat;
const savedModel=ls.get(AI_MODEL_LS,DEFAULT_AI_MODEL)||DEFAULT_AI_MODEL;
$('#ai-model').value=RETIRED_MODELS.has(savedModel)?DEFAULT_AI_MODEL:savedModel;
if($('#ai-model').value!==savedModel)ls.set(AI_MODEL_LS,$('#ai-model').value);
$('#ai-key').value=ls.get(AI_KEY_LS,'')||'';
$('#ai-key-form').onsubmit=e=>{
  e.preventDefault();
  const k=$('#ai-key').value.trim(),m=$('#ai-model').value;
  if(k)ls.set(AI_KEY_LS,k);else localStorage.removeItem(AI_KEY_LS);
  ls.set(AI_MODEL_LS,m);refreshAIStatus();$('#ai-settings').open=false;
};
$('#ai-key-clear').onclick=()=>{localStorage.removeItem(AI_KEY_LS);$('#ai-key').value='';refreshAIStatus()};
renderAIPrompts();refreshAIStatus();
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function dl(name,type,text){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();URL.revokeObjectURL(a.href)}
$('#dl-json').onclick=()=>dl('pata-medicinal-plants.json','application/json',JSON.stringify(P.map(p=>({...p,habitat:HAB[p.hab],range:p.world.map(w=>WORLD[w])})),null,1));$('#dl-csv').onclick=()=>{const e=v=>'"'+String(v).replace(/"/g,'""')+'"';dl('pata-medicinal-plants.csv','text/csv;charset=utf-8','\ufeffbangla_name,english_name,latin_name,family,themes,traditional_use,part_used,habitat,range\n'+P.map(p=>[p.bn,p.en,p.la,p.fam,p.cats.map(c=>CATS[c]).join('; '),p.use,p.part,HAB[p.hab],p.world.map(w=>WORLD[w]).join('; ')].map(e).join(',')).join('\n'))};

const KIND={khona:'খনার বচন · Khonar Bochon',prob:'প্রবাদ · Proverb or idiom',cust:'প্রচলিত কথা · Customary phrase'};
const QF={k:'',v:''};
function renderQuoteCards(){
  chips($('#quote-kind-filter'),KIND,{get v(){return QF.k},set v(x){QF.k=x}},renderQuoteCards,'All types');
  const ids=[...new Set(QUOTES.filter(q=>!QF.k||q.kind===QF.k).map(q=>q.plant))];
  if(QF.v&&!ids.includes(QF.v))QF.v='';
  const box=$('#quote-filter');box.innerHTML='';[['','All plants'],...ids.map(id=>[id,P.find(p=>p.id===id).bn+' '+P.find(p=>p.id===id).en])].forEach(([k,l])=>{const c=document.createElement('button');c.className='chip'+(QF.v===k?' on':'');c.textContent=l;c.onclick=()=>{QF.v=k;renderQuoteCards()};box.append(c)});
  const items=QUOTES.filter(q=>(!QF.k||q.kind===QF.k)&&(!QF.v||q.plant===QF.v));
  $('#quote-count').textContent=`${items.length} of ${QUOTES.length} sayings`;
  const g=$('#quote-cards');g.textContent='';
  items.forEach(q=>{const p=P.find(x=>x.id===q.plant),a=document.createElement('article');a.className='qcard';
    a.innerHTML=`<p class="qkind">${KIND[q.kind]}</p><blockquote>${esc(q.bn)}</blockquote>${q.tr?`<p class="qtr">${esc(q.tr)}</p>`:''}<p class="qen">${esc(q.en)}</p><p class="muted">${esc(q.note)}</p><div class="qfoot"></div>`;
    const foot=a.querySelector('.qfoot');
    const b=document.createElement('button');b.className='chip';b.textContent=`${p.bn} · ${p.en}`;b.onclick=()=>openPlant(p);
    const cp=document.createElement('button');cp.className='quiet qcopy';cp.textContent='Copy';
    cp.onclick=()=>{navigator.clipboard?.writeText(`${q.bn}\n${q.en} (${p.bn} · ${p.en})`);cp.textContent='Copied';setTimeout(()=>cp.textContent='Copy',1200)};
    foot.append(b,cp);g.append(a)})}
renderArchive();renderAtlas();renderMap();renderQuoteCards();route();
