// Comptes (pseudo + mot de passe) et progression : défis et combattants débloqués.
// Le mot de passe n'est jamais gardé : seulement une empreinte lente à calculer (PBKDF2) et son sel, pour vérifier la prochaine connexion.
// Tout est gardé dans ce navigateur et, pour un visiteur connecté à Claude, dans son espace privé, que même le propriétaire du jeu ne peut pas lire :
// le compte se retrouve donc sur un autre appareil avec le même compte Claude.
import {enVente} from './sorties.js';
import {aSauver} from './sauvegarde.js';
import {propre,moi} from './social.js';
import {BANNIERES,TITRES,objet,acquis} from './cartes.js';
import {garderAcquis,PEAUX,gagnee,niveau,peau,cout,jour} from './peaux.js';
import {EMOTES,gagneE} from './emotes.js';
const LOCAL='jutsu-zen-comptes',SESSION='jutsu-zen-session',INVITE='_invite',TOURS=210000;
export const BASE=['nyra','rok','aldric'];
const somme=(t)=>p=>p.v[t]||0;
// un défi par combattant à débloquer, du plus simple au plus fort : niv = niveau à atteindre, n = objectif, f = où on en est
export const DEFIS=[
  {id:'flora',niv:3,t:'Touche 30 fois avec un objet jeté',n:30,f:somme('objets')},
  {id:'seraphine',niv:5,t:'Fais 50 éliminations',n:50,f:somme('ejections')},
  {id:'zia',niv:8,t:'Gagne 8 combats à Kurogane',n:8,f:p=>p.lieux.usa||0},
  {id:'morgane',niv:11,t:'Gagne 30 combats',n:30,f:somme('victoires')},
  {id:'nox',niv:14,t:'Lance 200 jutsus',n:200,f:somme('jutsus')},
  {id:'yuki',niv:17,t:'Gagne 15 combats sans perdre une vie, en Normal ou plus',n:15,f:somme('parfait')},
  {id:'kuro',niv:22,t:'Gagne 6 combats dans chacune des 6 arènes',n:36,f:p=>['japon','australie','france','usa','citadelle','neige'].reduce((s,l)=>s+Math.min(6,p.lieux[l]||0),0)}];
const monNiveau=()=>niveau(C.prog.v.xp||0).n;
const neuve=()=>({v:{},lieux:{},ouverts:[],achats:{},q:{},ex:{}});
const NOMBRES=['combats','victoires','ejections','degats','jutsus','objets','arcade','parfait','vsolo','varcade','vligne','vdeux','xp','ryo','jour','pzmax','pts','kos','combos','parfaites','ulti','chaos','ligne','gvic','gdef','mig419'],LIEUX=['japon','australie','france','usa','citadelle','neige'];
// relit une progression venue d'ailleurs sans jamais lui faire confiance
export const lireProg=o=>{const p=neuve(),q=v=>Number.isFinite(v)?Math.max(0,Math.min(1e7,Math.round(v))):0;for(const k of NOMBRES)if(q(o?.v?.[k]))p.v[k]=q(o.v[k]);for(const k of LIEUX)if(q(o?.lieux?.[k]))p.lieux[k]=q(o.lieux[k]);p.ouverts=DEFIS.map(d=>d.id).filter(i=>Array.isArray(o?.ouverts)&&o.ouverts.includes(i));if(o?.achats&&typeof o.achats==='object')for(const k of Object.keys(o.achats).slice(0,400))if((peau(k)?.t||(peau(k)||objet(k))?.prix)&&q(o.achats[k]))p.achats[k]=q(o.achats[k]);
  for(const z of ['j','s']){const a=o?.q?.[z];if(a&&Number.isInteger(a.n)){const b={};for(const k of NOMBRES)if(q(a.b?.[k]))b[k]=q(a.b[k]);p.q[z]={n:a.n,b,r:(Array.isArray(a.r)?a.r:[]).filter(x=>typeof x==='string'&&x.length<16).slice(0,8)}}}if(o?.ex&&typeof o.ex==='object')for(const k of Object.keys(o.ex).slice(0,20))if(/^[a-z]{2,12}$/.test(k))p.ex[k]=Math.min(4,q(o.ex[k]));return p};
