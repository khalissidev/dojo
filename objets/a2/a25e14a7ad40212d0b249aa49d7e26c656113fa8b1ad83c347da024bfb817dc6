// Le tchat (amis et groupe, avec les emotes) et la fiche d'un joueur : on clique sur quelqu'un pour voir son rang et l'ajouter.
import {CHARS} from './fiches.js';
import {statut,S,moi,amis,membres,ajouter,retirer,inviter,envoyerMessage,trouver,lireConv,GROUPE} from './social.js';
import {EMOTES,dessin,gagneE} from './emotes.js';
import {rang,embleme} from './rangs.js';
import {vueBan,carte} from './cartes.js';
import {C} from './compte.js';
const $=i=>document.getElementById(i),ec=t=>String(t??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
let X=null,ouvert=false,qui='',emo=false,fiche='',dit='',ditT=0,avant=0;
const mets=(q,h)=>{if(q.dataset.h!==h){q.dataset.h=h;q.innerHTML=h;return true}};
const visage=p=>vueBan(p.moi||p.code===moi.code?S.carte?.().ba:p.ba),heure=t=>new Date(t).toLocaleTimeString('fr',{hour:'2-digit',minute:'2-digit'});
const OU=['menu','jouer','ligne','ranked','deux','casier','boutique','defis','rangs','carriere','fin'];
const parler=t=>{dit=t;ditT=Date.now()+3500;peindreBavard()};
export function installerBavard(x){X=x;
  $('tcbouton').onclick=()=>{ouvert?fermer():ouvrirTchat()};$('tcfermer').onclick=()=>fermer();
  $('tcgens').onclick=e=>{const b=e.target.closest('[data-q]');if(!b)return;qui=b.dataset.q;emo=false;X.clic();peindreBavard();$('tctexte').focus()};
  $('tcemo').onclick=()=>{emo=!emo;X.clic();peindreBavard()};
  $('tcemotes').onclick=e=>{const b=e.target.closest('[data-e]');if(b){envoyer('em:'+b.dataset.e);emo=false;peindreBavard()}};
  $('tcform').onsubmit=e=>{e.preventDefault();const t=$('tctexte');if(envoyer(t.value))t.value=''};
  $('tctete').onclick=e=>{const b=e.target.closest('[data-j]');if(b)ouvrirFiche(b.dataset.j)};
  $('fjoueur').onclick=e=>{if(e.target===$('fjoueur')){fermerFiche();return}const b=e.target.closest('[data-f]');if(!b)return;X.clic();const c=fiche,f=b.dataset.f;if(f==='fermer'){fermerFiche();return}
    if(f==='ajouter'){ajouter(c)}if(f==='retirer')retirer(c);if(f==='inviter'){const r=inviter({code:c});parlerF({ok:'Invitation envoyée.',plein:'Ton groupe est complet.',absent:'Ce joueur vient de partir.',pseudo:'Choisis d’abord un pseudo.'}[r])}if(f==='ecrire'){fermerFiche();ouvrirTchat(c);return}peindreBavard()};
  setInterval(peindreBavard,700)}
let ditF='',ditFT=0;const parlerF=t=>{ditF=t;ditFT=Date.now()+4000};
export function ouvrirTchat(c=''){if(c)qui=c;ouvert=true;emo=false;X.clic();peindreBavard();$('tctexte').focus({preventScroll:true})}
function fermer(){ouvert=false;X.clic();peindreBavard();X.focus?.()}
export const tchatOuvert=()=>ouvert||!!fiche;
export function echapper(){if(fiche){fermerFiche();return true}if(ouvert){fermer();return true}return false}
function envoyer(t){if(!qui)return false;const r=envoyerMessage(qui,t);X.clic();if(r!=='ok'){if(r!=='vide')parler({absent:'Pas en ligne : réessaie quand il ouvrira le jeu.',vite:'Doucement, une seconde.',ami:'Il faut être amis tous les deux.'}[r]);return false}peindreBavard();return true}
export function ouvrirFiche(c){if(!c)return;fiche=c;ditF='';X.clic();peindreBavard();$('fjoueur').querySelector('button')?.focus({preventScroll:true})}
function fermerFiche(){fiche='';X.clic();peindreBavard();X.focus?.()}
export function peindreBavard(){if(!X)return;const e=X.ecran(),la=OU.includes(e),nl=Object.values(S.nonlus).reduce((a,b)=>a+b,0);if(!la){ouvert=false;fiche=''}
  if(nl>avant&&la)X.signal();avant=nl;
  $('tcbouton').hidden=!la||ouvert||!moi.pseudo;$('tcbouton').classList.toggle('neuf',nl>0);mets($('tcbouton'),`Tchat${nl?`<em>${nl}</em>`:''}`);
  $('tchat').hidden=!ouvert;if(ouvert)tchat();$('fjoueur').hidden=!fiche;if(fiche)peindreFiche()}
function tchat(){const A=amis().amis.filter(p=>p.lien==='ami'),M=S.groupe?membres():[],G=M.length>1,L=[...(G?[{q:GROUPE,n:'Groupe',s:M.filter(m=>!m.moi).map(m=>m.n).join(', '),on:true}]:[]),...A.map(p=>({q:p.code,n:p.n,k:p.k,s:statut(p),on:p.etat!=='absent',p}))];
  if(!L.some(l=>l.q===qui))qui=L[0]?.q||'';
  mets($('tcgens'),L.map(l=>`<button data-q="${l.q}" aria-pressed="${l.q===qui}" class="${l.on?'on':''}">${l.q===GROUPE?'<i lang="ja" aria-hidden="true">組</i>':`<img src="${visage(l)}" alt="">`}<span><b>${ec(l.n)}</b><small>${ec(l.s)}</small></span>${S.nonlus[l.q]?`<em>${S.nonlus[l.q]}</em>`:''}</button>`).join('')||'<p class="rien">Ajoute un ami, ou entre dans un groupe : vous pourrez vous écrire ici.</p>');
  const l=L.find(l=>l.q===qui);$('tccote').hidden=!l;if(!l)return;if(S.nonlus[qui]){delete S.nonlus[qui];avant=0}
  mets($('tctete'),l.q===GROUPE?`<b>Groupe</b><span>${M.map(m=>m.moi?'Toi':`<button data-j="${m.code}">${ec(m.n)}</button>`).join('')}</span>`:`<button data-j="${l.q}"><b>${ec(l.n)}</b></button><small class="${l.on?'on':''}">${l.s}</small>`);
  const z=$('tcfil'),bas=z.scrollHeight-z.scrollTop-z.clientHeight<60||z.dataset.q!==qui,F=lireConv(qui);z.dataset.q=qui;
  if(mets(z,F.length?F.map((m,i)=>`<li class="${m.moi?'moi':''}">${qui===GROUPE&&!m.moi&&F[i-1]?.c!==m.c?`<b>${ec(m.n)}</b>`:''}${m.x.startsWith('em:')?dessin(m.x.slice(3)):`<span>${ec(m.x)}</span>`}<small>${heure(m.t)}</small></li>`).join(''):'<li class="rien">Aucun message. Lance la discussion !</li>')||bas)if(bas)z.scrollTop=z.scrollHeight;
  $('tctexte').placeholder=l.on?`Écris ${l.q===GROUPE?'au groupe':'à '+l.n}`:`${l.n} est hors ligne`;$('tctexte').disabled=$('tcenvoi').disabled=$('tcemo').disabled=!l.on;
  $('tcdit').textContent=Date.now()<ditT?dit:'';$('tcemotes').hidden=!emo;if(emo)mets($('tcemotes'),EMOTES.filter(q=>gagneE(q.id,C.prog)).map(q=>`<button data-e="${q.id}">${dessin(q.id)}</button>`).join(''))}
function peindreFiche(){const p=trouver(fiche)||membres().find(m=>m.code===fiche);if(!p){fiche='';$('fjoueur').hidden=true;return}
  const R=rang(p.pz||0),A=amis(),ami=A.amis.find(a=>a.code===p.code),dem=A.demandes.some(a=>a.code===p.code),mo=p.code===moi.code,gr=membres().some(m=>m.code===p.code),v=p.v||0,d=p.d||0;
  mets($('fjcorps'),`<div class="fjban">${carte({n:p.n,ba:p.ba,ti:p.ti})}</div><div class="fjd"><p class="fje ${p.etat||''}">${statut(p)}</p><div class="crrang">${embleme(p.pz||0,96)}<p><b style="color:${R.c}">${R.titre}</b><span>${p.pz||0} points</span></p></div>
   <ul>${[['Niveau',p.nv||1],['Classé',`${v} V, ${d} D`],['Points',(p.pt||0).toLocaleString('fr')],['Combattant',CHARS[p.k||0].name]].map(([n,q])=>`<li><span>${n}</span><b>${q}</b></li>`).join('')}</ul>
   <div class="fja">${mo?'':ami?.lien==='ami'?`<button class="mini fort" data-f="ecrire">Écrire</button>${gr||p.etat==='absent'?'':'<button class="mini fort" data-f="inviter">Inviter dans mon groupe</button>'}<button class="mini" data-f="retirer">Retirer des amis</button>`:ami?'<span>Demande envoyée</span><button class="mini" data-f="retirer">Annuler</button>':`<button class="mini fort" data-f="ajouter">${dem?'Accepter comme ami':'Ajouter en ami'}</button>${gr||p.etat==='absent'?'':'<button class="mini" data-f="inviter">Inviter dans mon groupe</button>'}`}<button class="mini" data-f="fermer">Fermer</button></div><p class="fjdit" role="status">${Date.now()<ditFT?ditF:''}</p></div>`)}
