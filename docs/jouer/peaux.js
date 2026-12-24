// Les armes en 3D : à débloquer, à acheter, et leurs images.
import {SORTIES,sortieDe,UNIVERS} from './sorties.js';
const V=t=>p=>p.v[t]||0,L=l=>p=>p.lieux[l]||0;
// r : rareté ; niv : niveau à atteindre, sinon mission t avec son objectif n
export const RARETES=['Commun','Rare','Épique','Légendaire'],CRAR=['#aeb8c9','#3f9bff','#b45cff','#ffb92e'];
export const PEAUX=[
  {id:'',nom:'D’origine',r:0},
  // les armes en 3D : chacune remplace une seule arme. À débloquer en jouant :
  {id:'sakura',nom:'Sakura',r:1,arme:'epee',t:'Gagne 12 combats à Hanagumo',n:12,f:L('japon')},
  {id:'arctique',nom:'Kanabō de givre',r:1,arme:'hache',t:'Gagne 12 combats à Shirogane',n:12,f:L('neige')},
  {id:'vagues',nom:'Grande vague',r:1,arme:'lance',t:'Touche 120 fois avec un objet jeté',n:120,f:V('objets')},
  {id:'tigre',nom:'Tantō du tigre',r:1,arme:'dagues',niv:15},
  {id:'galaxie',nom:'Nuit filante',r:2,arme:'kusarigama',t:'Gagne 30 combats en 2 contre 2',n:30,f:V('vdeux')},
  {id:'neon',nom:'Cyber-rōnin',r:2,arme:'epee',t:'Lance 60 ultimes',n:60,f:V('ulti')},
  {id:'ibara',nom:'Ibara',r:2,arme:'epee',t:'Réussis 200 combos',n:200,f:V('combos')},
  {id:'nokogiri',nom:'Nokogiri',r:2,arme:'epee',t:'Réussis 60 esquives parfaites',n:60,f:V('parfaites')},
  // boutique : on les achète avec les ryō gagnés en combat, jamais avec de l'argent
  {id:'shinigami',nom:'Shinigami',r:3,arme:'faux',prix:3000},{id:'kraken',nom:'Kraken',r:3,arme:'lance',prix:2600},{id:'kocho',nom:'Kochō',r:3,arme:'epee',prix:2400},{id:'toki',nom:'Toki',r:3,arme:'epee',prix:2000},
  {id:'neant',nom:'Néant',r:3,arme:'epee',prix:2500},{id:'prisme',nom:'Séraphin',r:3,arme:'epee',prix:2200},{id:'dragon',nom:'Ryūjin',r:3,arme:'epee',prix:2000},{id:'kitsune',nom:'Kitsune',r:3,arme:'epee',prix:1800},
  {id:'or',nom:'Or du shogun',r:3,arme:'epee',prix:1800},{id:'magma',nom:'Odachi des flammes',r:3,arme:'epee',prix:1600},{id:'obsidienne',nom:'Foudre noire',r:2,arme:'epee',prix:1400},{id:'oni',nom:'Oni',r:2,arme:'epee',prix:1200},
  // réservées à un joueur : a, son pseudo
  {id:'kage',nom:'Kage',r:3,a:'fff',arme:'epee'},
  // une nouvelle arme chaque jour : voir sorties.js
  ...SORTIES];
// passées des défis à la boutique : qui les avait déjà gagnées les garde (fait une seule fois par compte)
const AVANT={magma:p=>(p.v.ejections||0)>=250,obsidienne:p=>niveau(p.v.xp||0).n>=24,or:p=>(p.v.degats||0)>=60000,prisme:p=>niveau(p.v.xp||0).n>=35};
export const garderAcquis=p=>{if(p.v.mig419)return;p.v.mig419=1;p.achats||={};for(const k in AVANT)if(AVANT[k](p)&&!p.achats[k])p.achats[k]=1};
export const auteur={nom:()=>''};
export const VITRINE=PEAUX.filter(p=>p.prix&&!p.sortie);
// une offre par jour, la même pour tout le monde : un quart de moins
export const jour=()=>{const d=new Date();return Math.floor((d-d.getTimezoneOffset()*60000)/864e5)};
export const offre=()=>VITRINE[(jour()*3)%VITRINE.length].id;
export const cout=p=>p.id===offre()?Math.round(p.prix*.75/10)*10:p.prix;
export const peau=id=>PEAUX.find(p=>p.id===id);
// niveau : 100 XP pour le premier, 20 de plus à chaque fois
export function niveau(xp){let n=1,b=100;while(xp>=b&&n<99){xp-=b;n++;b+=20}return{n,dans:xp,pour:b}}
export const gagnee=(id,prog)=>{const p=peau(id);return!!p&&(!id||(p.a?auteur.nom().trim().toLowerCase()===p.a:p.prix||prog.achats?.[id]?!!prog.achats?.[id]:p.niv?niveau(prog.v.xp||0).n>=p.niv:p.f(prog)>=p.n))};
export const avance=(p,prog)=>p.a?[1,1]:p.prix||prog.achats?.[p.id]?[prog.achats?.[p.id]?1:0,1]:p.niv?[Math.min(p.niv,niveau(prog.v.xp||0).n),p.niv]:[Math.min(p.n,p.f(prog)),p.n];
export const lirePeaux=o=>{const r={};if(o&&typeof o==='object')for(const k of Object.keys(o).slice(0,20))if(/^[a-z]{2,12}$/.test(k)&&o[k]&&typeof o[k]==='string'&&peau(o[k])&&(!peau(o[k]).arme||peau(o[k]).arme===k))r[k]=o[k];return r};

// ---------- images et modèles ----------
import {speciale,habiller,chargerModele} from './modeles.js';
import {defaire} from './forge.js';
// les modèles portés dans ce combat, chargés avant qu'il commence
export const prets=L=>Promise.all((L||[]).flatMap(o=>Object.values(o||{})).filter(speciale).map(id=>chargerModele(id).catch(()=>{})));
// couleur des coups portés avec chaque arme
export const teintes={sakura:'#ff8fc4',arctique:'#a8e8ff',vagues:'#3f8fff',tigre:'#ff8a2a',galaxie:'#8f86ff',neon:'#2fe6f5',neant:'#a040ff',prisme:'#ffe08a',dragon:'#2fe0a0',kitsune:'#3f9bff',or:'#ffc531',magma:'#ff5a1c',obsidienne:'#9a4dff',oni:'#ff3a24',kage:'#17101f',shinigami:'#2fe07a',kraken:'#22c7b4',kocho:'#7a6bff',ibara:'#e8123a',toki:'#5fb8e8',nokogiri:'#ff9a2e'};
for(const q of SORTIES)teintes[q.id]=UNIVERS[q.univers][2];
// l'arme découpée, et le décor dessiné pour elle
export const image=id=>new URL(`./coupe-${id}.webp`,import.meta.url).href,fond=id=>new URL(`./fond-arme-${sortieDe(id)?.univers||id||'acier'}.webp`,import.meta.url).href;
export const peindre=(G,id)=>speciale(id)?habiller(G,id):G,liberer=G=>{if(G?.userData?.forge)defaire(G)};