export const unir=(a,b)=>{const p=lireProg(a),q=lireProg(b);for(const k of NOMBRES)p.v[k]=Math.max(p.v[k]||0,q.v[k]||0);for(const k of LIEUX)p.lieux[k]=Math.max(p.lieux[k]||0,q.lieux[k]||0);p.ouverts=[...new Set([...p.ouverts,...q.ouverts])];for(const k in q.achats)p.achats[k]=Math.max(p.achats[k]||0,q.achats[k]);for(const z of ['j','s']){const a=p.q[z],b=q.q[z];if(b&&(!a||b.n>a.n))p.q[z]=b;else if(a&&b&&a.n===b.n)a.r=[...new Set([...a.r,...b.r])]}for(const k in q.ex)p.ex[k]=Math.max(p.ex[k]||0,q.ex[k]);return p};
const lire=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},ecrire=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
const comptes=()=>{const o=lire(LOCAL,{});return o&&typeof o==='object'&&!Array.isArray(o)?o:{}};

export const C={cle:'',pseudo:'',invite:false,prog:neuve(),nuage:'attente'}; // nuage : attente, oui, non
let prevenir=()=>{},base=null,uid='';export const surCompte=f=>{prevenir=f};

// ---------- empreinte du mot de passe ----------
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))),deB64=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
async function empreinte(mdp,sel){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(mdp.normalize('NFKC')),'PBKDF2',false,['deriveBits']);return b64(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:deB64(sel),iterations:TOURS},k,256))}
async function cleDe(pseudo){const h=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('jutsu-zen:'+pseudo.toLowerCase())));return'c'+[...h.slice(0,12)].map(v=>v.toString(16).padStart(2,'0')).join('')}
const pareil=(a,b)=>{let d=a.length^b.length;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i%Math.max(1,b.length));return!d};

// ---------- espace privé du visiteur ----------
const borne=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r(null),ms))]);
export const pretNuage=(async()=>{try{const u=window.claude?.use;if(!u){C.nuage='non';return false}const [d,qui]=await Promise.all([borne(claude.use('db').catch(()=>null),20000),borne(claude.use('user').catch(()=>null),20000)]);uid=await borne(Promise.resolve(qui?.id?.()).catch(()=>null),6000);base=uid&&d||null}catch(e){base=null}C.nuage=base?'oui':'non';prevenir();return!!base})();
const doc=cle=>base.doc(`data/users/${uid}/${cle}`);
async function lointain(cle){if(!base)return null;try{const s=await borne(doc(cle).get(),8000);return s?.exists?s.data():null}catch(e){return null}}
let enCours=false,encore=false;
async function monter(){if(!base||C.invite||!C.cle)return;if(enCours){encore=true;return}enCours=true;const cle=C.cle,c=comptes()[cle];try{if(c)await doc(cle).set({pseudo:c.pseudo,sel:c.sel,preuve:c.preuve,prog:c.prog,t:c.t||0})}catch(e){}enCours=false;if(encore){encore=false;monter()}}
function garder(){const T=comptes(),k=C.invite?INVITE:C.cle;if(!k)return;T[k]={...(T[k]||{}),prog:C.prog,t:Date.now()};ecrire(LOCAL,T);clearTimeout(garder.t);garder.t=setTimeout(monter,1200);aSauver()}

