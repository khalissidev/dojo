// Téléphone et tablette : le stick et les boutons à l'écran, le plein écran, et l'ajout à l'écran d'accueil.
import {CHARS} from './fiches.js';
import {opt,garder,poserTact,viderTact,tactile} from './touches.js';
const $=i=>document.getElementById(i),B=document.body;
const T=(d,p='')=>`<svg viewBox="0 0 48 48" aria-hidden="true"><path d="${d}"/>${p}</svg>`;
// nom, action(s) envoyée(s), dessin ; les jutsus montrent le signe du combattant
const BT=[['a','Frapper','a',T('M42 6 20 28M42 6l-3 9-15 17-8-8L33 9zM10 26l12 12M14 34l-8 8')],['u','Sauter','u',T('M10 26 24 12l14 14M10 39l14-14 14 14')],['h','Puissant','h',T('M24 5l5 12 13-3-8 11 9 9-13 0-3 11-7-10-12 5 4-12L3 21l13-2z')],['o','Esquive','o',T('M8 12l12 12L8 36M24 12l12 12-12 12')],['g','Grappin','g',T('M24 6v20M24 26c-9 0-12 6-10 12M24 26c9 0 12 6 10 12M24 26v16','<circle cx="24" cy="8" r="4"/>')],['e','Prendre','e',T('M14 26V13a3 3 0 0 1 6 0v9M20 22V9a3 3 0 0 1 6 0v13M26 22V11a3 3 0 0 1 6 0v13M32 24v-7a3 3 0 0 1 6 0v13c0 8-5 13-13 13-7 0-10-4-16-13-2-4 2-6 5-3l3 3')],
 ['s','Jutsu 1','s',''],['s2','Jutsu 2','ds',''],['x','Ultime','x',''],['ev','Éveil','dx','']];
let X=null,moiC=-1;const etat={};
export function installerTactile(x){X=x;if(!tactile())return;B.classList.add('tactile');
  const e=document.createElement('div');e.id='tact';e.innerHTML=`<div id="tzone"><div id="tstick"><i></i></div></div>${BT.map(([k,n,,d])=>`<button id="tb_${k}" data-k="${k}" tabindex="-1" aria-label="${n}">${d||'<b lang="ja"></b>'}<small>${n}</small></button>`).join('')}`;$('hud').after(e);
  const tourne=document.createElement('div');tourne.id='tourne';tourne.innerHTML='<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="38" y="14" width="44" height="80" rx="8"/><path d="M52 24h16M96 60a40 40 0 0 1-30 42M66 92v12h12"/></svg><b>Tourne ton téléphone</b><span>Jutsu Zen se joue à l’horizontale.</span>';B.append(tourne);
  // le stick naît là où le pouce se pose ; il suit le pouce s'il s'éloigne
  const Z=$('tzone'),S=$('tstick'),P=S.firstChild,R=74;let id=null,cx=0,cy=0;const dir=(dx,dy)=>{const m=Math.hypot(dx,dy),z=22,a=m<z?null:Math.atan2(dy,dx),c=a===null?0:Math.cos(a),s=a===null?0:Math.sin(a);poserTact('l',c<-.38);poserTact('r',c>.38);poserTact('d',s>.52);poserTact('u',s<-.62&&m>40)};
  const bouge=e=>{let dx=e.clientX-cx,dy=e.clientY-cy;const m=Math.hypot(dx,dy);if(m>R*1.25){const k=1-R*1.25/m;cx+=dx*k;cy+=dy*k;dx=e.clientX-cx;dy=e.clientY-cy;S.style.translate=`${cx-95}px ${cy-95}px`}const q=Math.min(1,R/Math.max(1,Math.hypot(dx,dy)));P.style.translate=`${dx*q}px ${dy*q}px`;dir(dx,dy)};
  const lache=e=>{if(e.pointerId!==id)return;id=null;S.classList.remove('la');S.style.translate='';P.style.translate='';for(const a of 'lrud')poserTact(a,false)};
  Z.addEventListener('pointerdown',e=>{if(id!==null)return;e.preventDefault();id=e.pointerId;Z.setPointerCapture?.(id);cx=e.clientX;cy=e.clientY;S.classList.add('la');S.style.translate=`${cx-95}px ${cy-95}px`;bouge(e)});Z.addEventListener('pointermove',e=>{if(e.pointerId===id)bouge(e)});for(const n of ['pointerup','pointercancel','lostpointercapture'])Z.addEventListener(n,lache);
  for(const [k,,A] of BT){const b=$('tb_'+k);let q=null;const fin=e=>{if(e.pointerId!==q)return;q=null;b.classList.remove('la');for(const a of A)poserTact(a,false,k)};
    b.addEventListener('pointerdown',e=>{e.preventDefault();if(q!==null)return;q=e.pointerId;b.setPointerCapture?.(q);b.classList.add('la');for(const a of A)poserTact(a,true,k);if(opt.secousse)navigator.vibrate?.(8)});for(const n of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,fin)}
  // Safari : ni zoom, ni loupe, ni page qui glisse pendant le combat
  e.addEventListener('touchstart',v=>v.preventDefault(),{passive:false});e.addEventListener('touchmove',v=>v.preventDefault(),{passive:false});for(const n of ['gesturestart','dblclick'])document.addEventListener(n,v=>v.preventDefault(),{passive:false});
  reglerTactile();
  // pas de plein écran « à la demande » : il annule la mise à l'échelle de la page. L'icône de l'écran d'accueil, elle, ouvre le jeu en plein écran.
  addEventListener('click',()=>{try{if(installee())screen.orientation?.lock?.('landscape')?.catch?.(()=>{})}catch(e){}},{once:true})}
