// La bannière et le titre d'un joueur : ce que les autres voient de lui dans une salle. On les gagne en jouant ou à la boutique.
import {niveau} from './peaux.js';
import {BANS} from './sorties.js';
import {opt} from './touches.js';
const V=t=>p=>p.v[t]||0,L=l=>p=>p.lieux[l]||0;
export const BANNIERES=[
  {id:'clan',nom:'Blason du clan',r:0},
  {id:'aube',nom:'Mer du soir',r:0,niv:4},{id:'encre',nom:'Bambou noir',r:1,niv:10},{id:'grues',nom:'Grues dorées',r:2,niv:18},
  {id:'torii',nom:'Hanagumo',r:1,t:'Gagne 5 combats à Hanagumo',n:5,f:L('japon')},{id:'rivage',nom:'Aonami',r:1,t:'Gagne 5 combats à Aonami',n:5,f:L('australie')},{id:'tsuki',nom:'Tsukikage',r:1,t:'Gagne 5 combats à Tsukikage',n:5,f:L('france')},
  {id:'kurogane',nom:'Kurogane',r:1,t:'Gagne 5 combats à Kurogane',n:5,f:L('usa')},{id:'chateau',nom:'Tenrō',r:1,t:'Gagne 5 combats à Tenrō',n:5,f:L('citadelle')},{id:'aurore',nom:'Shirogane',r:1,t:'Gagne 5 combats à Shirogane',n:5,f:L('neige')},
  {id:'hokusai',nom:'La vague',r:1,prix:600},{id:'masque',nom:'Visage d’oni',r:2,prix:900},{id:'renard',nom:'Esprit renard',r:2,prix:1200},{id:'glace',nom:'Dragon de glace',r:3,prix:1800},
  // une bannière par jour, assortie à l'arme
  ...BANS];
export const TITRES=[
  {id:'nouveau',nom:'Nouveau venu',r:0},
  {id:'duel',nom:'Duelliste',r:0,t:'Gagne 10 combats',n:10,f:V('victoires')},{id:'acharne',nom:'Acharné',r:0,t:'Termine 60 combats',n:60,f:V('combats')},
  {id:'tomate',nom:'Lanceur de tomates',r:0,t:'Touche 50 fois avec un objet jeté',n:50,f:V('objets')},
  {id:'frere',nom:'Frère d’armes',r:1,t:'Gagne 10 combats en 2 contre 2',n:10,f:V('vdeux')},{id:'briseur',nom:'Briseur d’os',r:1,t:'Fais 100 éliminations',n:100,f:V('ejections')},{id:'jutsu',nom:'Maître des jutsus',r:1,t:'Lance 150 jutsus',n:150,f:V('jutsus')},
  {id:'voyageur',nom:'Voyageur',r:1,t:'Gagne un combat dans chacune des 6 arènes',n:6,f:p=>Object.values(p.lieux).filter(Boolean).length},
  {id:'veteran',nom:'Vétéran du dojo',r:1,niv:20},{id:'intouchable',nom:'Intouchable',r:2,t:'Gagne 10 combats sans perdre une vie, en Normal ou plus',n:10,f:V('parfait')},{id:'legende',nom:'Légende vivante',r:3,t:'Gagne 200 combats',n:200,f:V('victoires')},
  {id:'ronin',nom:'Rōnin errant',r:1,t:'Atteins 300 points en classé',n:300,f:V('pzmax')},{id:'ombre',nom:'Ombre du clan',r:1,t:'Atteins 600 points en classé',n:600,f:V('pzmax')},{id:'samourai',nom:'Lame du seigneur',r:2,t:'Atteins 900 points en classé',n:900,f:V('pzmax')},{id:'shogun',nom:'Main du shōgun',r:2,t:'Atteins 1200 points en classé',n:1200,f:V('pzmax')},{id:'zen',nom:'Maître zen',r:3,t:'Atteins 1500 points en classé',n:1500,f:V('pzmax')},
  {id:'ez',nom:'ez',r:1,prix:500},{id:'mdr',nom:'MDR',r:2,prix:800},{id:'bodycount',nom:'BODYCOUNT',r:3,prix:1500}];
// combattants vendus à la boutique
export const PERSOS=[{id:'klaus',cle:'c.klaus',nom:'Klaus',r:3,prix:3000}];
export const TEINTE=['#e4e2ec','#7cc4ff','#d79bff','#ffd45c'];
for(const b of BANNIERES)b.cle='b.'+b.id;for(const t of TITRES)t.cle='t.'+t.id;
export const objet=cle=>typeof cle==='string'&&[...BANNIERES,...TITRES,...PERSOS].find(q=>q.cle===cle)||null;
export const banniere=id=>BANNIERES.find(b=>b.id===id)||BANNIERES[0],titre=id=>TITRES.find(t=>t.id===id)||TITRES[0];
export const acquis=(q,p)=>q.prix?!!p.achats?.[q.cle]:q.niv?niveau(p.v.xp||0).n>=q.niv:!q.f||q.f(p)>=q.n;
export const progres=(q,p)=>q.niv?[Math.min(q.niv,niveau(p.v.xp||0).n),q.niv]:q.f?[Math.min(q.n,q.f(p)),q.n]:[1,1];
export const vueBan=id=>new URL(`./ban-${banniere(id).id}.webp`,import.meta.url).href;
// ce que le joueur porte vraiment : seulement ce qu'il a gagné
export const maCarte=p=>{const b=banniere(opt.ban),t=titre(opt.titre);return{ba:acquis(b,p)?b.id:'clan',ti:acquis(t,p)?t.id:'nouveau'}};
const ec=t=>String(t??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
// la bannière suspendue, avec le pseudo et le titre
export const carte=({n,ba,ti},{etiquette='',c=''}={})=>{const t=titre(ti);return`<span class="nob"${c?` style="--c:${c}"`:''}><i class="barre_"></i><span class="toile"><img src="${vueBan(ba)}" alt=""><span class="nomb">${etiquette?`<em>${etiquette}</em>`:''}<b>${ec(n)}</b><small style="color:${TEINTE[t.r]}">${t.nom}</small></span></span></span>`};