// ---------- connexion ----------
function ouvrirSession(cle,c){Object.assign(C,{cle,pseudo:c.pseudo||'',invite:cle===INVITE,prog:lireProg(c.prog)});garderAcquis(C.prog);ecrire(SESSION,cle);if(!C.prog.v.ryo)C.prog.v.ryo=100+Math.min(500,25*(C.prog.v.combats||0));verifier();prevenir()}
export const valable=(pseudo,mdp)=>propre(pseudo).length<3?'Ton pseudo doit faire au moins 3 caractères.':mdp.length<6?'Ton mot de passe doit faire au moins 6 caractères.':'';
export async function creer(pseudo,mdp){pseudo=propre(pseudo);const pb=valable(pseudo,mdp);if(pb)return pb;const cle=await cleDe(pseudo);if(comptes()[cle])return'Ce pseudo a déjà un compte ici. Connecte-toi, ou choisis-en un autre.';await borne(pretNuage,9000);if(await lointain(cle))return'Ce pseudo a déjà un compte. Connecte-toi, ou choisis-en un autre.';
  const sel=b64(crypto.getRandomValues(new Uint8Array(16))),preuve=await empreinte(mdp,sel),T=comptes(),avant=T[INVITE]?.prog;T[cle]={pseudo,sel,preuve,prog:avant?lireProg(avant):neuve(),t:Date.now()};delete T[INVITE];if(!ecrire(LOCAL,T)&&!base)return'Ton navigateur refuse de garder des données : joue en invité.';ouvrirSession(cle,T[cle]);monter();return''}
let rates=0,attendre=0;
export async function connecter(pseudo,mdp){pseudo=propre(pseudo);if(Date.now()<attendre)return`Trop d’essais. Réessaie dans ${Math.ceil((attendre-Date.now())/1000)} secondes.`;if(!pseudo||!mdp)return'Écris ton pseudo et ton mot de passe.';const cle=await cleDe(pseudo),T=comptes(),ici=T[cle];await borne(pretNuage,9000);const loin=await lointain(cle),c=ici?.preuve?ici:loin;
  if(!c?.preuve||!c.sel)return C.nuage==='oui'?'Aucun compte à ce nom pour toi. Vérifie le pseudo, ou crée un compte.':'Aucun compte à ce nom sur cet appareil.';
  if(!pareil(await empreinte(mdp,String(c.sel)),String(c.preuve))){if(++rates>=5){rates=0;attendre=Date.now()+30000}return'Mot de passe incorrect.'}rates=0;
  T[cle]={pseudo:propre(c.pseudo)||pseudo,sel:c.sel,preuve:c.preuve,prog:unir(ici?.prog,loin?.prog),t:Date.now()};ecrire(LOCAL,T);ouvrirSession(cle,T[cle]);monter();return''}
export function inviter(){const T=comptes();T[INVITE]=T[INVITE]||{prog:neuve()};ecrire(LOCAL,T);ouvrirSession(INVITE,T[INVITE])}
export function sortir(){garder();try{localStorage.removeItem(SESSION)}catch(e){}Object.assign(C,{cle:'',pseudo:'',invite:false,prog:neuve()});prevenir()}
// au démarrage : on reprend la dernière session ouverte dans ce navigateur
export function reprendre(){const k=lire(SESSION,''),c=typeof k==='string'&&k&&comptes()[k];if(!c)return false;ouvrirSession(k,c);if(!C.invite)pretNuage.then(async ok=>{if(!ok||C.cle!==k)return;const l=await lointain(k);if(C.cle!==k)return;if(l)C.prog=unir(C.prog,l.prog);verifier();garder();prevenir()});return true}

