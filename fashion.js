// Galeria de Fashionframe (versão GitHub + Firebase): cada foto fica diminuída dentro do banco, sem custo.
{
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toast=m=>{const t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(toast.h);toast.h=setTimeout(()=>t.style.display='none',3500)};
let fs=null,myId=null,owner=false,myNick='',live=false,ligado=false,LIM=24,unsub=null;
let FOTOS=[],LIKES=[],fsort='new',fmine=false,img=null,enviando=false;
const okImg=s=>/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(String(s||''));
const likeCount=id=>{let n=0;for(const l of LIKES)if(Array.isArray(l.ids)&&l.ids.includes(id))n++;return n};
const myLikes=()=>{const l=LIKES.find(x=>x.id===myId);return Array.isArray(l?.ids)?l.ids:[]};

function render(){
 $('#ffil').innerHTML=[['new','Mais recentes'],['top','Mais curtidas']].map(([k,l])=>`<button class="pill ${fsort===k?'on':''}" data-fsort="${k}">${l}</button>`).join('')+`<button class="pill ${fmine?'on':''}" data-fmine="1">Minhas fotos</button>`;
 $('#fNew').hidden=!myId;
 const av=$('#fAviso');av.hidden=!!myId||!live;av.textContent='Pra postar e curtir fotos, clique em “Entrar com Google” lá no topo. Ver as fotos é liberado pra todo mundo!';
 let L=FOTOS.filter(p=>okImg(p.img));
 if(fmine)L=L.filter(p=>p.autor===myId);
 L.forEach(p=>p._n=likeCount(p.id));
 L.sort(fsort==='top'?(a,b)=>b._n-a._n||(b.em||0)-(a.em||0):(a,b)=>(b.em||0)-(a.em||0));
 const ml=myLikes();
 let h=L.map(p=>{const eu=p.autor===myId,curti=ml.includes(p.id),id=esc(p.id);
  return `<figure class="fpost">
   <button class="fimg" data-fopen="${id}" aria-label="Ver foto maior"><img src="${p.img}" alt="${esc((p.frame||'Fashionframe')+' de '+(p.nick||'Tenno'))}" loading="lazy"></button>
   <figcaption><div class="fmeta"><b>${esc(p.frame||'Fashionframe')}</b><span class="by">por ${esc(p.nick||'Tenno')}${eu?' (você)':''}</span></div>
    ${p.legenda?`<p>${esc(p.legenda)}</p>`:''}
    <div class="fact"><button class="like${curti?' on':''}" data-flike="${id}" aria-pressed="${curti}" aria-label="Curtir">${curti?'❤️':'🤍'} ${p._n}</button>${eu||owner?`<button data-fdel="${id}" class="fdel">Apagar</button>`:''}</div>
   </figcaption></figure>`}).join('');
 if(!L.length)h=`<div class="empty">${live?(fmine?'Você ainda não postou nenhuma foto.':'Nenhuma foto ainda. Mostre seu Tenno mais estiloso! 💅'):'Carregando…'}</div>`;
 if(FOTOS.length>=LIM)h+='<div style="grid-column:1/-1;text-align:center"><button id="fMais">Carregar mais fotos</button></div>';
 $('#fgal').innerHTML=h;
}

function assinar(){
 if(!fs)return;if(unsub)unsub();
 unsub=fs.collection('fotos').orderBy('em','desc').limit(LIM).onSnapshot(s=>{live=true;FOTOS=s.docs.map(x=>({id:x.id,...x.data()}));render()},()=>{live=true;render()});
}
// Só baixa as fotos quando alguém abre a aba (economiza o limite grátis)
function talvezLigar(){if(!ligado&&fs&&location.hash==='#fashion'){ligado=true;assinar()}}
addEventListener('hashchange',talvezLigar);

function encolher(file,max,q){return new Promise((res,rej)=>{const u=URL.createObjectURL(file),im=new Image();
 im.onload=()=>{const s=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);res(c.toDataURL('image/jpeg',q))};
 im.onerror=()=>{URL.revokeObjectURL(u);rej()};im.src=u})}
