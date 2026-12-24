// En ligne : profil, amis, groupes, défis et file classée. S'appuie sur ce que la page peut partager entre ses visiteurs connectés.
// Tout passe par l'état que chacun montre aux autres (« présence ») : rien n'est perdu si un message saute.
import {aSauver} from './sauvegarde.js';
import {Duel} from './reseau.js';
import {CHARS} from './fiches.js';
import {ARENES} from './arenes.js';
import {calcul,rang} from './rangs.js';
import {banniere,titre} from './cartes.js';
const KM=CHARS.length-1;
const CLE='jutsu-zen-ligne',ALPHA='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const hacher=t=>{let h=2166136261;for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619);h^=h>>>13;h=Math.imul(h,1540483477);return(h^h>>>15)>>>0};
const codeDe=id=>{let a=hacher('a'+id),b=hacher('b'+id),s='';for(let i=0;i<3;i++){s+=ALPHA[a%32];a=a/32|0}for(let i=0;i<3;i++){s+=ALPHA[b%32];b=b/32|0}return s};
const auHasard=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>ALPHA[v%32]).join('');
export const propre=t=>String(t??'').normalize('NFKC').replace(/[^\p{L}\p{N} _.\-']/gu,'').replace(/\s+/g,' ').trim().slice(0,14);
const entier=(v,a,b,d)=>Number.isFinite(v)?Math.max(a,Math.min(b,Math.round(v))):d;
export const moi={id:'',code:'',pseudo:'',elo:1000,pz:0,serie:0,v:0,d:0,w:0,ws:0,wa:0,wl:0,pt:0,ko:0,gv:0,gd:0,perso:0,amis:{},ignores:[]}; // amis : code -> {n, e, k}
// files d'attente : classé 1c1, classé 2c2, non classé 1c1, non classé 2c2. Salles d'un groupe : ce que le chef a ouvert.
// RV : version des règles. Deux jeux de versions différentes calculeraient deux combats différents : ils ne se voient pas.
// ce que fait un joueur, en toutes lettres
const MODES={classe:'Classé 1 contre 1',deuxc:'Classé 2 contre 2',duel:'Non classé 1 contre 1',deux:'Non classé 2 contre 2',chaos:'Chaos 1 contre 1',chaos2:'Chaos 2 contre 2',ami2:'un duel entre amis',ami4:'un 2 contre 2 entre amis',amichaos2:'Chaos entre amis',amichaos4:'Chaos entre amis',robots:'Non classé contre des robots',robotschaos:'Chaos contre des robots',entr:'Entraînement'};
export const statut=p=>p.etat==='absent'?'Hors ligne':p.etat==='combat'?p.jeu?`En combat : ${MODES[p.jeu]}`:'En combat':p.etat==='file'?`Cherche un match : ${MODES[p.q]||''}`:p.jeu==='entr'?'À l’entraînement':p.etat?'Disponible':'';
const RV=10,FILES=['classe','deuxc','duel','deux','chaos','chaos2'],SALLES=['duel','deux','libre2','classe2','chaos','chaos2'],enEquipe=q=>q==='deux'||q==='deuxc'||q==='chaos2',aDeux=q=>q==='duel'||q==='chaos';
export const S={etat:'arret',raison:'',gens:[],groupe:null,file:0,quoi:'classe',envoi:null,recu:null,annuaire:{},duel:null,partage:false,notifs:[],place:0,conv:{},nonlus:{}};
let salon=null,db=null,prevenir=()=>{},peer='',maj=0,minuteur=0;
const lire=()=>{try{return JSON.parse(localStorage.getItem(CLE)||'{}')}catch(e){return{}}};
// Lancé depuis Dojo : le pseudo, le code ami et les amis sont partagés avec le launcher (window.DOJO, lu avant le jeu)
const DJ=window.DOJO&&typeof window.DOJO==='object'?window.DOJO:null;let djEnvoi=0,djVu='';
function partager(){if(!DJ||djEnvoi)return;djEnvoi=setTimeout(()=>{djEnvoi=0;const c=S.carte?.()||{},b=titre(c.ti),R=rang(moi.pz),o={id0:moi.id0,code:moi.code,pseudo:moi.pseudo,amis:moi.amis,ignores:moi.ignores,jeu:'jutsu-zen',banniere:`ban-${banniere(c.ba).id}.webp`,titre:b.nom,titreR:b.r,rang:R.titre,rangC:R.c,pz:moi.pz,...S.resume?.()},h=JSON.stringify(o);if(h===djVu)return;djVu=h;if(window.JZ_WEB){try{localStorage.setItem('dojo-web',JSON.stringify({...DJ,...o,t:Date.now(),salle:null}))}catch(e){}return}fetch('dojo-profil',{method:'POST',body:JSON.stringify({...o,t:Date.now()})}).catch(()=>{})},400)}
const garder=()=>{partager();aSauver();try{localStorage.setItem(CLE,JSON.stringify({t:Date.now(),id0:moi.id0,pseudo:moi.pseudo,elo:moi.elo,pz:moi.pz,serie:moi.serie,v:moi.v,d:moi.d,perso:moi.perso,amis:moi.amis,ignores:moi.ignores,cours:moi.cours||null,der:moi.der||[]}))}catch(e){}};
{const o=lire();if(DJ){if(!o.id0&&typeof DJ.id0==='string')o.id0=DJ.id0;if(DJ.pseudo)o.pseudo=DJ.pseudo;if(DJ.id0)o.id0=DJ.id0;if(DJ.amis&&typeof DJ.amis==='object'){if(!o.t)o.amis={...DJ.amis,...o.amis};else if(DJ.t>o.t){o.amis=DJ.amis;o.ignores=DJ.ignores}}}
  moi.id0=typeof o.id0==='string'?o.id0:auHasard(12);moi.pseudo=propre(o.pseudo);moi.elo=entier(o.elo,100,3000,1000);moi.pz=entier(o.pz,0,99999,0);moi.serie=entier(o.serie,0,999,0);moi.v=entier(o.v,0,1e6,0);moi.d=entier(o.d,0,1e6,0);moi.der=(Array.isArray(o.der)?o.der:[]).filter(q=>Array.isArray(q)&&Number.isInteger(q[1])&&Math.abs(q[1])<200).map(q=>[q[0]?1:0,q[1]]).slice(-5);moi.perso=entier(o.perso,0,KM,0);if(o.amis&&typeof o.amis==='object')for(const c of Object.keys(o.amis).slice(0,60))if(/^[A-Z2-9]{6}$/.test(c))moi.amis[c]={n:propre(o.amis[c]?.n),e:entier(o.amis[c]?.e,100,3000,1000),z:entier(o.amis[c]?.z,0,99999,0),k:o.amis[c]?.k===50?50:entier(o.amis[c]?.k,0,KM,0)};
  if(Array.isArray(o.ignores))moi.ignores=o.ignores.filter(c=>/^[A-Z2-9]{6}$/.test(c)).slice(0,100);moi.cours=o.cours&&typeof o.cours==='object'?o.cours:null;moi.id='l'+moi.id0;moi.code=codeDe(moi.id)}
export const surChangement=f=>{prevenir=f};
const change=()=>{if(!maj)maj=setTimeout(()=>{maj=0;prevenir()},30)};

// ---------- Connexion ----------
const borne=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r(null),ms))]);
let enCours=null;
export function connecter(){return enCours||(enCours=ouvrir().finally(()=>{if(S.etat!=='ligne')enCours=null}))}
async function ouvrir(){
  S.etat='connexion';S.raison='';change();const C=window.claude;
  if(!C?.use){S.etat='absent';S.raison='page';change();return false}
  const essai=n=>borne(Promise.resolve().then(()=>C.use(n)).catch(()=>null),25000);const [r,u,d]=await Promise.all([essai('room'),essai('user'),essai('db')]);
  if(!r){S.etat='absent';S.raison='acces';change();return false}
  const id=await borne(Promise.resolve(u?.id?.()).catch(()=>null),6000);if(id){moi.id=id;moi.code=codeDe(id)}db=d;salon=r;
  if(moi.cours){const c=moi.cours;moi.cours=null;if(Date.now()-(c.t||0)<36e5&&c.elo){resultat(false,c.elo,c.pz||0,{silencieux:true,robot:c.robot})}garder()} // partie classée quittée en route : comptée comme perdue
  const mort=e=>{S.etat='absent';S.raison=e?.code==='revoked'?'coupe':'acces';S.gens=[];enCours=null;change()};
  salon.onPeers(({peers})=>{lireGens(peers);change()},mort);
  salon.onConnection?.(ok=>{if(S.etat==='absent')return;S.etat=ok?'ligne':S.etat==='ligne'?'coupure':'connexion';change()});
  if(db){try{db.collection('joueurs').limit(500).onSnapshot(q=>{const A={};for(const x of q.docs){const p=profil(x.data());if(p&&codeDe(x.id)===p.code)A[p.code]=p}S.annuaire=A;S.partage=true;for(const c in moi.amis)if(A[c])noter(A[c]);recevoirSauve(A[moi.code]);change()},()=>{S.partage=false;change()})}catch(e){}}
  publier();clearInterval(minuteur);minuteur=setInterval(battre,500);await borne(new Promise(r=>{const t=setInterval(()=>{if(S.etat==='ligne'){clearInterval(t);r()}},100)}),8000);if(S.etat==='connexion'&&salon.connected?.())S.etat='ligne';change();return S.etat==='ligne'}
