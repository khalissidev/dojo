// Écrans, réglages, affichage du combat et boucle principale.
import {creer,EQUIPE,AURA} from './vue.js';
import {FOLIES,PV,RYTHME,CLASSES,CLASSE,CHARS,WEAPONS,ARMS,NOMS,DUREE} from './fiches.js';
import {ARENES} from './arenes.js';
import {videAppuis,opt,garder,ACTIONS,nomTouche,apprendre,permise,attribuer,reinitialiser,relacher,appui,releve,action,manette,nomAction,padActif,ACTIONSM,attribuerM,reinitialiserM,prochainBouton,bouton,estSony,defile} from './touches.js';
import {E,start,vider as viderJeu,update,brancher,seul,eveilPret,substitutionPrete,hit,prix,aPortee} from './jeu.js';
import {Cinema,STATIONS} from './cinema.js';
import {installerTactile,etatTactile,finTactile,reglerTactile,montrerAjout} from './tactile.js';
import {tactile} from './touches.js';
import {installer,peindre as peindreLigne,connecter,moi,S as SOC,blason} from './enligne.js';
import {dojo,rejoindre as rejoindreGroupe,modifier,resultat,publier,chefGroupe,chercher,arreterRecherche,seul2,duelSeul,adversaire,lancerGroupe,choisirMode,lireRang,mettreRang} from './social.js';
import {installerAvant,ouvrirAvant,peindreAvant,peindreDeux,ouvrirSalle} from './avant.js';
import {maCarte} from './cartes.js';
import {installerJouer,peindreJouer,glisser} from './jouer.js';
import {installerSalon,peindreSalon} from './salon.js';
import {ouvrirTchat,installerBavard,peindreBavard,ouvrirFiche,echapper} from './bavard.js';
import {installerCarriere,ouvrirCarriere,noter,bilanHTML} from './carriere.js';
import {EMOTES,dessin,gagneE} from './emotes.js';
import {installerCasier,ouvrirCasier,fermerCasier,tourner,portees,installerBoutique,ouvrirBoutique,montant,mettre,nouvelle} from './casier.js';
import {lirePeaux,niveau,prets,auteur} from './peaux.js';
import {rang} from './rangs.js';
import {inviter as compteInvite,solde,C as compte,reprendre as reprendreCompte,surCompte,ouvert,defi,compter,DEFIS,adopter,lireProg,unir} from './compte.js';
import {installerSauvegarde,synchroniser} from './sauvegarde.js';
import {aPrendre} from './quetes.js';
import {vignette} from './peints.js';
import {rangerAnnonces,installerEcrans,ouvrirCompte,peindreDefis,feter} from './ecrans.js';
import {jouer as bruitage} from './bruitages.js';
import {reveiller,volumes,sourdine,ton,bruit,clic,valide,recule,musique,musiqueCombat,preparer,muet,etatSon,mesMusiques,charger,ajouter,retirer,titreEnCours,fondSonore} from './sons.js';
import {TITRES} from './musique.js';
import CREDITS,{LQ} from './credits.js';
const $=i=>document.getElementById(i), Q=(s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), HASARD=CHARS.length;
const calme=matchMedia('(prefers-reduced-motion: reduce)').matches;
let V=null,P={},ecran='',mode='solo',actif=0,paused=false,pret=false,peaux=[],choixF=[0,1],vsT=0,origine='menu',arene=0,pretLieu=true,perdu=false,cine=null,duelL=null;

// ---------- Passage d'un écran à l'autre ----------
// L'écran change d'un coup, sans rideau ni fondu au noir ; ce sont ses éléments qui entrent en mouvement (style.css).
// Pendant un court instant, clics et touches sont ignorés : impossible de lancer deux changements à la fois.
let verrou=0;const occupe=()=>performance.now()<verrou;
function passer(f){if(occupe())return;verrou=performance.now()+320;f();focaliser()}

const ECRANS=['depart','menu','perso','carte','versus','fin','reglages','adieu','defis','rangs','ranked','compte','deux','avant','casier','boutique','jouer','carriere'],EN3D=['fin','avant','perso','ranked','rangs','carriere'];
// un combattant débloqué est annoncé sur l'écran de fin ou au menu, jamais pendant un combat
const aFeter=[];function annoncerPlusTard(){setTimeout(()=>{if((ecran==='fin'||ecran==='menu')&&aFeter.length)feter(aFeter.splice(0))},ecran==='fin'?1300:350)}
function montrer(e){fermerLigne();document.body.dataset.e=e;if(e!=='combat')finTactile();if(tactile())try{e==='combat'?localStorage.setItem('jz-en-combat',Date.now()):localStorage.removeItem('jz-en-combat')}catch(x){}if(e==='menu'||e==='compte')montrerAjout();else{const j=$('ajout');if(j)j.hidden=true}{const o=e==='combat'&&mode!=='ligne'?'entr':'';if((SOC.occupe||'')!==o){SOC.occupe=o;publier()}}if(ecran==='fin'&&e!=='fin'){salleFin?.fermer();salleFin=null}if(['casier','boutique'].includes(ecran)&&e!==ecran)fermerCasier();ecran=e;if(['versus','combat','avant'].includes(e))aFeter.unshift(...rangerAnnonces());if(e==='casier')ouvrirCasier();if(e==='boutique')ouvrirBoutique();if(e==='carriere')ouvrirCarriere();if(e==='menu')$('bourse').innerHTML=montant(solde());if(e==='fin'||e==='menu')annoncerPlusTard();for(const x of ECRANS)$(x).hidden=x!==e;const c=e==='combat';$('hud').hidden=$('bpause').hidden=!c;$('pause').hidden=$('reprise').hidden=true;perdu=false;$('c').style.visibility=EN3D.includes(e)||e==='combat'||e==='versus'?'':'hidden';if(EN3D.includes(e)){cine?.aller(e);montrerHeros();$('bpause').hidden=true}$('lien').hidden=true;if(e!=='depart')if(!c){annonce('');$('ultime').hidden=$('titre').hidden=true;for(const i of [0,1,2,3])$('r'+i).hidden=true}peindreLigne();peindreDeux();peindreSalon();peindreBavard()}
const PREMIER={depart:'#entrer',menu:'.tu',perso:'#go',carte:'[aria-pressed=true]',ranked:'#classe',fin:'#encore',adieu:'#relancer',defis:'#dfcorps .prendre,#dfong [aria-selected=true]',rangs:'#rangs [aria-selected=true]',carriere:'#crliste button',compte:'#cppseudo',deux:'.dxbas button:not([hidden]):not(:disabled)',jouer:'.jm.ouvert .jb button',avant:'#avarenes button,#avok',casier:'#csarmes [aria-selected=true]',boutique:'#bqgrille button',reglages:'[aria-selected=true]'};
let dernierTu=null;
function focaliser(){if(ecran==='combat'){document.activeElement?.blur();return}const q=ecran==='menu'&&dernierTu||PREMIER[ecran]&&Q(PREMIER[ecran],$(ecran)).find(b=>b.offsetParent);q?.focus({preventScroll:true})}
function vider(){viderJeu();fondSonore('')} // plus de combattants, plus de fond sonore
function accueil(){paused=false;sourdine(false);vider();montrer('menu');musique('menu')}

// ---------- Choix du combattant ----------
const pastille=i=>i?'BOT':'TOI';
const barre=(n,v)=>`<div><span>${n}</span><i style="--v:${Math.round(clamp(v,.12,1)*100)}%"></i></div>`;
function choisir(m){mode=m;actif=0;montrer('perso');$('persot').textContent='Entraînement'+' : choisis ton combattant';peindre()}
// un combattant pour le studio : son arme préférée porte l'apparence choisie dans le Casier
const figure=(k,moi_)=>{const c=CHARS[k];return c?{cle:c.id,c:AURA[c.id],peau:moi_?moiPeaux():undefined}:null};let peauxVues='',peauxObj=null;const moiPeaux=()=>{const p=portees(),q=JSON.stringify(p);if(q!==peauxVues){peauxVues=q;peauxObj=p}return peauxObj};
const montrerChoix=()=>{if(ecran==='perso')cine?.heros([figure(opt.pick[0],true),figure(opt.pick[1])])};
const montrerHeros=()=>{if(['ranked','carriere'].includes(ecran))cine?.heros([figure(moi.perso,true)])};
function panneau(i){const q=$('p'+i),k=opt.pick[i];q.setAttribute('aria-pressed',actif===i);
  const cle=k+mode+(CHARS[k]&&!ouvert(CHARS[k].id)?'x':'')+compte.prog.ouverts.length+(CHARS[k]&&defi(CHARS[k].id)?.fait||'');if(q.dataset.k===cle)return;q.dataset.k=cle;const c=CHARS[k],qui=i?'Robot':'Toi';
  const f=c&&!ouvert(c.id)&&(defi(c.id)||{niv:0,t:'En vente à la boutique pour 3 000 ryō, onglet Combattant.',fait:Math.min(3000,solde()),n:3000});if(f&&!permis()){q.dataset.k=cle+f.fait;q.innerHTML=`<span class="in"><span class="tx"><span class="qui">${qui}</span><span class="nm">${c.name}</span><span class="ti">${c.titre}</span><span class="clos"><b>${f.niv?`Niveau ${f.niv} et défi à réussir`:'Combattant exclusif'}</b>${f.t}<i style="--v:${f.fait/f.n}"></i><em>${f.niv?`${f.fait} sur ${f.n}, tu es niveau ${f.moiNiv}`:`Tu as ${solde().toLocaleString('fr')} ryō`}</em></span><span class="don"><b>${c.don.n}</b>${c.don.d}</span><span class="jut">${[[c.a,'a'],[c.b,'b'],[{n:c.ult,d:c.desc,k:c.ku},'u'],[c.ev,'e']].map(([j,q])=>`<span class="${q}"><i>${j.k}</i><span><b>${j.n}</b><em>${j.d}</em></span></span>`).join('')}</span></span></span>`;return}
  q.innerHTML=c?`<span class="in"><span class="tx"><span class="qui">${qui}</span><span class="nm">${c.name}</span><span class="ti clas" title="${CLASSES[CLASSE[c.id]].d}"><i style="--c:${CLASSES[CLASSE[c.id]].c}">${CLASSES[CLASSE[c.id]].k}</i>${CLASSES[CLASSE[c.id]].n}, ${c.titre}</span>
    <span class="stats">${barre('Vitesse',(c.speed-5.2)/2.2)+barre('Force',(c.force-.68)/.62)+barre('Poids',(c.weight-.76)/.43)+barre('Saut',(c.jump-13)/2.4)}</span>
    <span class="don"><b>${CLASSES[CLASSE[c.id]].n}</b>${CLASSES[CLASSE[c.id]].d}</span><span class="don"><b>${c.don.n}</b>${c.don.d}</span><span class="atout"><img src="${P.armes[c.fav]}" alt=""><span><b>${WEAPONS[c.fav].label}</b>Arme favorite, dégâts +10 %</span></span><span class="jut">${[[c.a,'a'],[c.b,'b'],[{n:c.ult,d:c.desc,k:c.ku},'u'],[c.ev,'e']].map(([j,q])=>`<span class="${q}"><i>${j.k}</i><span><b>${j.n}</b><em>${j.d}</em></span></span>`).join('')}</span></span></span>`
    :`<span class="in"><span class="tx"><span class="qui">${qui}</span><span class="nm">Au hasard</span><span class="ti">Surprise au début du combat</span></span></span>`}
