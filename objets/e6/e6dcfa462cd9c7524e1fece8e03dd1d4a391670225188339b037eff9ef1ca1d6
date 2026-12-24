// Le casier : on choisit une arme, on lui met un camouflage, on voit ce qu'il reste à gagner.
import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {arme} from './armes.js';
import {CHARS,CLASSE,CLASSES,NOMS,WEAPONS} from './fiches.js';
import {opt,garder} from './touches.js';
import {temps} from './lieux.js';
import {C,solde,acheter,surVente} from './compte.js';
import {enVente,aVenir,sortieDuJour,numero} from './sorties.js';
import {reste} from './quetes.js';
import {PEAUX,CRAR,RARETES,VITRINE,offre,cout,niveau,gagnee,avance,image,fond,jour,peindre,liberer,lirePeaux,peau} from './peaux.js';
import {speciale,modeleCharge,chargerModele} from './modeles.js';
import {EMOTES,dessin,gagneE} from './emotes.js';
import {BANNIERES,TITRES,PERSOS,TEINTE,objet,acquis,progres,vueBan,carte,maCarte} from './cartes.js';
const $=i=>document.getElementById(i),Q=(s,r=document)=>[...r.querySelectorAll(s)];
const ARMES=Object.keys(WEAPONS).filter(k=>k!=='poings');
let X=null,toile='csvue',choix='',sur=false,onglet='armes',ici='epee',vu='',R=null,sc=null,cam=null,obj=null,rot=0,neuf=false;
let choisie='';
// une carte d'arme : le décor dessiné pour elle, l'arme découpée qui en sort, son nom
const carteArme=(p,bas,cl,plus='')=>`<button data-p="${p.id}" class="ca ${cl}" aria-pressed="${p.id===choisie}" style="--c:${CRAR[p.r]};--d:url(${fond(p.id)})"><span class="cad"></span><img class="cai" src="${p.id?image(p.id):X.P().armes[ici]}" alt="" draggable="false">${plus}<span class="cab"><b>${p.nom}</b><em>${bas}</em></span></button>`;
const decorer=(e,id,url)=>{const u=`url(${url||fond(id)})`;if(e.dataset.d===u)return;e.dataset.d=u;const n=e.cloneNode();n.style.backgroundImage=u;e.replaceWith(n)};
// ce que le joueur porte vraiment : seulement des camouflages gagnés
export const portees=()=>{const o=lirePeaux(opt.peaux);for(const k in o)if(!gagnee(o[k],C.prog))delete o[k];return o};
export function installerCasier(x){X=x;$('csarmes').innerHTML=ARMES.map(a=>`<button role="tab" data-a="${a}" aria-label="${NOMS[a]}" title="${NOMS[a]}"><img src="${X.P().armes[a]}" alt=""></button>`).join('');
  Q('#csarmes button').forEach(b=>b.onclick=()=>{ici=b.dataset.a;vu=portees()[ici]||'';X.clic();peindreCasier()});
  Q('#csong button').forEach(b=>b.onclick=()=>{onglet=b.dataset.o;X.clic();peindreCasier()})}
export function ouvrirCasier(){vu=portees()[ici]||'';allumer('csvue');peindreCasier()}
// téléphone : l'arme découpée suffit, sans ouvrir une deuxième vue 3D à chaque visite
const PLAT=document.documentElement.classList.contains('tact');
function aplat(){const c=$(toile);let i=c.nextElementSibling;if(!i?.classList.contains('vue2d')){i=new Image();i.className='vue2d';i.alt='';i.draggable=false;c.after(i)}const u=vu?image(vu):new URL(`./coupe-base-${ici}.webp`,import.meta.url).href;if(i.src!==u){i.src=u;i.style.animation='none';void i.offsetWidth;i.style.animation=''}}
function allumer(t){toile=t;pose='';if(!PLAT&&!R){try{R=new T.WebGLRenderer({canvas:$(t),antialias:true,alpha:true});R.toneMapping=T.NoToneMapping;R.debug.checkShaderErrors=false;sc=new T.Scene();const g=new T.PMREMGenerator(R);sc.environment=g.fromScene(new RoomEnvironment(),.03).texture;sc.environmentIntensity=.55;const a=new T.DirectionalLight('#fff3df',1.7);a.position.set(-2,3,4);const b=new T.DirectionalLight('#7fb6ff',1.1);b.position.set(3,-1,-3);sc.add(a,b);cam=new T.PerspectiveCamera(26,1,.1,20);cam.position.set(0,0,5)}catch(e){R=null}}
  obj=null}