// un autre appareil a pu jouer : on garde le profil qui compte le plus de parties
function recevoirSauve(p){if(!p||recevoirSauve.ok)return;recevoirSauve.ok=true;if(p.v+p.d>moi.v+moi.d){Object.assign(moi,{elo:p.elo,pz:p.pz,v:p.v,d:p.d});if(!moi.pseudo)moi.pseudo=p.n;garder();publier()}else if(moi.v+moi.d>p.v+p.d||['w','ws','wa','wl'].some(k=>moi[k]!==p[k]))deposer()}
const profil=o=>{if(!o||typeof o!=='object'||!/^[A-Z2-9]{6}$/.test(o.c||''))return null;return{code:o.c,n:propre(o.n)||'Joueur',elo:entier(o.e,100,3000,1000),pz:entier(o.z,0,99999,0),v:entier(o.v,0,1e6,0),d:entier(o.d,0,1e6,0),w:entier(o.w,0,1e6,0),ws:entier(o.ws,0,1e6,0),wa:entier(o.wa,0,1e6,0),wl:entier(o.wl,0,1e6,0),pt:entier(o.pt,0,1e7,0),ko:entier(o.ko,0,1e6,0),gv:entier(o.gv,0,1e6,0),gd:entier(o.gd,0,1e6,0),k:entier(o.k,0,KM,0),nv:entier(o.nv,1,99,1),rv:o.rv|0,ba:banniere(o.ba).id,ti:titre(o.ti).id,am:Array.isArray(o.am)?o.am.filter(c=>typeof c==='string').slice(0,60):[]}};
const noter=p=>{const a=moi.amis[p.code];if(a&&(a.n!==p.n||a.e!==p.elo||a.k!==p.k||a.z!==p.pz)){Object.assign(a,{n:p.n,e:p.elo,z:p.pz,k:p.k});garder()}};
const fiche=()=>({rv:RV,nv:S.resume?.().niveau||1,c:moi.code,n:moi.pseudo||'Joueur',e:moi.elo,z:moi.pz,v:moi.v,d:moi.d,w:moi.w,ws:moi.ws,wa:moi.wa,wl:moi.wl,pt:moi.pt,ko:moi.ko,gv:moi.gv,gd:moi.gd,k:moi.perso,...S.carte?.(),am:Object.keys(moi.amis).slice(0,60)});
let ecrit=null,aEcrire=false;
function deposer(){if(!db||!moi.id||moi.id[0]==='l'||!moi.pseudo)return;if(ecrit){aEcrire=true;return}ecrit=db.doc('joueurs/'+moi.id).set(fiche()).catch(()=>{}).finally(()=>{ecrit=null;if(aEcrire){aEcrire=false;deposer()}})}
// sans base commune, le jeu retient les joueurs qu'il croise : de quoi remplir le classement et retrouver quelqu'un par son pseudo
const VUS='jutsu-zen-croises';let vusT=0;
function croiser(f){if(db)return;S.annuaire[f.code]=f;if(!vusT)vusT=setTimeout(()=>{vusT=0;const L=Object.values(S.annuaire).slice(-250);try{localStorage.setItem(VUS,JSON.stringify(L.map(p=>({c:p.code,n:p.n,e:p.elo,z:p.pz,v:p.v,d:p.d,w:p.w,ws:p.ws,wa:p.wa,wl:p.wl,pt:p.pt,ko:p.ko,gv:p.gv,gd:p.gd,k:p.k,nv:p.nv,ba:p.ba,ti:p.ti,am:p.am.includes(moi.code)?[moi.code]:[]}))))}catch(e){}},1500)}
{let L=[];try{L=JSON.parse(localStorage.getItem(VUS)||'[]')}catch(e){}if(Array.isArray(L))for(const o of L.slice(0,250)){const p=profil(o);if(p)S.annuaire[p.code]=p}}
function lireGens(peers){const L=new Map();
  for(const p of peers){if(p.sameTab){peer=p.peer;continue}if(p.kind!=='viewer')continue;const f=profil(p.presence?.p);if(!f||f.rv!==RV)continue;if(p.guest?S.annuaire[f.code]:p.by&&codeDe(p.by)!==f.code)continue; // invité sans compte : accepté, sauf s'il se fait passer pour un joueur connu
   if(f.code===moi.code)continue; // le code ami doit bien appartenir à cette personne
    const q=p.presence,g={...f,peer:p.peer,etat:['libre','file','combat'].includes(q.s)?q.s:'libre',f:Number.isFinite(q.f)?q.f:0,q:FILES.includes(q.q)?q.q:'classe',jeu:typeof q.m==='string'&&MODES[q.m]?q.m:'',ge:entier(q.g?.e,0,3,0),lan:q.lan&&typeof q.lan==='object'?q.lan:null,gm:SALLES.includes(q.g?.m)?q.g.m:'',u:Array.isArray(q.u)?q.u.filter(x=>typeof x==='string').slice(0,4):null,inv:Array.isArray(q.inv)?q.inv.slice(0,8):[],msg:Array.isArray(q.msg)?q.msg.slice(0,8):[],g:typeof q.g?.c==='string'?q.g.c.slice(0,5):'',gt:Number.isFinite(q.g?.t)?q.g.t:0,dem:q.dem&&typeof q.dem==='object'?q.dem:null,rep:q.rep&&typeof q.rep==='object'?q.rep:null};noter(g);croiser(f);recevoirNotifs(g);L.set(p.peer,g)}
  S.gens=[...L.values()];suivre()}