function peindre(){
  panneau(0);panneau(1);montrerChoix();
  Q('#grille button').forEach((b,k)=>{const L=[0,1].filter(i=>opt.pick[i]===k);b.querySelector('.j').innerHTML=L.map(i=>`<i class="${i?'d':''}" style="--c:${EQUIPE[i]}">${pastille(i)}</i>`).join('');b.dataset.on=L.length>0;b.classList.toggle('ferme',!permis());});
  const R=[];const L=(n,cle,vals,noms)=>R.push([n,cle,vals,noms]);
  if(mode==='solo'||mode==='entr'){mode=opt.robot?'solo':'entr';L('Robot','robot',[true,false],['Se bat','Immobile'])}
  if(mode==='solo')L('Difficulté','lvl',[0,1,2],['Facile','Normal','Difficile']);
  if(mode==='solo'){L('Vies','vies',[1,2,3,4,5]);L('Temps','temps',[0,3,5],['Illimité','3 min','5 min']);L('Objets','objets',[true,false],['Oui','Non'])}
  const g=$('regles');if(g.dataset.m!==mode){g.dataset.m=mode;g.innerHTML=R.map(([n,c])=>`<div class="puce" data-c="${c}"><small>${n}</small><button aria-label="${n} : précédent"></button><output></output><button aria-label="${n} : suivant"></button></div>`).join('')}
  for(const [,c,v,n] of R){const q=g.querySelector(`[data-c=${c}]`),i=v.indexOf(opt[c]);q.querySelector('output').textContent=n?n[i]:v[i];Q('button',q).forEach((b,s)=>b.onclick=()=>{opt[c]=v[(v.indexOf(opt[c])+(s?1:-1)+v.length)%v.length];if(c==='robot')mode=opt.robot?'solo':'entr';garder();peindre();clic()})}
}
// ---------- Choix de l'arène ----------
const NA=ARENES.length;
function peindreCarte(){const k=opt.carte,a=ARENES[k];ecouter();document.documentElement.style.setProperty('--vue',`url(${new URL(a?P.fond[a.id]:P.fond.usa,location.href).href})`);$('vuec').src=a?P.fond[a.id]:P.hasard;$('vuen').innerHTML=a?`<i lang="ja">${a.ji}</i>${a.nom}`:'Au hasard';$('vuep').textContent=a?a.pays:'Surprise';$('vuem').textContent=a?`Musique : ${TITRES[a.piste][0]}. ${a.glisse?'Le sol gelé glisse, et la télécabine se déplace.':a.fines.some(p=>p.mv)?'La poutre se déplace.':a.fines.length>2?'Trois plateformes.':a.fines.length>1?'Deux plateformes.':'Une seule grande plateforme.'}`:'';Q('#cartes button').forEach((b,i)=>b.setAttribute('aria-pressed',i===k))}
let ecoute=0;function ecouter(){clearTimeout(ecoute);ecoute=setTimeout(()=>{if(ecran==='carte'&&ARENES[opt.carte])musiqueCombat(ARENES[opt.carte].piste)},320)} // on entend la musique de l'arène choisie
function choisirCarte(k){opt.carte=(k+NA+1)%(NA+1);garder();peindreCarte();clic()}
// l'entraînement est ouvert à tous les combattants, contre un robot ou seul
const permis=()=>true;
function suite(){for(const i of [0,1])if(!permis(i,opt.pick[i])){recule();const q=$('p'+i);q.classList.remove('non');void q.offsetWidth;q.classList.add('non');return}valide();passer(()=>{$('partir').querySelector('b').textContent='Combattre';montrer('carte');peindreCarte()})}
function prendre(i,k){opt.pick[i]=(k+HASARD+1)%(HASARD+1);garder();peindre();clic()}
const tirage=(p,i)=>{if(p!==HASARD)return p;const L=CHARS.map((_,k)=>k).filter(k=>permis(i,k));return L[Math.random()*L.length|0]};

// ---------- Lancement d'un combat ----------
const armer=()=>V.equiper(choixF.map(k=>CHARS[k].id),peaux,[...new Set([...ARMS,ARENES[arene].arme,ARENES[arene].arme2].filter(Boolean))]); // tout est prêt avant le combat : aucun à-coup en ramassant une arme
function lancer(nouveau=true){
  if(occupe())return;valide();
  if(nouveau){choixF=opt.pick.map(tirage);arene=opt.carte<NA?opt.carte:Math.random()*NA|0}peaux=[portees(),null];
  passer(()=>{prets(peaux);const [a,b]=choixF.map(k=>CHARS[k]);paused=false;sourdine(false);
    const S=Q('#versus .vs');[a,b].forEach((c,i)=>{S[i].querySelector('img').src=P[c.id].regard;S[i].querySelector('p').textContent=c.name});
    const L=ARENES[arene];$('versus').style.setProperty('--vue',`url(${new URL(P.fond[L.id],location.href).href})`);$('versus').className='ec';for(const e of S)e.querySelector('.deuxieme')?.remove();$('vsinfo').textContent=L.nom+', '+L.pays;
    pretLieu=false;chargement(L);V.ambiance(L.id,p=>{charge.but=p*.9}).then(()=>prets(peaux)).then(()=>V.combattants(E.F.map(f=>CHARS[f.c].id))).then(()=>{armer();V.prechauffer();chauffe=5;pretLieu=true;charge.but=1}).catch(e=>{console.error(e);$('vsinfo').textContent="L'arène n'a pas pu être chargée. Reviens au menu et réessaie."});V.etiquettes(['TOI','BOT']);start(mode,choixF,mode==='entr'?30:100,arene);E.entr.actif=false;relacher();
    montrer('versus');vsT=mode==='entr'?1700:2600;musiqueCombat(L.piste);fondSonore(L.id);chauffe=0});
}
// combat contre quelqu'un d'autre, chacun sur son ordinateur
function lancerLigne(D){mode='ligne';duelL=D;verrou=0;$('defi').hidden=true;$('pause').hidden=true;D.surPerte=pq=>finLigne(pq);D.surRobot=n=>{robotDit=[n+' est parti, un robot prend sa place',performance.now()+3500]};
  const go=()=>{if(duelL!==D)return;const J=D.J,q2=J.length>2;choixF=J.map(j=>j.k);arene=D.arene;E.regles=D.regles;paused=false;sourdine(false);D.noms=J.map(j=>j.n);peaux=J.map(j=>j.moi?portees():Object.keys(j.sk).length?j.sk:null);const pts=J.map(j=>rang(j.pz).titre);
    const VS=Q('#versus .vs');VS.forEach((v,i)=>{v.querySelector('img:not(.deuxieme)').src=P[CHARS[J[i].k].id].regard;v.querySelector('.deuxieme')?.remove();if(q2){const m=new Image();m.className='deuxieme';m.src=P[CHARS[J[i+2].k].id].regard;v.insertBefore(m,v.firstChild)}const q=v.querySelector('p');q.textContent=q2?J[i].n+' et '+J[i+2].n:J[i].n;q.classList.toggle('long',q.textContent.length>9)});
    const L=ARENES[arene];$('versus').style.setProperty('--vue',`url(${new URL(P.fond[L.id],location.href).href})`);$('versus').className='ec';$('vsinfo').textContent=(D.classe?`Partie classée, ${pts[0]} contre ${pts[1]} : `:D.regles.folie?`Chaos, ${FOLIES[D.regles.folie].n} : `:q2?'2 contre 2 : ':'')+L.nom;
    pretLieu=false;chargement(L);V.ambiance(L.id,p=>{charge.but=p*.9}).then(()=>prets(peaux)).then(()=>V.combattants(E.F.map(f=>CHARS[f.c].id))).then(()=>{if(duelL!==D)return;armer();V.prechauffer();chauffe=5;D.moiPret=true;pretLieu=true;charge.but=1}).catch(e=>{console.error(e);D.quitter();retourLigne("L'arène n'a pas pu être chargée.")});
    V.etiquettes(J.map(j=>j.moi?'TOI':q2&&(j.i&1)===(D.cote&1)?'ALLIÉ':j.bot&&!q2?'BOT':'ENNEMI'));start('ligne',choixF,100,arene,D.graine);relacher();montrer('versus');vsT=2600;musiqueCombat(L.piste);fondSonore(L.id);chauffe=0};
  D.surPret=go;cine.salle=[];lieuAvant='';montrer('avant');musique('menu');ouvrirAvant(D);focaliser()}
// choix du combattant en ligne : l'arène votée se charge tout de suite, et sert de décor
let lieuAvant='';function sceneAvant(a,L,fait){const id=ARENES[a]?.id;if(!id)return;cine.placer(L);if(lieuAvant===id+duelL?.nom)return;lieuAvant=id+duelL?.nom;$('avant').style.setProperty('--vue',`url(${new URL(P.fond[id],location.href).href})`);const D=duelL;V.ambiance(id).then(()=>{if(duelL===D&&ecran==='avant'){cine.coupe=true;fait()}}).catch(e=>console.error(e))}
let robotDit=null,salleFin=null;
function retourLigne(t){const g=duelL?.genre||'';duelL=null;vider();mode='solo';verrou=0;if(g==='classe')ouvrirRanked(2);else if(g==='deuxc')ouvrirRanked(4);else if(g)ouvrirDeux(/chaos/.test(g)?'chaos':'libre',/2$/.test(g)&&g!=='chaos2'||g==='duel'||g==='chaos'?2:4);else montrer('menu');musique('menu');if(t){const e=$('lien');e.textContent=t;e.hidden=false;setTimeout(()=>{if(ecran!=='combat')e.hidden=true},5000)}}
function finLigne(pq){const D=duelL;if(!D||D.clos)return;const coupe=SOC.etat!=='ligne'||D.deux;
  if(ecran!=='combat'){D.clos=true;D.quitter();retourLigne(pq==='abandon'?`${D.p.n} a quitté avant le début.`:'La connexion avec l’autre joueur a été perdue.');return}
  if(!E.over){if(coupe){D.clos=true;D.quitter();retourLigne('Ta connexion a coupé. La partie ne compte pas.');moi.cours=null;return}E.gagnant=D.cote;D.motif=pq}finir()}
const gagneLigne=(D,w)=>(w&1)===(D.cote&1);
// barre de chargement : visible dès le lancement, elle suit le vrai chargement de l'arène
const charge={v:0,but:0};const ASTUCES=['E ramasse une arme, l’échange, ou lâche celle que tu tiens.','E jette l’objet que tu portes : la tomate éclate, la bombe explose.','Un ultime s’esquive : garde un œil sur la jauge adverse.','Trois coups rapides de suite : le dernier frappe plus fort.','Rapide, rapide, puissant : l’adversaire s’envole. Saute pour le suivre !','Rapide puis puissant : tu traverses l’adversaire et tu le frappes dans le dos.','Esquive au tout dernier moment : ton prochain coup fait 25 % de dégâts en plus.','Une nouvelle arme tombe dès que quelqu’un n’en a plus.','Sortir de l’arène coûte une vie.','À 40 PV ou moins, ton éveil est prêt.','Deux fois vite à gauche ou à droite : tu esquives.','Garde l’attaque enfoncée : un coup puissant suit.'].map(t=>tactile()?t.replace(/^E (ramasse|jette)/,'Le bouton Prendre $1').replace('Deux fois vite à gauche ou à droite : tu esquives.','Vise avec le stick pendant que tu frappes : vers le haut, vers le bas, chaque coup change.'):t);
function chargement(L){charge.v=0;charge.but=.08;const e=$('attente');e.hidden=false;e.style.setProperty('--v','0%');e.lastChild.textContent='Chargement : '+L.nom;let q=$('astuce');if(!q){q=document.createElement('p');q.id='astuce';$('versus').append(q)}q.textContent=ASTUCES[Math.random()*ASTUCES.length|0].replace(/^E /,nomAction('e')+' ')}
function avanceCharge(ms){charge.v+=(charge.but-charge.v)*Math.min(1,ms*.006);const e=$('attente');e.style.setProperty('--v',charge.v*100+'%');if(charge.but===1&&charge.v>.97&&!(mode==='ligne'&&!duelL?.tousPrets())&&e.lastChild.textContent!=='Prêt')e.lastChild.textContent='Prêt'}
function finVersus(){if(!pretLieu||mode==='ligne'&&!duelL?.tousPrets()){vsT=60;$('attente').hidden=false;$('attente').lastChild.textContent=pretLieu?'On attend '+duelL.J.filter(j=>!j.pret).map(j=>j.n).join(', '):"Chargement de l'arène";if(mode==='ligne')duelL?.surveiller();return}if(mode==='ligne'){duelL.creer();const q=duelL.regles.folie;const e=$('folie'),o=FOLIES[q];e.hidden=!o;if(o){e.innerHTML=`<i lang="ja">${o.k}</i><span><small>Règle du Chaos</small><b>${o.n}</b><em>${o.d[0].toUpperCase()+o.d.slice(1)}</em></span>`;e.className='';void e.offsetWidth;e.className='va'}}else $('folie').hidden=true;vsT=0;montrer('combat');hudInit();relacher();const v=$('versus');v.hidden=false;v.className='ec part';setTimeout(()=>{if(ecran!=='versus')v.hidden=true;v.className='ec'},480); // les deux bandes s'écartent et découvrent l'arène
  const t=titreEnCours&&opt.titres.startsWith('moi:')?titreEnCours:(TITRES[opt.titres]||TITRES[ARENES[arene].piste])[0];const q=$('titre');q.lastChild.textContent=t;q.hidden=false;clearTimeout(finVersus.t);finVersus.t=setTimeout(()=>q.hidden=true,4200);if(!document.hasFocus())perte()}
