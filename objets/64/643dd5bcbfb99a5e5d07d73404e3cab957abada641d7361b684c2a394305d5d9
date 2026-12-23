// Bruitages et musique. Tout est synthétisé ; rien ne sonne avant la première action du joueur.
import {opt} from './touches.js';
import {MUSIQUES,SR} from './musique.js';
import {preparer as preparerBruits} from './bruitages.js';
import {fabriquer,FREQ} from './ambiances.js';
let ac=null,gM,gE,souffle=null;export const muet={v:false};
export function reveiller(){try{if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();const c=ac.createDynamicsCompressor();c.threshold.value=-10;c.ratio.value=5;c.connect(ac.destination);gM=ac.createGain();gE=ac.createGain();gM.connect(c);gE.connect(c);volumes();joue();setTimeout(()=>preparerBruits(ac,gE),60)}ac.resume()}catch(e){}}
export function volumes(){if(!ac)return;const n=ac.currentTime;gM.gain.setTargetAtTime(Math.pow(opt.musique/100,1.5)*.62*etouffe,n,.05);gE.gain.setTargetAtTime(Math.pow(opt.effets/100,1.5)*1.3,n,.03);if(lecteur)lecteur.volume=Math.min(1,Math.pow(opt.musique/100,1.5)*.8*etouffe)}
// fond sonore de l'arène : arrive en douceur, repart en douceur
let fondS=null,fondN='';const NIV={japon:.55,australie:.62,france:.5,usa:.5,citadelle:.6,neige:.62};
export function fondSonore(n){if(fondN===n)return;fondN=n;if(fondS){const {s,g}=fondS,t=ac.currentTime;g.gain.setTargetAtTime(0,t,.35);s.stop(t+2.2);fondS=null}
  if(n&&ac)setTimeout(()=>{if(fondN!==n||fondS)return;const d=fabriquer(n);if(!d)return;const b=ac.createBuffer(1,d.length,FREQ),s=ac.createBufferSource(),g=ac.createGain(),t=ac.currentTime;b.copyToChannel(d,0);s.buffer=b;s.loop=true;g.gain.value=0;g.gain.setTargetAtTime(NIV[n]||.5,t,.9);s.connect(g).connect(gE);s.start(t+.05,Math.random()*10);fondS={s,g}},500)}
export const etatFond=()=>[fondN,!!fondS];
let etouffe=1;export const sourdine=v=>{etouffe=v?.35:1;volumes()};
export function ton(f0,f1,t,type='square',v=.08,d=0){
  if(!ac||muet.v)return;const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+d;
  o.type=type;o.frequency.setValueAtTime(f0,n);o.frequency.exponentialRampToValueAtTime(f1,n+t);
  g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+t);o.connect(g).connect(gE);o.start(n);o.stop(n+t)}