// ---------- progression ----------
export const ouvert=id=>BASE.includes(id)||!!C.prog.achats['c.'+id]||C.prog.ouverts.includes(id);
export const defi=id=>{const d=DEFIS.find(d=>d.id===id);return d&&{...d,fait:Math.min(d.n,d.f(C.prog)),moiNiv:monNiveau()}};
function verifier(){const N=[];C.prog.v.pzmax=Math.max(C.prog.v.pzmax||0,moi.pz||0);for(const d of DEFIS)if(!C.prog.ouverts.includes(d.id)&&d.f(C.prog)>=d.n&&monNiveau()>=d.niv){C.prog.ouverts.push(d.id);N.push(d.id)}return N}
// ---------- ryō : gagnés en combat, dépensés à la boutique ----------
// On garde le total gagné et la liste des achats avec leur prix : deux appareils se rejoignent sans rien perdre.
export const solde=()=>Math.max(0,(C.prog.v.ryo||0)-Object.values(C.prog.achats).reduce((s,p)=>s+p,0));
export const surVente=id=>{const p=peau(id)||objet(id);return!p?.sortie||enVente(jour()).some(s=>s.sortie===p.sortie)};
export function acheter(id){const p=peau(id)||objet(id);if(!surVente(id))return'finie';if(!p?.prix||C.prog.achats[id])return'deja';const c=cout(p);if(solde()<c)return'manque';C.prog.achats[id]=c;garder();prevenir();return'ok'}
export const crediter=(ryo,xp)=>{const v=C.prog.v;v.ryo=(v.ryo||0)+ryo;v.xp=(v.xp||0)+xp;const N=verifier();garder();prevenir();return N};export const noterProg=()=>garder();
// fin d'un combat qui compte (contre l'ordinateur ou en ligne) : renvoie les combattants tout juste débloqués
export function compter({gagne,lieu,ejections,degats,jutsus,objets,parfait,mode,deux,combos=0,parfaites=0,ulti=0,genre='',pts=0}){C.quetes?.();const p=C.prog,v=p.v,a=(k,n)=>{if(n>0)v[k]=(v[k]||0)+Math.round(n)},avant=PEAUX.filter(q=>q.id&&!gagnee(q.id,p)),avE=EMOTES.filter(q=>!gagneE(q.id,p)),avC=[...BANNIERES,...TITRES].filter(q=>!acquis(q,p)),xp=Math.round(30+(gagne?50:0)+8*ejections+degats/10+(mode==='ligne'?20:0)),x0=v.xp||0;
  // ryō : participer, gagner, éliminer ; en ligne davantage, et une prime à la première victoire du jour
  const prime=gagne&&(v.jour||0)<jour()?65:0,ryo=Math.round((20+(gagne?30:0)+5*Math.min(12,ejections)+(mode==='ligne'?20:0))/1.5)+prime;if(prime)v.jour=jour();a('ryo',ryo);
  a('combos',combos);a('parfaites',parfaites);a('ulti',ulti);a('pts',pts);if(pts){a('kos',ejections);if(!/^classe|^deuxc/.test(genre))a(gagne?'gvic':'gdef',1)}if(/chaos/.test(genre))a('chaos',1);if(genre)a('ligne',1);a('combats',1);a('xp',xp);a('ejections',ejections);a('degats',degats);a('jutsus',jutsus);a('objets',objets);if(gagne){a('victoires',1);a(mode==='ligne'?'vligne':'vsolo',1);if(deux)a('vdeux',1);p.lieux[lieu]=(p.lieux[lieu]||0)+1;if(parfait)a('parfait',1)}
  const N=[...verifier(),...avant.filter(q=>gagnee(q.id,p)).map(q=>'peau:'+q.id),...avE.filter(q=>gagneE(q.id,p)).map(q=>'emote:'+q.id),...avC.filter(q=>acquis(q,p)).map(q=>q.cle)];garder();prevenir();return{N,xp,x0,ryo,prime}}

// la sauvegarde du compte Dojo arrive : on la prend, sans perdre ce qui vient d'être gagné ici
export function adopter(p){const avant=JSON.stringify(C.prog);C.prog=lireProg(p);verifier();if(JSON.stringify(C.prog)===avant)return;const T=comptes(),k=C.invite?INVITE:C.cle;if(k){T[k]={...(T[k]||{}),prog:C.prog,t:Date.now()};ecrire(LOCAL,T)}prevenir()}
