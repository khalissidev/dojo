// La progression suit le compte Dojo : PC, Mac et téléphone partagent la même sauvegarde en ligne.
// Seuls ceux qui connaissent l'identifiant privé du compte y ont accès ; c'est le serveur qui vérifie.
const essai=location.hostname==='127.0.0.1'&&localStorage.getItem('jz-essai-base'),BASE=(essai||'https://firestore.googleapis.com/v1/projects/dojo-b82e1')+'/databases/(default)/documents/',CLE='?key=AIzaSyBG_VroOXI3PgM7ZpGoFxrQ1WfgA435ZGA';
const ETAT='jutsu-zen-synchro',cleP=t=>String(t??'').normalize('NFKC').replace(/[^\p{L}\p{N} _.\-']/gu,'').replace(/\s+/g,' ').trim().slice(0,14).normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'').normalize('NFC');
const lis=()=>{try{const o=JSON.parse(localStorage.getItem(ETAT));return o&&typeof o==='object'?o:{}}catch(e){return{}}},pose=o=>{try{localStorage.setItem(ETAT,JSON.stringify(o))}catch(e){}},pareil=(a,b)=>JSON.stringify(a)===JSON.stringify(b),n0=v=>Number.isFinite(v)?v:0;
const PLUS=['jour','pzmax','mig419']; // ces nombres-là ne s'additionnent pas : on garde le plus grand
// base : ce que cet appareil et le serveur avaient en commun ; loin : le serveur ; ici : cet appareil
export function fusion(base,loin,ici,{unir,lireProg}){
  if(!loin)return ici;const p=unir(loin.prog,ici.prog),L=lireProg(loin.prog),I=lireProg(ici.prog),B=base&&lireProg(base.prog);
  if(B){for(const k in p.v)if(!PLUS.includes(k))p.v[k]=n0(L.v[k])+Math.max(0,n0(I.v[k])-n0(B.v[k]));for(const k in p.lieux)p.lieux[k]=n0(L.lieux[k])+Math.max(0,n0(I.lieux[k])-n0(B.lieux[k]))}
  // défis du jour et de la semaine : le point de départ ne recule jamais, sinon ils se rempliraient tout seuls
  for(const z of ['j','s']){const q=p.q[z],a=L.q[z],b=I.q[z];if(q&&a&&b&&a.n===b.n){const d={};for(const k of new Set([...Object.keys(a.b),...Object.keys(b.b)]))d[k]=Math.min(n0(p.v[k]),Math.max(n0(a.b[k]),n0(b.b[k])));q.b=d}}
  const rl=loin.rang||{},ri=ici.rang,rb=base?.rang,joue=r=>n0(r?.v)+n0(r?.d);let rang;
  if(rb){const e=k=>n0(ri[k])-n0(rb[k]);rang={elo:n0(rl.elo)+e('elo'),pz:Math.max(0,n0(rl.pz)+e('pz')),v:n0(rl.v)+Math.max(0,e('v')),d:n0(rl.d)+Math.max(0,e('d')),serie:joue(ri)>joue(rb)?ri.serie:rl.serie,der:joue(ri)>joue(rb)?ri.der:rl.der}}else rang=joue(ri)>joue(rl)?{...ri}:{...rl};
  // la tenue : celle qui vient d'être changée
  return{prog:p,rang,eq:base&&!pareil(base.eq,ici.eq)?ici.eq:loin.eq||ici.eq}}
let X=null,minuteur=0,encours=null,encore=false,adresse='';export const synchro={etat:''}; // etat : '', ok, coupe, refuse
export function installerSauvegarde(x){X=x;if(!x.dojo?.id0||!x.dojo.pseudo)return;synchroniser();document.addEventListener('visibilitychange',()=>{synchroniser()});addEventListener('online',()=>synchroniser());setInterval(()=>{if(!document.hidden)synchroniser()},18e4)}
export const aSauver=()=>{if(!X?.dojo?.id0)return;clearTimeout(minuteur);minuteur=setTimeout(synchroniser,2500)};
export function synchroniser(){if(!X?.dojo?.id0||!X.dojo.pseudo)return Promise.resolve();clearTimeout(minuteur);if(encours){encore=true;return encours}return encours=faire().catch(()=>{synchro.etat='coupe'}).finally(()=>{encours=null;X.dit();if(encore){encore=false;aSauver()}})}
async function ou(){if(adresse)return adresse;const r=await fetch(BASE+'pseudos/'+encodeURIComponent(cleP(X.dojo.pseudo))+CLE);if(!r.ok)throw 0;const u=(await r.json()).fields?.uid?.stringValue;if(!/^[A-Za-z0-9]{6,128}$/.test(u||''))throw 0;return adresse=u+'_'+X.dojo.id0}
const net=o=>JSON.parse(JSON.stringify(o));
async function faire(){const s=await ou();
  for(let i=0;i<4;i++){const r=await fetch(BASE+'sauvegardes/'+s+CLE,{cache:'no-store'});if(r.status===403){synchro.etat='refuse';return}if(!r.ok&&r.status!==404)throw 0;
    const doc=r.ok?await r.json():null;let loin=null;if(doc)try{loin=JSON.parse(doc.fields.p.stringValue)}catch(e){}
    let E=lis();if(E.s!==s)E={s};
    // un envoi dont la réponse s'est perdue : s'il est arrivé, il compte comme commun, sinon on l'oublie
    if(E.vol){if(loin?.w?.includes(E.vol.w)){X.met(fusion(E.vol.ici,E.vol.tout,net(X.lit()),X));E.base=E.vol.tout}delete E.vol;pose(E)}
    const ici=net(X.lit()),tout=net(fusion(E.base,loin,ici,X)),coeur=o=>o&&{prog:X.lireProg(o.prog),rang:o.rang,eq:o.eq};
    if(loin&&pareil(net(coeur(loin)),net(coeur(tout)))){X.met(tout);E.base=tout;pose(E);synchro.etat='ok';return}
    const w=Math.random().toString(36).slice(2,10);E.vol={w,ici,tout};pose(E);
    const q=await fetch(BASE.slice(0,-1)+':commit'+CLE,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({writes:[{update:{name:BASE.slice(BASE.indexOf('projects/'))+'sauvegardes/'+s,fields:{p:{stringValue:JSON.stringify({...tout,w:[w,...(loin?.w||[])].slice(0,8)})},maj:{integerValue:String(Date.now())}}},currentDocument:doc?{updateTime:doc.updateTime}:{exists:false}}]})});
    if(q.ok){X.met(fusion(ici,tout,net(X.lit()),X));E.base=tout;delete E.vol;pose(E);synchro.etat='ok';return}
    if(q.status===403){delete E.vol;pose(E);synchro.etat='refuse';return}
    if(![400,404,409,412,429].includes(q.status))throw 0;delete E.vol;pose(E);await new Promise(r=>setTimeout(r,150+Math.random()*500))} // un autre appareil vient d'écrire : on relit et on recommence
  synchro.etat='coupe'}
