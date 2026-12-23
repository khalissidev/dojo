// Défis : trois par jour, trois par semaine, et des exploits en quatre paliers. Chaque défi réussi se récupère d'un clic.
import {C,crediter,noterProg} from './compte.js';
import {jour} from './peaux.js';
const Q=(id,k,t,n,cle,ryo,xp)=>({id,k,t,n,cle,ryo,xp});
const JOUR=[Q('jv','勝','Gagne 2 combats',2,'victoires',40,60),Q('je','撃','Fais 8 éliminations',8,'ejections',35,50),Q('jc','連','Réussis 10 combos',10,'combos',35,50),Q('ju','術','Lance 3 ultimes',3,'ulti',35,50),Q('jd','力','Enlève 900 PV',900,'degats',35,50),Q('jl','戦','Termine 3 combats en ligne',3,'ligne',45,60),Q('jp','避','Fais 3 esquives parfaites',3,'parfaites',45,60),Q('jh','乱','Joue 2 combats en Chaos',2,'chaos',40,60),Q('jo','投','Touche 6 fois avec un objet jeté',6,'objets',35,50),Q('jj','忍','Lance 12 jutsus',12,'jutsus',35,50)];
const SEMAINE=[Q('sv','勝','Gagne 12 combats',12,'victoires',150,250),Q('sc','連','Réussis 60 combos',60,'combos',120,200),Q('se','撃','Fais 50 éliminations',50,'ejections',140,220),Q('sl','戦','Termine 12 combats en ligne',12,'ligne',150,250),Q('su','術','Lance 20 ultimes',20,'ulti',120,200),Q('sd','力','Enlève 6 000 PV',6000,'degats',130,200),Q('sh','乱','Joue 8 combats en Chaos',8,'chaos',120,200)];
export const BONUS={ryo:50,xp:80};
const V=c=>p=>p.v[c]||0,X=(id,k,n,t,f,P)=>({id,k,n,t,f,P,R:[50,120,250,600]});
export const EXPLOITS=[X('guerrier','勝','Guerrier','combats gagnés',V('victoires'),[5,25,75,200]),X('bourreau','撃','Bourreau','éliminations',V('ejections'),[25,100,400,1000]),X('virtuose','連','Virtuose','combos réussis',V('combos'),[30,150,500,1500]),X('fantome','避','Fantôme','esquives parfaites',V('parfaites'),[10,50,200,500]),X('cataclysme','術','Cataclysme','ultimes lancés',V('ulti'),[10,60,200,500]),X('furieux','乱','Fou furieux','combats en Chaos',V('chaos'),[5,20,60,150]),X('gladiateur','戦','Gladiateur','combats en ligne',V('ligne'),[10,50,150,400]),X('freres','双','Frères d’armes','victoires en 2 contre 2',V('vdeux'),[5,20,60,150]),X('ascension','頂','Ascension','points en classé',V('pzmax'),[300,600,900,1500])];
const tirer=(L,n,k)=>{let g=(n*2654435761)>>>0;const R=[...L],T=[];while(T.length<k){g=(Math.imul(g^g>>>15,2246822507)+1013904223)>>>0;T.push(R.splice(g%R.length,1)[0])}return T};
const semaine=()=>Math.floor((jour()+3)/7); // du lundi au dimanche
// chaque jour et chaque semaine, on part des compteurs du moment
function lot(z){const p=C.prog,n=z==='j'?jour():semaine();if(!p.q)p.q={};if(p.q[z]?.n!==n){p.q[z]={n,b:{...p.v},r:[]};noterProg()}return p.q[z]}
C.quetes=()=>{lot('j');lot('s')};
export const liste=z=>{const o=lot(z);return tirer(z==='j'?JOUR:SEMAINE,o.n+(z==='j'?0:977),3).map(q=>{const f=Math.max(0,Math.min(q.n,(C.prog.v[q.cle]||0)-(o.b[q.cle]||0)));return{...q,f,pris:o.r.includes(q.id),pret:f>=q.n&&!o.r.includes(q.id)}})};
export const bonus=()=>{const o=lot('j'),L=liste('j');return{fait:L.filter(q=>q.pris).length,pris:o.r.includes('bonus'),pret:L.every(q=>q.pris)&&!o.r.includes('bonus')}};
export const exploits=()=>EXPLOITS.map(e=>{const pal=C.prog.ex?.[e.id]||0,f=e.f(C.prog),n=e.P[Math.min(3,pal)];return{...e,pal,f,but:n,fini:pal>=4,pret:pal<4&&f>=n,ryo:e.R[Math.min(3,pal)]}});
export const aPrendre=()=>liste('j').filter(q=>q.pret).length+liste('s').filter(q=>q.pret).length+(bonus().pret?1:0)+exploits().filter(e=>e.pret).length;
export function prendre(z,id){let g=null;if(z==='x'){const e=exploits().find(e=>e.id===id);if(!e?.pret)return null;(C.prog.ex||(C.prog.ex={}))[id]=e.pal+1;g={ryo:e.ryo,xp:e.ryo}}else if(id==='bonus'){if(!bonus().pret)return null;lot('j').r.push('bonus');g=BONUS}else{const q=liste(z).find(q=>q.id===id);if(!q?.pret)return null;lot(z).r.push(id);g={ryo:q.ryo,xp:q.xp}}return{...g,N:crediter(g.ryo,g.xp)}}
export const reste=z=>{const d=new Date(),f=new Date(d.getFullYear(),d.getMonth(),d.getDate()+(z==='j'?1:((8-(d.getDay()||7))%7||7))),m=Math.max(1,Math.round((f-d)/6e4));return m>=1440?`${Math.floor(m/1440)} j ${Math.floor(m%1440/60)} h`:m>=60?`${Math.floor(m/60)} h`:`${m} min`};
