// Réglages enregistrés, clavier et manettes.
import {CHARS} from './fiches.js';
// Onze actions, avec deux touches possibles pour chacune (la seconde peut rester vide). Les trois dernières sont des raccourcis, on peut aussi s'en passer : maintenir l'attaque la rend puissante,
// deux fois à gauche ou à droite esquive, bas + attaque jette l'objet, la touche « prendre » ramasse, échange ou lâche une arme, bas + ultime déclenche l'éveil.
export const ACTIONS=[['l','Gauche'],['r','Droite'],['u','Sauter / haut'],['d','Bas'],['a','Frapper / tirer'],['s','Jutsu'],['x','Ultime'],['e','Prendre / jeter / lâcher'],['h','Coup puissant'],['o','Esquive'],['g','Grappin']];
// codes physiques : KeyW est la touche Z d'un clavier français ; Souris0 est le clic gauche, Souris2 le clic droit
export const DEFAUT=[{l:'KeyA',r:'KeyD',u:'KeyW',d:'KeyS',a:'Souris0',s:'KeyG',x:'KeyX',e:'KeyE',h:'KeyR',o:'KeyQ',g:'KeyT'},{l:'ArrowLeft',r:'ArrowRight',u:'ArrowUp',d:'ArrowDown',a:'KeyF',s:'Souris2',x:'KeyC',e:'KeyV',h:'',o:'',g:''}];
// manette : numéros des boutons, deux possibles par action (-1 : aucun)
export const ACTIONSM=[['u','Sauter'],['a','Attaque rapide'],['h','Coup puissant'],['e','Prendre, jeter ou lâcher'],['o','Esquive'],['s','Jutsu (bas pour le second)'],['x','Ultime (bas pour l’éveil)'],['g','Grappin'],['menu','Pause']];
export const DEFAUTM={u:[0,-1],a:[2,-1],h:[3,-1],e:[1,-1],o:[6,7],s:[5,-1],x:[4,-1],g:[10,11],menu:[9,-1]};
const copieM=m=>Object.fromEntries(ACTIONSM.map(([a])=>[a,[...m[a]]]));
export const opt={lvl:1,robot:true,pick:[0,1],vies:3,temps:0,objets:true,musique:60,effets:80,qualite:-1,secousse:true,manettes:true,titres:'carte',carte:0,ips:0,compteur:false,nivAuto:2,nivHaut:1,peaux:{},ban:'clan',titre:'nouveau',tacT:1,tacO:1,touches:DEFAUT.map(k=>({...k})),zone:.5,pad:copieM(DEFAUTM),noms:{}};
const BOUTONS=[0,1,2,3,4,5,6,7,8,9,10,11,17]; // la croix sert à se déplacer, le bouton central appartient à la console
const CLE='duel-grappin'; // ancien nom gardé pour ne pas perdre les réglages
function partage(T,j,a,c){if(c)for(const i of [0,1])for(const [b] of ACTIONS)if(T[i][b]===c&&!(i===j&&b===a))return[i,b];return null}
try{const o=JSON.parse(localStorage.getItem(CLE)||'{}'),dans=(n,l)=>{if(l.includes(o[n]))opt[n]=o[n]};
  dans('lvl',[0,1,2]);dans('manettes',[true,false]);if(typeof o.titres==='string'&&o.mus===2)opt.titres=o.titres.slice(0,200);if(Number.isInteger(o.carte)&&o.carte>=0&&o.carte<=6)opt.carte=o.carte;dans('vies',[1,2,3,4,5]);dans('temps',[0,3,5]);dans('objets',[true,false]);dans('secousse',[true,false]);dans('qualite',[-1,0,1,3]);dans('ips',[0,60,120,144,240]);dans('compteur',[true,false]);dans('tacT',[0,1,2]);dans('tacO',[0,1,2]);dans('zone',[.35,.5,.68]);dans('nivAuto',[1,2,3,4]);dans('nivHaut',[1,2,3,4]);if(o.peaux&&typeof o.peaux==='object')opt.peaux=o.peaux;for(const n of ['ban','titre'])if(typeof o[n]==='string')opt[n]=o[n].slice(0,20);
  for(const n of ['musique','effets'])if(typeof o[n]==='number'&&o[n]>=0&&o[n]<=100)opt[n]=o[n];
  if(Array.isArray(o.pick)&&o.pick.length===2&&o.pick.every(p=>Number.isInteger(p)&&p>=0&&p<=CHARS.length))opt.pick=o.pick;
  if(o.v===6&&Array.isArray(o.touches)&&o.touches.length===2){const pris=new Set(o.touches.flatMap(k=>Object.values(k||{})));o.touches.forEach((k,i)=>{if(k&&!k.e){k.e=[DEFAUT[i].e,'KeyR','KeyT','KeyB','KeyN','KeyY','KeyU','KeyH'].find(c=>!pris.has(c));pris.add(k.e)}});o.v=7} // réglages d'avant : la nouvelle action prend une touche libre
  if(o.v===7&&Array.isArray(o.touches)&&o.touches.length===2){const pris=new Set(o.touches.flatMap(k=>Object.values(k||{})));o.touches.forEach((k,i)=>{if(k)for(const a of 'hog'){k[a]=i?'':[DEFAUT[0][a],'KeyR','KeyT','KeyQ','KeyY','KeyU','KeyB','KeyN','KeyH'].find(c=>!pris.has(c))||'';pris.add(k[a])}});o.v=8} // coup puissant, esquive et grappin au clavier : des touches encore libres
  if(o.pad&&typeof o.pad==='object'){const L=ACTIONSM.flatMap(([a])=>o.pad[a]||[NaN]),V=L.filter(n=>n>=0);if(L.length===ACTIONSM.length*2&&L.every(n=>n===-1||BOUTONS.includes(n))&&new Set(V).size===V.length&&ACTIONSM.every(([a])=>o.pad[a].some(n=>n>=0)))opt.pad=copieM(o.pad)}
  if(o.v===8&&Array.isArray(o.touches)&&o.touches.length===2){const t=o.touches.flatMap(k=>ACTIONS.map(([a])=>k?.[a]));if(t.every(c=>typeof c==='string')&&!o.touches.some((k,i)=>ACTIONS.some(([a])=>partage(o.touches,i,a,k[a]))))opt.touches=o.touches.map(k=>Object.fromEntries(ACTIONS.map(([a])=>[a,k[a]])))}
  if(o.noms&&typeof o.noms==='object')for(const k in o.noms)if(typeof o.noms[k]==='string')opt.noms[k]=o.noms[k].slice(0,3)}catch(e){}