const montrer=o=>{try{salon?.presence(o)?.catch?.(()=>{})}catch(e){}};
export function publier({hors=false}={}){partager();if(!salon)return;if(hors||!moi.pseudo){S.file=0;montrer({p:null,m:null,s:null,f:null,q:null,g:null,dem:null,inv:null,msg:null,u:null});return}montrer({p:fiche(),m:S.duel?S.duel.genre:S.occupe||null,s:S.duel?'combat':S.file?'file':'libre',f:S.file||null,q:S.quoi,u:S.file&&enEquipe(S.quoi)&&S.groupe?membres().map(m=>m.moi?peer:m.peer):null,g:S.groupe?{c:S.groupe.code,t:S.groupe.t,e:S.groupe.e||0,m:S.groupe.m||''}:null,inv:inv.length?inv:null,msg:msg.length?msg:null})}
export const dojo=DJ&&DJ.id0?DJ:null; // lancé depuis Dojo : le compte et le pseudo viennent du launcher
export function modifier(o){if(dojo?.pseudo&&'pseudo' in o)o.pseudo=dojo.pseudo;if('pseudo' in o)o.pseudo=propre(o.pseudo);Object.assign(moi,o);garder();publier();deposer();change()}

// ---------- Amis ----------
export const trouver=c=>S.gens.find(g=>g.code===c)||S.annuaire[c]&&{...S.annuaire[c],etat:'absent'}||(moi.amis[c]?{code:c,n:moi.amis[c].n||'Joueur',elo:moi.amis[c].e,pz:moi.amis[c].z||0,k:Math.min(KM,moi.amis[c].k||0),am:[],etat:'absent',v:0,d:0}:null);
export function amis(){const L=[],D=[];const tous=new Map([...Object.values(S.annuaire),...S.gens].map(p=>[p.code,p]));
  for(const c in moi.amis){const p=trouver(c);L.push({...p,lien:(p.am||[]).includes(moi.code)?'ami':'attente'})}
  for(const p of tous.values())if(p.am.includes(moi.code)&&!moi.amis[p.code]&&!moi.ignores.includes(p.code)&&p.code!==moi.code)D.push(trouver(p.code));
  const o={libre:0,file:1,combat:2,absent:3};return{amis:L.sort((a,b)=>o[a.etat]-o[b.etat]||a.n.localeCompare(b.n)),demandes:D}}