async function caber(file){for(const [m,q] of [[960,.78],[820,.72],[700,.66],[560,.6],[440,.55]]){const d=await encolher(file,m,q);if(d.length<280000)return d}throw new Error('grande')}

$('#fFile').addEventListener('change',async e=>{
 const f=e.target.files[0];if(!f)return;
 if(!/^image\//.test(f.type))return toast('Escolha um arquivo de imagem (print).');
 try{img=await caber(f);$('#fPrev').innerHTML='';const im=new Image();im.src=img;im.alt='Prévia da foto';$('#fPrev').appendChild(im)}catch(err){img=null;toast('Não consegui usar essa imagem.')}
});
$('#fForm').addEventListener('submit',async e=>{
 e.preventDefault();if(enviando)return;if(!img)return toast('Escolha uma foto primeiro.');
 enviando=true;const b=$('#fSend');b.disabled=true;b.textContent='Enviando…';
 try{await fs.collection('fotos').add({autor:myId,nick:myNick,frame:$('#fFrame').value.trim().slice(0,60),legenda:$('#fLeg').value.trim().slice(0,300),img,em:Date.now()});
  $('#fdlg').classList.remove('open');toast('Foto postada, arrasou! 📸✨');if(!ligado){ligado=true;assinar()}}
 catch(err){toast('Não deu pra postar. Confira se você entrou com o Google.')}
 enviando=false;b.disabled=false;b.textContent='Postar foto';
});

document.addEventListener('click',async e=>{
 const t=e.target.closest('button');if(!t)return;
 if(t.id==='fNew'){if(!myNick){location.hash='perfil';return toast('Primeiro coloque seu nick no perfil 😉')}
  img=null;$('#fFile').value='';$('#fFrame').value='';$('#fLeg').value='';$('#fPrev').innerHTML='<span class="muted">Nenhuma foto escolhida</span>';$('#fdlg').classList.add('open')}
 if(t.id==='fCancel')$('#fdlg').classList.remove('open');
 if(t.id==='fMais'){LIM+=24;assinar()}
 if(t.dataset.fsort){fsort=t.dataset.fsort;render()}
 if(t.dataset.fmine){fmine=!fmine;render()}
 if(t.dataset.fopen){const p=FOTOS.find(x=>x.id===t.dataset.fopen);if(!p||!okImg(p.img))return;
  $('#fBig').innerHTML='';const im=new Image();im.src=p.img;im.alt=(p.frame||'Fashionframe');$('#fBig').appendChild(im);
  $('#fBigCap').textContent=(p.frame||'Fashionframe')+' · por '+(p.nick||'Tenno')+(p.legenda?' · '+p.legenda:'');$('#flb').classList.add('open')}
 if(t.id==='fBigX')$('#flb').classList.remove('open');
 if(t.dataset.flike){if(!myId)return toast('Entre com o Google pra curtir.');
  const ids=new Set(myLikes()),k=t.dataset.flike;ids.has(k)?ids.delete(k):ids.add(k);
  try{await fs.doc('curtidas/'+myId).set({ids:[...ids],em:Date.now()})}catch(err){toast('Não deu pra curtir.')}}
 if(t.dataset.fdel){if(t.dataset.sure!=='1'){t.dataset.sure='1';t.textContent='Clique de novo';return}
  try{await fs.doc('fotos/'+t.dataset.fdel).delete();toast('Foto apagada')}catch(err){toast('Não deu pra apagar.')}}
});
for(const id of ['fdlg','flb'])$('#'+id).addEventListener('click',e=>{if(e.target.id===id)$('#'+id).classList.remove('open')});
render();

(async()=>{
 const c=await window.claude?.use?.('firebase'),u=await window.claude?.use?.('user');
 if(!c){live=true;render();return}
 fs=c.fs;myId=c.u?c.u.uid:null;owner=(await u?.isOwner?.())??false;
 fs.collection('curtidas').onSnapshot(s=>{LIKES=s.docs.map(x=>({id:x.id,...x.data()}));render()},()=>{});
 if(myId)fs.doc('membros/'+myId).onSnapshot(s=>{myNick=s.exists?String(s.data().nick||''):''},()=>{});
 talvezLigar();render();
})();
}
