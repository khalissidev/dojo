// Carrière : les totaux du joueur et ses cinq derniers combats, avec le même bilan que sur l'écran de fin.
import {CHARS} from './fiches.js';
import {ARENES} from './arenes.js';
import {EQUIPE} from './vue.js';
import {rang,embleme} from './rangs.js';
import {niveau} from './peaux.js';
import {moi} from './social.js';
import {C} from './compte.js';
const $=i=>document.getElementById(i),Q=(s,r=document)=>[...r.querySelectorAll(s)],ec=t=>String(t??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
let X=null,vu=0;const cleH=()=>'jutsu-zen-combats:'+(C.cle||'_');
const nb=(v,m)=>Number.isFinite(v)?Math.max(0,Math.min(m,Math.round(v))):0;
// un combat relu n'est jamais cru sur parole
const lire=()=>{try{const L=JSON.parse(localStorage.getItem(cleH())||'[]');return Array.isArray(L)?L.filter(b=>b&&Array.isArray(b.J)&&[2,4].includes(b.J.length)&&b.J.every(j=>j&&CHARS[j.c])).slice(0,5).map(b=>({t:nb(b.t,1e14),w:nb(b.w,b.J.length-1),moi:nb(b.moi,b.J.length-1),a:nb(b.a,ARENES.length-1),mode:String(b.mode||'').slice(0,30),pts:Number.isFinite(b.pts)?Math.round(b.pts):null,d:nb(b.d,9999),J:b.J.map(j=>({c:j.c,n:String(j.n||'').slice(0,20),bot:!!j.bot,ko:nb(j.ko,99),morts:nb(j.morts,99),deg:nb(j.deg,99999),ser:nb(j.ser,999),com:nb(j.com,999),jut:nb(j.jut,999),vies:nb(j.vies,9)}))})):[]}catch(e){return[]}};
export function noter(b){try{localStorage.setItem(cleH(),JSON.stringify([b,...lire()].slice(0,5)))}catch(e){}}
export const gagneB=b=>(b.w&1)===(b.moi&1);
// le tableau du combat : deux portraits et des barres à deux, un tableau à quatre
export function bilanHTML(b){const P=X.P(),{w,moi:m,J}=b;
  if(J.length>2){const L=[['K.-O.','ko'],['Morts','morts'],['PV enlevés','deg'],['Combos','com'],['Jutsus','jut'],['Vies','vies']],O=[w,w^2,w^1,w^3];
    return`<table><tr><th></th>${L.map(l=>`<th>${l[0]}</th>`).join('')}</tr>${O.map((i,k)=>`<tr class="${k<2?'un':''} ${i===m?'moi':''}" style="--c:${EQUIPE[i]};--i:${k}"><td><img src="${P[CHARS[J[i].c].id].buste}" alt=""><b>${ec(J[i].n)}</b></td>${L.map(([n,q])=>{const v=J[i][q];return`<td class="${q!=='morts'&&v&&v===Math.max(...J.map(j=>j[q]))?'m':''}">${v}</td>`}).join('')}</tr>`).join('')}</table>`}
  const L=[['Éliminations','ko'],['Morts','morts'],['Dégâts infligés','deg',' PV'],['Combos réussis','com'],['Meilleur enchaînement','ser'],['Jutsus','jut'],['Vies restantes','vies']];
  return J.map((j,i)=>`<div class="fj ${i===w?'un':''}" style="--c:${EQUIPE[i]}"><img src="${P[CHARS[j.c].id].buste}" alt=""><span class="rg_">${i===w?'1<sup>er</sup>':'2<sup>e</sup>'}</span><p><span>${ec(j.n)}</span><i>${i===m?'Toi':j.bot?'Robot':'Adversaire'}</i></p></div>`).join('')+`<ul class="cmp">${L.map(([n,q,u=''],k)=>{const [a,c]=J.map(j=>j[q]),x=Math.max(a,c,1);return`<li style="--i:${k}"><b class="${a>c?'m':''}" data-v="${a}" data-u="${u}">${a}${u}</b><span><i style="--v:${a/x}"></i></span><em>${n}</em><span><i style="--v:${c/x}"></i></span><b class="${c>a?'m':''}" data-v="${c}" data-u="${u}">${c}${u}</b></li>`}).join('')}</ul>`}
const age=t=>{const m=Math.floor((Date.now()-t)/60000);return m<1?'À l’instant':m<60?`Il y a ${m} min`:m<1440?`Il y a ${Math.floor(m/60)} h`:`Il y a ${Math.floor(m/1440)} j`};
export function installerCarriere(x){X=x}
export function ouvrirCarriere(){vu=0;peindreCarriere()}
export function peindreCarriere(){const L=lire(),v=C.prog.v,R=rang(moi.pz),co=v.combats||0,vi=v.victoires||0;
  $('crhaut').innerHTML=`<div class="crrang">${embleme(moi.pz,92)}<p><b style="color:${R.c}">${R.titre}</b><span>${moi.pz} points</span></p></div>${[['Niveau',niveau(v.xp||0).n],['Combats',co],['Victoires',vi],['Réussite',co?Math.round(vi/co*100)+' %':'0 %'],['Éliminations',v.ejections||0]].map(([n,q])=>`<div><b>${typeof q==='number'?q.toLocaleString('fr'):q}</b><span>${n}</span></div>`).join('')}`;
  $('crliste').innerHTML=L.length?L.map((b,i)=>{const g=gagneB(b),c=CHARS[b.J[b.moi].c],e=b.J.filter((_,k)=>(k&1)!==(b.moi&1));return`<button class="${g?'g':'p'}" aria-pressed="${i===vu}" data-i="${i}"><img src="${X.P()[c.id].buste}" alt=""><span><b>${g?'Victoire':'Défaite'}</b><small>contre ${e.map(j=>ec(j.n)).join(' et ')}</small><small>${b.mode}, ${age(b.t).toLowerCase()}</small></span>${b.pts!==null?`<em class="${b.pts<0?'m':''}">${b.pts<0?'':'+'}${b.pts}</em>`:''}</button>`}).join(''):'<p class="rien">Tes cinq derniers combats s’afficheront ici. L’entraînement contre un robot immobile ne compte pas.</p>';
  const b=L[vu];$('crdetail').hidden=!b;if(b){const s=b.d%60;$('crtitre').innerHTML=`<b>${ARENES[b.a].nom}</b><span>${b.mode}, ${Math.floor(b.d/60)} min ${s<10?'0':''}${s} s</span>`;const q=$('crbilan');q.className='bilan_'+(b.J.length>2?' quatre':'');q.innerHTML=bilanHTML(b)}
  Q('#crliste button').forEach(e=>e.onclick=()=>{vu=+e.dataset.i;X.clic();peindreCarriere();$('crliste').children[vu]?.focus({preventScroll:true})})}
