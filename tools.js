// Arsenal compartilhado, Warframes e resets diário/semanal do painel Renegade Mammoths
{
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const pad=n=>String(n).padStart(2,'0');
const toast=m=>{const t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(toast.h);toast.h=setTimeout(()=>t.style.display='none',3500)};
let db=null,myId=null,owner=false,myNick='';

// ================= progresso pessoal (Warframes + resets) =================
const LK='rm2-prog';
let P={};try{P=JSON.parse(localStorage.getItem(LK)||'{}')||{}}catch(e){P={}}
function norm(){
 if(!P||typeof P!=='object')P={};
 if(!P.frames||typeof P.frames!=='object')P.frames={};
 if(!P.semana||typeof P.semana!=='object')P.semana={};
 const S=P.semana;S.week=S.week||0;S.done=S.done||{};S.hid=S.hid||{};S.custom=Array.isArray(S.custom)?S.custom:[];
 if(!P.dia||typeof P.dia!=='object')P.dia={};
 P.dia.done=P.dia.done||{};P.dia.custom=Array.isArray(P.dia.custom)?P.dia.custom:[];
}
norm();
const docPath=()=>`data/users/${myId}/progresso`;
let wTimer=null,writing=false,pending=false;
function save(){
 P.em=Date.now();
 try{localStorage.setItem(LK,JSON.stringify(P))}catch(e){}
 if(!db||!myId)return;clearTimeout(wTimer);wTimer=setTimeout(flush,800);
}
async function flush(){
 if(writing){pending=true;return}writing=true;
 try{await db.doc(docPath()).set(JSON.parse(JSON.stringify(P)))}catch(e){}
 writing=false;if(pending){pending=false;flush()}
}

// ================= ARSENAL (loadout completo) =================
const POLS={"":{s:"·",c:"#5c6b60",n:"Sem polaridade"},madurai:{s:"V",c:"#e57a5a",n:"Madurai"},vazarin:{s:"D",c:"#6ab7e8",n:"Vazarin"},naramon:{s:"—",c:"#b8c0cf",n:"Naramon"},zenurik:{s:"=",c:"#7ad3b5",n:"Zenurik"},unairu:{s:"Ψ",c:"#d8b06a",n:"Unairu"},penjaga:{s:"P",c:"#c49be8",n:"Penjaga"},precept:{s:"⊢",c:"#9dffa5",n:"Preceito"},umbra:{s:"U",c:"#f0f0f0",n:"Umbra"},aura:{s:"✦",c:"#2bff3a",n:"Aura (qualquer)"}};
const RAR={common:"Comum (bronze)",uncommon:"Incomum (prata)",rare:"Rara (ouro)",legendary:"Lendária",primed:"Primed / Umbral",galv:"Galvanized / Archon",riven:"Riven"};
const SHARDS={"":{c:"transparent",n:"— vazio —"},crimson:{c:"#d9443b",n:"Carmesim"},azure:{c:"#3a8de0",n:"Azul"},amber:{c:"#e8a43a",n:"Âmbar"},violet:{c:"#9a5be0",n:"Violeta"},emerald:{c:"#3fbf6f",n:"Esmeralda"},topaz:{c:"#e6d35a",n:"Topázio"},"t-crimson":{c:"#ff5a4f",n:"Carmesim Tauforjado",t:1},"t-azure":{c:"#5aaeff",n:"Azul Tauforjado",t:1},"t-amber":{c:"#ffc04f",n:"Âmbar Tauforjado",t:1},"t-violet":{c:"#bb7dff",n:"Violeta Tauforjado",t:1},"t-emerald":{c:"#56e08a",n:"Esmeralda Tauforjado",t:1},"t-topaz":{c:"#fff07a",n:"Topázio Tauforjado",t:1}};
const FOCOS=["","Madurai","Vazarin","Naramon","Zenurik","Unairu"];
const SLOTDEF={
 warframe:{t:'Warframe',sp:['Aura','Exilus'],n:8,arc:2,ap:['Arcane Energize','Molt Augmented'],shards:true,cat:'Reator',ph:'Ex.: Saryn Prime'},
 primaria:{t:'Primária',sp:['','Exilus'],n:8,arc:1,ap:['Primary Merciless'],cat:'Catalisador',ph:'Ex.: Acceltra Prime'},
 secundaria:{t:'Secundária',sp:['','Exilus'],n:8,arc:1,ap:['Secondary Outburst'],cat:'Catalisador',ph:'Ex.: Epitaph Prime'},
 melee:{t:'Corpo a corpo',sp:['Stance','Exilus'],n:8,arc:1,ap:['Melee Duplicate'],cat:'Catalisador',ph:'Ex.: Kronen Prime'},
 companheiro:{t:'Companheiro',sp:['',''],n:10,arc:0,ap:[],cat:'Reator',ph:'Ex.: Panzer Vulpaphyla'},
 armaComp:{t:'Arma do companheiro',sp:['',''],n:8,arc:0,ap:[],cat:'Catalisador',ph:'Ex.: Garras'}
};
const SLOTKEYS=Object.keys(SLOTDEF);
const EXDEF={
 arma:{t:'Arma exaltada',sp:['Stance','Exilus'],n:8,arc:1,ap:['Melee Duplicate'],cat:'Catalisador',ph:'Ex.: Exalted Blade'},
 companheiro:{t:'Pet exaltado',sp:['',''],n:10,arc:0,ap:[],cat:'Reator',ph:'Ex.: Laika'},
 armaComp:{t:'Arma de pet exaltada',sp:['',''],n:8,arc:0,ap:[],cat:'Catalisador',ph:'Ex.: Stena-Zix'}
};
const MODS=["Primed Flow","Streamline","Fleeting Expertise","Primed Continuity","Transient Fortitude","Blind Rage","Narrow Minded","Umbral Intensify","Umbral Vitality","Umbral Fiber","Adaptation","Arcane Grace","Rolling Guard","Growing Power","Corrosive Projection","Energy Siphon","Steel Charge","Primed Sure Footed","Galvanized Chamber","Galvanized Aptitude","Galvanized Shot","Galvanized Savvy","Hunter Munitions","Vital Sense","Point Strike","Serration","Split Chamber","Vigilante Armaments","Primed Point Blank","Blood Rush","Weeping Wounds","Condition Overload","Primed Pressure Point","Organ Shatter","Berserker Fury","Primed Reach","Gladiator Might","Gladiator Vice","Hornet Strike","Barrel Diffusion","Lethal Torrent","Primed Target Cracker","Pistol Pestilence","Equilibrium","Augur Secrets","Augur Reach","Archon Vitality","Archon Continuity","Archon Stretch","Archon Intensify","Archon Flow","Primed Fury","Galvanized Steel","Galvanized Elementalist","Link Health","Link Armor","Bite","Maul","Animal Instinct","Primed Animal Instinct","Mecha Empowered","Pack Leader","Tek Collateral"];
const blankMod=()=>({name:"",pol:"",rank:"",rarity:"rare"});
function fitSlot(s,def){
 s=s&&typeof s==='object'?s:{};
 s.item=String(s.item||"");s.forma=s.forma??"";s.catalyst=!!s.catalyst;s.notes=String(s.notes||"");
 s.special=Array.isArray(s.special)?s.special:[];while(s.special.length<2)s.special.push(blankMod());
 s.mods=Array.isArray(s.mods)?s.mods:[];while(s.mods.length<def.n)s.mods.push(blankMod());
 while(s.mods.length>def.n&&!(s.mods[s.mods.length-1]||{}).name)s.mods.pop();
 s.arcanes=Array.isArray(s.arcanes)?s.arcanes:[];while(s.arcanes.length<def.arc)s.arcanes.push("");
 if(def.shards){s.shards=Array.isArray(s.shards)?s.shards:[];while(s.shards.length<5)s.shards.push("")}
 return s;
}
function normalize(b){
 b=b&&typeof b==='object'?b:{};
 b.id=b.id||uid();b.slots=b.slots&&typeof b.slots==='object'?b.slots:{};
 SLOTKEYS.forEach(k=>b.slots[k]=fitSlot(b.slots[k],SLOTDEF[k]));
 b.exaltadas=(Array.isArray(b.exaltadas)?b.exaltadas:[]).map(x=>{x=x||{};x.kind=EXDEF[x.kind]?x.kind:'arma';return fitSlot(x,EXDEF[x.kind])});
 b.foco=FOCOS.includes(b.foco)?b.foco:"";b.tags=String(b.tags||"");b.notes=String(b.notes||"");b.name=String(b.name||"");
 return b;
}
const isEx=p=>String(p).startsWith('ex:');
const getSlotOf=(b,p)=>isEx(p)?b.exaltadas[+p.slice(3)]:b.slots[p];
const defOf=(b,p)=>{if(isEx(p)){const x=b.exaltadas[+p.slice(3)];return EXDEF[x?x.kind:'arma']}return SLOTDEF[p]};
const filled=s=>!!(s&&(s.item||s.mods.some(m=>m&&m.name)||s.special.some(m=>m&&m.name)));
// limpa slots vazios antes de salvar, pra não gastar espaço
function slim(b){const c=JSON.parse(JSON.stringify(b));delete c._u;delete c._nick;
 SLOTKEYS.forEach(k=>{if(!filled(c.slots[k]))delete c.slots[k]});c.exaltadas=c.exaltadas.filter(filled);return c}

let ALL=[],bf='Todas',bq='',bsort='new',editing=null,etab='warframe',viewKey=null;
const flat=()=>ALL.flatMap(o=>(Array.isArray(o.list)?o.list:[]).map(b=>Object.assign(normalize(JSON.parse(JSON.stringify(b))),{_u:o.id,_nick:o.nick||'Tenno'})));
const mine=()=>{const o=ALL.find(x=>x.id===myId);return Array.isArray(o?.list)?o.list:[]};
const polB=p=>{const X=POLS[p||""]||POLS[""];return `<span class="pol" title="${X.n}" style="color:${X.c}">${X.s}</span>`};
function modH(m,lb){
 if(!m||!m.name)return `<div class="mod vz">${lb?`<span class="lb">${esc(lb)}</span>`:''}<span class="mn">—</span><span class="mm">${polB(m&&m.pol)}<span></span></span></div>`;
 const r=RAR[m.rarity]?m.rarity:'common';
 return `<div class="mod r-${r}">${lb?`<span class="lb">${esc(lb)}</span>`:''}<span class="mn">${esc(m.name)}</span><span class="mm">${polB(m.pol)}<span>${m.rank!==''&&m.rank!=null?'R'+esc(m.rank):''}</span></span></div>`;
}
const shardsH=arr=>arr.map(s=>{const X=SHARDS[s||""]||SHARDS[""];return `<span class="shd" title="${X.n}" style="background:${X.c};${X.t?'box-shadow:0 0 8px '+X.c:''}${!s?';border-style:dashed':''}"></span>`}).join('');
const tagsH=t=>String(t||'').split(',').map(x=>x.trim()).filter(Boolean).map(x=>`<span>${esc(x)}</span>`).join('');
function stext(b){const all=[...SLOTKEYS.map(k=>b.slots[k]),...b.exaltadas];return [b.name,b.tags,b.notes,b.foco,b._nick,...all.flatMap(s=>[s.item,s.notes,...s.arcanes,...s.mods.map(m=>m.name),...s.special.map(m=>m.name)])].join(' ').toLowerCase()}
const key=b=>b._u+'|'+b.id;
function tileH(k,p,label,s,ex){const f=filled(s);return `<button type="button" class="lt${f?'':' vz'}${ex?' ex':''}" data-bview="${esc(k)}" data-p="${esc(p)}"><small>${esc(label)}</small><b>${f?esc(s.item||'(sem nome)'):'—'}</b>${+s.forma?`<span class="fm">${esc(s.forma)}× Forma</span>`:''}</button>`}
function renderArsenal(){
 const L0=flat();
 $('#bfil').innerHTML=["Todas","Minhas","✦ Com exaltadas"].map(o=>`<button class="pill ${o===bf?'on':''}" data-bf="${esc(o)}">${esc(o)}</button>`).join('');
 let L=L0;
 if(bf==='Minhas')L=L.filter(b=>b._u===myId);else if(bf==='✦ Com exaltadas')L=L.filter(b=>b.exaltadas.length);
 if(bq){const s=bq.toLowerCase();L=L.filter(b=>stext(b).includes(s))}
 L.sort(bsort==='name'?(a,b)=>a.name.localeCompare(b.name):(a,b)=>(b.updated||0)-(a.updated||0));
 if(!L0.length){$('#blist').innerHTML=`<div class="empty">${db?'Nenhuma build postada ainda. Seja a primeira pessoa: clique em “+ Nova build”!':'Carregando…'}</div>`;return}
 if(!L.length){$('#blist').innerHTML='<div class="empty">Nenhuma build bate com esse filtro.</div>';return}
 $('#blist').innerHTML=L.map(b=>{
  const wf=b.slots.warframe,k=esc(key(b)),meu=b._u===myId,wa=wf.arcanes.filter(a=>a&&a.trim()),sh=wf.shards.filter(Boolean),nx=b.exaltadas.length;
  return `<article class="bc">
   <div class="bh"><h3>${esc(b.name||'Sem nome')}</h3><div class="muted small">${esc(wf.item||'')}</div><div class="by">por ${esc(b._nick)}${meu?' (você)':''}</div></div>
   <div class="tg">${b.foco?`<span class="ty">Foco ${esc(b.foco)}</span>`:''}${nx?`<span class="ty">✦ ${nx} exaltada${nx>1?'s':''}</span>`:''}${tagsH(b.tags)}</div>
   <div class="bb">
    <div class="loadout">${SLOTKEYS.map(s=>tileH(key(b),s,SLOTDEF[s].t,b.slots[s])).join('')}${b.exaltadas.map((x,i)=>tileH(key(b),'ex:'+i,'✦ '+EXDEF[x.kind].t,x,1)).join('')}</div>
    ${wa.length?`<div><div class="small muted">Arcanos do Warframe</div>${wa.map(a=>`<span class="arc">◈ ${esc(a)}</span>`).join('')}</div>`:''}
    ${sh.length?`<div><div class="small muted">Fragmentos de Archon</div>${shardsH(wf.shards)}</div>`:''}
   </div>
   <div class="ba"><button class="btn" data-bview="${k}" data-p="warframe">Ver build</button>${meu?`<button data-bed="${k}">Editar</button><button data-bdup="${k}">Duplicar</button><button data-bdel="${k}" style="color:var(--bad)">Apagar</button>`:`<button data-bcp="${k}">Copiar pro meu</button>${owner?`<button data-bdel="${k}" style="color:var(--bad)">Apagar</button>`:''}`}</div>
  </article>`}).join('');
}
const findB=k=>flat().find(b=>key(b)===k);
function slotView(s,def){
 const arcs=s.arcanes.filter(a=>a&&a.trim()),sh=def.shards?s.shards.filter(Boolean):[];
 return `<div class="tg" style="padding:0"><h3 style="font-size:22px;margin-right:8px">${esc(s.item||'(sem nome)')}</h3>${+s.forma?`<span>${esc(s.forma)}× Forma</span>`:''}${s.catalyst?`<span class="ty">${def.cat} ✓</span>`:''}</div>
  ${(def.sp[0]||def.sp[1])?`<div class="sp">${def.sp[0]?modH(s.special[0],def.sp[0]):'<div></div>'}${def.sp[1]?modH(s.special[1],def.sp[1]):'<div></div>'}</div>`:''}
  <div class="mods">${s.mods.map(m=>modH(m)).join('')}</div>
  ${arcs.length?`<div><div class="small muted">Arcano${arcs.length>1?'s':''}</div>${arcs.map(a=>`<span class="arc">◈ ${esc(a)}</span>`).join('')}</div>`:''}
  ${sh.length?`<div><div class="small muted">Fragmentos de Archon</div>${shardsH(s.shards)}</div>`:''}
  ${s.notes?`<div class="nt">${esc(s.notes)}</div>`:''}`;
}
function openViewer(k,p){
 const b=findB(k);if(!b)return;viewKey=k;
 const tabs=SLOTKEYS.filter(s=>filled(b.slots[s])).map(s=>({p:s,l:SLOTDEF[s].t}));
 b.exaltadas.forEach((x,i)=>{if(filled(x))tabs.push({p:'ex:'+i,l:x.item||EXDEF[x.kind].t,ex:1})});
 if(!tabs.length){if(b._u===myId)openEditor(b,'warframe');else toast('Essa build tá vazia.');return}
 if(!tabs.some(t=>t.p===p))p=tabs[0].p;
 const s=getSlotOf(b,p),def=defOf(b,p),meu=b._u===myId;
 $('#bsheet').innerHTML=`<h2>${esc(b.name||'Build')}</h2><div class="by" style="margin:-8px 0 8px">por ${esc(b._nick)}</div>
  <div class="tg" style="padding:0">${b.foco?`<span class="ty">Foco ${esc(b.foco)}</span>`:''}${tagsH(b.tags)}</div>
  <div class="stabs">${tabs.map(t=>`<button type="button" data-vt="${esc(t.p)}" class="${t.ex?'ex ':''}${t.p===p?'on':''}">${t.ex?'✦ ':''}${esc(t.l)}</button>`).join('')}</div>
  <div style="display:grid;gap:10px">${isEx(p)?`<div class="tg" style="padding:0"><span class="ty">✦ ${esc(def.t)}</span></div>`:''}${slotView(s,def)}</div>
  ${b.notes?`<fieldset><legend>Anotações da build</legend><div class="nt">${esc(b.notes)}</div></fieldset>`:''}
  <div class="ft"><button type="button" id="vclose">Fechar</button>${meu?`<button type="button" class="btn" id="vedit" data-p="${esc(p)}">Editar</button>`:`<button type="button" class="btn" data-bcp="${esc(k)}">Copiar pro meu arsenal</button>`}</div>`;
 $('#bdlg').classList.add('open');
}
function blankB(){return normalize({id:uid(),name:"",tags:"",notes:"",foco:"",updated:Date.now(),slots:{},exaltadas:[]})}
const polSel=v=>`<select data-k="pol" aria-label="Polaridade">${Object.entries(POLS).map(([k,p])=>`<option value="${k}" ${k===(v||'')?'selected':''}>${p.s} ${p.n}</option>`).join('')}</select>`;
const rarSel=v=>`<select data-k="rarity" class="rr" aria-label="Raridade">${Object.entries(RAR).map(([k,n])=>`<option value="${k}" ${k===v?'selected':''}>${n}</option>`).join('')}</select>`;
const modRow=(m,lb,g,i)=>`<div class="me" data-g="${g}" data-i="${i}"><span class="n">${lb}</span><input data-k="name" value="${esc(m.name)}" placeholder="Nome do mod" list="modlist" aria-label="Mod ${lb}">${polSel(m.pol)}${rarSel(m.rarity)}<input data-k="rank" class="rk" value="${esc(m.rank)}" placeholder="Rank" aria-label="Rank"></div>`;
function slotEditor(pk,s,def,ex,i){
 return `<div class="spanel ${pk===etab?'on':''}" data-p="${esc(pk)}">
  ${ex?`<div class="form" style="margin-top:6px"><div><label>Tipo de exaltada</label><select data-f="kind">${Object.entries(EXDEF).map(([k,d])=>`<option value="${k}" ${k===s.kind?'selected':''}>${d.t}</option>`).join('')}</select></div><div style="display:flex;align-items:end"><button type="button" data-rmex="${i}" style="color:var(--bad)">Remover esta exaltada</button></div></div>`:''}
  <div class="form" style="margin-top:10px">
   <div><label>${ex?'Nome':esc(def.t)}</label><input data-f="item" value="${esc(s.item)}" placeholder="${esc(def.ph)}"></div>
   <div><label>Formas</label><input data-f="forma" type="number" min="0" value="${esc(s.forma)}"></div>
   <div><label>${def.cat}</label><select data-f="cat"><option value="0">Não</option><option value="1" ${s.catalyst?'selected':''}>Sim</option></select></div>
  </div>
  ${(def.sp[0]||def.sp[1])?`<fieldset><legend>Slots especiais</legend>${def.sp[0]?modRow(s.special[0],def.sp[0][0],'s',0):''}${def.sp[1]?modRow(s.special[1],def.sp[1][0],'s',1):''}<div class="small muted" style="margin-top:6px">${def.sp.filter(Boolean).join(' / ')}</div></fieldset>`:''}
  <fieldset><legend>Mods (${def.n} slots)</legend>${s.mods.map((m,j)=>modRow(m,j+1,'m',j)).join('')}</fieldset>
  ${def.arc?`<fieldset><legend>Arcano${def.arc>1?'s':''}</legend><div class="form">${Array.from({length:def.arc},(_,j)=>`<input data-arc="${j}" value="${esc(s.arcanes[j]||'')}" placeholder="Ex.: ${esc(def.ap[j]||'')}" aria-label="Arcano ${j+1}">`).join('')}</div></fieldset>`:''}
  ${def.shards?`<fieldset><legend>Fragmentos de Archon</legend><div class="form">${s.shards.map((x,j)=>`<select data-sh="${j}" aria-label="Fragmento ${j+1}">${Object.entries(SHARDS).map(([k,X])=>`<option value="${k}" ${k===x?'selected':''}>${X.n}</option>`).join('')}</select>`).join('')}</div></fieldset>`:''}
  <fieldset><legend>Anotações deste item</legend><textarea data-f="notes" rows="2" placeholder="Como usar, o que falta farmar…">${esc(s.notes)}</textarea></fieldset>
 </div>`;
}
function openEditor(b,p){editing=normalize(JSON.parse(JSON.stringify(b)));delete editing._u;delete editing._nick;etab=p||'warframe';drawEditor();$('#bdlg').classList.add('open')}
function drawEditor(){
 if(isEx(etab)&&!editing.exaltadas[+etab.slice(3)])etab='warframe';
 const novo=!mine().some(x=>x.id===editing.id);
 const tabs=[...SLOTKEYS.map(k=>({p:k,l:SLOTDEF[k].t,f:filled(editing.slots[k])})),...editing.exaltadas.map((x,i)=>({p:'ex:'+i,l:x.item||EXDEF[x.kind].t,ex:1,f:filled(x)}))];
 $('#bsheet').innerHTML=`<h2>${novo?'Nova build':'Editar build'}</h2>
  <div class="form">
   <div><label for="f-name">Nome da build</label><input id="f-name" value="${esc(editing.name)}" placeholder="Ex.: Saryn Steel Path"></div>
   <div><label for="f-foco">Escola de foco</label><select id="f-foco">${FOCOS.map(f=>`<option value="${f}" ${f===editing.foco?'selected':''}>${f||'—'}</option>`).join('')}</select></div>
   <div class="full"><label for="f-tags">Tags (separadas por vírgula)</label><input id="f-tags" value="${esc(editing.tags)}" placeholder="Steel Path, farm, Eidolon…"></div>
  </div>
  <div class="stabs" role="tablist">${tabs.map(t=>`<button type="button" data-et="${esc(t.p)}" class="${t.ex?'ex ':''}${t.p===etab?'on':''}">${t.ex?'✦ ':''}${esc(t.l)}${t.f?' •':''}</button>`).join('')}<button type="button" id="addex" class="ex">+ Exaltada</button></div>
  ${SLOTKEYS.map(k=>slotEditor(k,editing.slots[k],SLOTDEF[k],false)).join('')}
  ${editing.exaltadas.map((x,i)=>slotEditor('ex:'+i,x,EXDEF[x.kind],true,i)).join('')}
  <fieldset><legend>Anotações da build</legend><textarea id="f-notes" rows="3" placeholder="Como jogar, rotação de habilidades, o que falta farmar…">${esc(editing.notes)}</textarea></fieldset>
  <datalist id="modlist">${MODS.map(m=>`<option value="${m}">`).join('')}</datalist>
  <div class="small muted" style="margin-top:10px">Preencha só as abas que quiser. Abas com • já têm algo.</div>
  <div class="ft"><button type="button" id="bCancel">Cancelar</button><button type="button" class="btn" id="bSave">Postar build</button></div>`;
}
function collect(){
 if(!$('#f-name'))return;
 editing.name=$('#f-name').value.slice(0,80);editing.foco=$('#f-foco').value;editing.tags=$('#f-tags').value.slice(0,120);editing.notes=$('#f-notes').value.slice(0,1500);
 document.querySelectorAll('#bsheet .spanel').forEach(Pn=>{
  const s=getSlotOf(editing,Pn.dataset.p);if(!s)return;const g=f=>Pn.querySelector(`[data-f="${f}"]`);
  if(g('kind'))s.kind=g('kind').value;
  s.item=g('item').value.slice(0,60);s.forma=g('forma').value;s.catalyst=g('cat').value==='1';s.notes=g('notes').value.slice(0,800);
  Pn.querySelectorAll('[data-arc]').forEach(x=>s.arcanes[+x.dataset.arc]=x.value.slice(0,60));
  Pn.querySelectorAll('[data-sh]').forEach(x=>s.shards[+x.dataset.sh]=x.value);
  Pn.querySelectorAll('.me').forEach(r=>{const arr=r.dataset.g==='s'?s.special:s.mods,m=arr[+r.dataset.i];if(!m)return;r.querySelectorAll('[data-k]').forEach(x=>m[x.dataset.k]=x.value.slice(0,60))});
 });
}
async function saveMine(list){
 if(!db||!myId){toast('Entre com o Google (lá no topo) pra postar builds.');return false}
 if(!myNick){location.hash='perfil';toast('Primeiro coloque seu nick no perfil 😉');$('#bdlg').classList.remove('open');return false}
 try{await db.doc('builds/'+myId).set({nick:myNick,list:list.map(slim),em:Date.now()});return true}catch(e){toast('Não deu pra salvar. Confira se você entrou com o Google lá no topo.');return false}
}
$('#bsheet').addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.vt){openViewer(viewKey,b.dataset.vt);return}
 if(b.id==='vclose'){$('#bdlg').classList.remove('open');return}
 if(b.id==='vedit'){const x=findB(viewKey);if(x)openEditor(x,b.dataset.p);return}
 if(b.dataset.et){collect();etab=b.dataset.et;drawEditor();return}
 if(b.id==='addex'){collect();editing.exaltadas.push(fitSlot({kind:'arma'},EXDEF.arma));etab='ex:'+(editing.exaltadas.length-1);drawEditor();return}
 if('rmex' in b.dataset){collect();editing.exaltadas.splice(+b.dataset.rmex,1);etab='warframe';drawEditor();return}
 if(b.id==='bCancel'){$('#bdlg').classList.remove('open');return}
 if(b.id==='bSave'){collect();if(!editing.name.trim())editing.name=editing.slots.warframe.item||'Build sem nome';editing.updated=Date.now();
  const list=mine().map(x=>x),i=list.findIndex(x=>x.id===editing.id);if(i>=0)list[i]=editing;else list.push(editing);
  if(await saveMine(list)){$('#bdlg').classList.remove('open');toast('Build postada, arrasou ✨')}}
});
$('#bsheet').addEventListener('change',e=>{const t=e.target;if(t.dataset&&t.dataset.f==='kind'){collect();const i=+t.closest('.spanel').dataset.p.slice(3);editing.exaltadas[i]=fitSlot(editing.exaltadas[i],EXDEF[editing.exaltadas[i].kind]);drawEditor()}});
document.addEventListener('click',async e=>{
 const t=e.target.closest('button');if(!t)return;
 if(t.id==='bNew')openEditor(blankB(),'warframe');
 if(t.dataset.bf){bf=t.dataset.bf;renderArsenal()}
 if(t.dataset.bview&&!t.closest('#bsheet')){openViewer(t.dataset.bview,t.dataset.p||'warframe')}
 if(t.dataset.bed){const b=findB(t.dataset.bed);if(b)openEditor(b,'warframe')}
 if(t.dataset.bdup){const b=findB(t.dataset.bdup);if(!b)return;const c=normalize(JSON.parse(JSON.stringify(b)));c.id=uid();c.name=b.name+' (cópia)';c.updated=Date.now();if(await saveMine([...mine(),c]))toast('Duplicada!')}
 if(t.dataset.bcp){const b=findB(t.dataset.bcp);if(!b)return;const c=normalize(JSON.parse(JSON.stringify(b)));c.id=uid();c.name=b.name+' (de '+b._nick+')';c.updated=Date.now();if(await saveMine([...mine(),c])){toast('Copiada pro seu arsenal!');$('#bdlg').classList.remove('open')}}
 if(t.dataset.bdel){if(t.dataset.sure!=='1'){t.dataset.sure='1';t.textContent='Clique de novo';return}
  const b=findB(t.dataset.bdel),o=b&&ALL.find(x=>x.id===b._u);if(!o)return;
  try{await db.doc('builds/'+o.id).set({nick:o.nick||'',list:(o.list||[]).filter(x=>x.id!==b.id),em:Date.now()});toast('Build apagada')}catch(err){toast('Não deu pra apagar.')}}
});
$('#bdlg').addEventListener('click',e=>{if(e.target.id==='bdlg')$('#bdlg').classList.remove('open')});
$('#bq').addEventListener('input',e=>{bq=e.target.value;renderArsenal()});
$('#bsort').addEventListener('change',e=>{bsort=e.target.value;renderArsenal()});