export function ajouter(t){const c=String(t).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);if(!/^[A-Z2-9]{6}$/.test(c))return'format';if(c===moi.code)return'toi';if(moi.amis[c])return'deja';if(Object.keys(moi.amis).length>=60)return'plein';const p=trouver(c);moi.amis[c]={n:p?.n||'',e:p?.elo||1000,z:p?.pz||0,k:p?.k||0};moi.ignores=moi.ignores.filter(x=>x!==c);garder();publier();deposer();change();return p?'ok':'inconnu'}
const cleP=t=>String(t??'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
export function ajouterPseudo(t){const c=cleP(t);if(c.length<2)return'vide';if(c===cleP(moi.pseudo))return'toi';const p=[...S.gens,...Object.values(S.annuaire)].find(p=>cleP(p.n)===c&&p.code!==moi.code);return p?ajouter(p.code):'introuvable'}
// Dans Dojo, on peut ajouter quelqu'un d'absent : le jeu vérifie que le pseudo existe, et Dojo envoie la demande au retour sur sa fenêtre.
// k:50 veut dire « à demander par pseudo » (aucun combattant ne porte ce numéro).
const cleD=t=>propre(t).normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'').normalize('NFC');
export async function demanderAbsent(t){const n=propre(t),c=cleD(n);if(c.length<3)return'introuvable';if(Object.values(moi.amis).some(a=>cleD(a.n)===c))return'deja';if(Object.keys(moi.amis).length>=60)return'plein';
  try{const q=await fetch('https://firestore.googleapis.com/v1/projects/dojo-b82e1/databases/(default)/documents/pseudos/'+encodeURIComponent(c)+'?key='+'AIzaSyBG_VroOXI3PgM7ZpGoFxrQ1WfgA435ZGA');if(q.status===404)return'inexistant';if(!q.ok)return'coupe'}catch(e){return'coupe'}
  moi.amis[codeDe('pseudo:'+c)]={n,e:1000,z:0,k:50};garder();change();return'attente'}
export function retirer(c){delete moi.amis[c];garder();publier();deposer();change()}
export function ignorer(c){if(!moi.ignores.includes(c))moi.ignores.push(c);garder();change()}
// genre : 'pz' (points du mode classé) ou 'pt' (points gagnés en Non classé et en Classé : éliminations, victoires, participation)
export const classement=(genre='pt',nb=50)=>{const T=new Map(),bon=p=>p.pt>0||p.v+p.d>0;for(const c in moi.amis){const p=trouver(c);if(p&&bon({v:0,d:0,...p}))T.set(c,{v:0,d:0,w:0,ws:0,wa:0,pt:0,ko:0,...p})}for(const p of [...Object.values(S.annuaire),...S.gens])if(p.code!==moi.code&&bon(p))T.set(p.code,p);const M={code:moi.code,n:moi.pseudo||'Toi',elo:moi.elo,pz:moi.pz,v:moi.v,d:moi.d,w:moi.w,ws:moi.ws,wa:moi.wa,wl:moi.wl,pt:moi.pt,ko:moi.ko,gv:moi.gv,gd:moi.gd,k:moi.perso,moi:true};if(moi.pseudo&&bon(M))T.set(moi.code,M);
  const L=[...T.values()].sort((a,b)=>b[genre]-a[genre]||b.v-a.v||(a.code<b.code?-1:1));L.forEach((p,i)=>p.rg=i+1);const H=L.slice(0,nb);H.total=L.length;H.moi=L.find(p=>p.moi);return H};

// ---------- Groupe ----------
export function membres(){if(!S.groupe)return[];return[{code:moi.code,n:moi.pseudo,elo:moi.elo,pz:moi.pz,k:moi.perso,...S.carte?.(),etat:S.duel?'combat':'libre',gt:S.groupe.t,ge:S.groupe.e||0,peer,moi:true},...S.gens.filter(g=>g.g===S.groupe.code)].sort((a,b)=>a.gt-b.gt||(a.code<b.code?-1:1)).slice(0,4)}
export function rejoindre(c){c=String(c||auHasard(4)).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,4);if(c.length!==4)return'format';if(S.gens.filter(g=>g.g===c).length>=4)return'plein';const la=S.gens.filter(g=>g.g===c);if(S.file)arreterRecherche();S.groupe={code:c,t:Math.max(Date.now(),...la.map(g=>g.gt+1)),e:0,m:''};publier();change();return'ok'}
export function quitterGroupe(){if(S.file)arreterRecherche();S.groupe=null;inv=[];delete S.conv[GROUPE];delete S.nonlus[GROUPE];publier();change()}
export const chefGroupe=()=>S.groupe?membres()[0]:null;
export function choisirMode(m){if(!S.groupe||!chefGroupe()?.moi||S.groupe.m===m)return;S.groupe.m=m;publier();change()}

