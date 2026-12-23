// Écrans du compte et des défis, et annonce d'un combattant débloqué.
import {WEAPONS,CHARS} from './fiches.js';
import {AURA} from './vue.js';
import {fond,peau,CRAR,image,niveau} from './peaux.js';
import {montant} from './casier.js';
import {liste,bonus,exploits,prendre,reste,BONUS} from './quetes.js';
import {emote} from './emotes.js';
import {dojo} from './social.js';
import {synchro} from './sauvegarde.js';
import {objet,vueBan} from './cartes.js';
import {C,DEFIS,creer,connecter,inviter,sortir,defi,ouvert,solde} from './compte.js';
const $=i=>document.getElementById(i),ec=t=>String(t).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
let X={};export function installerEcrans(o){X=o;
  for(const b of $('cponglets').children)b.onclick=()=>{X.clic();onglet(b.dataset.o)};
  $('cpform').onsubmit=async e=>{e.preventDefault();if(occupe)return;occupe=true;const m=$('cpmdp'),b=$('cpok');b.disabled=true;dire('Un instant…',1);let r;
    try{if(mode==='creer'&&m.value!==$('cpmdp2').value)r='Les deux mots de passe sont différents.';else r=await(mode==='creer'?creer:connecter)($('cppseudo').value,m.value)}catch(x){console.error(x);r='Ton navigateur ne permet pas de créer un compte. Tu peux jouer en invité.'}
    occupe=false;b.disabled=false;dire(r||'');if(!r){m.value=$('cpmdp2').value='';X.fait()}else{m.select();m.focus()}};
  $('cpinvite').onclick=()=>{inviter();X.fait()};
  for(const b of document.querySelectorAll('.voir'))b.onclick=()=>{const v=$('cpmdp').type==='password';for(const i of ['cpmdp','cpmdp2'])$(i).type=v?'text':'password';b.textContent=v?'Cacher':'Voir'};
  $('cpsortir').onclick=()=>{sortir();X.changer()};onglet('creer')}