E.finish=()=>{if(E.mode==='demo'||ecran!=='combat')return;verrou=0;passer(finir)};
function finir(){
  const w=E.gagnant,F=E.F,f=F[w],c=CHARS[f.c];muet.v=false;
  Object.assign(f,{x:640,y:500,px:640,py:500,vx:0,vy:0,stun:0,atk:null,hook:null,sp:null,dodge:0,inv:0,dead:0,arm:'poings',ground:true,dir:1,spin:0});E.items=[];E.shots=[];E.gel=0;E.stop=0;
  $('fin').style.setProperty('--c',EQUIPE[w]);const D=mode==='ligne'?duelL:null,q2=F.length>2,moiI=D?D.cote:0,gagne=(w&1)===(moiI&1);let elo=null;if(D){D.clos=true;D.quitter(true);salleFin=D;if(D.classe){const a=adversaire(D);elo=resultat(gagne,a.elo,a.pz,{robot:a.robot,parfait:F[D.cote].lives>=4,ko:F[D.cote].ko})}}
  const titre=D?(gagne?(D.motif?'Victoire, l’adversaire a quitté':q2?'Victoire de ton équipe':'Victoire'):'Défaite'):w?'Le robot gagne':'Victoire';let btn='Revanche';
  if(mode!=='entr'&&mode!=='demo'){const g=F[moiI],reel=D?.J.some(j=>!j.moi&&!j.bot);const {N,xp,x0,ryo,prime}=compter({mode:reel?'ligne':'solo',deux:q2,gagne,lieu:ARENES[arene].id,ejections:g.ko,degats:g.inflige,jutsus:g.ultimes,objets:g.lances||0,combos:g.combos,parfaites:g.parfs,ulti:g.ultis,genre:D?.genre||'',pts:D&&!/chaos|^ami/.test(D.genre)?Math.round((g.ko*10+(gagne?50:0)+10)*(reel?1:.5)):0,parfait:gagne&&!D&&g.lives>=opt.vies&&opt.lvl>=1});aFeter.push(...N);
    const a=niveau(x0),b=niveau(x0+xp),m=b.n>a.n;$('finxp').hidden=false;$('finxp').innerHTML=`<b>Niveau ${b.n}</b><i style="--a:${m?0:a.dans/b.pour};--v:${b.dans/b.pour}"></i><span>+${xp} XP</span><span class="gain">+${montant(ryo)}${prime?' <small>1re victoire du jour</small>':''}</span>${m?'<em>Niveau gagné</em>':''}`}else $('finxp').hidden=true;
  $('finelo').hidden=!elo;$('finelo').className='';if(elo){const R=rang(elo.apres),S=x=>(x<0?'':'+')+x;$('finelo').className=elo.monte?'monte':'';$('finelo').innerHTML=`${blason(elo.apres,elo.monte?132:104)}<div>${elo.monte?'<em>Nouveau rang</em>':''}<p><b style="color:${R.c}">${R.titre}</b><span class="${elo.gain<0?'m':'p'}">${S(elo.gain)}</span></p><i class="jg"><u style="--a:${rang(elo.avant).titre===R.titre?rang(elo.avant).suite:elo.gain<0?1:0};--v:${R.suite};background:${R.c}"></u></i><small>${elo.apres} points${R.reste?`, encore ${R.reste} pour ${R.prochain}`:''}</small><ul>${elo.detail.map(([a,b])=>`<li>${a} <b>${S(b)}</b></li>`).join('')}</ul></div>`;if(elo.monte)setTimeout(()=>{bruitage('sacre',{});bruitage('masse',{v:.6})},700)}if(D)btn=D.classe?'Rejouer en classé':/^ami/.test(D.genre)?'Revanche':'Rejouer';
  $('encore').textContent=btn;$('autres').textContent=D?D.classe?'Retour au classé':'Retour au lobby':'Changer de combattant';$('finqui').textContent=titre;$('finnom').textContent=D?D.noms[w]||c.name:c.name;
  const B={t:Date.now(),w,moi:moiI,a:arene,d:Math.round(E.tick/RYTHME),mode:D?`${D.classe?'Classé':/chaos/.test(D.genre)?'Chaos':'Non classé'} ${q2?'2 contre 2':'1 contre 1'}`:'Entraînement',pts:elo?elo.gain:null,J:F.map((f,i)=>({c:f.c,n:D?D.noms[i]||CHARS[f.c].name:i?CHARS[f.c].name:moi.pseudo||CHARS[f.c].name,bot:D?!!D.J[i].robotDepart:!!i,ko:f.ko,morts:f.morts,deg:Math.round(f.inflige),ser:f.meilleure,com:f.combos,jut:f.ultimes,vies:Math.max(0,f.lives)}))};
  if(mode!=='entr'&&mode!=='demo')noter(B);$('bilan').classList.toggle('quatre',q2);$('bilan').innerHTML=bilanHTML(B);
  if(!calme)Q('#bilan b[data-v]').forEach(b=>{const v=+b.dataset.v,t0=performance.now()+400;if(v<2)return;const f=()=>{const k=Math.min(1,Math.max(0,(performance.now()-t0)/700));b.textContent=Math.round(v*(1-Math.pow(1-k,3)))+b.dataset.u;if(k<1&&ecran==='fin')requestAnimationFrame(f)};requestAnimationFrame(f)});
  $('autrear').hidden=!!D;cine.finale=[CHARS[f.c].id,CHARS[F[w^1].c].id,f.dmg>70];
  finEmotes(D);montrer('fin');musique(D?(gagne?'victoire':'menu'):w?'menu':'victoire');
}

// emotes de fin : les douze au plus qu'on a gagnées, envoyées à tous ceux du combat
function finEmotes(D){const q=$('finem');q.hidden=!D;$('finbulle').innerHTML='';if(!D)return;q.innerHTML=EMOTES.filter(e=>gagneE(e.id,compte.prog)).map(e=>`<button data-e="${e.id}">${dessin(e.id)}</button>`).join('');
  const bulle=(n,c,id)=>{const e=EMOTES.find(e=>e.id===id);if(!e||ecran!=='fin')return;const b=document.createElement('div');b.style.setProperty('--c',c);b.innerHTML=`<small>${echap(n)}</small>${dessin(id)}`;const z=$('finbulle');z.append(b);while(z.children.length>3)z.firstChild.remove();setTimeout(()=>b.remove(),5200);bruitage(e.r>1?'masse':'accroche',{v:.6});if(e.r===3)bruitage('sacre',{v:.7})};
  D.surEmote=(j,id)=>bulle(j.n,EQUIPE[j.i],id);Q('button',q).forEach(b=>b.onclick=()=>{if(D.emote(b.dataset.e)){bulle('Toi',EQUIPE[D.cote],b.dataset.e);const R=D.J.filter(j=>j.bot&&(j.i&1)!==(D.cote&1));if(R.length&&!D.reel&&Math.random()<.5)setTimeout(()=>bulle(R[0].n,EQUIPE[R[0].i],['gg','ez','cheh'][Math.random()*3|0]),1500)}})}

// ---------- Affichage du combat ----------
const last={};
function hudInit(){for(const k in last)delete last[k];document.body.classList.toggle('quatre',E.F.length>2);for(const i of [2,3])$('h'+i).hidden=i>=E.F.length;for(const i of [0,1,2,3])$('s'+i).hidden=true;$('chrono').hidden=!E.temps;E.F.forEach((f,i)=>{const c=CHARS[f.c],q=$('h'+i);q.querySelector('.po img').src=P[c.id].buste;q.querySelector('.no').textContent=mode==='ligne'?duelL.noms[i]:c.name;
  q.querySelector('.en span').textContent='Ultime prêt';if(!q.querySelector('.sub')){const s=document.createElement('i');s.className='sub ok';s.lang='ja';s.textContent='替';s.title='Substitution';q.append(s)}
  q.querySelector('.v').innerHTML=mode==='entr'?'':'<i></i>'.repeat(f.lives)})}
E.secoue=(i,p)=>{const e=$('h'+i).querySelector('.pv');e.style.setProperty('--k',Math.min(14,3+p*.6)+'px');e.classList.remove('touche');void e.offsetWidth;e.classList.add('touche')};
E.eclabousse=(i,q)=>{if(ecran!=='combat'||i!==(mode==='ligne'?duelL?.cote:0))return;const e=$('tacheecran');e.className=q||'';e.innerHTML=Array.from({length:7},(_,k)=>`<i style="--x:${k%2?Math.random()*26:74+Math.random()*24}vw;--y:${Math.random()*70}vh;--t:${13+Math.random()*17}vh;--r:${Math.random()*360}deg;--g:${Math.random()*8}vh"></i>`).join('');e.hidden=true;void e.offsetWidth;e.hidden=false;clearTimeout(e.t);e.t=setTimeout(()=>{e.hidden=true},2600)};
E.annonceTechnique=(f,q)=>{if(ecran!=='combat')return;const c=CHARS[f.c],e=$('t'+f.i);e.style.setProperty('--c',AURA[c.id]);e.querySelector('b').textContent=c[q].k;e.querySelector('span').textContent=c[q].n;e.hidden=false;e.classList.remove('va');void e.offsetWidth;e.classList.add('va')};
E.annonceUltime=(f,ev)=>{if(ecran!=='combat')return;const c=CHARS[f.c],q=$('ultime');q.style.setProperty('--c',AURA[c.id]);q.className=f.i&1?'d':'';q.querySelector('img').src=P[c.id].regard;q.querySelector('p').innerHTML=ev?`<small>Éveil</small>${c.ev.n}`:c.ult;q.classList.toggle('ev',!!ev);q.hidden=false};
// vert jusqu'à 75 %, orange jusqu'à 40, puis on glisse vers le rouge, plein à 20
const teinte=d=>{const s=[[0,255,40,40],[20,255,40,40],[40,255,146,28],[74,255,176,32],[75,74,222,92],[100,74,222,92]];for(let i=1;i<s.length;i++)if(d<=s[i][0]){const a=s[i-1],b=s[i],t=(d-a[0])/(b[0]-a[0]);return`rgb(${[1,2,3].map(k=>Math.round(a[k]+(b[k]-a[k])*t))})`}return'rgb(74,222,92)'};
// quelqu'un est éjecté : qui, par qui, et la vitre qui se fend quand il s'écrase dessus
E.ko=f=>{if(ecran!=='combat')return;const L=E.F,o=L[f.tueur]||L.filter(q=>(q.i&1)!==(f.i&1)).sort((a,b)=>(a.dead>0)-(b.dead>0))[0],e=$('koband'),nom=q=>mode==='ligne'?duelL?.noms[q.i]||CHARS[q.c].name:CHARS[q.c].name,sauve=e.dataset.t===E.tick+'-'+f.i;if(!o||sauve)return;e.dataset.t=E.tick+'-'+f.i;
  e.innerHTML=`<span style="--c:${EQUIPE[o.i]}"><img src="buste-${CHARS[o.c].id}.webp" alt=""><b></b></span><i lang="ja"><u>討</u></i><span class="v" style="--c:${EQUIPE[f.i]}"><b></b><img src="buste-${CHARS[f.c].id}.webp" alt=""></span>`;const B=Q('b',e);B[0].textContent=nom(o);B[1].textContent=nom(f);e.hidden=true;void e.offsetWidth;e.hidden=false;clearTimeout(e.t);e.t=setTimeout(()=>e.hidden=true,1900)};