// ---------- Invitations et messages ----------
// une invitation vaut cinq minutes ; un message n'est montré qu'entre amis des deux côtés
export const EXPIRE=300000;let inv=[],msg=[],dernierMsg=0;const vuN=new Set();
export function inviter(p){if(!p?.code)return'absent';if(!S.gens.some(g=>g.code===p.code))return'absent';if(!moi.pseudo)return'pseudo';if(!S.groupe)rejoindre('');if(membres().length>=4)return'plein';inv=inv.filter(i=>i.a!==p.code&&Date.now()-i.t<EXPIRE).slice(-5);inv.push({a:p.code,n:auHasard(6),t:Date.now(),g:S.groupe.code});publier();change();return'ok'}
const entreAmis=p=>moi.amis[p.code]&&(p.am||[]).includes(moi.code);
export const GROUPE='#';
const CONV='jutsu-zen-tchat';{let o=null;try{o=JSON.parse(localStorage.getItem(CONV)||'{}')}catch(e){}if(o&&typeof o==='object')for(const c of Object.keys(o).slice(0,60))if(/^[A-Z2-9]{6}$/.test(c)&&Array.isArray(o[c]))S.conv[c]=o[c].filter(m=>m&&typeof m.x==='string').slice(-40).map(m=>({moi:!!m.moi,t:+m.t||0,x:m.x.slice(0,90),i:String(m.i||'').slice(0,12)}))}
for(const c in S.conv)for(const m of S.conv[c])if(m.i&&!m.moi)setTimeout(()=>vuN.add(c+m.i));
function ranger(q,m){(S.conv[q]||(S.conv[q]=[])).push(m);S.conv[q]=S.conv[q].slice(-40);if(q!==GROUPE)try{const o={...S.conv};delete o[GROUPE];localStorage.setItem(CONV,JSON.stringify(o))}catch(e){}}
export const lireConv=q=>S.conv[q]||[];
export function envoyerMessage(code,t){const gr=code===GROUPE,p=gr?S.groupe&&membres().length>1:S.gens.find(g=>g.code===code);if(!p)return'absent';if(!gr&&!entreAmis(p))return'ami';t=String(t??'').normalize('NFKC').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g,'').trim().slice(0,90);if(!t)return'vide';if(Date.now()-dernierMsg<900)return'vite';dernierMsg=Date.now();msg=msg.filter(m=>Date.now()-m.t<60000).slice(-5);const i=auHasard(6);msg.push({a:gr?'#'+S.groupe.code:code,n:i,t:Date.now(),x:t});ranger(code,{moi:true,t:Date.now(),x:t,i});publier();change();return'ok'}
function recevoirNotifs(p){if(moi.ignores.includes(p.code))return;const q={code:p.code,n:p.n,k:p.k},N=(ty,m,o)=>{if(!m||m.a!==moi.code||typeof m.n!=='string'||m.n.length>12||vuN.has(p.code+m.n))return;vuN.add(p.code+m.n);if(ty==='inv')S.notifs=S.notifs.filter(n=>!(n.ty==='inv'&&n.p.code===p.code));S.notifs.push({id:p.code+m.n,ty,p:q,t:Date.now(),lu:false,...o});S.notifs=S.notifs.slice(-30)};
  for(const m of p.inv)if(typeof m?.g==='string'&&m.g!==S.groupe?.code)N('inv',m,{g:m.g.slice(0,4)});
  for(const m of p.msg){if(typeof m?.x!=='string'||typeof m.n!=='string'||m.n.length>12||vuN.has(p.code+m.n))continue;const gr=S.groupe&&p.g===S.groupe.code&&m.a==='#'+S.groupe.code;if(!gr&&!(m.a===moi.code&&entreAmis(p)))continue;vuN.add(p.code+m.n);const c=gr?GROUPE:p.code;ranger(c,{moi:false,c:p.code,n:p.n,t:Date.now(),x:m.x.slice(0,90),i:m.n});S.nonlus[c]=(S.nonlus[c]||0)+1}}
export const lireNotifs=()=>{for(const n of S.notifs)n.lu=true};export const retirerNotif=id=>{S.notifs=S.notifs.filter(n=>n.id!==id)};
export function rejoindreInvitation(id){const n=S.notifs.find(n=>n.id===id);if(!n)return'parti';if(Date.now()-n.t>EXPIRE)return'expire';retirerNotif(id);if(!S.gens.some(g=>g.g===n.g))return'parti';if(!moi.pseudo)modifier({pseudo:'Joueur '+moi.code.slice(0,3)});return rejoindre(n.g)}

// ---------- Défis ----------
// d : 'duel', 'groupe' ou 'classe'
export function demander(p,genre,plus={}){if(S.duel||!p.peer)return false;if(S.envoi)annuler();S.envoi={a:p.peer,ty:genre,n:auHasard(10),t:Date.now(),p,...plus};const {p:_,...d}=S.envoi;montrer({dem:d});change();return true}
export function annuler(pourquoi=''){if(!S.envoi)return;S.envoi=null;S.info=pourquoi;montrer({dem:null});change()}
export function repondre(ok){const r=S.recu;if(!r)return;S.recu=null;vus.add(r.n);montrer({rep:{a:r.p.peer,n:r.n,ok:ok?1:0}});if(ok){if(r.ty==='groupe')rejoindre(r.g);else defier(r.n,1,r)}change()}
const vus=new Set();
function suivre(){ // regarde ce que les autres montrent
  if(S.envoi){const p=S.gens.find(g=>g.peer===S.envoi.a);if(!p)annuler('parti');else if(p.rep&&p.rep.n===S.envoi.n){const e=S.envoi;S.envoi=null;setTimeout(()=>montrer({dem:null}),4000);if(p.rep.ok){if(e.ty!=='groupe')defier(e.n,0,{...e,p})}else S.info='refus'}}
  if(S.recu&&!S.gens.some(g=>g.peer===S.recu.p.peer&&g.dem?.n===S.recu.n)){S.recu=null}
  if(S.duel)return;
  for(const p of S.gens){const l=p.lan;if(!l||typeof l.n!=='string'||!/^[A-Z2-9]{10}$/.test(l.n)||vus.has(l.n)||!Array.isArray(l.j)||![2,4].includes(l.j.length)||!l.j.includes(peer))continue; // un 2 contre 2 commence et j'y ai une place
    const chef=chefGroupe();if(!(S.file&&S.quoi!=='classe'&&S.quoi===l.q)&&!(chef&&!chef.moi&&(chef.code===p.code||l.j.includes(chef.peer))))continue;vus.add(l.n);rejoindre2(l,p);return}
  for(const p of S.gens){const d=p.dem;if(!d||d.a!==peer||typeof d.n!=='string'||!/^[A-Z2-9]{10}$/.test(d.n)||vus.has(d.n)||d.ty!=='classe')continue;
    const r={p,ty:d.ty,n:d.n,g:typeof d.g==='string'?d.g:'',regles:Array.isArray(d.regles)?d.regles:null,arene:d.arene,t:Date.now()};
    if(d.ty==='classe'){vus.add(d.n);if(S.file&&S.quoi==='classe'){if(S.envoi)annuler();montrer({rep:{a:p.peer,n:d.n,ok:1}});defier(d.n,1,r);return}continue}
    if(moi.ignores.includes(p.code)||S.file){vus.add(d.n);montrer({rep:{a:p.peer,n:d.n,ok:0}});continue}
    if(!S.recu){S.recu=r;S.surDefi?.(r)}}
  if(S.file)apparier()}