export function bruit(f0,f1,t,v=.2,q=1){
  if(!ac||muet.v)return;
  if(!souffle){souffle=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=souffle.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain(),n=ac.currentTime;s.buffer=souffle;s.loop=true;b.type='bandpass';b.Q.value=q;
  b.frequency.setValueAtTime(f0,n);b.frequency.exponentialRampToValueAtTime(f1,n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+t);s.connect(b).connect(g).connect(gE);s.start(n,Math.random());s.stop(n+t)}
export const clic=()=>ton(700,1000,.05,'triangle',.07), valide=()=>{ton(440,660,.09,'triangle',.1);ton(660,1320,.16,'triangle',.09,.07);bruit(600,5000,.18,.08,.8)}, recule=()=>ton(620,330,.1,'triangle',.08);

// ---------- Musique ----------
const T={};let voulu='',cours=null,nomC='',attente=0;
const calcul={};const calculer=n=>calcul[n]||(calcul[n]=MUSIQUES[n]().then(([L,R])=>{const c=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(2,1,SR),b=c.createBuffer(2,L.length,SR);b.copyToChannel(L,0);b.copyToChannel(R,1);T[n]=b}));
export const preparer=(...L)=>Promise.all(L.map(calculer));
export function musique(n){voulu=n;joue()}
// choix du joueur : « carte », un titre du jeu, « moi:* » (toutes ses musiques) ou « moi:<id> »
export function musiqueCombat(piste){const t=opt.titres;musique(t.startsWith('moi:')&&mesMusiques.length&&(t==='moi:*'||mesMusiques.some(m=>'moi:'+m.id===t))?t:MUSIQUES[t]?t:piste)}
function arreter(){if(cours){const {s,g}=cours,t=ac.currentTime;g.gain.setTargetAtTime(0,t,.12);s.stop(t+.8);cours=null}if(lecteur&&!lecteur.paused)lecteur.pause()}
async function joue(){if(!ac||nomC===voulu)return;const n=voulu,moi=++attente;
  if(n.startsWith('moi:')){arreter();nomC=n;fichier(n.slice(4));return}
  if(n&&!T[n]){await calculer(n);if(moi!==attente)return}
  arreter();nomC=n;if(!n)return;if(document.documentElement.classList.contains('tact'))for(const k in T)if(k!==n&&k!=='menu'&&k!=='victoire'){delete T[k];delete calcul[k]}const t=ac.currentTime,s=ac.createBufferSource(),g=ac.createGain();s.buffer=T[n];s.loop=n!=='victoire';s.connect(g).connect(gM);g.gain.value=n==='victoire'?1.15:1;s.start(t+.04);cours={s,g}}

// musiques du joueur : gardées dans son navigateur, jamais envoyées
export const mesMusiques=[];let lecteur=null,base=null,suite=[];
const magasin=m=>base&&base.transaction('titres',m).objectStore('titres');
export const charger=()=>new Promise(ok=>{let q;const fin=()=>ok();setTimeout(fin,2500);try{q=indexedDB.open('jutsu-zen',1)}catch(e){return fin()}q.onupgradeneeded=()=>q.result.createObjectStore('titres',{keyPath:'id'});q.onerror=q.onblocked=fin;q.onsuccess=()=>{base=q.result;try{const r=magasin('readonly').getAll();r.onsuccess=()=>{mesMusiques.push(...r.result);fin()};r.onerror=fin}catch(e){fin()}}});
export async function ajouter(f){if(!/^audio\//.test(f.type)&&!/\.(mp3|m4a|aac|ogg|opus|wav|flac|webm)$/i.test(f.name))return'format';if(f.size>60e6)return'taille';
  const lisible=await new Promise(r=>{const a=new Audio(),u=URL.createObjectURL(f),z=v=>{URL.revokeObjectURL(u);r(v)};a.onloadedmetadata=()=>z(true);a.onerror=()=>z(false);setTimeout(()=>z(true),4000);a.src=u});if(!lisible)return'format';
  const m={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),nom:f.name.replace(/\.[^.]+$/,'').slice(0,80),blob:f};mesMusiques.push(m);
  return new Promise(ok=>{if(!base)return ok('session');try{const r=magasin('readwrite').put(m);r.onsuccess=()=>ok('');r.onerror=()=>ok('session')}catch(e){ok('session')}})}
export function retirer(id){const i=mesMusiques.findIndex(m=>m.id===id);if(i>=0)mesMusiques.splice(i,1);try{magasin('readwrite')?.delete(id)}catch(e){}if(nomC==='moi:'+id||!mesMusiques.length&&nomC.startsWith('moi:'))musique('menu')}
export let titreEnCours='';
function fichier(id){const toutes=id==='*';if(toutes&&!suite.length)suite=[...mesMusiques].sort(()=>Math.random()-.5);const m=toutes?suite.pop():mesMusiques.find(m=>m.id===id);if(!m)return;titreEnCours=m.nom;
  if(!lecteur)lecteur=new Audio();if(lecteur.src)URL.revokeObjectURL(lecteur.src);lecteur.src=URL.createObjectURL(m.blob);lecteur.loop=!toutes;lecteur.onended=()=>nomC==='moi:*'&&fichier('*');volumes();lecteur.play().catch(()=>{})}
export const etatSon=()=>({ac:ac?.state,voulu,nomC,piste:cours?.s.buffer.duration,lecteur:lecteur&&{joue:!lecteur.paused,t:lecteur.currentTime,vol:lecteur.volume}});