// ================= WARFRAMES =================
const MK='Mercado (créditos)';
const BASE=[
 ['Ash',MK,'Railjack Proxima: Neuroptics em Netuno, Chassis em Plutão, Systems em Vênus. Ou The Circuit.'],
 ['Atlas','Quest The Jordas Precept','Jordas Golem (Eris, Archwing).'],
 ['Banshee','Pesquisa no Tenno Lab (dojo)','Tudo no Tenno Lab do dojo.'],
 ['Baruuk','Little Duck (Vox Solaris, Fortuna)','Peças também com a Little Duck, por standing.'],
 ['Brysko','Quest Tau','Bounties de Fornax: Neuroptics no Lastbloom Lounge, Systems no Manifold 90-BF, Chassis no Elder Rustgarden. Ou Fornax Alliance (rank 2, standing).'],
 ['Caliban',MK,'Bounties de Narmer (Cetus de dia, Fortuna de noite).'],
 ['Chroma','Quest The New Strange','Junctions: Neuroptics em Urano, Chassis em Netuno, Systems em Plutão.'],
 ['Citrine','Mirror Defense em Tyana Pass (Marte), rotação C','Mesmo lugar, ou Otak (Necralisk) por cristais.'],
 ['Cyte-09','Quest The Hex','Bounties do Central Mall (Höllvania). Amir vende por standing.'],
 ['Dagath','Sala Dagath\'s Hollow no dojo','Vainthorns da Abyssal Zone (Ceres).'],
 ['Dante','Disruption em Armatus (Deimos), rotação C','Mesmo lugar, ou Loid por Vessel Capillaries.'],
 ['Ember',MK,'General Sargas Ruk em Tethys (Saturno). Ou The Circuit.'],
 ['Equinox',MK,'Tyl Regor em Titania (Urano): partes Dia e Noite.'],
 ['Excalibur',MK,'Lech Kril em War (Marte). Ou The Circuit.'],
 ['Excalibur Umbra','Quest The Sacrifice','Vem pronto pela quest, sem peças.'],
 ['Follie','Follie\'s Hunt no Vesper Relay (Vênus), rotação A','Mesmo lugar, ou Aspirant Zorba por Atramentum.'],
 ['Frost',MK,'Captain Vor e Lech Kril em Exta (Ceres).'],
 ['Gara','Quest Saya\'s Vigil','Bounties das Planícies de Eidolon (Cetus).'],
 ['Garuda','Quest Vox Solaris','Bounties de Orb Vallis (Fortuna).'],
 ['Gauss',MK,'Disruption em Kappa (Sedna), rotação C.'],
 ['Grendel',MK,'Locators no vendedor da Arbitration (Vitus Essence) → missões em Europa.'],
 ['Gyre','Bounties dos Holdfasts (Zariman)','Tudo nas bounties do Chrysalith.'],
 ['Harrow','Quest Chains of Harrow','Neuroptics: cofre do Pago (Kuva Fortress). Chassis: inimigos corrompidos nas Fissures. Systems: Defection rotação B/C.'],
 ['Hildryn','Little Duck (Vox Solaris)','Exploiter Orb (Orb Vallis).'],
 ['Hydroid',MK,'Councilor Vay Hek em Oro (Terra).'],
 ['Inaros','Quest Sands of Inaros','Tudo na quest (BP com Baro/Simaris). Ou The Circuit.'],
 ['Ivara',MK,'Spy, rotação C (todos os cofres): Systems T1, Chassis T2, Neuroptics T3.'],
 ['Jade','Quest Jade Shadows','Ascension em Brutus (Urano). Ordis vende por Vestigial Motes.'],
 ['Khora','Sanctuary Onslaught normal (rotação C)','Chassis rot A, Neuroptics rot B, Systems rot C.'],
 ['Koumei','Shrine Defense em Saya\'s Visions (Terra)','Mesmo lugar, ou Koumei\'s Shrine por Fate Pearls.'],
 ['Kullervo','Acrithis (Dormizone, Duviri)','Por Kullervo\'s Bane (Kullervo\'s Hold e Orowyrm).'],
 ['Lavos','Father (Necralisk, Entrati)','Tudo com o Father, por standing.'],
 ['Limbo',MK,'Quest The Limbo Theorem.'],
 ['Loki',MK,'Hyena Pack em Psamathe (Netuno).'],
 ['Mag',MK,'The Sergeant em Iliad (Fobos).'],
 ['Mesa',MK,'Mutalist Alad V (Eris): chave da quest Patient Zero.'],
 ['Mirage',MK,'Quest Hidden Messages.'],
 ['Narin','Cephalon Melica (Entropic Kuva)','Ou Zariman: BP em Exterminate/Mobile Defense; Neuroptics Void Cascade, Chassis Void Flood, Systems Void Armageddon.'],
 ['Nekros',MK,'Lephantis em Magnacidium (Deimos).'],
 ['Nezha','Pesquisa no Tenno Lab (dojo)','Tudo no Tenno Lab do dojo.'],
 ['Nidus','Quest The Glast Gambit','Infested Salvage em Oestrus (Eris), rotação C.'],
 ['Nokko','Bounties de Deepmines (Fortuna)','Mesmo lugar, ou Nightcap por Fergolyte.'],
 ['Nova',MK,'Raptors em Naamah (Europa).'],
 ['Nyx',MK,'Phorid: só aparece em invasão Infested.'],
 ['Oberon',MK,'Railjack: Neuroptics e Systems na Terra Proxima, Chassis em Saturno Proxima. Ou The Circuit.'],
 ['Octavia','Quest Octavia\'s Anthem','Neuroptics: Terrorem (Deimos) rot C. Chassis: puzzle de música (Lua). Systems: cache em Plato (Lua).'],
 ['Oraxia','Isleweaver (Duviri)','Mesmo lugar, ou Acrithis por Scuttler Husks.'],
 ['Protea','Quest The Deadlock Protocol','Granum Void (coroas dos Treasurers).'],
 ['Qorvex','Quest Whispers in the Walls','Bounties do Sanctum Anatomica. Bird 3 vende por standing.'],
 ['Revenant','Quest Mask of the Revenant','Bounties das Planícies de Eidolon.'],
 ['Rhino',MK,'Jackal em Fossa (Vênus).'],
 ['Saryn',MK,'Kela De Thaym em Merrow (Sedna): precisa de Judgement Points.'],
 ['Sevagoth','Quest Call of the Tempestarii','Void Storms (Railjack).'],
 ['Sirius & Orion','Quest Jade Shadows: Constellations','Scoria\'s Angel e Kuva Wytch (Urano Proxima). Hunhow vende por Talents.'],
 ['Styanax','Chipper (Kahl\'s Garrison)','Por Stock do Break Narmer semanal.'],
 ['Temple','Stage Defense em Solstice Square (Höllvania)','Mesmo lugar, ou Flare por Beating Heartstrings.'],
 ['Titania','Quest The Silver Grove','Tudo na quest.'],
 ['Trinity',MK,'Ambulas em Hades (Plutão).'],
 ['Uriel','Quest The Old Peace','Roathe\'s Oblivion (Infernium 21, Descendia), ou Roathe por Maphica.'],
 ['Valkyr',MK,'Alad V em Themisto (Júpiter).'],
 ['Vauban',MK,'Loja da Nightwave (25 creds cada peça).'],
 ['Volt','Pesquisa no Tenno Lab (dojo)','Tudo no Tenno Lab do dojo.'],
 ['Voruna','Conjunction Survival em Lua, rotação C','Tudo no mesmo lugar.'],
 ['Wisp','Ropalolyst (Júpiter)','Tudo no Ropalolyst.'],
 ['Wukong','Pesquisa no Tenno Lab (dojo)','Tudo no Tenno Lab do dojo.'],
 ['Xaku','Quest Heart of Deimos','Bounties do Cambion Drift (Deimos).'],
 ['Yareli','Quest The Waverider','Ventkids\' Bash Lab (dojo).'],
 ['Zephyr','Pesquisa no Tenno Lab (dojo)','Tudo no Tenno Lab do dojo.'],
];
const PRIMES='Ash Atlas Banshee Baruuk Caliban Chroma Citrine Ember Equinox Excalibur Frost Garuda Gara Gauss Grendel Gyre Harrow Hildryn Hydroid Inaros Ivara Khora Kullervo Lavos Limbo Loki Mag Mesa Mirage Nekros Nezha Nidus Nova Nyx Oberon Octavia Protea Revenant Rhino Saryn Sevagoth Styanax Titania Trinity Valkyr Vauban Volt Voruna Wisp Wukong Xaku Yareli Zephyr'.split(' ');
const UNVAULT=new Set(['Kullervo','Citrine','Styanax','Voruna','Gyre','Caliban','Yareli','Valkyr','Nyx']);
const FRAMES=[...BASE.map(([n,m,p])=>({n,k:'base',m,p})),...PRIMES.map(b=>{
 const n=b+' Prime';
 if(b==='Excalibur')return{n,k:'prime',v:'x',m:'Exclusivo dos Founders',p:'Não dá mais pra conseguir no jogo.'};
 if(UNVAULT.has(b))return{n,k:'prime',v:'on',m:'Relíquias nas Void Fissures',p:b==='Kullervo'?'Saiu com o Prime Access de dez/2026: relíquias novas nas fendas.':'Tá fora do cofre: abre as relíquias nas fendas ou compra peças com players.'};
 return{n,k:'prime',v:'off',m:'Varzia (Prime Resurgence) quando estiver na rotação',p:'Vaultado: compra relíquias com Aya/Regal Aya na Varzia, ou troca peças com players.'};
})].sort((a,b)=>a.n.localeCompare(b.n));
const ST=['Falta','Farmando','Tenho'];let fkind='all',fstat='all',fq='';
function renderFrames(){
 const FS=P.frames,cnt=k=>{const L=FRAMES.filter(f=>k==='all'||f.k===k);return[L.filter(f=>FS[f.n]===2).length,L.length]};
 $('#fstats').innerHTML=[[...cnt('all'),'no total'],[...cnt('base'),'normais'],[...cnt('prime'),'Primes']].map(([x,t,l])=>`<div><b>${x}/${t}</b><span>${l}</span><div class="bar"><i style="width:${t?Math.round(x/t*100):0}%"></i></div></div>`).join('');
 $('#fkind').innerHTML=[['all','Todos'],['base','Normais'],['prime','Primes']].map(([k,l])=>`<button class="pill ${fkind===k?'on':''}" data-fk="${k}">${l}</button>`).join('')+'<span style="width:12px"></span>'+[['all','Qualquer'],['0','Falta'],['1','Farmando'],['2','Tenho']].map(([k,l])=>`<button class="pill ${fstat===k?'on':''}" data-fs="${k}">${l}</button>`).join('');
 const s=fq.toLowerCase();
 const L=FRAMES.filter(f=>(fkind==='all'||f.k===fkind)&&(fstat==='all'||String(FS[f.n]||0)===fstat)&&(!s||(f.n+' '+f.m+' '+f.p).toLowerCase().includes(s)));
 $('#fgrid').innerHTML=L.map(f=>{const st=FS[f.n]||0;
  const vt=f.k==='prime'?(f.v==='on'?'<span class="vt on">Nas fendas</span>':f.v==='off'?'<span class="vt off">Vaultado</span>':'<span class="vt off">Founders</span>'):'';
  return `<div class="fc s${st}"><div><h3>${esc(f.n)}</h3><span class="k">${f.k==='prime'?'Prime':'Normal'}</span>${vt}</div>
   <button class="fst" data-fn="${esc(f.n)}" aria-label="Status de ${esc(f.n)}: ${ST[st]}">${ST[st]}</button>
   <div class="fsrc"><div><b>Blueprint:</b> ${esc(f.m)}</div><div><b>${f.k==='prime'?'Como pegar':'Peças'}:</b> ${esc(f.p)}</div></div></div>`}).join('')||'<p class="muted">Nenhum frame com esse filtro.</p>';
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.fn){const n=b.dataset.fn,v=((P.frames[n]||0)+1)%3;if(v)P.frames[n]=v;else delete P.frames[n];save();renderFrames()}
 if(b.dataset.fk){fkind=b.dataset.fk;renderFrames()}
 if(b.dataset.fs){fstat=b.dataset.fs;renderFrames()}
});
$('#fq').addEventListener('input',e=>{fq=e.target.value;renderFrames()});