export function chercher(quoi='classe'){if(S.duel||S.etat!=='ligne')return;S.vide=0;S.quoi=quoi;S.file=Date.now();S.info='';ecartes.clear();publier();suivre();change()}
export function arreterRecherche(){if(!S.file)return;S.file=0;if(S.envoi?.ty==='classe')annuler();publier();change()}
const ecartes=new Set();
function apparier(){ // tout le monde fait le même calcul sur la même liste : le plus ancien de chaque paire propose
  if(S.envoi||S.duel)return;if(S.quoi!=='classe'){aDeux(S.quoi)?apparierDuel():apparier2();return}let L=[{peer,elo:moi.elo,f:S.file,moi:true},...S.gens.filter(g=>g.etat==='file'&&g.q==='classe'&&g.f&&!ecartes.has(g.peer))].sort((a,b)=>a.f-b.f||(a.peer<b.peer?-1:1));
  while(L.length>1){const a=L.shift();let j=0;L.forEach((b,i)=>{if(Math.abs(b.elo-a.elo)<Math.abs(L[j].elo-a.elo))j=i});const b=L.splice(j,1)[0];if(a.moi){demander(b,'classe');return}if(b.moi)return}}
// ---------- 2 contre 2 ----------
// places 0 et 2 : équipe rouge ; 1 et 3 : équipe bleue. Une place vide est tenue par un robot.
// un groupe reste ensemble : les plus grands d'abord, chacun dans l'équipe où il reste le plus de place
const equipes=U=>{const T=[[],[]];for(const u of [...U].sort((a,b)=>b.length-a.length))for(const p of u){const pref=u.length===2&&T[0].includes(u[0])?0:u.length===2&&T[1].includes(u[0])?1:T[0].length<=T[1].length?0:1,t=T[pref].length<2?pref:1-pref;T[t].push(p)}return[T[0][0]||0,T[1][0]||0,T[0][1]||0,T[1][1]||0]};
function apparier2(){const L=[{f:S.file,peer,u:S.groupe?membres().map(m=>m.moi?peer:m.peer):null,moi:true},...S.gens.filter(g=>g.etat==='file'&&g.q===S.quoi&&g.f)].sort((a,b)=>a.f-b.f||(a.peer<b.peer?-1:1));if(!L[0].moi)return;const U=[];let n=0;for(const e of L){const u=e.u?.includes(e.peer)?e.u:[e.peer];if(n+u.length<=4){U.push(u);n+=u.length}}if(n>=4||S.quoi!=='deuxc'&&Date.now()-S.file>12000)annoncer2(equipes(U),S.quoi)}
// non classé, 1 contre 1 : les deux plus anciens de la file ; au bout de 12 secondes, un robot
function apparierDuel(){const L=[{f:S.file,peer,moi:true},...S.gens.filter(g=>g.etat==='file'&&g.q===S.quoi&&g.f)].sort((a,b)=>a.f-b.f||(a.peer<b.peer?-1:1));if(!L[0].moi)return;if(L[1])annoncer2([peer,L[1].peer],S.quoi);else if(Date.now()-S.file>12000)annoncer2([peer,0],S.quoi)}
const niveauRobot=()=>[0,1,1,2,3,3][rang(moi.pz).i];
function annoncer2(j,q){const l={n:auHasard(10),j,q,v:q==='deuxc'?niveauRobot():1};vus.add(l.n);montrer({lan:l});setTimeout(()=>montrer({lan:null}),9000);rejoindre2(l)}
function rejoindre2(l){commencer(l.n,l.j.map(p=>p===peer&&p?{moi:true}:p?S.gens.find(g=>g.peer===p)||{peer:p,n:'Joueur',pz:0,k:0}:null),{deux:l.j.length===4,classe:l.q==='deuxc',niv:entier(l.v,0,3,1),genre:typeof l.q==='string'?l.q:'',regles:[3,5,1]})}
export function places(){const T=[null,null,null,null];for(const m of membres()){let e=m.ge||0;while(T[e])e=(e+1)%4;T[e]=m}return T} // chacun a la place qu'il a choisie, le premier arrivé d'abord
export function changerPlace(e){if(!S.groupe){S.place=e;change();return}if(places()[e])return;S.groupe.e=e;publier();change()}
// le groupe se bat entre soi : à deux l'un contre l'autre, ou en équipes avec des robots aux places vides
export function lancerGroupe(f,chaos=false){const M=membres();if(S.duel||!M[0]?.moi)return;const g=chaos?'amichaos':'ami';if(f===2){if(M.length===2)annoncer2(M.map(p=>p.moi?peer:p.peer),g+2);return}annoncer2(places().map(p=>p?p.moi?peer:p.peer:0),g+4)}
export function seul2(chaos=false){commencer(auHasard(10),[0,1,2,3].map(i=>i===S.place?{moi:true}:null),{deux:true,genre:chaos?'robotschaos':'robots'})}
export function duelSeul(chaos=false){commencer(auHasard(10),[{moi:true},null],{genre:chaos?'chaos':'duel',regles:[3,5,1]})}
// en face, en classé : la moyenne des vrais joueurs adverses ; que des robots : comme soi-même
export function adversaire(D){const L=D.J.filter(j=>(j.i&1)!==(D.cote&1)&&!j.robotDepart);if(!L.length)return{elo:moi.elo,pz:moi.pz,robot:true};const m=k=>Math.round(L.reduce((s,j)=>s+j[k],0)/L.length);return{elo:m('elo'),pz:m('pz'),robot:false}}
export const ATTENTE=45000; // en classé, on ne joue que contre de vrais joueurs : au bout de ce temps, la recherche s'arrête
function battre(){const t=Date.now();if(S.envoi&&t-S.envoi.t>(S.envoi.ty==='classe'?6000:25000)){if(S.envoi.ty==='classe')ecartes.add(S.envoi.a);annuler(S.envoi.ty==='classe'?'':'silence')}if(S.recu&&t-S.recu.t>25000){vus.add(S.recu.n);S.recu=null;change()}if(S.file&&!S.envoi&&/^(classe|deuxc)$/.test(S.quoi)&&t-S.file>ATTENTE){S.vide=t;arreterRecherche()}if(S.file){if((t-S.file)%20000<600)ecartes.clear();apparier();change()}}