let anT='';
function annonce(t,c=''){if(anT===t)return;anT=t;const e=$('annonce');e.className=c;e.textContent=t;if(t){void e.offsetWidth;e.classList.add('va')}}
const change=(k,v)=>last[k]!==v&&(last[k]=v,true);
function hud(){
  if(ecran!=='combat')return;const F=E.F;
  F.forEach((f,i)=>{const d=f.dead>1e6?0:Math.ceil(PV-f.dmg),q=$('h'+i);
    if(change('d'+i,d)){const b=q.querySelector('.pv');b.style.setProperty('--v',d/PV);b.style.setProperty('--k',teinte(d));b.setAttribute('aria-valuenow',d);b.classList.toggle('bas',d<=20)}
    const pr=i===(mode==='ligne'?duelL?.cote:0)&&f.dead<=0&&!f.stun?aPortee(f)?.arm||'':'';
    if(change('w'+i,f.arm+pr+padActif())){q.querySelector('.ar i').textContent=pr?`${nomAction('e')} : ${NOMS[pr]}`:NOMS[f.arm];q.querySelector('.ar img').src=P.armes[pr||f.arm]||'';q.querySelector('.ar').classList.toggle('pres',!!pr)}
    if(change('o'+i,f.sec?f.sec.k+f.sec.n+padActif():'')){const e=q.querySelector('.ob');e.hidden=!f.sec;if(f.sec){e.firstChild.src=P.armes[f.sec.k];e.lastChild.innerHTML=(f.sec.n>1?`<b>${f.sec.n}</b>`:'')+(i===(mode==='ligne'?duelL?.cote:0)?`<span>${nomAction('e')} : jeter</span>`:'')}}
    if(change('e'+i,Math.round(f.en))){q.style.setProperty('--en',f.en/100);q.classList.toggle('plein',f.en>=100);q.classList.toggle('pret',f.en>=prix(f))}
    if(change('v'+i,Math.ceil(f.ev/6))){const e=q.querySelector('.ev');e.hidden=!f.ev;e.firstChild.style.setProperty('--v',f.ev/DUREE);q.classList.toggle('eveil',f.ev>0);if(f.ev)q.style.setProperty('--a',AURA[CHARS[f.c].id])}
    const ep=eveilPret(f)&&mode!=='entr';if(change('ep'+i,ep+'|'+(f.en>=100))){q.classList.toggle('evpret',ep);q.querySelector('.en span').textContent=ep?f.en>=100?'Ultime et Éveil prêts':'Éveil prêt':'Ultime prêt'}
    if(change('sb'+i,Math.ceil(f.cdR/6))){const e=q.querySelector('.sub');e.style.setProperty('--v',1-f.cdR/300);e.classList.toggle('ok',f.cdR<=0)}
    if(change('l'+i,f.lives)&&mode!=='entr'){Q('.v i',q).forEach((m,k)=>m.classList.toggle('off',k>=f.lives));q.querySelector('.v').setAttribute('aria-label',f.lives+' vies')}
    if(change('m'+i,f.dead>0))q.classList.toggle('mort',f.dead>0);
    const s=f.serie>=2?f.serie:0;if(change('s'+i,s)){const e=$('s'+i);e.hidden=!s;if(s){e.firstChild.textContent=s;e.classList.remove('va');void e.offsetWidth;e.classList.add('va')}}});
  {const i=mode==='ligne'?duelL?.cote||0:0,f=F[i];if(f){const o=substitutionPrete(f)&&f.enc>=2,e=$('subst');if(change('sp',o)){e.hidden=!o;if(o)e.innerHTML=`<kbd>${nomAction('o')}</kbd> Substitution`;$('tb_o')?.classList.toggle('pret',o)}if(o){const p=V.ecran(f.x,f.y-150);e.style.transform=`translate(${clamp(p.x,120,innerWidth-120)}px,${clamp(p.y,70,innerHeight-60)}px) translate(-50%,-100%)`}}if(f)etatTactile(f,{prix:prix(f),eveil:eveilPret(f)&&mode!=='entr',pres:f.dead<=0&&!!aPortee(f)})}
  if(robotDit){const e=$('lien');if(performance.now()<robotDit[1]){e.textContent=robotDit[0];e.hidden=false}else{robotDit=null;e.hidden=true}}
  if(!E.gel&&!$('ultime').hidden)$('ultime').hidden=true;
  if(E.temps){const s=Math.ceil(E.temps/RYTHME);if(change('t',s)){$('chrono').textContent=`${s/60|0}:${String(s%60).padStart(2,'0')}`;$('chrono').classList.toggle('vite',s<=10)}}else if(E.mort&&change('t',0))$('chrono').textContent='';
  if(E.gel)annonce('');else if(E.intro>0)annonce('Prêts ?','pret');else if(E.over)annonce(E.fini==='temps'?'Terminé !':'K.-O. !','ko');else if(E.mort&&!last.ms){last.ms=E.tick}else if(last.ms&&E.tick-last.ms<70)annonce('Mort subite','pret');else if(E.tick<E.debut+48)annonce('Combat !','go');else annonce('');
  // arme à portée quand on en tient déjà une : la touche pour l'échanger
  F.forEach((f,i)=>{const e=$('r'+i);if(f.dead>0){e.hidden=true;return}const p=V.ecran(f.x,f.y-40),W=innerWidth,H=innerHeight,dehors=p.x<0||p.x>W||p.y<0||p.y>H;e.hidden=!dehors;
    if(dehors){const x=clamp(p.x,48,W-48),y=clamp(p.y,48,H-48),id=CHARS[f.c].id;e.style.transform=`translate(${x}px,${y}px)`;e.style.setProperty('--a',Math.atan2(p.y-y,p.x-x)+'rad');if(e.dataset.c!==id){e.dataset.c=id;e.querySelector('img').src=P[id].buste}}});
}
let menuLigne=false;
function pause(v,force){if(ecran!=='combat'||E.over)return;perdu=false;$('reprise').hidden=true;const li=mode==='ligne';paused=v&&!li;$('pause').hidden=!v;menuLigne=v&&li;relacher();if(!li)sourdine(v);$('labo').hidden=mode!=='entr';$('recom').hidden=li;$('regl2').hidden=li;$('pause').querySelector('h2').textContent=li?'Le combat continue':'Pause';$('quit1').textContent=li?(duelL.classe?'Abandonner (compte comme une défaite)':'Abandonner'):'Quitter le combat';if(v){laboPeindre();$('resume').focus()}else document.activeElement?.blur()}
// La fenêtre du jeu n'a plus le clavier (clic ailleurs) : on fige sans rien assombrir, et on repart au premier clic ou à la première touche
function perte(){relacher();if(ecran!=='combat'||paused||E.over||mode==='ligne')return;perdu=paused=true;$('reprise').hidden=false}
function retrouve(){if(!perdu)return;perdu=paused=false;$('reprise').hidden=true;relacher()}
function laboPeindre(){Q('#labo .seg button').forEach(b=>b.setAttribute('aria-pressed',!!+b.dataset.e===E.entr.actif));Q('.armes button').forEach(b=>b.setAttribute('aria-pressed',E.F[0]?.arm===b.dataset.a))}