export function fermerCasier(){if(!R)return;if(obj)liberer(obj);R.dispose();R.forceContextLoss();const c=$(toile),n=c.cloneNode();c.replaceWith(n);R=null;obj=null}
function poser(){if(PLAT){aplat();return}if(!R)return;if(speciale(vu)&&!modeleCharge(vu)){const v=vu;chargerModele(v).then(()=>{if(R&&vu===v)poser()}).catch(()=>{});return}if(obj){sc.remove(obj);liberer(obj)}const m=peindre(arme(ici,'#ffb52e'),vu),b=new T.Box3().setFromObject(m),q=b.getCenter(new T.Vector3()),s=b.getSize(new T.Vector3());m.position.sub(q);const h=new T.Group();h.add(m);h.scale.setScalar(2.3/Math.max(s.x*.8,s.y));obj=new T.Group();h.rotation.z=ici==='gants'||ici==='arc'?0:-.6;obj.add(h);{h.updateMatrixWorld(true);const B=new T.Box3().setFromObject(h),z=B.getSize(new T.Vector3()),c=B.getCenter(new T.Vector3()),k=(ici==='gants'?1.55:2.12)/Math.max(z.y,z.x*.9);h.scale.multiplyScalar(k);h.position.set(-c.x*k,-c.y*k,-c.z*k)}sc.add(obj);neuf=true}
export function tourner(ms){if(!R||!obj)return;const c=R.domElement,w=c.clientWidth,h=c.clientHeight;if(!w)return;const d=Math.min(devicePixelRatio||1,1.5);if(c.width!==(w*d|0)||c.height!==(h*d|0)){R.setPixelRatio(d);R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  rot+=Math.min(ms,60)*.0007;obj.rotation.y=Math.sin(rot)*.7;temps.value+=Math.min(ms,60)/1000;R.render(sc,cam)}
let pose='';
export function peindreCasier(){const P=C.prog,N=niveau(P.v.xp||0),p=portees(),eq=p[ici]||'',s=peau(vu),ok=gagnee(vu,P);$('csniv').textContent=`Niveau ${N.n}, encore ${N.pour-N.dans} XP`;Q('#csong button').forEach(b=>b.setAttribute('aria-selected',b.dataset.o===onglet));$('cscorps').hidden=onglet!=='armes';$('casier').classList.toggle('vit',onglet==='armes');$('csemotes').hidden=onglet!=='emotes';$('cscartes').hidden=onglet!=='cartes';if(onglet==='cartes'){peindreCartes();return}
  if(onglet==='emotes'){$('csemotes').innerHTML=EMOTES.map(e=>{const o=gagneE(e.id,P);return`<div class="${o?'':'ferme'}">${dessin(e.id)}<p>${o?'Débloquée':`${e.t}<br><b>${Math.min(e.n,e.f(P))} / ${e.n}</b>`}</p></div>`}).join('');return}
  if((R||PLAT)&&(PLAT||!obj||pose!==ici+vu)){pose=ici+vu;poser()}
  Q('#csarmes button').forEach(b=>b.setAttribute('aria-selected',b.dataset.a===ici));
  choisie=vu;decorer($('csfond'),vu);$('casier').classList.add('vit');
  {const L=PEAUX.filter(q=>(!q.arme||q.arme===ici)&&(!q.prix&&!q.a||gagnee(q.id,P)));$('cspeaux').innerHTML=L.map(q=>{const o=gagnee(q.id,P),[a,n]=q.id?avance(q,P):[1,1];return carteArme(q,o?q.id===eq?'Équipée':'':`${a.toLocaleString('fr')} / ${n.toLocaleString('fr')}`,`${o?'':'ferme'} ${q.id===eq?'mis':''} ${q.id?'':'brute'}`)}).join('')+(L.length<2?'<p class="rien">Pas d’autre modèle pour cette arme.</p>':'')}
  // un clic met le camouflage s'il est gagné ; sinon on voit ce qu'il faut faire
  Q('#cspeaux button').forEach((b,i)=>b.onclick=()=>{vu=b.dataset.p;if(gagnee(vu,C.prog)&&vu!==eq){const p=portees();vu?p[ici]=vu:delete p[ici];opt.peaux=p;garder();X.equipe()}else X.clic();peindreCasier();$('cspeaux').children[i]?.focus({preventScroll:true})});
  const [a,n]=vu?avance(s,P):[1,1];$('csnom').innerHTML=`<small style="background:${CRAR[s.r]}">${vu?RARETES[s.r]:'Modèle de base'}</small><b>${vu?s.nom:NOMS[ici]}</b><span>${ok?vu?NOMS[ici]:'':`${s.niv?`Atteins le niveau ${s.niv}`:s.t} : ${a.toLocaleString('fr')} / ${n.toLocaleString('fr')}`}</span>`}

// ---------- la bannière et le titre ----------
let vise='';
function peindreCartes(){const P=C.prog,m=maCarte(P),q=objet(vise),v=q&&{ba:q.cle[0]==='b'?q.id:m.ba,ti:q.cle[0]==='t'?q.id:m.ti}||m,L=l=>l.filter(o=>!o.prix||acquis(o,P)),faire=o=>o.niv?`Atteins le niveau ${o.niv}`:o.t;
  $('ctvue').innerHTML=carte({n:X.pseudo(),...v});
  if(q&&!acquis(q,P)){const [a,n]=progres(q,P);$('ctinfo').innerHTML=`<b>${q.nom}</b>${faire(q)}<span class="jg"><i style="width:${Math.round(a/n*100)}%"></i></span>${a.toLocaleString('fr')} / ${n.toLocaleString('fr')}`}else $('ctinfo').innerHTML=`<b>${q?q.nom:'Ta bannière'}</b>Les autres joueurs la voient dans la salle. D’autres t’attendent à la boutique.`;
  $('ctbans').innerHTML=L(BANNIERES).map(b=>{const o=acquis(b,P);return`<button data-o="${b.cle}" class="${o?'':'ferme'} ${m.ba===b.id?'mis':''}" style="--c:${CRAR[b.r]}"><img src="${vueBan(b.id)}" alt="" loading="lazy"><b>${b.nom}</b></button>`}).join('');
  $('cttitres').innerHTML=L(TITRES).map(t=>{const o=acquis(t,P);return`<button data-o="${t.cle}" class="${o?'':'ferme'} ${m.ti===t.id?'mis':''}" style="--c:${TEINTE[t.r]}">${t.nom}</button>`}).join('');
  Q('#cscartes [data-o]').forEach(b=>b.onclick=()=>{vise=b.dataset.o;const o=objet(vise);if(acquis(o,C.prog)){porter(o);X.equipe()}else X.clic();const h=b.parentNode.scrollTop;peindreCartes();const n=Q('#cscartes [data-o]').find(e=>e.dataset.o===vise);if(n){n.parentNode.scrollTop=h;n.focus({preventScroll:true})}})}
function porter(o){if(o.cle[0]==='c')return;opt[o.cle[0]==='b'?'ban':'titre']=o.id;garder();X.porte()}
export const mettre=cle=>{const o=objet(cle);if(o&&acquis(o,C.prog))porter(o)};

function peindrePerso(){const o=PERSOS[0],c=CHARS.find(c=>c.id===o.id),ok=acquis(o,C.prog),S=solde(),b=$('bqachat'),K=CLASSES[CLASSE[c.id]];choix=o.cle;$('bqcarte').innerHTML='';
  decorer($('bqfond'),'',new URL(`./fond-${c.id}.webp`,import.meta.url).href);if(!$('bqheros').firstChild)$('bqheros').innerHTML=`<i class="flo"></i><img class="hk" src="heros-${c.id}.webp" alt=""><img class="dk" src="devant-${c.id}.webp" alt=""><i class="flo deux"></i>`;
  $('bqnom').innerHTML=`<small style="background:${CRAR[o.r]}">Combattant légendaire</small><b>${c.name}</b><span>${c.titre}</span>`;const J=(n,v)=>`<li><span>${n}</span><i style="--v:${Math.round(Math.max(.12,Math.min(1,v))*100)}%"></i></li>`;
  $('bqgrille').innerHTML=`<div class="bqfiche"><header><i lang="ja" style="--k:${K.c}">${K.k}</i><p><b>${K.n}</b>${K.d}</p><ul>${J('Vitesse',(c.speed-5.2)/2.2)+J('Force',(c.force-.68)/.62)+J('Poids',(c.weight-.76)/.43)+J('Saut',(c.jump-13)/2.4)}</ul></header>${[[c.a,'Jutsu'],[c.b,'Jutsu'],[{n:c.ult,d:c.desc,k:c.ku},'Ultime'],[c.ev,'Éveil'],[{n:c.don.n,d:c.don.d,k:'禅'},'Atout']].map(([j,t],i)=>`<div class="${i===2?'u':''}" style="--i:${i}"><i lang="ja">${j.k}</i><span><small>${t}</small><b>${j.n}</b>${j.d}</span></div>`).join('')}${ok?'':`<p class="jg_"><u style="width:${Math.min(100,S/o.prix*100)}%"></u><em>${Math.min(S,o.prix).toLocaleString('fr')} / ${o.prix.toLocaleString('fr')} ryō</em></p>`}</div>`;
  b.disabled=ok||S<o.prix;b.classList.toggle('sur',sur);b.innerHTML=ok?'À toi':S<o.prix?`Il te manque ${montant(o.prix-S)}`:sur?`Confirmer l’achat ${montant(o.prix)}`:`Acheter ${montant(o.prix)}`;$('bqaide').textContent=(ok?'Tu peux le choisir pour tous tes combats.':'Seulement à la boutique.')+' Sur l’image, il tient le katana Or du shogun, vendu à part dans l’onglet Armes.'}
// ---------- la boutique ----------
let rayon='jour';const RAYON=[...BANNIERES,...TITRES].filter(q=>q.prix&&!q.sortie);
const DECOR={hokusai:'vagues',masque:'oni',renard:'kitsune',glace:'arctique'};
// la sortie du jour : une arme et sa bannière, celles des derniers jours, et les silhouettes des prochaines
const VU='jutsu-zen-sortie';export const nouvelle=()=>{try{return +localStorage.getItem(VU)!==jour()}catch(e){return false}};
function peindreJour(){try{localStorage.setItem(VU,jour())}catch(e){}X.vuSortie?.();const P=C.prog,S=solde(),L=enVente(jour()),d=L[0],ban=choix.startsWith('b.'),s=ban?objet(choix):peau(choix),base=ban?choix.slice(2):choix,arme=peau(base),ok=ban?acquis(s,P):gagnee(choix,P),m=maCarte(P),eq=ban?m.ba===s.id:portees()[arme.arme]===choix,la=L.find(q=>q.id===base);
  ici=arme.arme;vu=base;$('bqvue').hidden=ban;$('bqchoix').hidden=true;$('bqcarte').hidden=!ban;decorer($('bqfond'),base);if(ban)$('bqcarte').innerHTML=carte({n:X.pseudo(),...m,ba:s.id});else{$('bqcarte').innerHTML='';if((R||PLAT)&&(PLAT||!obj||pose!==ici+vu)){pose=ici+vu;poser()}}
  $('bqsolde').innerHTML=montant(S);$('bqnom').innerHTML=`<small style="background:${CRAR[s.r]}">${ban?'Bannière':RARETES[s.r]}</small><b>${s.nom}</b><span>${ban?'Assortie à l’arme':NOMS[arme.arme]}</span>`;choisie=choix;
  const prix=(a,q)=>a?'À toi':montant(q.prix),A=q=>carteArme(q,prix(gagnee(q.id,P),q),gagnee(q.id,P)?'mien':''),B=q=>{const o=objet('b.'+q.id),a=acquis(o,P);return`<button data-p="${o.cle}" class="ca gb ${a?'mien':''}" aria-pressed="${o.cle===choix}" style="--c:${CRAR[o.r]};--d:url(${vueBan(o.id)})"><span class="cad"></span><span class="cab"><b>${o.nom}</b><em>${prix(a,o)}</em></span></button>`};
  $('bqgrille').innerHTML=`<div class="bj"><header><h3>Aujourd’hui</h3><p>Prochaine sortie dans <b>${reste('j')}</b></p></header><div class="bjj">${A(d)}${B(d)}</div>${L.length>1?`<header><h3>Encore là</h3><p>Chaque sortie reste sept jours</p></header><div class="bjs">${L.slice(1).map(q=>`<div>${A(q)}${B(q)}<i>${q.reste-1>1?`Encore ${q.reste} j`:'Dernier jour'}</i></div>`).join('')}</div>`:''}<header><h3>Bientôt</h3><p>Devine ce qui arrive</p></header><div class="bja">${aVenir(jour(),3).map((q,i)=>`<div style="--d:url(${fond(q.id)})"><img src="${image(q.id)}" alt=""><b>${['Demain','Après-demain','Dans 3 jours'][i]}</b></div>`).join('')}</div></div>`;
  Q('#bqgrille button').forEach(b=>b.onclick=()=>{const h=$('bqgrille').firstChild.scrollTop;choix=b.dataset.p;sur=false;X.clic();peindreBoutique();$('bqgrille').firstChild.scrollTop=h;Q('#bqgrille button').find(z=>z.dataset.p===choix)?.focus({preventScroll:true})});
  const b=$('bqachat');b.disabled=ok?eq:S<s.prix||!la;b.classList.toggle('sur',sur);b.innerHTML=ok?eq?'Équipé':ban?'Porter':'Équiper':S<s.prix?`Il te manque ${montant(s.prix-S)}`:sur?`Confirmer l’achat ${montant(s.prix)}`:`Acheter ${montant(s.prix)}`;
  $('bqaide').textContent=ok?'Elle t’attend dans le Casier.':la?.reste>1?`Encore ${la.reste} jours dans la boutique, puis elle disparaît pour longtemps.`:'Dernier jour dans la boutique !'}
function peindreRayon(){const P=C.prog,S=solde(),s=objet(choix),ok=acquis(s,P),m=maCarte(P),ban=s.cle[0]==='b',eq=(ban?m.ba:m.ti)===s.id;
  decorer($('bqfond'),ban?DECOR[s.id]:'or');$('bqcarte').innerHTML=carte({n:X.pseudo(),...m,[ban?'ba':'ti']:s.id});$('bqnom').innerHTML=`<small style="background:${CRAR[s.r]}">${ban?'Bannière':'Titre'}</small><b>${s.nom}</b>`;
  $('bqgrille').innerHTML=RAYON.map(p=>{const a=acquis(p,P),b=p.cle[0]==='b',x=`<span class="cab"><b${b?'':` style="color:${TEINTE[p.r]}!important"`}>${p.nom}</b><em>${a?'À toi':montant(p.prix)}</em></span>`;return`<button data-p="${p.cle}" class="ca ${b?'gb':'gt'} ${a?'mien':''}" aria-pressed="${p.cle===choix}" style="--c:${CRAR[p.r]}${b?`;--d:url(${vueBan(p.id)})`:''}"><span class="cad"></span>${x}</button>`}).join('');
  Q('#bqgrille button').forEach((b,i)=>b.onclick=()=>{choix=b.dataset.p;sur=false;X.clic();peindreBoutique();$('bqgrille').children[i]?.focus({preventScroll:true})});
  const b=$('bqachat');b.disabled=ok?eq:S<s.prix;b.classList.toggle('sur',sur);b.innerHTML=ok?eq?'Équipé':'Porter':S<s.prix?`Il te manque ${montant(s.prix-S)}`:sur?`Confirmer l’achat ${montant(s.prix)}`:`Acheter ${montant(s.prix)}`;
  $('bqaide').textContent=ok?'Tu peux en changer quand tu veux dans le Casier.':'Ta bannière et ton titre s’affichent dans la salle, devant les autres joueurs.'}
export const PIECE='<svg class="ryo" viewBox="0 0 20 26" aria-hidden="true"><ellipse cx="10" cy="13" rx="9" ry="12" fill="#8a5a08"/><ellipse cx="10" cy="12.300" rx="8" ry="10.800" fill="#ffc531"/><ellipse cx="10" cy="12.300" rx="5.800" ry="8.400" fill="none" stroke="#a56a08" stroke-width="1.300"/><path d="M10 6.500v11.600M7 9.500h6M7 13h6" stroke="#a56a08" stroke-width="1.500" stroke-linecap="round"/></svg>';
export const montant=n=>`${PIECE}<b>${n.toLocaleString('fr')}</b>`;
export function installerBoutique(){
  Q('#bqong button').forEach(b=>b.onclick=()=>{rayon=b.dataset.o;choix=rayon==='jour'?sortieDuJour(jour()).id:rayon==='armes'?offre():rayon==='perso'?PERSOS[0].cle:RAYON[0].cle;sur=false;X.clic();peindreBoutique()});
  $('bqachat').onclick=()=>{const p=peau(choix)||objet(choix);if(!p)return;if(p.cle&&acquis(p,C.prog)){porter(p);X.equipe();peindreBoutique();return}if(!p.cle&&gagnee(choix,C.prog)){const q=portees();q[peau(choix).arme||ici]=choix;opt.peaux=q;garder();X.equipe();peindreBoutique();return}
    if(!sur){sur=true;X.clic();peindreBoutique();return}sur=false;const r=acheter(choix);if(r==='ok'){X.achete(choix)}peindreBoutique()};
  for(const [b,d] of [['bqav',-1],['bqap',1]])$(b).onclick=()=>{ici=ARMES[(ARMES.indexOf(ici)+d+ARMES.length)%ARMES.length];X.clic();peindreBoutique()}}
export function ouvrirBoutique(){choix=rayon==='jour'?sortieDuJour(jour()).id:rayon==='armes'?offre():rayon==='perso'?PERSOS[0].cle:RAYON[0].cle;sur=false;allumer('bqvue');peindreBoutique()}
export function peindreBoutique(){const ct=rayon!=='armes'&&rayon!=='jour';Q('#bqong button').forEach(b=>b.setAttribute('aria-selected',b.dataset.o===rayon));$('bqvue').hidden=$('bqchoix').hidden=ct;$('bqcarte').hidden=!ct;{const e=$('boutique').classList;e.add('vit');e.toggle('bans',rayon==='cartes'||rayon==='jour'&&choix.startsWith('b.'));e.toggle('jourj',rayon==='jour');e.toggle('noel',rayon==='perso');if(rayon!=='perso')$('bqheros').innerHTML=''}$('bqgrille').classList.toggle('cartes',rayon==='cartes');$('bqgrille').classList.toggle('perso',rayon==='perso');if(rayon==='jour'){peindreJour();return}if(ct){$('bqsolde').innerHTML=montant(solde());rayon==='perso'?peindrePerso():peindreRayon();return}const P=C.prog,S=solde(),o=offre(),s=peau(choix);if(s.arme)ici=s.arme;$('bqav').hidden=$('bqap').hidden=!!s.arme;const ok=gagnee(choix,P),c=cout(s),eq=portees()[ici]===choix;vu=choix;if((R||PLAT)&&(PLAT||!obj||pose!==ici+vu)){pose=ici+vu;poser()}
  $('bqsolde').innerHTML=montant(S);$('bqarme').textContent=NOMS[ici];
  $('bqnom').innerHTML=`<small style="background:${CRAR[s.r]}">${RARETES[s.r]}</small><b>${s.nom}</b><span>${NOMS[s.arme]}</span>`;choisie=choix;decorer($('bqfond'),choix);
  $('bqgrille').innerHTML=[...VITRINE].sort((a,b)=>(b.id===o)-(a.id===o)).map(p=>{const a=gagnee(p.id,P),k=cout(p);return carteArme(p,a?'À toi':`${p.id===o?`<s>${p.prix}</s>`:''}${montant(k)}`,`${p.id===o?'jour':''} ${a?'mien':''}`,p.id===o&&!a?'<i>Offre du jour</i>':'')}).join('');
  Q('#bqgrille button').forEach((b,i)=>b.onclick=()=>{choix=b.dataset.p;sur=false;X.clic();peindreBoutique();$('bqgrille').children[i]?.focus({preventScroll:true})});
  const b=$('bqachat');b.disabled=ok?eq:S<c;b.classList.toggle('sur',sur);b.innerHTML=ok?eq?`Équipé : ${NOMS[ici]}`:`${s.arme?'Équiper':`Mettre sur : ${NOMS[ici]}`}`:S<c?`Il te manque ${montant(c-S)}`:sur?`Confirmer l’achat ${montant(c)}`:`Acheter ${montant(c)}`;
  $('bqaide').textContent=ok?s.arme?'Elle t’attend dans le Casier.':'Tu peux aussi le mettre sur tes autres armes dans le Casier.':(s.arme?`Remplace ton arme « ${NOMS[s.arme]} » en combat, avec la même force. `:'Va sur toutes tes armes. ')+'On gagne des ryō en jouant, surtout en ligne, et la première victoire du jour en donne 65 de plus.'}