let mode='creer',occupe=false;const dire=(t,ok)=>{const e=$('cpmsg');e.textContent=t;e.classList.toggle('ok',!!ok)};
function onglet(o){mode=o;for(const b of $('cponglets').children)b.setAttribute('aria-selected',b.dataset.o===o);const c=o==='creer';$('cpdeux').hidden=!c;$('cpmdp').autocomplete=c?'new-password':'current-password';$('cpok').textContent=c?'Créer mon compte':'Me connecter';$('cpnote').textContent=c?'Retiens bien ton mot de passe : il ne peut pas être retrouvé. N’utilise pas celui d’un autre site.':'Ton compte marche sur tes appareils connectés au même compte Claude.';dire('')}
export function ouvrirCompte(pseudo=''){onglet(pseudo&&!C.cle?'creer':'connexion');if(!$('cppseudo').value)$('cppseudo').value=pseudo;if(!pseudo)onglet('creer')}
let page='jour';
const PAGES=[['jour','Du jour'],['semaine','De la semaine'],['exploits','Exploits'],['persos','Combattants']];
const barre=(a,b)=>`<span class="qb" style="--v:${Math.min(1,a/b)}"><i></i></span>`,gain=(r,x)=>`<span class="qg">+${montant(r)}<small>+${x} XP</small></span>`;
const bouton=(z,id,o)=>o.pris||o.fini?'<strong class="ok">Récupéré</strong>':o.pret?`<button class="prendre" data-z="${z}" data-q="${id}">Récupérer</button>`:'';
export function peindreDefis(){const nj=liste('j').filter(q=>q.pret).length+(bonus().pret?1:0),nb={jour:nj,semaine:liste('s').filter(q=>q.pret).length,exploits:exploits().filter(e=>e.pret).length,persos:0},P=X.P();
  $('dfong').innerHTML=PAGES.map(([k,t])=>`<button role="tab" data-p="${k}" aria-selected="${k===page}">${t}${nb[k]?`<em>${nb[k]}</em>`:''}</button>`).join('');
  let h='';if(page==='jour'||page==='semaine'){const z=page[0],L=liste(z),b=bonus();
    h=`<div class="qgr">${L.map((q,i)=>`<article class="q ${q.pris?'pris':q.pret?'pret':''}" style="--i:${i};--a:${['#ff7a2e','#ff4fb8','#39c6ff'][i]}"><i lang="ja" aria-hidden="true">${q.k}</i><h3>${q.t}</h3><p>${q.f.toLocaleString('fr')} <small>sur ${q.n.toLocaleString('fr')}</small></p>${barre(q.f,q.n)}<footer>${gain(q.ryo,q.xp)}${bouton(z,q.id,q)}</footer></article>`).join('')}</div>`
      +(z==='j'?`<div class="qbonus ${b.pris?'pris':b.pret?'pret':''}"><b>${b.pris?'Tout est fait pour aujourd’hui':'Récupère les trois défis pour gagner un bonus'}</b><span class="pas">${[0,1,2].map(i=>`<i class="${i<b.fait?'on':''}"></i>`).join('')}</span>${gain(BONUS.ryo,BONUS.xp)}${bouton('j','bonus',b)}</div>`:'')+`<p class="qreste">Nouveaux défis dans ${reste(z)}.</p>`}
  else if(page==='exploits')h=`<div class="qex">${exploits().map((e,i)=>`<article class="${e.pret?'pret':e.fini?'fini':''}" style="--i:${i}"><i lang="ja" aria-hidden="true">${e.k}</i><div><h3>${e.n}<span class="etoiles" aria-label="Palier ${e.pal} sur 4">${[0,1,2,3].map(k=>`<u class="${k<e.pal?'on':''}"></u>`).join('')}</span></h3><p>${e.fini?`${e.f.toLocaleString('fr')} ${e.t}`:`${Math.min(e.f,e.but).toLocaleString('fr')} sur ${e.but.toLocaleString('fr')} ${e.t}`}</p>${barre(e.f,e.but)}</div>${e.fini?'<strong class="ok">Maîtrisé</strong>':e.pret?bouton('x',e.id,e):gain(e.ryo,e.ryo)}</article>`).join('')}</div>`;
  else h=`<ul class="qp">${[...DEFIS,{id:'klaus',shop:1}].map((d,i)=>{const c=CHARS.find(c=>c.id===d.id),o=ouvert(d.id),q=d.shop?{fait:Math.min(3000,solde()),n:3000}:defi(d.id);return`<li class="${o?'o':''}" style="--a:${AURA[d.id]};--i:${i}"><img src="pp-${d.id}.webp" alt=""><i lang="ja" aria-hidden="true">${c.ku}</i><div><b>${c.name}</b><small>${o?c.titre:d.shop?'À la boutique, 3 000 ryō':`<u class="${q.moiNiv>=q.niv?'bon':''}">Niveau ${q.niv}</u>${q.t}`}</small>${o?'<strong class="ok">Débloqué</strong>':`${barre(q.fait,q.n)}<em>${q.fait.toLocaleString('fr')} / ${q.n.toLocaleString('fr')}</em>`}</div></li>`}).join('')}</ul>`;
  $('dfcorps').innerHTML=h;for(const b of $('dfong').children)b.onclick=()=>{page=b.dataset.p;X.clic();peindreDefis();$('dfong').querySelector('[aria-selected=true]').focus({preventScroll:true})};
  for(const b of $('dfcorps').querySelectorAll('.prendre'))b.onclick=()=>{const g=prendre(b.dataset.z,b.dataset.q);if(!g)return;X.son();X.gain?.(g);peindreDefis();($('dfcorps').querySelector('.prendre')||$('dfong').querySelector('[aria-selected=true]')).focus({preventScroll:true})};
  const n=niveau(C.prog.v.xp||0);$('dfcompte').innerHTML=`<b>Niveau ${n.n}</b><span class="qb" style="--v:${n.dans/n.pour}"><i></i></span>${montant(solde())}`;
  $('dfqui').textContent=C.invite?'Tu joues en invité : ta progression reste dans ce navigateur.':C.nuage==='oui'?`Compte de ${C.pseudo}, sauvegardé en ligne.`:`Compte de ${C.pseudo}, gardé dans ce navigateur.`;$('cpsortir').textContent=C.invite?'Créer un compte':'Changer de compte';if(dojo){$('cpsortir').hidden=true;$('dfqui').textContent=`Compte Dojo de ${dojo.pseudo}. ${{ok:'Ta progression te suit sur PC, Mac et téléphone.',coupe:'Pas de connexion : ta progression sera envoyée plus tard.',refuse:'Ta progression reste sur cet appareil pour l’instant.'}[synchro.etat]||''}`}}