// ---------- Réglages ----------
let onglet='touches',capture=null;
const dire=t=>$('aider').textContent=t;
function reglages(o='touches',d='menu'){origine=d;onglet=o;montrer('reglages');feuille()}
function sortirReglages(){if(capture){annulerCapture();return}recule();passer(()=>{if(origine==='pause'){montrer('combat');hudInit();pause(true,true);musiqueCombat(ARENES[arene].piste)}else{montrer('menu');musique('menu')}})}
function feuille(){
  Q('.ong button').forEach(b=>b.setAttribute('aria-selected',b.dataset.o===onglet));const f=$('feuille');f.scrollTop=0;capture=null;
  if(onglet==='touches'&&tactile()){dire('Le stick apparaît sous ton pouce, n’importe où à gauche de l’écran.');const S=[['Taille des boutons','tacT',['Petits','Normaux','Grands']],['Visibilité','tacO',['Discrets','Normaux','Bien visibles']],['Vibrations et secousses','secousse',['Non','Oui']]];
    f.innerHTML=S.map(([n,k,v])=>`<div class="lig"><span>${n}</span><div class="seg">${v.map((t,i)=>`<button data-k="${k}" data-i="${i}" aria-pressed="${k==='secousse'?!!i===opt[k]:opt[k]===i}">${t}</button>`).join('')}</div></div>`).join('')+`<ul class="taide">${[['Stick','Bouge. Vers le haut : saute. Vers le bas : descend d’une plateforme.'],['Frapper','Touche vite pour un coup rapide. Garde le doigt dessus pour frapper fort, ou bander l’arc.'],['Jutsu 1 et 2','Dès que la jauge le permet.'],['Ultime','Le cercle doré autour du bouton est plein : il est prêt.'],['Éveil','Apparaît quand il te reste 40 PV ou moins.'],['Prendre','S’allume près d’une arme. Sert aussi à jeter un objet et à lâcher ton arme.']].map(([a,b])=>`<li><b>${a}</b>${b}</li>`).join('')}</ul>`;
    Q('.seg button',f).forEach(b=>b.onclick=()=>{const k=b.dataset.k,i=+b.dataset.i;opt[k]=k==='secousse'?!!i:i;garder();reglerTactile();V.reglages(opt);clic();feuille()})}
  else if(onglet==='touches'){dire('Clique sur une case, puis appuie sur la touche ou le bouton de souris que tu veux.');
    f.innerHTML=`<table class="tch"><tr><td></td>${['Touche','Autre touche'].map((t,i)=>`<th style="--c:${EQUIPE[i]}"><span>${t}</span></th>`).join('')}</tr>${ACTIONS.map(([a,n])=>`<tr><td>${n}${{o:'<small>ou deux fois vite à gauche ou à droite</small>',h:'<small>ou garde la touche pour frapper enfoncée</small>',g:'<small>ou saute encore après tes deux sauts</small>'}[a]||''}</td>${[0,1].map(j=>`<td><button class="k" data-j="${j}" data-a="${a}" aria-label="${n}, ${j?'autre touche':'touche'}"></button></td>`).join('')}</tr>`).join('')}<tr><td></td>${[0,1].map(j=>`<td><button class="petit" data-r="${j}">Touches d'origine</button></td>`).join('')}</tr></table>`;
    peindreTouches();Q('.k',f).forEach(b=>b.onclick=()=>{if(capture)annulerCapture();capture={b,j:+b.dataset.j,a:b.dataset.a};b.classList.add('att');b.textContent='Appuie…';dire('Appuie sur la nouvelle touche. Échap pour annuler.')});
    Q('[data-r]',f).forEach(b=>b.onclick=()=>{annulerCapture();reinitialiser(+b.dataset.r);peindreTouches();valide();dire("Touches d'origine remises.")})}
  else if(onglet==='manette'){let ps=estSony();const signe=n=>ps&&n>=0&&n<4?`<svg viewBox="0 0 24 24" aria-hidden="true">${['<path d="M5 5 19 19M19 5 5 19"/>','<circle cx="12" cy="12" r="8"/>','<path d="M5 5H19V19H5Z"/>','<path d="M12 4 21 19H3Z"/>'][n]}</svg>`:bouton(n,ps);
    const p=()=>{dire('Clique sur une case (ou valide avec la manette), puis appuie sur le nouveau bouton.');
      f.innerHTML=`<div class="lig man"><span>Manettes</span><div class="seg"><button data-g="1">Activées</button><button data-g="">Ignorées</button></div></div><div class="lig man"><span>Modèle</span><div class="seg"><button data-ps="">Xbox</button><button data-ps="1">PlayStation</button></div></div><div class="lig man"><span>Zone morte du stick</span><div class="seg">${[[.35,'Petite'],[.5,'Normale'],[.68,'Grande']].map(([v,t])=>`<button data-zm="${v}" aria-pressed="${opt.zone===v}">${t}</button>`).join('')}</div></div><ul class="pad"><li><span>Se déplacer</span><em><i>Stick gauche</i><i>Croix</i></em></li>${ACTIONSM.map(([a,n])=>`<li><span>${n}</span><em>${[0,1].map(q=>`<button class="bm" data-a="${a}" data-q="${q}"></button>`).join('')}</em></li>`).join('')}<li class="fin"><button class="petit" data-rm>Boutons d'origine</button></li></ul>`;peindre();
      Q('.bm',f).forEach(b=>b.onclick=()=>{if(capture){annulerCapture();return}capture={b,pad:true,a:b.dataset.a,q:+b.dataset.q,st:{},t:performance.now(),peindre};b.className='bm att';b.textContent='Appuie…';dire(opt.manettes?'Appuie sur le nouveau bouton de ta manette. Échap pour annuler.':'Les manettes sont ignorées : active-les au-dessus.')});
      Q('[data-zm]',f).forEach(b=>b.onclick=()=>{opt.zone=+b.dataset.zm;garder();p();clic()});Q('[data-rm]',f)[0].onclick=()=>{annulerCapture();reinitialiserM();peindre();valide();dire("Boutons d'origine remis.")};
      Q('[data-g]',f).forEach(b=>{b.setAttribute('aria-pressed',!!b.dataset.g===opt.manettes);b.onclick=()=>{opt.manettes=!!b.dataset.g;garder();p();clic()}});Q('[data-ps]',f).forEach(b=>{b.setAttribute('aria-pressed',!!b.dataset.ps===ps);b.onclick=()=>{ps=!!b.dataset.ps;p();clic()}})};
    const peindre=()=>Q('.bm',f).forEach(b=>{const n=opt.pad[b.dataset.a][b.dataset.q],nom=ACTIONSM.find(x=>x[0]===b.dataset.a)[1];b.className=`bm b${'ABXY'[n]||(n<0?'vide':'')} ${ps?'ps':''}`;b.innerHTML=signe(n);b.setAttribute('aria-label',`${nom}, ${+b.dataset.q?'autre bouton':'bouton'} : ${ps&&n>=0&&n<4?['croix','rond','carré','triangle'][n]:bouton(n,ps)}`)});p()}
  else if(onglet==='musique')feuilleMusique(f);
  else if(onglet==='credits'){dire('Merci à celles et ceux qui partagent leur travail librement.');f.innerHTML=`<div class="credits">${CREDITS.map(([a,b])=>`<h3>${a}</h3><p>${b}</p>`).join('')}<pre>${LQ.replace(/[&<>]/g,c=>`&#${c.charCodeAt(0)};`)}</pre></div>`}
  else if(onglet==='son'){dire('Règle la musique et les bruitages séparément.');
    f.innerHTML=[['musique','Musique'],['effets','Bruitages']].map(([k,n])=>`<label class="lig"><span>${n}</span><input type="range" min="0" max="100" step="5" value="${opt[k]}" data-k="${k}"><output>${opt[k]}</output></label>`).join('');
    Q('input',f).forEach(i=>{i.oninput=()=>{opt[i.dataset.k]=+i.value;i.nextElementSibling.textContent=i.value;volumes()};i.onchange=()=>{garder();if(i.dataset.k==='effets')clic()}})}
  else if(onglet==='image'){dire('Si le jeu saccade, choisis une image plus légère.');
    const S=[['Qualité','qualite',[[-1,'Automatique'],[0,'Haute'],[1,'Moyenne'],[3,'Basse']]],['Images par seconde','ips',tactile()?[[0,'Automatique'],[60,'60'],[120,'120']]:[[60,'60'],[120,'120'],[144,'144'],[240,'240'],[0,'Max (380)']]],['Compteur d’images','compteur',[[true,'Affiché'],[false,'Caché']]],['Secousses','secousse',[[true,'Oui'],[false,'Non']]],...(tactile()?[]:[['Plein écran','',[[true,'Oui'],[false,'Non']]]])];
    f.innerHTML=S.map(([n,k,v])=>`<div class="lig"><span>${n}</span><div class="seg">${v.map(([,t],i)=>`<button data-k="${k}" data-i="${i}">${t}</button>`).join('')}</div></div>`).join('');
    const p=()=>Q('.seg button',f).forEach(b=>{const s=S.find(s=>s[1]===b.dataset.k),v=s[2][b.dataset.i][0];b.setAttribute('aria-pressed',b.dataset.k?opt[b.dataset.k]===v:!!document.fullscreenElement===v)});p();
    Q('.seg button',f).forEach(b=>b.onclick=async()=>{const s=S.find(s=>s[1]===b.dataset.k),v=s[2][b.dataset.i][0];clic();if(b.dataset.k){opt[b.dataset.k]=v;garder();V.reglages(opt);if(b.dataset.k==='ips'){essouffle=false;regler();dire(LIBRE?'Au-dessus de la vitesse de ton écran, relance le jeu pour que ce soit pris en compte.':tactile()?v!==60&&hz>12&&/iphone|ipad/i.test(navigator.userAgent)?'Ton iPhone bloque à 60. Réglages de l’iPhone, Apps, Safari, Avancé, Feature Flags : coupe « Prefer Page Rendering Updates near 60fps », puis relance le jeu.':v===120?'L’image s’allège toute seule pour tenir 120. Affiche le compteur pour vérifier.':v===60?'Moins de chauffe et plus de batterie.':'120 si ton téléphone suit, sinon 60.':'Dans un navigateur, le jeu ne peut pas dépasser la vitesse de ton écran.');if(LIBRE)fetch('reglage-ips?v='+v).catch(()=>{})}}else try{v?await document.documentElement.requestFullscreen():document.fullscreenElement&&await document.exitFullscreen()}catch(e){dire("Le plein écran n'est pas autorisé ici. Essaie la touche F11.")}p()})}
  else{dire('Prends une arme, remplis ta jauge, éjecte ton adversaire.');const T=opt.touches,k=a=>`<kbd>${tactile()?nomAction(a):nomTouche(T[0][a]||T[1][a])}</kbd>`;
    f.innerHTML=`<div class="cours"><div><h3>Le but</h3><p>${k('l')} ${k('r')} pour bouger, ${k('u')} pour sauter, deux fois en l'air : d'abord un salto, puis une vrille. Chacun a 100 PV par vie. Chaque coup en enlève, et plus l'adversaire est blessé, plus il s'envole. À 0 PV, il perd une vie et revient avec 100 PV, intouchable deux secondes. Tomber hors de l'arène coûte une vie.</p></div>
      <div><h3>Attaquer</h3><p>${k('a')} frappe vite. Garde ${k('a')} enfoncée : un coup puissant suit aussitôt (${k('h')} le lance directement). De près, ton combattant se tourne et s'avance seul vers l'adversaire. Tiens ${k('u')} ou ${k('d')} pour viser en haut ou en bas. « Esquivé » veut dire qu'il a évité ton coup au bon moment. À l'arc, de près tu frappes avec ; de loin tu tires. Tiens le coup puissant jusqu'à la lueur dorée : une seule flèche, très forte.</p></div>
      <div><h3>Combos</h3><p>${k('a')} ${k('a')} ${k('a')} : <b>Combo</b>, le dernier coup fait 45 % de dégâts en plus. ${k('a')} ${k('a')} ${k('h')} : <b>Envol</b>, tu l’envoies en l’air, saute pour continuer. La même chose en l’air : <b>Météore</b>, il s’écrase au sol. ${k('a')} ${k('h')} : <b>Traverse</b>, tu passes derrière lui. Une esquive au dernier moment est <b>parfaite</b> : ton coup suivant fait 25 % de dégâts en plus.</p></div>
      <div><h3>Se défendre</h3><p>On t'enchaîne ? Appuie sur ${k('o')} : <b>Substitution</b>, tu disparais dans un nuage de fumée et tu réapparais dans son dos. Elle revient au bout de six secondes, regarde le signe 替 près de ton portrait. Deux coups qui se croisent font un <b>Choc</b> : personne n'a mal. Plus on s'acharne sur toi, moins ça fait mal.</p></div>
      <div><h3>Bouger</h3><p>Deux fois vite sur ${k('l')} ou ${k('r')} : tu esquives, ou une fois sur ${k('o')}. Garde la direction : tu sprintes, et une attaque devient une charge. ${k('d')} en l'air : tu plonges.</p></div>
      <div><h3>Revenir</h3><p>Tes deux sauts sont faits ? Appuie encore sur ${k('u')} : le grappin part (${k('g')} le lance directement). Près du bord, ton combattant s'accroche tout seul : ${k('u')} pour remonter.</p></div>
      <div><h3>Jutsu</h3><p>Dès le repère de la jauge : ${k('s')} pour le premier, ${k('d')} + ${k('s')} pour le second. Jauge pleine : ${k('x')} lance l'ultime. Il part même en pleine attaque. On peut l'esquiver : lance-le quand l'adversaire est près et occupé.</p></div>
      <div><h3>Éveil</h3><p>Quand il te reste 40 PV ou moins, une fois par vie : ${k('d')} + ${k('x')}. Pendant 8 secondes, ton combattant est plus rapide, plus fort, et gagne son pouvoir à lui.</p></div>
      <div><h3>Armes et objets</h3><p>À mains nues tu te défends, mais une arme frappe bien plus fort et chacune a sa particularité. Tu la gardes jusqu'à ta chute. ${k('e')} à côté d'une arme : tu la prends, ou tu l'échanges contre la tienne. ${k('e')} loin de tout : tu lâches la tienne. Un objet à jeter va tout seul à ta ceinture : ${k('e')} le lance.</p></div>
      <h3 class="tt">Les armes des arènes</h3><div class="liste">${ARENES.flatMap(a=>[a.arme,a.arme2].filter(Boolean).map(w=>`<div><img src="${P.armes[w]}" alt=""><b>${NOMS[w]}</b>${WEAPONS[w].t}. ${a.nom}</div>`)).join('')}</div>
      <h3 class="tt">Six classes</h3><div class="liste">${Object.values(CLASSES).map(c=>`<div><i class="kc" style="--c:${c.c}">${c.k}</i><b>${c.n}</b>${c.d}</div>`).join('')}</div>
      <h3 class="tt">Un atout par combattant</h3><div class="liste">${CHARS.map(c=>`<div><img src="${P[c.id].buste}" alt=""><b>${c.name} : ${c.don.n}</b>${c.don.d}</div>`).join('')}</div>
      <h3 class="tt">Un éveil par combattant</h3><div class="liste">${CHARS.map(c=>`<div><img src="${P[c.id].buste}" alt=""><b>${c.name} : ${c.ev.n}</b>${c.ev.d}</div>`).join('')}</div>
      <h3 class="tt">Les armes communes</h3><div class="liste">${['epee','faux','hache','lance','dagues','gants','arc'].map(a=>[a,WEAPONS[a].t]).map(([a,t])=>`<div><img src="${P.armes[a]}" alt=""><b>${NOMS[a]}</b>${t}</div>`).join('')}</div>
      <h3 class="tt">Les objets à jeter</h3><div class="liste">${[['bombe','Explose au contact'],['collante','S’accroche, puis explose'],['fruit','Ralentit et salit l’écran'],['tomate','Éclate et gicle tout autour'],['shuriken','Quatre, très rapides'],['boomerang','Revient dans ta main'],['fiole','Laisse des flammes au sol'],['petard','Rebondissent et éclatent'],['boule','Quatre, ralentissent l’adversaire']].map(([a,t])=>`<div><img src="${P.armes[a]}" alt=""><b>${NOMS[a]}</b>${t}</div>`).join('')}</div></div>`}
}
const echap=t=>t.replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
function feuilleMusique(f){dire('Choisis la musique des combats. Tes fichiers restent sur ton ordinateur.');
  const L=[['carte','Automatique','Une musique différente pour chaque arène'],...Object.entries(TITRES).filter(([k])=>k!=='menu').map(([k,[a,b]])=>[k,a,b])],M=[...(mesMusiques.length>1?[['moi:*','Toutes mes musiques','Dans le désordre']]:[]),...mesMusiques.map(m=>['moi:'+m.id,m.nom,'Ma musique'])];
  const li=([k,a,b])=>`<div class="mus"><button data-t="${k}" aria-pressed="${opt.titres===k}"><b>${echap(a)}</b><span>${b}</span></button>${/^moi:[^*]/.test(k)?`<button class="petit" data-x="${k.slice(4)}" aria-label="Retirer ${echap(a)}">Retirer</button>`:''}</div>`;
  f.innerHTML=`<div class="musique"><div><h3>Musiques du jeu</h3>${L.map(li).join('')}</div><div><h3>Mes musiques</h3>${M.map(li).join('')||'<p>Aucune pour le moment.</p>'}<label class="bt fort" id="lab">Ajouter des musiques<input type="file" id="fic" accept="audio/*,.mp3,.m4a,.ogg,.wav,.flac" multiple></label>
    <p class="note">Fichiers MP3, WAV, OGG ou M4A.</p><p class="note"><b>Spotify, Deezer, YouTube Music :</b> le jeu ne peut pas se connecter à ton compte. Lance ta musique dans l'appli et coupe celle du jeu : les bruitages restent.</p><button class="bt" id="couper">${opt.musique?'Couper la musique du jeu':'Remettre la musique du jeu'}</button></div></div>`;
  Q('[data-t]',f).forEach(b=>b.onclick=()=>{opt.titres=b.dataset.t;garder();Q('[data-t]',f).forEach(x=>x.setAttribute('aria-pressed',x===b));if(b.dataset.t==='carte'){musique('menu');clic()}else musiqueCombat('sakura')});
  Q('[data-x]',f).forEach(b=>b.onclick=()=>{retirer(b.dataset.x);if(opt.titres==='moi:'+b.dataset.x||!mesMusiques.length&&opt.titres.startsWith('moi:'))opt.titres='carte';garder();feuilleMusique(f)});
  $('couper').onclick=()=>{opt.musique=opt.musique?0:60;garder();volumes();clic();feuilleMusique(f)};
  $('fic').onchange=async e=>{const F=[...e.target.files];dire('Ajout en cours…');let n=0,pb='';for(const x of F){const q=await ajouter(x);if(!q||q==='session')n++;if(q)pb=q}if(n){opt.titres='moi:'+mesMusiques.at(-1).id;if(!opt.musique)opt.musique=60;garder();volumes()}feuilleMusique(f);if(n)musiqueCombat('sakura');
    dire(pb==='format'?`${n} ajoutée(s). Un fichier n'est pas lisible par ton navigateur : essaie en MP3.`:pb==='taille'?`${n} ajoutée(s). Un fichier dépasse 60 Mo.`:pb==='session'?'Ajouté pour cette partie seulement : ton navigateur refuse de le garder.':n>1?`${n} musiques ajoutées.`:'Musique ajoutée : elle passera dans tes combats.')}}
const peindreTouches=()=>Q('.k').forEach(b=>{b.classList.remove('att');b.textContent=nomTouche(opt.touches[b.dataset.j][b.dataset.a])});
function annulerCapture(){if(!capture)return;const c=capture;capture=null;c.pad?c.peindre():peindreTouches();dire('Rien n’a changé.')}
// un bouton de manette vient d'être choisi
function capterBouton(){const c=capture;if(performance.now()-c.t>9000){annulerCapture();return}const n=prochainBouton(c.st);if(n===null)return;if(n>11&&n<16){dire('La croix sert à se déplacer. Choisis un autre bouton.');return}
  const nom=a=>ACTIONSM.find(x=>x[0]===a)[1],r=attribuerM(c.a,c.q,n);capture=null;c.peindre();c.b.focus();if(r?.seule){recule();dire(`Impossible : « ${nom(r.seule)} » n’aurait plus de bouton. Donne-lui d’abord un autre bouton.`);return}valide();
  dire(r?.ech&&r.ech!==c.a?`Ce bouton servait déjà à « ${nom(r.ech)} » : les deux ont été échangés.`:`« ${nom(c.a)} » : c’est changé.`)}
function capter(e){e.preventDefault();e.stopPropagation();if(e.repeat)return;if(e.code==='Escape'){annulerCapture();return}if(capture.pad){dire('Appuie sur un bouton de ta manette, pas du clavier. Échap pour annuler.');return}if(!permise(e)){dire('Cette touche est réservée. Choisis-en une autre.');return}
  const {j,a,b}=capture,n=c=>ACTIONS.find(x=>x[0]===c)[1],ech=attribuer(j,a,e.code);capture=null;peindreTouches();valide();b.focus();
  if(ech?.seule){dire(`Impossible : « ${n(ech.seule)} » n’aurait plus de touche. Donne-lui d’abord une autre touche.`);return}
  if(ech?.refus){dire('Impossible : cette touche sert déjà à plusieurs actions. Change d’abord l’autre.');return}
  dire(ech?`${nomTouche(e.code)} servait déjà à « ${n(ech[1])} » : les deux touches ont été échangées.`:`« ${n(a)} » : ${nomTouche(e.code)}.`)}

// ---------- Déplacement au clavier et à la manette dans les menus ----------
const saisie=()=>{const c=couche();if(!c||c===$(ecran))focaliser();else(c.querySelector('.fort:not([hidden])')||Q('button',c).find(b=>b.offsetParent))?.focus({preventScroll:true})};
const couche=()=>!$('defi').hidden&&ecran!=='combat'?$('defi'):!$('fjoueur').hidden?$('fjoueur'):!$('tchat').hidden?$('tchat'):!$('lgpan').hidden?$('lgpan'):!$('pause').hidden?$('pause'):ecran==='combat'?null:$(ecran);
function bouger(dx,dy){if(ecran==='jouer'&&dx&&glisser(dx))return;const c=couche();if(!c)return;const L=Q('button,input',c).filter(b=>b.offsetParent&&!b.disabled),a=document.activeElement;if(!L.includes(a)){saisie();return}
  const r=a.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;let m=null,d=1e9;for(const b of L){if(b===a)continue;const q=b.getBoundingClientRect(),X=q.x+q.width/2-x,Y=q.y+q.height/2-y,av=dx?X*dx:Y*dy;const bord=dx?(dx>0?q.left-r.right:r.left-q.right):(dy>0?q.top-r.bottom:r.top-q.bottom);if(av<4||bord<-20)continue;
    const cote=dx?Math.max(0,Math.max(q.top-r.bottom,r.top-q.bottom)):Math.max(0,Math.max(q.left-r.right,r.left-q.right)),s=Math.max(0,bord)+cote*2.5+Math.abs(dx?Y:X)*.3;if(s<d){d=s;m=b}}
  if(m){m.focus();m.scrollIntoView({block:'nearest'});clic()}}
function deplacerPick(i,a){const k=opt.pick[i],n=HASARD+1;if(a==='l')prendre(i,k-1);if(a==='r')prendre(i,k+1);if((a==='u'||a==='d')&&innerWidth<=820)prendre(i,(k+(a==='d'?4:n-4))%n)}
function retour(){if(occupe()||echapper())return;if(fermerLigne()){recule();focaliser();return}if(ecran==='carte'){recule();passer(()=>{musique('menu');choisir(mode)});return}if(ecran==='perso'){recule();passer(accueil)}else if(ecran==='reglages')sortirReglages();else if(ecran==='adieu')location.reload();else if(ecran==='compte'){if(compte.cle){recule();passer(accueil)}}else if(ecran==='ranked'||ecran==='deux'){if(SOC.file)arreterRecherche();choisirMode('');recule();passer(ouvrirJouer)}else if(ecran==='defis'||ecran==='rangs'||ecran==='jouer'||ecran==='carriere'){recule();passer(accueil)}else if(ecran==='casier'||ecran==='boutique'){recule();passer(accueil)}else if(ecran==='avant')partirAvant();else if(ecran==='menu'){recule();passer(()=>montrer('depart'))}else if(ecran==='combat')pause(mode==='ligne'?!menuLigne:!paused);else if(ecran==='fin'){recule();passer(()=>mode==='ligne'?retourLigne():mode==='classe'?(vider(),musique('menu'),ouvrirRanked()):accueil())}}
// quitter pendant le vote ou le choix du combattant
function partirAvant(){const D=duelL;if(!D||D.etape==='charge')return;recule();D.clos=true;D.quitter();passer(()=>retourLigne())}
// Un site ne peut pas fermer son propre onglet : on coupe tout proprement et on dit au revoir.
function quitterJeu(){if(window.JZ_WEB&&dojo){publier({hors:true});Promise.race([synchroniser(),new Promise(r=>setTimeout(r,2500))]).finally(()=>location.href='../app/');return}musique('');try{document.exitFullscreen?.()?.catch?.(()=>{})}catch(e){}publier({hors:true});montrer('adieu');try{window.close()}catch(e){}}
function entrer(){if(occupe())return;reveiller();valide();musique('menu');passer(()=>montrer('menu'))}

addEventListener('keydown',e=>{
  if(!pret)return;if(!$('debloque').hidden){if(e.code==='Enter'||e.code==='Space'||e.code==='Escape'){e.preventDefault();if(!e.repeat)$('dbok').click()}return}if(e.target.tagName==='INPUT'&&e.target.type!=='range'){if(e.code==='Escape'){e.target.blur();if(e.target.id==='tctexte')echapper()}else if((e.code==='ArrowDown'||e.code==='ArrowUp')&&ecran==='compte'){e.preventDefault();bouger(0,e.code==='ArrowDown'?1:-1)}return}if(apprendre(e)&&ecran==='reglages'&&onglet==='touches'&&!capture)peindreTouches();
  if(capture){capter(e);return}
  if(e.ctrlKey||e.metaKey||e.altKey)relacher(); // le système avale parfois le relâchement des autres touches
  if(e.ctrlKey||e.metaKey||e.altKey||/^F\d/.test(e.code))return;
  reveiller();if(perdu){e.preventDefault();retrouve();return}
  if(occupe()&&ecran!=='combat'){e.preventDefault();return}
  if(ecran==='depart'){if(!e.repeat&&e.code!=='Tab'){e.preventDefault();entrer()}return}
  if(ecran==='versus'){e.preventDefault();if(mode!=='ligne'&&!e.repeat&&vsT>0&&vsT<1700)finVersus();return}
  if(e.code==='Escape'){retour();return}
  if(ecran==='combat'&&!paused&&!menuLigne){if(appui(e))e.preventDefault();return}
  if(ecran==='perso'){const m=action(e);if(m&&'lrud'.includes(m[1])&&e.code!=='Space'){e.preventDefault();deplacerPick(actif,m[1]);return}}
  if(ecran==='carte'){const m=action(e),d={l:-1,r:1,u:-3,up:-3,d:3}[m?.[1]];if(d&&e.code!=='Space'){e.preventDefault();choisirCarte(opt.carte+d);return}if(e.code==='Enter'||e.code==='Space'){if(!e.target.closest?.('.ret')){e.preventDefault();lancer();return}}}
  const f={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.code];
  if(f&&!(f[0]&&document.activeElement?.type==='range')){e.preventDefault();bouger(...f)}
});
addEventListener('keyup',releve);
addEventListener('blur',perte);addEventListener('focus',()=>{relacher();retrouve()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)perte();else if(document.hasFocus())retrouve()});
// souris : ses boutons sont des touches comme les autres
addEventListener('pointerdown',e=>{reveiller();if(capture?.pad){if(!e.target.closest('.bm'))annulerCapture();return}if(capture&&e.pointerType==='mouse'){e.preventDefault();e.stopPropagation();addEventListener('click',avale,true);setTimeout(()=>removeEventListener('click',avale,true),400);capter({code:'Souris'+e.button,repeat:false,preventDefault(){},stopPropagation(){}});return}
  if(perdu){retrouve();return}if(ecran!=='combat'||paused||menuLigne||e.pointerType!=='mouse'||e.target.closest('button'))return;if(appui({code:'Souris'+e.button,repeat:false}))e.preventDefault()},true);