// ================= cartões de reset (compartilhado entre diário e semanal) =================
function card(it,v,dn,o){
 let extra='';
 if(it.max){const c=v||0;extra=`<div class="cnt"><button type="button" data-a="dec" aria-label="Menos">−</button><b>${c}/${it.max}</b><button type="button" data-a="inc" aria-label="Mais">+</button><span class="pips">${Array.from({length:it.max},(_,i)=>`<i class="${i<c?'f':''}"></i>`).join('')}</span></div>`}
 if(it.subs){const a=Array.isArray(v)?v:[];extra=`<div class="subs">${it.subs.map(s=>`<button type="button" data-a="sub" data-s="${esc(s)}" class="${a.includes(s)?'f':''}" aria-pressed="${a.includes(s)}">${esc(s)}</button>`).join('')}</div>`}
 const mark=it.max?`${v||0}`:it.subs?`${(Array.isArray(v)?v:[]).length}`:(dn?'✓':'');
 return `<div class="wc${dn?' done':''}${o.hid?' hid':''}" data-id="${esc(it.id)}">
  <button class="ck" type="button" data-a="tog" aria-label="Marcar ${esc(it.n)}" aria-pressed="${dn}">${mark}</button>
  <h4>${esc(it.n)}</h4>${it.w?`<span class="where">${esc(it.w)}</span>`:''}${it.d?`<p>${esc(it.d)}</p>`:''}${o.off||''}${extra}${o.ed||''}</div>`;
}
const isDoneV=(it,v)=>it.max?(v||0)>=it.max:it.subs?Array.isArray(v)&&v.length>=it.subs.length:!!v;
function clickVal(it,a,v,s){
 if(a==='tog')return it.max?(isDoneV(it,v)?0:it.max):it.subs?(isDoneV(it,v)?[]:[...it.subs]):!v;
 if(a==='inc')return Math.min(it.max,(v||0)+1);
 if(a==='dec')return Math.max(0,(v||0)-1);
 if(a==='sub'){const arr=Array.isArray(v)?v:[];return arr.includes(s)?arr.filter(x=>x!==s):[...arr,s]}
 return v;
}
function cdTxt(ms,withDays){const d=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5),m=Math.floor(ms%36e5/6e4),s=Math.floor(ms%6e4/1e3);return (withDays?d+'d ':'')+`${pad(withDays?h:Math.floor(ms/36e5))}h ${pad(m)}m ${pad(s)}s`}

