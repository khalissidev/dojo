// Avant chaque combat en ligne : les joueurs en haut, le vote de l'arène, puis vingt secondes pour choisir son combattant. Et la salle : les places, les amis à inviter, le bouton pour lancer ou chercher.
import {vignette} from './peints.js';
import {CHARS,CLASSES,CLASSE,FOLIES} from './fiches.js';
import {ARENES} from './arenes.js';
import {EQUIPE,AURA} from './vue.js';
import {carte,titre,TEINTE,vueBan} from './cartes.js';
import {ouvert} from './compte.js';
import {S,moi,membres,places,changerPlace,chefGroupe,lancerGroupe,seul2,duelSeul,chercher,arreterRecherche,choisirMode,inviter,TEMPS} from './social.js';
// entre amis et en Chaos, tout le monde peut prendre n'importe quel combattant
const dispo=k=>/^ami|chaos/.test(D?.genre||'')||ouvert(CHARS[k].id);
const $=i=>document.getElementById(i),Q=(s,r=document)=>[...r.querySelectorAll(s)],ec=t=>String(t??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
export const salle={ctx:'libre',f:4};const invites=new Map();let X=null,D=null,dernier='',tic=0;
export function installerAvant(x){X=x;
  $('avarenes').innerHTML=ARENES.map((a,i)=>`<button data-a="${i}"><img src="${X.P().fond[a.id]}" alt=""><b>${a.nom}</b><span class="voix"></span></button>`).join('');
  Q('#avarenes button').forEach(b=>b.onclick=()=>{X.clic();D?.voter(+b.dataset.a)});
  $('avgrille').innerHTML=CHARS.map((c,k)=>vignette(c,AURA[c.id],{k})).join('');
  Q('#avgrille button').forEach(b=>b.onclick=()=>{const k=+b.dataset.k;if(!dispo(k)){X.non();return}X.clic();D?.prendre(k)});
  $('avok').onclick=()=>{X.valide();D?.valider()};$('avquitter').onclick=()=>X.partir();
  $('dxlancer').onclick=()=>{X.valide();if(S.file)arreterRecherche();lancerGroupe(salle.f,salle.ctx==='chaos');peindreDeux()};$('dxrobots').onclick=()=>{X.valide();if(S.file)arreterRecherche();seul2(salle.ctx==='chaos')};
  $('dxrapide').onclick=()=>{X.clic();if(S.file)arreterRecherche();else{const c=salle.ctx==='chaos';if(S.etat==='ligne')chercher(c?salle.f===2?'chaos':'chaos2':salle.f===2?'duel':'deux');else salle.f===2?duelSeul(c):seul2(c)}peindreDeux()};$('dxplus').onclick=()=>{X.clic();X.amis()};
  $('dxamis').onclick=e=>{const b=e.target.closest('[data-c]');if(!b)return;X.clic();const r=inviter({code:b.dataset.c});if(r==='ok')invites.set(b.dataset.c,Date.now());peindreDeux()};
  $('dxplaces').onclick=e=>{const q=e.target.closest('[data-j]');if(q){X.fiche(q.dataset.j);return}const b=e.target.closest('[data-e]');if(b){X.clic();changerPlace(+b.dataset.e);peindreDeux()}}}
export function ouvrirAvant(d){D=d;$('avant').classList.remove('scene');dernier='';D.surChange=peindreAvant;peindreAvant();clearInterval(tic);tic=setInterval(()=>{if(X.ecran()!=='avant'||!D){clearInterval(tic);return}horloge()},200)}
let dit=99;function horloge(){const r=D.reste();$('avtemps').textContent=r;$('avtemps').style.setProperty('--v',Math.max(0,(D.limite-performance.now())/1000/TEMPS[D.etape==='vote'?'vote':'perso']));$('avtemps').classList.toggle('vite',r<=3);if(r!==dit&&r<=3&&r>0)X.bip();dit=r}
export function peindreAvant(){if(!D||X.ecran()!=='avant')return;const J=D.J,n=J.length,vote=D.etape==='vote',moiJ=J[D.cote],ordre=n>2?[0,2,1,3]:[0,1];
  const e=$('avant');e.classList.toggle('quatre',n>2);e.classList.toggle('votes',vote);$('avtitre').textContent=vote?'Votez pour l’arène':D.etape==='charge'||D.classe?'Le combat commence':'Choisis ton combattant';
  $('avsous').textContent=vote?'La plus demandée gagne. En cas d’égalité, on tire au sort.':(ARENES[D.arene]?.nom||'')+(D.regles.folie?`. Règle du combat : ${FOLIES[D.regles.folie].n}, ${FOLIES[D.regles.folie].d}`:'');
  // les joueurs : leur pseudo en haut, leur combattant dessous
  // pendant le vote : une bande par joueur. Ensuite, ils sont debout dans l'arène (cinema.js) et seuls leurs noms s'affichent.
  const qui=j=>j.moi?'Toi':n>2?(j.i&1)===(D.cote&1)?'Ton allié':'Ennemi':j.bot?'Robot':'Adversaire';
  const h=ordre.map((i,q)=>{const j=J[i],c=CHARS[j.k],pret=(vote?j.ok>=1:j.ok>=2)||j.bot,K=CLASSES[CLASSE[c.id]],t=`<li class="${j.moi?'moi':''} ${j.i&1?'b':'a'} ${pret?'pret':''}" style="--c:${EQUIPE[i]};--q:${q};--x:${[19,37,63,81][q]}%">`;
    if(vote)return`${t}<img src="${X.P()[c.id].buste}" alt=""><p><b>${ec(j.n)}</b><small>${qui(j)}${n<3&&j.ti?`, <i style="color:${TEINTE[titre(j.ti).r]}">${titre(j.ti).nom}</i>`:''}</small></p>${pret?`<i class="ok">${j.bot?'Prêt':'A voté'}</i>`:''}</li>`;
    return`${t}<p><b>${ec(j.n)}</b><small>${qui(j)}</small></p><strong>${c.name}</strong>${n<3?`<em><i style="--k:${K.c}" lang="ja">${K.k}</i>${K.n}, ${c.titre}</em><ul>${[c.a,c.b,{n:c.ult,k:c.ku}].map((q,z)=>`<li class="${z===2?'u':''}"><i lang="ja">${q.k}</i>${q.n}</li>`).join('')}</ul>`:''}<span class="ok">${pret?'Prêt':'Choisit…'}</span></li>`}).join('');
  if(!vote)X.scene(D.arene,ordre.map((i,q)=>({cle:CHARS[J[i].k].id,pret:J[i].ok>=2||J[i].bot,cote:i&1?1:-1,rang:n>2?q%2===(q<2?0:1)?1:0:0})),()=>{if(D&&X.ecran()==='avant')e.classList.add('scene')});
  if(h!==dernier){const anim=!dernier||e.dataset.p!==D.etape;dernier=h;$('avjoueurs').innerHTML=h;$('avjoueurs').classList.toggle('entre',anim)}e.dataset.p=D.etape;
  $('avarenes').hidden=!vote;$('avgrille').hidden=$('avok').hidden=vote||D.classe;
  if(vote)Q('#avarenes button').forEach((b,a)=>{b.setAttribute('aria-pressed',moiJ.v===a);b.querySelector('.voix').innerHTML=J.filter(j=>j.v===a).map(j=>`<i style="--c:${EQUIPE[j.i]}">${ec(j.n)}</i>`).join('')});
  else{Q('#avgrille button').forEach((b,k)=>{b.setAttribute('aria-pressed',moiJ.k===k);b.classList.toggle('ferme',!dispo(k));b.querySelector('.j').innerHTML=J.filter(j=>j.k===k&&(j.moi||j.ici||j.bot)).map(j=>`<i style="--c:${EQUIPE[j.i]}">${j.moi?'TOI':ec(j.n).slice(0,8)}</i>`).join('')});$('avok').disabled=moiJ.ok===2||D.etape==='charge';$('avok').textContent=D.etape==='charge'?'C’est parti':moiJ.ok===2?'On attend les autres':'Prêt'}
  horloge()}
// ---------- la salle ----------
const MODE={libre2:'duel',libre4:'libre2',chaos2:'chaos',chaos4:'chaos2'};
export function ouvrirSalle(ctx,f){Object.assign(salle,{ctx,f});if(S.file)arreterRecherche();if(S.groupe)choisirMode(MODE[ctx+f])}
export function peindreDeux(){if(!X||X.ecran()!=='deux')return;const lg=S.etat==='ligne'&&!!moi.pseudo,chaos=salle.ctx==='chaos',quatre=salle.f===4;
  const G=S.groupe,M=G?membres():[],ami=M.length>1,toi={moi:true,n:moi.pseudo||'Toi',k:moi.perso,...S.carte?.()},T=quatre?G?places():[0,1,2,3].map(i=>i===S.place?toi:null):ami?[M[0],M[1]]:[toi,null],chef=!G||!!chefGroupe()?.moi,file=S.file?Math.floor((Date.now()-S.file)/1000):-1;
  const mets=(q,h)=>{if(q.dataset.h!==h){q.dataset.h=h;q.innerHTML=h}};
  $('dxtitre').textContent=(chaos?'Chaos : ':'Non classé : ')+(quatre?'2 contre 2':'1 contre 1');$('deux').classList.toggle('duel',!quatre);$('deux').classList.toggle('chaos',chaos);
  const libre=quatre?['Au hasard','Viens ici']:['Ton adversaire',file>=0?'On le cherche…':'Tiré au sort'];
  const eq=c=>`<div class="eq" style="--c:${EQUIPE[c]}"><h3>${quatre?`Équipe ${c?'bleue':'rouge'}`:c?'Adversaire':'Joueur 1'}</h3><div>${(quatre?[c,c+2]:[c]).map(e=>{const p=T[e];return`<button ${p&&!p.moi&&p.code?`data-j="${p.code}" title="Voir son profil"`:`data-e="${e}"`} ${quatre||p&&!p.moi?'':'tabindex="-1"'} class="${p?'pris':''} ${p?.moi?'moi':''} ${!p&&file>=0?'cherche':''}">${p?carte(p,{etiquette:p.moi?'Toi':'',c:EQUIPE[c]}):`<span class="nob place_"><i class="barre_"></i><span class="toile"><span class="pt" aria-hidden="true">?</span><b>${libre[0]}</b><small>${libre[1]}</small></span></span>`}</button>`}).join('')}</div></div>`;
  mets($('dxplaces'),eq(0)+'<strong>VS</strong>'+eq(1));
  const L=$('dxlancer'),manque=!quatre&&M.length!==2;L.hidden=!ami||file>=0;L.disabled=!chef||!lg||manque;L.textContent=!chef?'Le chef lance la partie':manque?'À 2 seulement':'Jouer entre nous';
  const R=$('dxrapide');R.disabled=!chef;R.classList.toggle('cherche',file>=0);mets(R,!chef?'Le chef lance la recherche':file>=0?`<b>Recherche… ${file} s</b><small>Annuler</small>`:`<b>Chercher un match</b><small>${lg?'Avec les joueurs présents':'Hors ligne : contre des robots'}</small>`);
  $('dxrobots').hidden=!quatre||file>=0||ami;$('dxattente').textContent=file>=0?`Au bout de 12 secondes, ${quatre?'des robots complètent':'un robot prend la place'}.${G&&M.length>1?' Ton groupe reste ensemble.':''}`:'';
  $('dxmsg').textContent=!chef?`${chefGroupe()?.n||'Le chef'} a ouvert cette salle.${quatre?' Choisis ta place.':''}`:chaos?'Une règle tirée au sort à chaque combat, et tous les combattants sont ouverts.':quatre?'Choisis une place pour changer d’équipe.':ami?'Joue contre ton ami, ou cherche un autre joueur.':'Invite un ami pour jouer contre lui.';
  // à droite : qui on peut inviter
  const vis=lg;$('dxcote').hidden=!vis;if(!vis)return;const dans=new Set(M.map(m=>m.code)),A=S.gens.filter(g=>!dans.has(g.code)&&moi.amis[g.code]&&g.am.includes(moi.code)).sort((a,b)=>a.etat==='libre'?-1:1).slice(0,12);
  mets($('dxamis'),A.length?A.map(p=>`<div><img class="avb" src="${vueBan(p.ba)}" alt=""><p><b>${ec(p.n)}</b><small>${p.etat==='combat'?'En combat':'En ligne'}</small></p>${Date.now()-(invites.get(p.code)||0)<20000?'<em>Invité</em>':M.length>=4?'':`<button class="mini fort" data-c="${p.code}">Inviter</button>`}</div>`).join(''):'<p class="rien">Aucun ami en ligne. Dès qu’un ami ouvre le jeu, il apparaît ici.</p>')}