// ---------- Une partie : vote de l'arène, choix du combattant, puis combat ----------
const defier=(nom,cote,d)=>commencer(nom,cote?[d.p,{moi:true}]:[{moi:true},d.p],{classe:d.ty==='classe',genre:'classe',regles:d.regles});
// les robots prennent chacun un combattant que personne n'a encore
const varier=J=>{const pris=new Set(J.filter(j=>!j.bot).map(j=>j.k));return J.map(j=>{if(!j.bot)return j.k;let k=j.k;for(let n=0;n<CHARS.length&&pris.has(k);n++)k=(k+3)%CHARS.length;pris.add(k);return k})};
export const TEMPS={vote:10,perso:20}; // secondes
const muet={presence:async()=>{},onPeers:()=>{},leave:async()=>{}};
// L : une case par combattant, null pour un robot. Le premier humain présent tient l'horloge et tranche ; les autres suivent sa décision.
async function commencer(nom,L,{classe=false,deux=false,regles=null,niv=1,genre=''}={}){
  const g=hacher(nom),J=L.map((p,i)=>{const b=!p||p.bot,k=b&&p?.k===undefined?(g>>>(i*5))%CHARS.length:p?.moi?moi.perso:p.k||0;return{i,moi:!!p?.moi,bot:!!b,robotDepart:!!b,peer:p?.peer||'',n:p?.moi?moi.pseudo||'Toi':b?CHARS[k].name:p.n,ti:b?'':p.moi?S.carte?.().ti:p.ti,code:p?.code||'',pz:p?.moi?moi.pz:p?.pz||0,elo:p?.moi?moi.elo:p?.elo||1000,k,v:-1,ok:0,pret:!!b,ici:!!p?.moi,sk:p?.moi?S.peaux?.()||{}:{}}}),cote=J.findIndex(j=>j.moi);
  const reel=J.some(j=>!j.moi&&!j.bot),D=S.duel={nom,cote,classe,deux,genre,J,reel,p:J[deux?0:1-cote],graine:g,etape:'vote',arene:-1,regles:classe?{vies:4,temps:8,doux:1,objets:false,niv}:{vies:entier(regles?.[0],1,5,3),temps:[0,3,5].includes(regles?.[1])?regles[1]:5,objets:regles?.[2]!==0,niv,folie:/chaos/.test(genre)?1+(g>>>3)%7:0}};
  S.file=0;publier();const fini=pq=>{if(S.duel!==D||D.etape==='fin')return;D.perdu=pq;D.surPerte?.(pq)},M=J[cote],humains=()=>J.filter(j=>!j.bot),autres=()=>J.filter(j=>!j.bot&&!j.moi);
  const debut=performance.now();D.limite=debut+TEMPS.vote*1000;const dire=()=>D.surChange?.();let ch=muet;const poster=o=>{ch.presence(o)?.catch?.(()=>{})};
  D.voter=a=>{if(D.etape!=='vote')return;M.v=a;M.ok=1;poster({v:a,ok:1});dire()};
  D.prendre=k=>{if(D.etape!=='perso'||M.ok===2)return;M.k=k;poster({k});dire()};
  D.valider=()=>{if(D.etape!=='perso')return;M.ok=2;M.moiFait=true;poster({k:M.k,ok:2});dire()};
  D.reste=()=>Math.max(0,Math.ceil((D.limite-performance.now())/1000));
  D.pret=()=>{M.pret=true;poster({pret:1})};
  D.tousPrets=()=>J.every(j=>j.bot||j.pret)||deux&&performance.now()-D.debut>20000;
  D.envoyer=m=>{D.att=m};D.pousser=()=>{if(D.att){poster({j:D.att});D.att=null}};
  D.creer=()=>{D.jeu=new Duel(cote,J.length,J.filter(j=>j.bot).map(j=>j.i),D.envoyer);if(classe){const a=adversaire(D);moi.cours={t:Date.now(),...a};garder()}return D.jeu};
  // renvoie le plus long silence, en millisecondes ; à quatre, un absent est remplacé par un robot
  D.surveiller=()=>{const t=performance.now();if(!D.jeu){if(t-D.debut>45000)fini('reseau');return 0}if(D.jeu.exclu){fini('reseau');return 0}
    if(!deux){const s=D.jeu.silence,j=D.p;if(!j.bot&&(s>12000||j.parti&&t-j.parti>5000&&s>5000))fini('reseau');return s}
    const A=D.jeu.autres(),mort=j=>{const q=J[j.i],s=D.jeu.silenceDe(j.i);return (q.bye||q.fini)&&s>700||s>7000||q.parti&&t-q.parti>3000&&s>3000},V=A.filter(j=>!mort(j));if(V.every(j=>j.i>cote))for(const j of A)if(mort(j)){D.jeu.remplacer(j.i);J[j.i].bot=true;D.surRobot?.(J[j.i].n)}
    return D.jeu.silence};
  // après le combat, on reste dans la salle le temps de l'écran de fin : les emotes passent encore
  D.quitter=(reste=false)=>{D.etape='fin';clearInterval(D.horloge);if(reste)poster({fin:1,j:null});else D.fermer();if(S.duel===D){S.duel=null;publier();change()}};
  D.fermer=()=>{if(D.ferme)return;D.ferme=true;poster({bye:1});const c=ch;setTimeout(()=>c.leave?.()?.catch?.(()=>{}),1500)};let nEm=0,tEm=0;
  D.emote=i=>{if(Date.now()-tEm<1200)return false;tEm=Date.now();poster({em:{i,n:++nEm}});return true};
  S.surDuel?.(D);change();
  const c2=!reel?muet:await Promise.resolve().then(()=>salon.join('duel-'+nom.toLowerCase())).catch(()=>null);if(S.duel!==D)return c2?.leave?.();if(!c2){fini('reseau');return}
  D.salon=ch=c2;
  const suivreHote=d=>{ // décision de celui qui tient l'horloge
    if(d.e===1&&D.etape==='vote'&&Number.isInteger(d.ar)){D.arene=entier(d.ar,0,ARENES.length-1,0);D.etape='perso';D.limite=performance.now()+TEMPS.perso*1000;if(classe){M.ok=2;M.moiFait=true;poster({k:M.k,ok:2})}else if(!M.moiFait)M.ok=0;dire()}
    if(d.e===2&&(D.etape==='vote'||D.etape==='perso')&&Array.isArray(d.K)&&d.K.length===J.length){if(Number.isInteger(d.ar))D.arene=entier(d.ar,0,ARENES.length-1,0);J.forEach((j,i)=>{j.k=entier(d.K[i],0,KM,0);if(j.bot)j.n=CHARS[j.k].name;if((d.B||[]).includes(i)){j.bot=j.pret=j.robotDepart=true}});if(M.bot){fini('reseau');return}D.etape='charge';D.debut=performance.now();clearInterval(D.horloge);dire();D.surPret?.()}};
  let dec=null;const decider=d=>{dec=d;poster({dec:d});suivreHote(d)};
  if(reel)ch.onPeers(({peers})=>{const vuI=new Set();for(const q of peers){if(q.sameTab)continue;const j=J.find(j=>j.peer&&j.peer===q.peer);if(!j)continue;vuI.add(j.i);const m=q.presence||{};if(!Object.keys(m).length)continue;j.vu=performance.now();j.ici=true;j.parti=0;
      if(D.etape==='vote'||D.etape==='perso'){const a=j.k+'/'+j.v+'/'+j.ok;j.k=entier(m.k,0,KM,j.k);j.v=entier(m.v,-1,ARENES.length-1,-1);j.ok=entier(m.ok,0,2,0);if(a!==j.k+'/'+j.v+'/'+j.ok)dire()}
      if(m.sk&&!j.skL){j.skL=true;j.sk=S.lirePeaux?.(m.sk)||{}}if(m.dec&&typeof m.dec==='object'){const av=D.etape;suivreHote(m.dec);if(D.etape!==av&&deux)poster({dec:m.dec})}if(m.pret&&!j.pret){j.pret=true;if(deux)poster({prets:J.filter(q=>q.pret&&!q.bot).map(q=>q.i)})}if(Array.isArray(m.prets))for(const q of m.prets.slice(0,4))if(J[q])J[q].pret=true;if(m.em&&typeof m.em.i==='string'&&m.em.n!==j.emN){j.emN=m.em.n;D.surEmote?.(j,m.em.i)}
      if(m.fin)j.fini=true;if(m.bye){j.bye=true;if(!deux)fini('abandon')}if(m.j&&m.j!==j.der){j.der=m.j;D.jeu?.recevoir(j.i,m.j)}}
    for(const j of autres())if(j.ici&&!vuI.has(j.i)&&!j.parti)j.parti=performance.now()},()=>fini('reseau'));
  poster({k:M.k,v:M.v,ok:M.ok,sk:M.sk});
  D.horloge=setInterval(()=>{if(S.duel!==D){clearInterval(D.horloge);return}const t=performance.now(),la=j=>j.moi||j.ici&&!j.bye&&!(j.parti&&t-j.parti>2500);
    for(const j of autres())if(!la(j)&&!deux&&t-debut>12000){fini(j.ici?'abandon':'reseau');return}
    const P=humains().filter(la);if(P[0]!==M){if(t-D.limite>9000)fini('reseau');return}const tard=t>D.limite+500,tous=P.every(j=>j.ok>=(D.etape==='vote'?1:2))&&(deux||P.length===humains().length)&&(P.length===humains().length||t-debut>5000);if(!tard&&!tous||!deux&&P.length<humains().length)return;
    if(D.etape==='vote'){const N=ARENES.map((_,a)=>P.filter(j=>j.v===a).length),m=Math.max(...N),X=m?N.flatMap((n,a)=>n===m?[a]:[]):ARENES.map((_,a)=>a);decider({e:1,ar:X[g%X.length]})}
    else decider({e:2,ar:D.arene,K:varier(J),B:J.filter(j=>j.bot||!la(j)).map(j=>j.i)})},150);}