// ================= RESET SEMANAL =================
const WSECS=[
 {id:'mis',t:'Missões e atividades',items:[
  {id:'archon',n:'Caçada ao Arconte',w:'Navegação › Archon Hunt',d:'3 missões seguidas contra o Arconte da semana. Dá Archon Shard (chance de Tauforged).'},
  {id:'circ',n:'Circuit normal',w:'Duviri › The Circuit',d:'Peças dos Warframes da rotação da semana.'},
  {id:'circsp',n:'Circuit Steel Path',w:'Duviri › The Circuit (Steel Path)',d:'Adaptadores Incarnon Genesis da rotação semanal.'},
  {id:'netra',n:'Netracells',w:'Sanctum Anatomica › Tagfer',d:'Search Pulses da Cavia: 5 por semana.',max:5},
  {id:'eda',n:'Archimedea Profunda (Deep)',w:'Sanctum Anatomica',d:'1 por semana. Pede rank 5 na Cavia. Arcanes e recompensas da trilha.'},
  {id:'eta',n:'Archimedea Temporal',w:'Höllvania (1999) › The Hex',d:'1 por semana. Arcanes e Archon Shards Tauforged.'},
  {id:'desc',n:'The Descendia',w:'Höllvania',d:'Progresso, desafios e recompensas semanais.',subs:['Normal','Steel Path']},
  {id:'kahl',n:'Kahl\'s Garrison: Break Narmer',w:'Drifter Camp (Terra)',d:'Missão semanal do Kahl. Dá Stock pra trocar no Chipper.'},
  {id:'maroo',n:'Caça ao Ayatan da Maroo',w:'Maroo\'s Bazaar (Marte)',d:'Escultura Ayatan garantida uma vez por semana.'},
  {id:'clem',n:'Help Clem',w:'Alerta na Navegação',d:'Missão semanal do Clem com recompensa de recursos.'},
  {id:'eximus',n:'Oops! All Eximus!',w:'Fables & Frontiers',d:'Missão semanal só de inimigos Eximus.'},
  {id:'cal',n:'Calendário 1999',w:'Höllvania › Calendário',d:'Temporada nova toda semana: tarefas e recompensas.'},
  {id:'ice',n:'The Icebind: Cryobells',w:'The Icebind',d:'3 Cryobells nascem de novo toda semana.',max:3},
  {id:'clan',n:'Iniciativas semanais do clã',w:'Dojo',d:'Metas do clã (Ayatan, créditos, relíquias, Endo).'},
  {id:'helm',n:'Invigorations do Helminth',w:'Nave › Helminth',d:'Seleção nova de buffs pros seus Warframes.'},
 ]},
 {id:'nw',t:'Nightwave',items:[
  {id:'nwk',n:'Atos semanais',w:'Nightwave',d:'Semanais + permanentes da semana (os não feitos vão pra reserva).',max:5},
  {id:'nwe',n:'Atos semanais Elite',w:'Nightwave',d:'Os 2 desafios difíceis da semana.',max:2},
  {id:'nwc',n:'Cred Offerings',w:'Nightwave › Loja',d:'Loja renova: auras, augments de arma e cosméticos.'},
 ]},
 {id:'ven',t:'Vendedores',items:[
  {id:'pall',n:'Palladino',w:'Iron Wake (Terra)',d:'Riven semanal, Riven Cipher e Kuva.'},
  {id:'tesh',n:'Teshin: Steel Path Honors',w:'Relays › Teshin',d:'Item rotativo da semana + Veiled Riven Cipher.'},
  {id:'bird',n:'Bird 3: Archon Shard',w:'Sanctum Anatomica',d:'1 Archon Shard por 30.000 de standing da Cavia (rank 5).'},
  {id:'acri',n:'Acrithis',w:'Dormizone (Duviri)',d:'Catalyst, Reactor, Forma, Riven, adaptadores, Kuva.'},
  {id:'kaya',n:'Kaya: Arcane Enhancement',w:'Kaya',d:'Oferta semanal de aprimoramento de Arcane.'},
  {id:'cava',n:'Cavalero: Incarnon Market',w:'Höllvania',d:'Mercado de Incarnon renova toda semana.'},
  {id:'catu',n:'Catulast: Aya',w:'Catulast',d:'Oferta semanal de Aya.'},
  {id:'kuva',n:'Kuva semanal nos vendedores',w:'Vários',d:'Marque quem você já limpou:',subs:['Palladino','Yonta','Teshin','Acrithis','Flare','Nightcap','Zorba','Hunhow','Melica']},
 ]},
 {id:'meu',t:'Minhas coisas',items:[]}
];
function weekStart(t){const d=new Date(t);const diff=(d.getUTCDay()+6)%7;return Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()-diff)}
function roll(){const S=P.semana,w=weekStart(Date.now());if(S.week!==w){S.week=w;S.done={};return true}return false}
let wfilt='all';
const wAll=()=>{WSECS[3].items=P.semana.custom;return WSECS};
const wDone=it=>isDoneV(it,P.semana.done[it.id]);
function renderWeek(){
 roll();const S=P.semana,secs=wAll(),ed=$('#t-semanal').classList.contains('wedit');
 $('#wmain').innerHTML=secs.filter(s=>s.items.length||s.id!=='meu'||ed).map(s=>{
  const vis=s.items.filter(i=>!S.hid[i.id]),d=vis.filter(wDone).length,items=s.items.filter(i=>wfilt==='all'||!wDone(i));
  return `<section class="wsec"><h3 class="st">${esc(s.t)} <span>${d}/${vis.length}</span></h3><div class="wgrid">${items.map(i=>card(i,S.done[i.id],wDone(i),{hid:S.hid[i.id],ed:`<div class="ed"><button type="button" data-a="hide">${S.hid[i.id]?'Mostrar':'Esconder'}</button>${s.id==='meu'?'<button type="button" data-a="del">Apagar</button>':''}</div>`})).join('')||'<p class="muted">'+(s.id==='meu'?'Nada ainda: adicione lá embaixo.':'Tudo feito aqui, arrasou!')+'</p>'}</div></section>`}).join('');
 let tot=0,dn=0;secs.forEach(s=>s.items.forEach(i=>{if(!S.hid[i.id]){tot++;if(wDone(i))dn++}}));
 const p=tot?Math.round(dn/tot*100):0;$('#wpbar').style.width=p+'%';$('#wptxt').textContent=`${dn} de ${tot} feitos`;$('#wppct').textContent=p+'%';
}
const wfind=id=>{for(const s of wAll())for(const i of s.items)if(i.id===id)return i};
$('#wmain').addEventListener('click',e=>{
 const b=e.target.closest('button[data-a]');if(!b)return;const S=P.semana;
 const id=b.closest('.wc').dataset.id,it=wfind(id);if(!it)return;const a=b.dataset.a;
 if(a==='hide'){if(S.hid[id])delete S.hid[id];else S.hid[id]=true}
 else if(a==='del'){S.custom=S.custom.filter(c=>c.id!==id);delete S.done[id];delete S.hid[id]}
 else S.done[id]=clickVal(it,a,S.done[id],b.dataset.s);
 save();renderWeek();
});
const setW=f=>{wfilt=f;$('#wAll').classList.toggle('on',f==='all');$('#wTodo').classList.toggle('on',f==='todo');renderWeek()};
$('#wAll').onclick=()=>setW('all');$('#wTodo').onclick=()=>setW('todo');
$('#wEdit').onclick=()=>{const on=$('#t-semanal').classList.toggle('wedit');$('#wEdit').classList.toggle('on',on);$('#wEdit').textContent=on?'Pronto':'Editar lista';renderWeek()};
$('#wReset').onclick=()=>{const b=$('#wReset');if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Clique de novo pra zerar';return}b.dataset.sure='';b.textContent='Zerar semana agora';P.semana.done={};save();renderWeek()};
$('#wAdd').addEventListener('submit',e=>{e.preventDefault();const n=$('#aName').value.trim();if(!n)return;const m=parseInt($('#aMax').value,10);const it={id:'c'+uid(),n,d:$('#aNote').value.trim()};if(m>0)it.max=Math.min(99,m);P.semana.custom.push(it);save();e.target.reset();renderWeek()});

// ================= RESET DIÁRIO =================
function etOffsetH(t){try{const s=new Intl.DateTimeFormat('en-US',{timeZone:'America/Toronto',timeZoneName:'shortOffset'}).formatToParts(new Date(t)).find(p=>p.type==='timeZoneName').value;const m=s.match(/GMT([+-]\d+)/);return m?+m[1]:-5}catch(e){return -5}}
const offHour=t=>12-etOffsetH(t);
function periodStart(t,h){const d=new Date(t);let p=Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate(),h);if(p>t)p-=864e5;return p}
const itemPeriod=(it,t)=>periodStart(t,it.off?offHour(t):0);
function sortLocal(){const d=new Date(periodStart(Date.now(),offHour(Date.now())));return pad(d.getHours())+':'+pad(d.getMinutes())}
const DSECS=[
 {id:'dm',t:'Missões do dia',items:[
  {id:'sortie',n:'Sortie',w:'Navegação › Sortie',d:'3 missões em sequência, recompensa aleatória.',off:1},
  {id:'incur',n:'Incursões do Steel Path',w:'Navegação (modo Steel Path) › Alertas',d:'6 alertas por dia, dão Steel Essence.',max:6},
  {id:'synal',n:'Alertas de sindicato',w:'Navegação › Sindicatos',d:'Missões dos sindicatos da nave, com standing extra.',off:1},
  {id:'nwd',n:'Ato diário da Nightwave',w:'Nightwave',d:'1.000 de standing da Nightwave.'},
  {id:'sim',n:'Alvo diário do Simaris',w:'Relays › Cephalon Simaris',d:'Synthesis do alvo do dia.'},
  {id:'circ4',n:'Bônus diário do Circuit',w:'Duviri › The Circuit',d:'Progresso extra a partir do estágio 4.'},
  {id:'kdrive',n:'Corridas de K-Drive',w:'Ventkids (Fortuna)',d:'5 corridas por dia pro placar.',max:5},
  {id:'kim',n:'Conversas do KIM',w:'Höllvania › KIM',d:'Conversar e dar presente pros membros do Hex.'}
 ]},
 {id:'dl',t:'Limites diários',items:[
  {id:'trib',n:'Login diário (Daily Tribute)',w:'Ao entrar no jogo',d:'Recompensa de login do dia.'},
  {id:'stand',n:'Limite de standing',w:'Sindicatos',d:'Marque os que você já bateu o limite hoje:',subs:['Nave (6 sindicatos)','Ostron / Quills','Solaris / Vox','Entrati / Necraloid','Holdfasts','Cavia','The Hex','Simaris']},
  {id:'foco',n:'Limite diário de Foco',w:'Missões / Eidolons',d:'Afinidade convertida em Foco.'},
  {id:'argon',n:'Cristais de Argônio',w:'Inventário',d:'Metade decai no reset: use antes!'}
 ]},
 {id:'dv',t:'Vendedores do dia',items:[
  {id:'acrd',n:'Acrithis: Capturas e Arcanes',w:'Dormizone (Duviri)',d:'Oferta diária. Pede o Intrínseco Opportunity rank 9.'},
  {id:'marie',n:'Marie',w:'La Cathédrale',d:'Mods antigos e Arcanes Tektolyst do dia.'},
  {id:'grand',n:'Grandmother: Mend the Family',w:'Necralisk (Deimos)',d:'Loja diária da Grandmother.'},
  {id:'ticker',n:'Ticker: tripulação',w:'Fortuna',d:'Tripulantes do Railjack pra contratar.'},
  {id:'lyon',n:'Lyon: móveis',w:'La Cathédrale',d:'Ofertas diárias de decoração.'}
 ]},
 {id:'dmeu',t:'Minhas coisas',items:[]}
];
let dfilt='all';
const dAll=()=>{DSECS[3].items=P.dia.custom;return DSECS};
function dval(it){const r=P.dia.done[it.id];if(!r||typeof r!=='object'||r.p!==itemPeriod(it,Date.now()))return undefined;return r.v}
const dset=(it,v)=>{P.dia.done[it.id]={v,p:itemPeriod(it,Date.now())}};
const dDone=it=>isDoneV(it,dval(it));
function renderDay(){
 const secs=dAll();
 $('#dmain').innerHTML=secs.filter(s=>s.items.length||s.id!=='dmeu').map(s=>{
  const d=s.items.filter(dDone).length,items=s.items.filter(i=>dfilt==='all'||!dDone(i));
  return `<section class="wsec"><h3 class="st">${esc(s.t)} <span>${d}/${s.items.length}</span></h3><div class="wgrid">${items.map(i=>card(i,dval(i),dDone(i),{off:i.off?`<span class="where" style="color:var(--gold)">Vira às ${sortLocal()} (seu horário)</span>`:'',ed:s.id==='dmeu'?'<div class="ed sem"><button type="button" data-a="del">Apagar</button></div>':''})).join('')||'<p class="muted">Tudo feito aqui, arrasou!</p>'}</div></section>`}).join('');
 let tot=0,dn=0;secs.forEach(s=>s.items.forEach(i=>{tot++;if(dDone(i))dn++}));
 const p=tot?Math.round(dn/tot*100):0;$('#dpbar').style.width=p+'%';$('#dptxt').textContent=`${dn} de ${tot} feitos`;$('#dppct').textContent=p+'%';
}
const dfind=id=>{for(const s of dAll())for(const i of s.items)if(i.id===id)return i};
$('#dmain').addEventListener('click',e=>{
 const b=e.target.closest('button[data-a]');if(!b)return;
 const id=b.closest('.wc').dataset.id,it=dfind(id);if(!it)return;const a=b.dataset.a;
 if(a==='del'){P.dia.custom=P.dia.custom.filter(c=>c.id!==id);delete P.dia.done[id]}else dset(it,clickVal(it,a,dval(it),b.dataset.s));
 save();renderDay();
});
const setD=f=>{dfilt=f;$('#dAllB').classList.toggle('on',f==='all');$('#dTodo').classList.toggle('on',f==='todo');renderDay()};
$('#dAllB').onclick=()=>setD('all');$('#dTodo').onclick=()=>setD('todo');
$('#dReset').onclick=()=>{const b=$('#dReset');if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Clique de novo pra zerar';return}b.dataset.sure='';b.textContent='Zerar dia agora';P.dia.done={};save();renderDay()};
$('#dAdd').addEventListener('submit',e=>{e.preventDefault();const n=$('#dName').value.trim();if(!n)return;const m=parseInt($('#dMax').value,10);const it={id:'d'+uid(),n,d:$('#dNote').value.trim()};if(m>0)it.max=Math.min(99,m);P.dia.custom.push(it);save();e.target.reset();renderDay()});

// ================= relógios =================
let dkey='';
function tick(){
 const t=Date.now();
 if(roll())renderWeek();
 const wn=P.semana.week+7*864e5;$('#wcd').textContent=cdTxt(Math.max(0,wn-t),true);
 $('#wwhen').textContent='No seu horário: '+new Date(wn).toLocaleString('pt-BR',{weekday:'long',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
 const k=periodStart(t,0)+'|'+periodStart(t,offHour(t));if(k!==dkey){const first=!dkey;dkey=k;if(!first)renderDay()}
 const dn=periodStart(t,0)+864e5;$('#dcd').textContent=cdTxt(Math.max(0,dn-t),false);
 $('#dwhen').textContent='No seu horário: '+new Date(dn).toLocaleString('pt-BR',{weekday:'long',hour:'2-digit',minute:'2-digit'});
 $('#dsort').textContent='Sortie e alertas de sindicato viram às '+sortLocal()+' (seu horário)';
}
function renderAll(){renderArsenal();renderFrames();renderWeek();renderDay()}
renderAll();tick();setInterval(tick,1000);

// ================= conexão =================
(async()=>{
 const d=await window.claude?.use?.('db'),u=await window.claude?.use?.('user');
 if(!d){renderArsenal();return}
 db=d;owner=(await u?.isOwner?.())??false;myId=u?await u.id():null;
 db.collection('builds').onSnapshot(s=>{ALL=s.docs.map(x=>({id:x.id,...x.data()}));renderArsenal()},()=>renderArsenal());
 if(!myId){renderArsenal();return}
 db.doc('membros/'+myId).onSnapshot(s=>{myNick=s.exists?String(s.data().nick||''):''},()=>{});
 try{
  const s=await db.doc(docPath()).get();
  if(s.exists){const x=s.data();if((x.em||0)>(P.em||0)){P=JSON.parse(JSON.stringify(x));norm();try{localStorage.setItem(LK,JSON.stringify(P))}catch(e){}renderAll()}else if(P.em)flush()}
  else if(P.em)flush();
 }catch(e){}
})();
}
