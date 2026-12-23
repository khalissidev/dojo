// Écran « Jouer » : trois grands panneaux, Non classé, Classé, Chaos. Celui qu'on ouvre propose 1 contre 1 ou 2 contre 2.
const $=i=>document.getElementById(i),Q=(s,r=document)=>[...r.querySelectorAll(s)];
const MODES=[
  {id:'libre',n:'Non classé',c:'#ff4fb8',t:'Un vrai match, sans toucher à ton rang. Seul ou avec ton groupe.'},
  {id:'classe',n:'Classé',c:'#ffb524',t:'Gagne des points et monte de rang. Une défaite en retire.'},
  {id:'chaos',n:'Chaos',c:'#ff7a2e',t:'Une règle folle à chaque combat, et tous les combattants ouverts.'}];
// ce qui vole devant chaque décor : braises, pluie, pétales
const VOL=`<span class="vol" aria-hidden="true">${'<i></i>'.repeat(14)}</span>`;
let X=null,ouvert='libre';
export function installerJouer(x){X=x;
  $('jmodes').innerHTML=MODES.map((m,i)=>`<article class="jm" data-j="${m.id}" style="--c:${m.c};--i:${i}">
    <button class="jt" aria-expanded="false"><img src="${new URL(`./jeu-${m.im||m.id}.webp`,import.meta.url).href}" alt="">${VOL}<span class="jx"><b>${m.n}</b><small>${m.t}</small></span></button>
    <div class="jb"><button data-f="2"><b>1 <i>contre</i> 1</b><small>${m.id==='classe'?'Seul contre un joueur':'Contre un joueur ou ton ami'}</small></button><button data-f="4"><b>2 <i>contre</i> 2</b><small>Avec ton groupe ou en solo</small></button></div></article>`).join('');
  Q('.jm').forEach(a=>{const t=a.querySelector('.jt'),o=()=>{if(ouvert===a.dataset.j)return;ouvert=a.dataset.j;X.clic();peindreJouer()};t.onclick=()=>{o();a.querySelector('.jb button').focus({preventScroll:true})};t.onfocus=o;a.onmousemove=o;
    Q('.jb button',a).forEach(b=>{b.onfocus=o;b.onclick=()=>X.choisir(a.dataset.j,+b.dataset.f)})});peindreJouer()}
export function peindreJouer(){Q('.jm').forEach(a=>{const o=a.dataset.j===ouvert;a.classList.toggle('ouvert',o);a.querySelector('.jt').setAttribute('aria-expanded',o)})}
// clavier et manette : gauche et droite passent d'un choix au suivant, et d'un panneau à l'autre
export function glisser(d){const L=Q('.jb button'),i=L.indexOf(document.activeElement);if(i<0)return false;const b=L[Math.max(0,Math.min(L.length-1,i+d))],o=b.closest('.jm').dataset.j;if(o!==ouvert){ouvert=o;peindreJouer()}b.focus({preventScroll:true});X.clic();return true}