const avale=e=>{e.preventDefault();e.stopPropagation()};
// iPhone : le son ne peut démarrer qu'à la fin d'un vrai toucher
for(const n of ['touchend','click'])addEventListener(n,()=>reveiller(),{passive:true});try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
addEventListener('pointerup',e=>{if(e.pointerType==='mouse')releve({code:'Souris'+e.button})});
addEventListener('contextmenu',e=>{if(ecran==='combat'||ecran==='reglages')e.preventDefault()});

const pads=[{},{}];let padVu=false;
// les aides en bas d'écran montrent les boutons de TA manette
let marque=null,tenu=0;const signes=()=>{const L={ok:0,non:1,y:3};Q('[data-bm]').forEach(e=>e.textContent=bouton(L[e.dataset.bm]));document.body.style.setProperty('--ok',`"${bouton(0)}"`);document.body.style.setProperty('--tg',`"${bouton(4)}"`);document.body.style.setProperty('--td',`"${bouton(5)}"`)};
// L1 et R1 changent d'onglet ; L2 et R2 font défiler la seconde rangée quand il y en a une (les armes du Casier)
function onglets(sens,rangee=0){const c=couche();if(!c)return;const G=Q('[role=tablist]',c).filter(g=>g.offsetParent),g=G[rangee];if(!g)return;const L=Q('[role=tab]',g).filter(b=>b.offsetParent),i=L.findIndex(b=>b.getAttribute('aria-selected')==='true');if(L.length<2)return;const id=g.id,n=(i+sens+L.length)%L.length;L[n].click();const h=id?$(id):g;(Q('[role=tab]',h)[n]||L[n]).focus?.({preventScroll:true})}
function lireManettes(){const choix=!!capture?.pad;if(choix)capterBouton();if(padActif()!==padVu){padVu=padActif();document.body.classList.toggle('manette',padVu)}if(padVu&&estSony()!==marque){marque=estSony();signes()}for(const i of [0,1]){const m=manette(i),a=pads[i];if(!m){pads[i]={};continue}const n={l:m.l,r:m.r,u:m.up,d:m.d,ok:m.ok,non:m.non,tg:m.tg,td:m.td,tg2:m.tg2,td2:m.td2,y:m.y,menu:ecran==='combat'?m.menu:m.start};pads[i]=n;if(choix)continue;const t=k=>n[k]&&!a[k];if(occupe())continue;if(perdu&&Object.values(n).some(Boolean))retrouve();
  if(!$('debloque').hidden){if(t('ok')||t('non')||t('menu'))$('dbok').click();continue}
  // direction gardée : on continue d'avancer dans le menu
  const dirs='lrud'.split('').filter(k=>n[k]);if(!dirs.length||dirs.some(k=>!a[k]))tenu=performance.now()+380;const rep=ecran!=='combat'||paused?dirs.length&&performance.now()>tenu&&(tenu=performance.now()+105):false,v=k=>t(k)||rep&&n[k];
  if(ecran==='combat'&&!paused&&!menuLigne){if(t('menu'))pause(true);continue}
  if(ecran==='depart'){if(t('ok')||t('menu'))entrer();continue}
  if(ecran==='perso'){for(const k of 'lrud')if(t(k))deplacerPick(actif,k);if(t('ok')||t('menu'))suite();else if(t('non'))retour();continue}
  if(ecran==='carte'){if(t('l'))choisirCarte(opt.carte-1);if(t('r'))choisirCarte(opt.carte+1);if(t('ok')||t('menu'))lancer();else if(t('non'))retour();continue}
  {const s=defile();if(s&&!i){let e=couche();const L=e?[e,...e.querySelectorAll('*')].filter(q=>q.scrollHeight>q.clientHeight+8&&/auto|scroll/.test(getComputedStyle(q).overflowY)):[];if(L[0])L.sort((x,y)=>y.clientHeight-x.clientHeight)[0].scrollTop+=s*16}}
  if(t('tg'))onglets(-1);if(t('td'))onglets(1);if(t('tg2'))onglets(-1,1);if(t('td2'))onglets(1,1);if(t('y')&&$('tchat').hidden&&!$('tcbouton').hidden)$('tcbouton').click();
  // choix du combattant : gauche et droite changent, le bouton valider dit « Prêt »
  if(ecran==='avant'&&couche()===$('avant')&&!$('avgrille').hidden){const L=Q('#avgrille button:not(.ferme)'),d=v('r')?1:v('l')?-1:0;if(d&&!$('avok').disabled){const j=L.findIndex(b=>b.getAttribute('aria-pressed')==='true');L[(j+d+L.length)%L.length].click();$('avok').focus({preventScroll:true});continue}if((t('ok')||t('menu'))&&document.activeElement!==$('avquitter')){$('avok').click();continue}}
  if(document.activeElement?.type==='range'&&(v('l')||v('r'))){const e=document.activeElement;v('l')?e.stepDown():e.stepUp();e.dispatchEvent(new Event('input'));if(!rep)e.dispatchEvent(new Event('change'));continue}
  if(v('l'))bouger(-1,0);if(v('r'))bouger(1,0);if(v('u'))bouger(0,-1);if(v('d'))bouger(0,1);if(t('ok')){const e=document.activeElement,c=couche();if(!e||e===document.body||c&&!c.contains(e))saisie();else e.click()}if(t('non')&&couche()===$('defi')){$('non').click();continue}if(t('non')||t('menu'))retour()}}