export function reglerTactile(){B.style.setProperty('--tt',{0:.98,1:1.14,2:1.3}[opt.tacT]??1);B.style.setProperty('--to',{0:.45,1:.75,2:1}[opt.tacO]??.75)}
// à chaque image du combat : signes du combattant, ultime prêt, jutsus disponibles, arme à portée
const met=(k,v,f)=>{if(etat[k]!==v){etat[k]=v;f(v)}};
export function etatTactile(f,{prix,eveil,pres}){if(!B.classList.contains('tactile'))return;const c=CHARS[f.c];
  if(moiC!==f.c){moiC=f.c;for(const [k,s] of [['s',c.a.k],['s2',c.b.k],['x',c.ku],['ev',c.ev.k]])$('tb_'+k).firstChild.textContent=s}
  met('en',Math.round(f.en),v=>$('tb_x').style.setProperty('--en',v/100));met('pl',f.en>=100,v=>$('tb_x').classList.toggle('pret',v));met('pr',f.en>=prix,v=>{for(const k of ['s','s2'])$('tb_'+k).classList.toggle('vide',!v)});
  met('ev',!!eveil,v=>$('tb_ev').classList.toggle('pret',v));const m=pres?'pres':f.sec?'jet':f.arm!=='poings'?'tient':'';met('e',m,v=>{const b=$('tb_e');b.classList.toggle('pret',v==='pres'||v==='jet');b.classList.toggle('vide',!v);b.lastChild.textContent=v==='jet'?'Jeter':v==='tient'?'Lâcher':'Prendre'})}
export const finTactile=()=>viderTact();
// ---------- ajouter le jeu à l'écran d'accueil ou au bureau (version web) ----------
let invite=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();invite=e;montrerAjout()});addEventListener('appinstalled',()=>{invite=null;$('ajout')?.remove();$('bajout')?.remove()});
export const installee=()=>matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches&&!document.fullscreenElement||navigator.standalone===true;
const iOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||/mac/i.test(navigator.platform||'')&&navigator.maxTouchPoints>1;
const PART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M8 7l4-4 4 4M7 11H5v10h14V11h-2"/></svg>',PLUS='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v16H4zM12 8v8M8 12h8"/></svg>';
export function montrerAjout(){if(!window.JZ_WEB||window.DOJO||installee()||!(invite||iOS))return;if(!$('bajout')){const b=document.createElement('button');b.id='bajout';b.innerHTML=PLUS+`<span>${tactile()?'Ajouter à l’écran d’accueil':'Installer sur le bureau'}</span>`;b.onclick=ouvrirAjout;$('menu').append(b)}let vu=false;try{vu=localStorage.getItem('jutsu-zen-ajout')}catch(e){}if(iOS&&!vu)ouvrirAjout()}
async function ouvrirAjout(){X?.clic?.();try{localStorage.setItem('jutsu-zen-ajout','1')}catch(e){}if(invite){const i=invite;invite=null;await i.prompt();const r=await i.userChoice.catch(()=>null);if(r?.outcome!=='accepted')invite=i;return}
  let e=$('ajout');if(!e){e=document.createElement('div');e.id='ajout';e.setAttribute('role','dialog');e.innerHTML=`<div><img src="icone-app-192.png" alt=""><h3>Mets Jutsu Zen sur ton écran d’accueil</h3><ol><li>Touche ${PART} <b>Partager</b> dans Safari.</li><li>Choisis ${PLUS} <b>Sur l’écran d’accueil</b>, puis <b>Ajouter</b>.</li><li>Lance le jeu depuis sa nouvelle icône : il s’ouvre en plein écran.</li></ol><p>Fais-le avant de créer ton compte : l’appli garde sa propre sauvegarde.</p><button class="bt fort">J’ai compris</button></div>`;B.append(e);e.onclick=v=>{if(v.target===e||v.target.closest('button'))e.hidden=true}}e.hidden=false}
