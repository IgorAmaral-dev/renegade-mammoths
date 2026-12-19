// Ponte: faz o painel usar o Firebase (login Google + banco de dados) no lugar do banco do Claude.
(function(){
 const cfg=window.FIREBASE_CONFIG||{},DONO=String(window.DONO_EMAIL||'').toLowerCase().trim();
 const configurado=!!(window.firebase&&cfg.apiKey&&!String(cfg.apiKey).startsWith('COLE'));
 let ctx=null;
 const pronto=new Promise(res=>{
  if(!configurado){console.warn('Firebase ainda não configurado: veja o LEIA-ME.');res(null);return}
  try{
   firebase.initializeApp(cfg);
   const auth=firebase.auth(),fs=firebase.firestore();
   let feito=false;
   auth.onAuthStateChanged(u=>{if(feito)return;feito=true;ctx={auth,fs,u};res(ctx);barra()});
  }catch(e){console.error(e);res(null)}
 });
 const ehDono=u=>!!u&&u.emailVerified!==false&&String(u.email||'').toLowerCase()===DONO;
 window.claude={use:async nome=>{
  const c=await pronto;if(!c)return null;
  if(nome==='db')return{collection:p=>c.fs.collection(p),doc:p=>c.fs.doc(p)};
  if(nome==='user')return{isOwner:async()=>ehDono(c.u),id:async()=>c.u?c.u.uid:null,canEdit:async()=>ehDono(c.u)};
  if(nome==='firebase')return c;
  return null;
 }};

 // ---------- barra de login no topo ----------
 function barra(){
  const lugar=document.querySelector('header .top');if(!lugar)return;
  let el=document.getElementById('loginbar');
  if(!el){el=document.createElement('div');el.id='loginbar';el.style.cssText='display:flex;gap:8px;align-items:center;flex-wrap:wrap';lugar.appendChild(el)}
  el.textContent='';
  if(!configurado){const s=document.createElement('span');s.className='muted small';s.textContent='Firebase não configurado (veja o LEIA-ME)';el.appendChild(s);return}
  const u=ctx&&ctx.u;
  if(u){
   const s=document.createElement('span');s.className='muted small';s.textContent='Olá, '+(u.displayName||u.email||'Tenno');
   const b=document.createElement('button');b.textContent='Sair';b.onclick=()=>ctx.auth.signOut().then(()=>location.reload());
   el.append(s,b);
  }else{
   const b=document.createElement('button');b.className='btn';b.textContent='Entrar com Google';
   b.onclick=async()=>{try{await ctx.auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());location.reload()}catch(e){alert('Não deu pra entrar: '+(e&&e.message||e))}};
   el.appendChild(b);
  }
 }
 document.addEventListener('DOMContentLoaded',()=>{if(!configurado)barra()});
})();