// ---------- Boutons ----------
const clicSur=(id,f)=>$(id).onclick=()=>{if(!occupe())f()};
clicSur('entrer',entrer);
Q('.tu').forEach(b=>{const m=b.dataset.m,aide=()=>{$('aidem').textContent=b.dataset.aide;dernierTu=b};b.onfocus=b.onmouseenter=()=>{aide();Q('.tu').forEach(x=>x.classList.toggle('la',x===b));if(document.activeElement!==b&&b.matches(':hover')&&ecran==='menu')b.focus({preventScroll:true})};b.onclick=()=>{if(occupe())return;aide();valide();passer(()=>m==='reglages'?reglages('touches'):m==='jouer'?ouvrirJouer():m==='casier'||m==='boutique'||m==='carriere'?montrer(m):m==='quitter'?quitterJeu():m==='defis'?(montrer('defis'),peindreDefis()):m==='rangs'?ouvrirRangs():choisir(m))}});
$('aidem').textContent=Q('.tu')[0].dataset.aide;
// ---------- Mode classé : de vrais joueurs seulement. Personne au bout de 45 secondes : la recherche s'arrête et le dit ----------
// invité ou compte sans pseudo : un nom provisoire suffit pour jouer en ligne
const nommer=()=>{if(!moi.pseudo)modifier({pseudo:'Joueur '+moi.code.slice(0,3)})};
// le bouton « Classement » du menu
const ouvrirRangs=()=>{montrer('rangs');connecter();peindreLigne()};
const ouvrirJouer=()=>{mode='solo';paused=false;montrer('jouer');connecter();peindreJouer()};
const choisirJeu=(j,f)=>{if(occupe())return;valide();nommer();passer(()=>j==='classe'?ouvrirRanked(f):ouvrirDeux(j,f))};
let formatClasse=2;const ouvrirRanked=(f=formatClasse)=>{formatClasse=f;if(SOC.groupe)choisirMode(f===4?'classe2':'');mode='solo';paused=false;if(!ouvert(CHARS[moi.perso]?.id))modifier({perso:0});montrer('ranked');connecter();peindreLigne()};
function classer(){clic();if(SOC.file){arreterRecherche();return}nommer();if(SOC.etat!=='ligne'){connecter();SOC.hors=Date.now();peindreLigne();return}chercher(formatClasse===4?'deuxc':'classe');peindreLigne()}
// le chef a choisi le 2 contre 2 : tout le groupe passe sur l'écran des équipes
let modeVu='';function suivreChef(){peindreSalon();peindreDeux();const c=chefGroupe(),m=c&&!c.moi?c.gm:'';if(m===modeVu)return;modeVu=m;if(!m||!['menu','jouer','ligne','casier','boutique','defis','rangs','deux','ranked','carriere'].includes(ecran)||SOC.duel)return;passer(()=>m==='classe2'?ouvrirRanked(4):ouvrirDeux(/chaos/.test(m)?'chaos':'libre',m==='duel'||m==='chaos'?2:4))}
const ouvrirDeux=(ctx='libre',f=4)=>{mode='solo';paused=false;if(!ouvert(CHARS[moi.perso]?.id))modifier({perso:0});ouvrirSalle(ctx,f);montrer('deux');connecter();peindreDeux()};
// les amis : un panneau collé à droite, par-dessus l'écran où l'on est
const ouvrirLigne=()=>{const e=$('lgpan');if(!e.hidden)return;e.hidden=false;document.body.classList.add('amis');connecter();peindreLigne();clic();$('lgong').querySelector('[aria-selected=true]')?.focus({preventScroll:true})};
const fermerLigne=()=>{const e=$('lgpan');if(e.hidden)return false;e.hidden=true;document.body.classList.remove('amis');return true};
clicSur('retour',retour);clicSur('retdefis',retour);clicSur('retrangs',retour);clicSur('retcarriere',retour);clicSur('retranked',retour);clicSur('retdeux',retour);clicSur('retjouer',retour);clicSur('retcasier',retour);clicSur('retboutique',retour);clicSur('bourse',()=>{valide();passer(()=>montrer('boutique'))});$('lgvoile').onclick=$('lgfermer').onclick=()=>{fermerLigne();recule();focaliser()};$('profil').onclick=()=>{if(!occupe())ouvrirLigne()};clicSur('go',suite);clicSur('retcarte',retour);clicSur('partir',()=>lancer());clicSur('retr',sortirReglages);
clicSur('encore',()=>{if(mode==='ligne'){const D=duelL;valide();passer(()=>{retourLigne();const chef=!SOC.groupe||chefGroupe()?.moi,lg=SOC.etat==='ligne';if(D.classe){if(D.genre==='classe'||chef)classer()}else{const ch=/chaos/.test(D.genre);if(/^robots/.test(D.genre))seul2(ch);else if(/^ami/.test(D.genre)){if(chef)lancerGroupe(D.deux?4:2,ch)}else if(!D.deux)lg?chercher(D.genre):duelSeul(ch);else if(chef)lg?chercher(D.genre):seul2(ch)}peindreDeux()});return}lancer(false)});
clicSur('autres',()=>{valide();passer(()=>{if(mode==='ligne'){retourLigne();return}vider();musique('menu');choisir(mode)})});clicSur('autrear',()=>{valide();passer(()=>{vider();$('partir').querySelector('b').textContent='Combattre';montrer('carte');peindreCarte()})});clicSur('quit2',()=>{recule();duelL=null;if(mode==='ligne')mode='solo';passer(accueil)});clicSur('quit1',()=>{recule();if(mode==='ligne'){const D=duelL;D.clos=true;D.quitter();if(D.classe&&!E.over){const a=adversaire(D);resultat(false,a.elo,a.pz,{robot:a.robot})}menuLigne=false;passer(()=>retourLigne('Tu as abandonné le combat.'));return}passer(accueil)});
clicSur('relancer',()=>location.reload());clicSur('resume',()=>pause(false));clicSur('bpause',()=>pause(mode==='ligne'?!menuLigne:true));clicSur('recom',()=>lancer(false));clicSur('regl2',()=>{clic();passer(()=>reglages('touches','pause'))});
$('versus').onclick=()=>{if(!occupe()&&mode!=='ligne'&&vsT>0&&vsT<1700)finVersus()};
for(const i of [0,1])$('p'+i).onclick=()=>{actif=i;peindre();clic()};
Q('.ong button').forEach(b=>b.onclick=()=>{onglet=b.dataset.o;feuille();clic()});
Q('#labo .seg button').forEach(b=>b.onclick=()=>{E.entr.actif=!!+b.dataset.e;laboPeindre();clic()});
$('zero').onclick=()=>{for(const f of E.F)f.dmg=0;clic()};
// ---------- Boucle ----------
// chauffe : quelques images préparées derrière l'écran VS pour éviter un à-coup
let acc=0,t0=0,temps=0,chauffe=0;const PAS=1000/RYTHME;
// limite d'images par seconde choisie dans les réglages (0 : aucune), et compteur
// Dans Dojo, au-dessus de 60, le jeu n'est plus calé sur l'écran : sa vitesse ne se mesure pas, et la limite doit toujours s'appliquer.
const LIBRE=!!window.JZ_DIRECT&&!window.JZ_WEB,PLAFOND=380;
// téléphone, en automatique : 120 images par seconde si l'écran le permet et si le téléphone suit ; sinon 60 bien régulières
let essouffle=false,suiviT=0,suiviN=0;function suivre(ms){if(!tactile()||opt.ips||essouffle||hz>12||ecran!=='combat'||paused||ms>120)return;suiviT+=ms;if(++suiviN<100)return;if(suiviT/suiviN>Math.max(hz,8.3)*1.3)essouffle=true;suiviT=suiviN=0}
let prevu=0,nIm=0,tIm=0,hz=16.7;const trop=t=>{if(window.duel?.banc)return false;const v=opt.ips||(tactile()&&essouffle?60:0),d=1000/(v||PLAFOND);if(!LIBRE&&(!v||hz>=d*.93))return false; // dans un navigateur, l'écran limite déjà
  if(t<prevu-(LIBRE?.35:hz*.4))return true;prevu=Math.max(prevu+d,t-d*.5);return false};
// vitesse de l'écran, mesurée au calme dans les menus
const ecarts=[];let tBrut=0,mesure=0;function mesurer(t){const e=t-tBrut;tBrut=t;if(!['depart','menu','casier','boutique','deux','reglages'].includes(ecran)||e<2||e>60||mesure>4)return;ecarts.push(e);if(ecarts.length>=90){ecarts.sort((a,b)=>a-b);hz=Math.min(mesure?hz:99,ecarts[30]);ecarts.length=0;mesure++;regler()}}
const regler=()=>V.cadence(tactile()&&opt.ips===120?Math.max(hz,8.3):Math.max(hz,16.7),(n,h)=>{opt.nivAuto=n;opt.nivHaut=h;garder()});
// prêt seulement quand les premières images sont dessinées : sinon le combat démarre pendant que la carte graphique travaille encore
const direPret=()=>{const D=duelL;if(D?.moiPret&&!D.dit){D.dit=true;D.pret()}};
function avancerLigne(ms){const D=duelL;acc=Math.min(acc+ms,100);while(acc>=PAS){acc-=PAS;if(D.jeu.tic(menuLigne?{n:{}}:seul()))videAppuis();else{acc=0;break}if(ecran!=='combat')break}D.pousser()}
// fenêtre réduite ou cachée : l'affichage s'arrête, mais en ligne le combat continue de se calculer. Sinon les autres joueurs restent figés à attendre.
function relais(){if(mode!=='ligne'||!duelL||!t0)return;const t=performance.now(),ms=t-t0;if(ms<220)return;t0=t-16;if(ecran==='versus'){direPret();vsT-=ms;if(vsT<=0)finVersus()}else if(ecran==='combat'&&duelL.jeu){if(document.hidden)relacher();acc=0;for(let r=Math.min(ms,1200);r>0&&ecran==='combat'&&duelL;r-=90)avancerLigne(Math.min(r,90));if(ecran==='combat')duelL?.surveiller()}}
try{const u=URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),120)'],{type:'text/javascript'})),q=new Worker(u);q.onmessage=relais;q.onerror=()=>setInterval(relais,120)}catch(e){setInterval(relais,120)}
function frame(t){
  requestAnimationFrame(frame);mesurer(t);if(trop(t))return;nIm++;if(t-tIm>=500){if(opt.compteur)$('ips').textContent=Math.round(nIm*1000/(t-tIm))+' IPS';$('ips').hidden=!opt.compteur;nIm=0;tIm=t}
  const ms=window.duel?.banc?16.7:t0?t-t0:16.7;t0=t;suivre(ms); // banc : essais image par image
  lireManettes();
  if(ecran==='casier'||ecran==='boutique')tourner(ms);
  if(ecran==='versus'&&vsT>0){avanceCharge(Math.min(ms,200));vsT-=Math.min(ms,200);if(vsT<=0)finVersus()}
  if(E.ralenti>0&&ecran==='combat'&&!paused)E.ralenti-=ms/16.7;const lent=mode==='ligne'?1:E.over&&E.over<40?.3:E.ralenti>0?.32:1,joue=ecran==='combat'&&!paused;
  if(mode==='ligne'&&duelL?.jeu&&ecran==='combat'){ // en ligne, le temps ne s'arrête jamais : on avance avec l'autre
    avancerLigne(ms);const D=duelL;if(ecran==='combat'&&D){const s=D.surveiller(),e=$('lien');if(ecran==='combat'){if(s>2500){e.textContent=SOC.etat==='ligne'?`On attend ${D.deux?'un joueur':D.p.n}…`:'Ta connexion a coupé, on réessaie…';e.hidden=false}else if(!robotDit)e.hidden=true}}}
  else if(joue){acc=Math.min(acc+ms*lent,80);while(acc>=PAS){acc-=PAS;update()}}
  if(!paused)temps+=Math.min(ms,80)/1000;
  if(EN3D.includes(ecran))cine.image(ms);
  else if(ecran==='combat'||ecran==='versus'&&chauffe-->0)V.rendre({F:E.F,items:E.items,shots:E.shots,t:temps,alpha:acc/PAS,sec:E.stop>0,touche:E.touche,pause:paused,lent,cles:E.F.map(f=>CHARS[f.c].id),peaux,gel:E.gel,gelT:E.gelT,tick:E.tick,fin:ecran==='fin'?E.gagnant+1:0,intro:ecran==='combat'?E.intro:0,ralenti:E.ralenti},ms);
  if(ecran==='versus'&&chauffe<=0)direPret();
  hud();
}