// annonces à la suite, une par combattant gagné
// Un combattant gagné a droit à sa page. Tout le reste (émotes, titres, bannières, camouflages) tient sur une seule.
let file=[];export function feter(L){L=L.filter(id=>!file.includes(id));if(!L.length)return;file.push(...L);if($('debloque').hidden)suivant()}
// un combat commence : l'annonce s'efface et reviendra au menu
export function rangerAnnonces(){const e=$('debloque'),L=[...(e.hidden?[]:e.lot||[]),...file];file=[];e.lot=[];e.hidden=true;return L}
function detail(id){const ob=objet(id);if(ob){const b=ob.cle[0]==='b';return{type:b?'Nouvelle bannière':'Nouveau titre',k:b?'旗':'称',nom:ob.nom,dit:b?'Accroche-la depuis le Casier, onglet Bannière.':'Porte-le depuis le Casier, onglet Bannière.',c:CRAR[ob.r],img:b?vueBan(ob.id):'',cl:b?'cam ban':'texte'}}
  if(id.startsWith('peau:')){const s=peau(id.slice(5));return s&&{type:s.arme?'Nouvelle arme':'Nouveau camouflage',k:'武',nom:s.nom,dit:s.arme?`Elle remplace ton arme « ${WEAPONS[s.arme].label} ». Équipe-la dans le Casier.`:s.prix?'Il est à toi. Mets-le sur l’arme de ton choix.':'Mets-le sur tes armes dans le Casier.',c:CRAR[s.r],img:image(s.id),p:s.id,cl:'cam arme3',f:fond(s.id)}}
  if(id.startsWith('emote:')){const m=emote(id.slice(6));return m&&{type:'Nouvelle emote',k:m.k,nom:m.x,dit:'Envoie-la à tes amis ou à la fin d’un combat.',c:CRAR[m.r],cl:'texte'}}
  const c=CHARS.find(c=>c.id===id);return c&&{perso:1,type:'Nouveau combattant',k:c.ku,nom:c.name,dit:c.titre,c:AURA[id],img:`pp-${id}.webp`,cl:''}}
function suivant(){const e=$('debloque');let L=[];while(file.length&&!L.length){const id=file[0],d=detail(id);if(!d){file.shift();continue}if(d.perso){file.shift();L=[[id,d]]}else{L=file.map(i=>[i,detail(i)]).filter(q=>q[1]&&!q[1].perso);file=file.filter(i=>detail(i)?.perso)}}
  e.lot=L.map(q=>q[0]);if(!L.length){e.hidden=true;return}
  const n=L.length,d=L[0][1],im=e.querySelector('img'),li=e.querySelector('ul');e.className=n>1?'lot':d.cl;e.style.setProperty('--c',d.c);e.style.setProperty('--n',Math.max(6,(n>1?'Récompenses':d.nom).length));
  const t=n>1?`${n} récompenses`:d.type;e.setAttribute('aria-label',t);e.querySelector('p').textContent=t;e.querySelector('i').textContent=n>1?'賞':d.k;e.querySelector('b').textContent=n>1?'Bien joué':d.nom;e.querySelector('span').textContent=n>1?'Tout est rangé dans ton Casier.':d.dit;
  e.style.setProperty('--d',n<2&&d.f?`url(${d.f})`:'none');im.hidden=n>1||!d.img;im.dataset.p=d.p||'';if(!im.hidden)im.src=d.img;li.hidden=n<2;li.innerHTML=n<2?'':L.map(([,q])=>`<li style="--c:${q.c}">${q.img?`<img src="${q.img}" ${q.f?`class="dec" style="background-image:url(${q.f})"`:''} alt="">`:`<i lang="ja" aria-hidden="true">${q.k}</i>`}<strong>${q.nom}</strong><small>${q.type.replace(/^Nou\S+ /,'')}</small></li>`).join('');
  e.hidden=true;void e.offsetWidth;e.hidden=false;X.son();const ouvert=performance.now(),fermer=()=>{if(performance.now()-ouvert<250)return;X.clic();suivant();if(e.hidden)X.retourFocus()};$('dbok').onclick=q=>{q.stopPropagation();fermer()};e.onclick=fermer;$('dbok').focus({preventScroll:true})}