// fin d'une partie classée. L'Elo, caché, sert seulement à trouver un adversaire de même force ; les points zen (pz) font le rang.
export function resultat(gagne,eloLui,pzLui,{silencieux=false,robot=false,parfait=false,ko=0}={}){const avant=moi.pz,{gain,detail}=calcul(moi,gagne,pzLui,{parfait,ko});
  if(!robot){const att=1/(1+10**((eloLui-moi.elo)/400));moi.elo=Math.max(100,Math.round(moi.elo+32*((gagne?1:0)-att)))}
  moi.pz=Math.max(0,moi.pz+gain);moi.serie=gagne?moi.serie+1:0;gagne?moi.v++:moi.d++;moi.der=[...(moi.der||[]),[gagne?1:0,gain]].slice(-5);S.dernier={avant,t:Date.now()};moi.cours=null;garder();if(!silencieux)publier();deposer();return{avant,apres:moi.pz,gain,detail,monte:rang(moi.pz).i>rang(avant).i}}
export function engager(o){moi.cours={t:Date.now(),...o};garder()} // partie contre un robot : quitter le jeu en route compte comme une défaite

// rang classé, partagé entre les appareils du compte Dojo
export const lireRang=()=>({elo:moi.elo,pz:moi.pz,serie:moi.serie,v:moi.v,d:moi.d,der:moi.der||[]});
export function mettreRang(r){const n={elo:entier(r?.elo,100,3000,1000),pz:entier(r?.pz,0,99999,0),serie:entier(r?.serie,0,999,0),v:entier(r?.v,0,1e6,0),d:entier(r?.d,0,1e6,0),der:(Array.isArray(r?.der)?r.der:[]).filter(q=>Array.isArray(q)&&Number.isInteger(q[1])&&Math.abs(q[1])<200).map(q=>[q[0]?1:0,q[1]]).slice(-5)};if(JSON.stringify(n)===JSON.stringify(lireRang()))return;Object.assign(moi,n);garder();publier();change()}
