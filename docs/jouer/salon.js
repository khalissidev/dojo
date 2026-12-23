// Le lobby du menu : le groupe en haut à gauche, les notifications en bas à gauche, et l'annonce d'une invitation.
import {vueBan} from './cartes.js';
import {CHARS} from './fiches.js';
import {S,moi,membres,rejoindreInvitation,quitterGroupe,lireNotifs,retirerNotif,chefGroupe,EXPIRE} from './social.js';
const $=i=>document.getElementById(i),ec=t=>String(t??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
let X=null,ouvert=false,annonce=null,vuAnn=new Set();
const mets=(q,h)=>{if(q.dataset.h!==h){q.dataset.h=h;q.innerHTML=h;return true}};
const age=t=>{const m=Math.floor((Date.now()-t)/60000);return m<1?'à l’instant':`il y a ${m} minute${m>1?'s':''}`};
const visage=p=>vueBan(p.moi||p.code===moi.code?S.carte?.().ba:p.ba);
export function installerSalon(x){X=x;
  $('ntbouton').onclick=()=>{ouvert=!ouvert;X.clic();if(ouvert)lireNotifs();peindreSalon()};
  $('ntliste').onclick=e=>{const b=e.target.closest('button');if(!b)return;const {i,f}=b.dataset;if(i)entrer(i);if(f){X.clic();retirerNotif(f)}peindreSalon()};
  $('groupe').onclick=e=>{const b=e.target.closest('button');if(!b)return;X.clic();const g=b.dataset.g;if(g==='plus')X.amis();if(g==='quitter')quitterGroupe();if(g==='mode')X.jouer();if(b.dataset.j)X.fiche(b.dataset.j);peindreSalon()};
  $('oui').onclick=()=>{if(annonce)entrer(annonce.id)};$('non').onclick=()=>{X.clic();annonce=null;peindreSalon()};setInterval(peindreSalon,1000)}
function entrer(id){const r=rejoindreInvitation(id);X.valide();annonce=null;if(r==='ok'){ouvert=false;X.lobby()}else X.dire({expire:'Cette invitation a expiré.',plein:'Ce groupe est complet.',parti:'Ce groupe n’existe plus.'}[r]||'');peindreSalon()}
export function peindreSalon(){if(!X)return;const e=X.ecran(),N=S.notifs,neuf=N.filter(n=>!n.lu).length;
  // annonce d'une invitation, partout sauf en combat
  for(const n of N)if(n.ty==='inv'&&!vuAnn.has(n.id)&&Date.now()-n.t<EXPIRE){vuAnn.add(n.id);annonce={...n,fin:Date.now()+12000};X.signal()}
  if(annonce&&(Date.now()>annonce.fin||!N.some(n=>n.id===annonce.id)))annonce=null;$('defi').hidden=!annonce||['combat','versus','avant'].includes(e);if(annonce)mets($('defiq'),`<img src="${visage(annonce.p)}" alt=""><p><b>${ec(annonce.p.n)}</b>t’invite dans son groupe</p>`);
  if(e!=='menu'){ouvert=false;return}
  // groupe
  const M=S.groupe?membres():[],chef=chefGroupe(),jeSuis=!S.groupe||chef?.moi;const L=M.length?M:[{moi:true,n:moi.pseudo||'Toi',k:moi.perso}];
  mets($('groupe'),`<ul>${L.map(p=>`<li class="${p.moi?'moi':''}">${p.moi?'':`<button data-j="${p.code}" title="Voir son profil">`}<span><img src="${visage(p)}" alt=""></span><b>${ec(p.n||'Toi')}</b>${p.moi?'':'</button>'}${M.length&&p.code===chef?.code?'<em>Chef</em>':''}</li>`).join('')}${L.length<4?'<li class="plus"><button data-g="plus" aria-label="Inviter un ami"><span>+</span><b>Inviter</b></button></li>':''}</ul>${M.length?`<div class="gmode">${jeSuis?'<button data-g="mode" class="fort">Choisir un mode</button>':`<span>${ec(chef?.n||'Le chef')} choisit le mode</span>`}<button data-g="quitter">Quitter</button></div>`:''}`);
  // notifications
  $('ntbouton').classList.toggle('neuf',neuf>0);mets($('ntbouton'),`Notifications${neuf?`<em>${neuf}</em>`:''}`);$('ntpanneau').hidden=!ouvert;if(!ouvert)return;if(neuf)lireNotifs();
  mets($('ntliste'),N.length?[...N].reverse().map(n=>{const vieux=Date.now()-n.t>EXPIRE;return n.ty==='inv'?`<li class="inv"><img src="${visage(n.p)}" alt=""><p><b>${ec(n.p.n)}</b> t’a invité <small>${vieux?'Expirée':age(n.t)}</small></p>${vieux?`<button class="mini" data-f="${n.id}">Retirer</button>`:`<button class="mini fort" data-i="${n.id}">Rejoindre</button>`}</li>`:''}).join(''):'<li class="rien">Rien pour le moment. Les invitations de tes amis arrivent ici.</li>');}