export const garder=()=>{try{localStorage.setItem(CLE,JSON.stringify({...opt,v:8,mus:2}))}catch(e){}};

// nom affiché : clavier français par défaut, corrigé par les touches réellement tapées
const AZERTY={KeyQ:'A',KeyA:'Q',KeyW:'Z',KeyZ:'W',Semicolon:'M',KeyM:',',Comma:';',Period:':',Slash:'!',Quote:'Ù',BracketLeft:'^',BracketRight:'$',Minus:')',Equal:'=',Backquote:'²',IntlBackslash:'<',Backslash:'*',Digit1:'&',Digit2:'É',Digit3:'"',Digit4:"'",Digit5:'(',Digit6:'-',Digit7:'È',Digit8:'_',Digit9:'Ç',Digit0:'À'};
const NOM={Souris0:'Clic gauche',Souris1:'Clic molette',Souris2:'Clic droit',Souris3:'Souris 4',Souris4:'Souris 5',ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',Space:'Espace',Enter:'Entrée',ShiftLeft:'Maj gauche',ShiftRight:'Maj droite',Tab:'Tab',Backspace:'Retour',CapsLock:'Verr. maj',Insert:'Inser',Delete:'Suppr',Home:'Début',End:'Fin',PageUp:'Page haut',PageDown:'Page bas',NumpadEnter:'Pavé Entrée',NumpadAdd:'Pavé +',NumpadSubtract:'Pavé -',NumpadMultiply:'Pavé *',NumpadDivide:'Pavé /',NumpadDecimal:'Pavé .'};
export const nomTouche=c=>!c?'Aucune':NOM[c]||opt.noms[c]||AZERTY[c]||(/^Key/.test(c)?c.slice(3):/^Digit/.test(c)?c.slice(5):/^Numpad/.test(c)?'Pavé '+c.slice(6):c);
export function apprendre(e){if(/^(Key|Digit|Semicolon|Comma|Period|Slash|Quote|Bracket|Minus|Equal|Backquote|Intl|Backslash)/.test(e.code)&&e.key.length===1&&!e.shiftKey&&!e.altKey&&!e.ctrlKey&&!e.metaKey){const n=e.key.toUpperCase();if(opt.noms[e.code]!==n){opt.noms[e.code]=n;garder();return true}}return false}
export const permise=e=>e.code&&!['Escape','ControlLeft','ControlRight','AltLeft','AltRight','MetaLeft','MetaRight','ContextMenu','Unidentified'].includes(e.code)&&!/^F\d/.test(e.code)&&!e.ctrlKey&&!e.metaKey&&!e.altKey;
// Attribue une touche ; si elle servait déjà ailleurs, les deux actions échangent leurs touches.
export function attribuer(j,a,code){const T=opt.touches,avant=T[j][a],ech=partage(T,j,a,code);if(ech&&!avant&&!T[1-ech[0]][ech[1]]&&ech[1]!==a)return{seule:ech[1]};T[j][a]=code;if(ech){T[ech[0]][ech[1]]=avant;if(partage(T,ech[0],ech[1],avant)){const p=partage(T,ech[0],ech[1],avant);T[ech[0]][ech[1]]=code;T[j][a]=avant;return{refus:p}}}garder();return ech}
export function reinitialiser(j){const T=opt.touches,D=DEFAUT[j],autre=T[1-j],pris=new Set(Object.values(D));T[j]={...D};
  if(Object.values(autre).some(c=>c&&pris.has(c)))T[1-j]={...DEFAUT[1-j]};garder()} // évite deux actions sur la même touche

// Attribue un bouton de manette ; s'il servait ailleurs, les deux actions échangent. Aucune action ne se retrouve sans bouton.
export function attribuerM(a,q,n){const P=opt.pad,avant=P[a][q];if(avant===n)return null;for(const [b] of ACTIONSM)for(const i of [0,1])if(P[b][i]===n&&!(b===a&&i===q)){if(avant<0&&b!==a&&P[b][1-i]<0)return{seule:b};P[b][i]=avant;P[a][q]=n;garder();return{ech:b}}P[a][q]=n;garder();return null}
export function reinitialiserM(){opt.pad=copieM(DEFAUTM);garder()}
const held=new Set(),taps=new Set(); // taps : appuis brefs gardés jusqu'à la prochaine image
const libre=c=>!c||!opt.touches.some(k=>Object.values(k).includes(c));
// certains claviers virtuels ne donnent pas de code : on se rabat sur la lettre
const depuisLettre=k=>k===' '?'Space':/^[a-z]$/i.test(k||'')?Object.keys(AZERTY).find(c=>AZERTY[c]===k.toUpperCase())||'Key'+k.toUpperCase():k||'';
const code=c=>c==='KeyM'&&libre('KeyM')?'Semicolon':c==='Space'&&libre('Space')?opt.touches[0].u:c; // la barre d'espace fait aussi sauter // le M marche en AZERTY comme en QWERTY
// écran tactile : le stick et les boutons parlent directement en actions. Deux boutons peuvent tenir la même (bas + jutsu)
const tenusT=new Map(),tapsT=new Set();
export function poserTact(a,on,qui='stick'){const s=tenusT.get(a)||new Set();if(on){if(!s.has(qui)){if(!s.size||qui!=='stick')tapsT.add(a);s.add(qui)}}else s.delete(qui);tenusT.set(a,s)}
export const viderTact=()=>{tenusT.clear();tapsT.clear()};const tientT=a=>!!tenusT.get(a)?.size;
export const tactile=()=>document.documentElement.classList.contains('tact');
export const relacher=()=>{held.clear();taps.clear();tapsT.clear()}, videAppuis=()=>{taps.clear();tapsT.clear()};
export function appui(e){const c=code(e.code||depuisLettre(e.key));if(libre(c))return false;held.add(c);if(!e.repeat)taps.add(c);return true}
export const releve=e=>held.delete(code(e.code||depuisLettre(e.key)));
export function action(e){const c=code(e.code);for(const i of [0,1])for(const [a] of ACTIONS)if(opt.touches[i][a]===c)return[i,a];return null}
export const estTenue=()=>[...held];
// Une manette ne compte qu'après un vrai appui sur un de ses boutons, et seulement si le navigateur la reconnaît :
// certains casques, volants ou pilotes se font passer pour une manette au stick bloqué, ce qui ferait avancer le combattant tout seul.
const vues=new Map();
// Un stick usé ne revient plus tout à fait au centre. S'il reste immobile un moment sans être poussé à fond, c'est là qu'est son vrai centre.
function recentrer(v,p){const X=p.axes[0]||0,Y=p.axes[1]||0,t=performance.now(),q=v.q||(v.q={x:X,y:Y,t});if(Math.hypot(X-q.x,Y-q.y)>.035){q.x=X;q.y=Y;q.t=t}
  if(Math.hypot(X,Y)<.14)v.ax=[X,Y];else if(t-q.t>1400&&Math.hypot(q.x,q.y)<.72)v.ax=[q.x,q.y]}
function manettes(){let L=[];if(!opt.manettes)return L;try{L=[...(navigator.getGamepads?.()||[])].filter(p=>p&&p.connected!==false&&p.mapping==='standard')}catch(e){}
  return L.filter(p=>{let v=vues.get(p.index);if(!v)vues.set(p.index,v={repos:false,ok:false,ax:[0,0]});recentrer(v,p);const b=[0,1,2,3,4,5,9,12,13,14,15].some(n=>p.buttons[n]?.pressed);if(!b)v.repos=true;else if(v.repos&&!v.ok){v.ok=true}return v.ok})}
// comme dans les jeux de combat à plateformes : A sauter, X attaque, Y coup puissant, B prendre ou jeter, gâchettes esquive ; RB jutsu, LB ultime, clic d'un stick grappin
export function manette(i){
  const p=manettes()[i];if(!p)return null;const r=vues.get(p.index).ax,b=n=>!!p.buttons[n]?.pressed,x=(p.axes[0]||0)-r[0],y=(p.axes[1]||0)-r[1];
  const z=opt.zone,m={l:x<-z||b(14),r:x>z||b(15),up:y<-z-.05||b(12),d:y>z+.05||b(13),ok:b(0),non:b(1),start:b(9),tg:b(4),td:b(5),tg2:b(6),td2:b(7),y:b(3)};for(const [a] of ACTIONSM)m[a]=opt.pad[a].some(n=>n>=0&&b(n));if(p.buttons.some(q=>q?.pressed)||m.l||m.r||m.up||m.d){auPad=true;sony=/054c|dualshock|dualsense|playstation|wireless controller/i.test(p.id)}return m}
// dernier appareil utilisé : l'affichage montre ses boutons à lui
let auPad=false,sony=false;for(const e of ['keydown','pointerdown'])globalThis.addEventListener?.(e,()=>{auPad=false},true);
export const padActif=()=>auPad;
const NOMM={ps:['✕','○','□','△','L1','R1','L2','R2','Create','Options','L3','R3'],xb:['A','B','X','Y','LB','RB','LT','RT','Affichage','Menu','Stick G (clic)','Stick D (clic)']};
export const bouton=(n,ps=sony)=>n<0||n===undefined?'Aucun':n==='stick'?'Stick gauche':n===17?'Pavé tactile':NOMM[ps?'ps':'xb'][n]||'Bouton '+n;export const estSony=()=>sony;
const NOMT={a:'Frapper',u:'Sauter',h:'Puissant',o:'Esquive',g:'Grappin',e:'Main',s:'Jutsu',x:'Ultime',l:'Stick',r:'Stick',d:'Stick bas'};
export const nomAction=a=>!auPad&&tactile()?NOMT[a]:auPad?bouton('lrd'.includes(a)?'stick':opt.pad[a].find(n=>n>=0)):nomTouche(opt.touches[0][a]||opt.touches[1][a]);
// réglages : le prochain bouton enfoncé (ceux déjà tenus au départ ne comptent pas)
// stick droit : fait défiler les pages longues
export const defile=()=>{const p=manettes()[0],v=p?.axes[3]||0;return Math.abs(v)>.25?v:0};
export function prochainBouton(st){const L=new Set();for(const p of manettes())for(const n of [...BOUTONS,12,13,14,15])if(p.buttons[n]?.pressed||p.buttons[n]?.value>.5)L.add(n);const avant=st.avant;st.avant=L;if(!avant)return null;for(const n of L)if(!avant.has(n))return n;return null}
// la manette vibre quand un coup porte (réglage « Secousses »)
export function vibrer(force,ms){if(!opt.secousse)return;for(const p of manettes())try{p.vibrationActuator?.playEffect?.('dual-rumble',{duration:ms,strongMagnitude:Math.min(1,force),weakMagnitude:Math.min(1,force*.7)})?.catch?.(()=>{})}catch(e){}}
export function human(i){const k=opt.touches[i],I={n:{}};for(const a in k){I[a]=held.has(k[a])||taps.has(k[a]);if(taps.has(k[a]))I.n[a]=true;if(!i&&(tientT(a)||tapsT.has(a))){I[a]=true;if(tapsT.has(a))I.n[a]=true}}I.up=I.u;const m=manette(i);if(m)for(const a in m)I[a]=I[a]||m[a];return I}