// ---------- Démarrage ----------
try{
  // un clic pendant le chargement autorise le son : la musique du menu prendra la suite
  if(window.OUVERTURE){OUVERTURE.surGeste=reveiller;if(OUVERTURE.geste||navigator.userActivation?.hasBeenActive)reveiller()}
  V=await creer($('c'),p=>$('jauge').style.setProperty('--v',Math.round(p*60)+'%'));brancher(V);
  try{await document.fonts?.load('italic 900 40px "Barlow Condensed"')}catch(e){}
  const av=p=>$('jauge').style.setProperty('--v',Math.round(p)+'%'),souffle=()=>new Promise(r=>setTimeout(r,0));
  // coupé en plein combat la dernière fois (mémoire du téléphone) : on repart en image légère
  if(tactile())try{if(Date.now()-(+localStorage.getItem('jz-en-combat')||0)<36e5&&opt.qualite<0){opt.nivAuto=opt.nivHaut=4;garder()}localStorage.removeItem('jz-en-combat')}catch(x){}
  await charger();await preparer('menu');const fond=Object.fromEntries(ARENES.map(a=>[a.id,`arene-${a.id}-vue.webp`]));av(62);await souffle();
  V.surVitre=(x,y)=>{if(ecran!=='combat')return;const e=$('vitre');e.style.setProperty('--x',x+'px');e.style.setProperty('--y',y+'px');e.style.setProperty('--r',Math.random()*360+'deg');e.hidden=true;void e.offsetWidth;e.hidden=false;bruitage('casse',{v:.9});clearTimeout(e.t);e.t=setTimeout(()=>e.hidden=true,950)};P=await V.illustrations();P.fond=fond;for(const c of CHARS)P[c.id].buste=`buste-${c.id}.webp`;
  {const c=document.createElement('canvas');c.width=1280;c.height=720;const x=c.getContext('2d');for(const [i,a] of ARENES.entries()){const m=new Image();m.src=fond[a.id];try{await m.decode()}catch(e){continue}x.save();x.beginPath();const L=1280/NA;x.moveTo(i*L+60,0);x.lineTo(i*L+L+60,0);x.lineTo(i*L+L-60,720);x.lineTo(i*L-60,720);x.clip();x.drawImage(m,m.width*.2,0,m.width*.61,m.height,i*L-262,0,780,720);x.restore()}P.hasard=c.toDataURL('image/jpeg',.85)}
  $('grille').innerHTML=CHARS.map(c=>vignette(c,AURA[c.id])).join('')+'<button style="--a:#8d88b0"><span class="hasard" aria-hidden="true">?</span><b>Hasard</b><span class="j"></span></button>';
  Q('#grille button').forEach((b,k)=>b.onclick=()=>{prendre(actif,k);actif=1-actif;peindre()});
  cine=new Cinema(V);installerTactile({clic});if(window.JZ_WEB&&dojo){for(const e of [document.body,document.documentElement])e.classList.add('dansdojo');const q=document.querySelector('[data-m=quitter] b');if(q)q.textContent='Retour à Dojo'}
  await V.ambiance('japon',p=>av(92+p*8));
  $('cartes').innerHTML=[...ARENES.map(a=>[P.fond[a.id],a.nom]),[P.hasard,'Hasard']].map(([u,n])=>`<button><img src="${u}" alt=""><b>${n}</b></button>`).join('');Q('#cartes button').forEach((b,k)=>{b.onclick=()=>choisirCarte(k);b.ondblclick=()=>lancer()});
  $('labo').querySelector('.armes').innerHTML=Object.keys(P.armes).map(a=>`<button data-a="${a}" aria-label="${NOMS[a]}" title="${NOMS[a]}"><img src="${P.armes[a]}" alt=""></button>`).join('');Q('.armes button').forEach(b=>b.onclick=()=>{E.F[0].arm=b.dataset.a;E.F[0].atk=null;laboPeindre();clic()});
  document.documentElement.style.setProperty('--vue',`url(${new URL(P.fond.japon,location.href).href})`);V.reglages(opt);
  installerEcrans({P:()=>P,clic,son:()=>{bruitage('sacre',{});bruitage('masse',{v:.6})},retourFocus:()=>focaliser(),gain:g=>{const e=$('lien');e.innerHTML=`+${montant(g.ryo)} et ${g.xp} XP`;e.hidden=false;clearTimeout(e.t2);e.t2=setTimeout(()=>e.hidden=true,2600);aFeter.push(...g.N);if(aFeter.length)feter(aFeter.splice(0))},fait:()=>{valide();if(compte.pseudo&&moi.pseudo!==compte.pseudo)modifier({pseudo:compte.pseudo});majW();connecter();passer(accueil)},changer:()=>{recule();passer(()=>{montrer('compte');ouvrirCompte()})}});
  auteur.nom=()=>moi.pseudo||compte.pseudo||'';SOC.peaux=portees;SOC.carte=()=>maCarte(compte.prog);SOC.resume=()=>({niveau:niveau(compte.prog.v.xp||0).n,ryo:solde()});SOC.lirePeaux=lirePeaux;installerAvant({P:()=>P,ecran:()=>ecran,clic,valide,non:recule,bip:()=>ton(880,880,.09,'square',.05),partir:partirAvant,fiche:ouvrirFiche,scene:sceneAvant,amis:ouvrirLigne});installerSalon({P:()=>P,ecran:()=>ecran,clic,valide,signal:()=>{ton(660,880,.12,'triangle',.12);ton(880,1320,.18,'triangle',.12,.12)},amis:ouvrirLigne,fiche:ouvrirFiche,jouer:()=>passer(ouvrirJouer),lobby:()=>{verrou=0;modeVu='';if(ecran!=='menu')accueil();setTimeout(suivreChef,400)},dire:t=>{const e=$('lien');e.textContent=t;e.hidden=false;setTimeout(()=>e.hidden=true,4000)}});installerBavard({P:()=>P,ecran:()=>ecran,clic,focus:()=>focaliser(),signal:()=>{ton(660,660,.08,'triangle',.10);ton(990,990,.14,'triangle',.10,.08)}});installerCarriere({P:()=>P,clic});installerCasier({vuSortie:()=>{$('bqneuf').hidden=true},P:()=>P,clic,equipe:()=>{valide();bruitage('accroche',{v:.5})},pseudo:()=>moi.pseudo||'Ton pseudo',porte:()=>publier(),achete:id=>{bruitage('sacre',{});feter([id.startsWith('c.')?id.slice(2):id[1]==='.'?id:'peau:'+id])}});installerBoutique();installerJouer({P:()=>P,clic,choisir:choisirJeu});setInterval(peindreDeux,500);
  const majW=()=>{const v=compte.prog.v,n={w:v.victoires||0,ws:v.vsolo||0,wa:v.varcade||0,wl:v.vligne||0,pt:v.pts||0,ko:v.kos||0,gv:v.gvic||0,gd:v.gdef||0};if(Object.keys(n).some(k=>n[k]!==moi[k]))modifier(n)};
  const majDefis=()=>{majW();const n=aPrendre();$('dfpetit').textContent=n?`${n} récompense${n>1?'s':''} à prendre`:'Jour, semaine, exploits';$('dfnb').hidden=!n;$('dfnb').textContent=n;$('bqneuf').hidden=!nouvelle();for(const i of [0,1])if(!permis(i,opt.pick[i]))opt.pick[i]=i;if(ecran==='defis')peindreDefis();else if(ecran==='perso')peindre();$('csniveau').textContent='Niveau '+niveau(compte.prog.v.xp||0).n};surCompte(majDefis);
  installer({P,ecran:()=>ecran,clic,fiche:ouvrirFiche,signal:()=>{ton(660,880,.12,'triangle',.12);ton(880,1320,.18,'triangle',.12,.12)},ecrire:c=>{fermerLigne();ouvrirTchat(c)},duel:lancerLigne,ouvrir:ouvrirLigne,rangs:()=>passer(ouvrirRangs),classer,format:f=>f?formatClasse=(choisirMode(f===4?'classe2':''),f):formatClasse,salon:suivreChef,montre:()=>{},heros:montrerHeros,podium:L=>{if(ecran==='rangs')cine?.heros(L.map(p=>p&&figure(p.k,p.moi)))}});
  // invitation acceptée dans Dojo : on entre tout de suite dans le groupe de l'ami
  const sauver=()=>installerSauvegarde({dojo,lireProg,unir,dit:()=>{if(ecran==='defis')peindreDefis()},lit:()=>({prog:compte.prog,rang:lireRang(),eq:{peaux:{...opt.peaux},ban:opt.ban,titre:opt.titre}}),met:o=>{const q=o.eq;if(q){const n={peaux:lirePeaux(q.peaux),ban:String(q.ban||'clan').slice(0,20),titre:String(q.titre||'nouveau').slice(0,20)};if(JSON.stringify(n)!==JSON.stringify({peaux:opt.peaux,ban:opt.ban,titre:opt.titre})){Object.assign(opt,n);garder()}}mettreRang(o.rang);adopter(o.prog)}});
  const rejoindreAmi=()=>{const s=dojo?.salle;if(!s||Date.now()-s.t>18e4)return;const t0=Date.now(),h=setInterval(()=>{if(SOC.groupe||Date.now()-t0>60000){clearInterval(h);return}if(SOC.etat==='ligne'&&ecran==='menu'){clearInterval(h);rejoindreGroupe(s.c)}},300)};
  const demarrer=()=>{focaliser();requestAnimationFrame(frame)},ouverture=window.OUVERTURE;musique('menu');
  montrer('depart');V.prechauffer();$('jauge').style.setProperty('--v','100%');
  if(location.hash==='#direct'||!ouverture){pret=true;if(!reprendreCompte())compteInvite();sauver();majDefis();$('charge').hidden=true;demarrer()}
  else{musique('');cine.aller('fin'); // premier affichage préparé derrière l'illustration
    ouverture.pret(()=>{pret=true;verrou=performance.now()+500;cine.t=0;if(reprendreCompte())montrer('menu');else if(dojo){compteInvite();montrer('menu')}else{montrer('compte');ouvrirCompte(moi.pseudo)}sauver();rejoindreAmi();majDefis();musique('menu');bruitage('masse',{v:.7});demarrer()})}
  if(window.claude?.use)connecter(); // dès le menu : le classement mondial, et les défis reçus si on a un pseudo
  window.duel={appui:c=>appui({code:c,repeat:false}),releve:c=>releve({code:c}),cogne:(de,sur,d)=>hit(E.F[sur],d,6,.05,.8,-.5,de),compte,get cine(){return cine},moi,SOC,get duelL(){return duelL},E,opt,V,update,start,etatSon,bouger,get couche(){return couche()},etat:()=>({ecran,mode,paused,rideau:occupe(),perdu,arene}),pause};
}catch(e){console.error(e);$('charge').querySelector('p').textContent="Le jeu n'a pas pu démarrer. Il faut un navigateur récent avec la 3D (WebGL) activée.";$('jauge').hidden=true}
