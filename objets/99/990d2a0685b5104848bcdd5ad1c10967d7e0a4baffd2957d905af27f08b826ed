// Emotes de provocation : à envoyer aux amis dans les messages, et à l'adversaire à la fin d'un combat.
import {niveau} from './peaux.js';
const V=t=>p=>p.v[t]||0;
// r : 0 simple, 1 rare, 2 épique, 3 légendaire ; k : signe posé en tampon
export const EMOTES=[
  {id:'gg',x:'GG',k:'礼',r:0},
  {id:'ez',x:'EZ',k:'易',r:0,t:'Gagne 5 combats',n:5,f:V('victoires')},
  {id:'cheh',x:'CHEH',k:'笑',r:0,t:'Fais 20 éliminations',n:20,f:V('ejections')},
  {id:'dodo',x:'BONNE NUIT',k:'眠',r:0,t:'Lance 40 jutsus',n:40,f:V('jutsus')},
  {id:'skill',x:'SKILL ISSUE',k:'技',r:1,t:'Gagne 20 combats',n:20,f:V('victoires')},
  {id:'ratio',x:'RATIO',k:'比',r:1,t:'Gagne 8 combats en 2 contre 2',n:8,f:V('vdeux')},
  {id:'pleure',x:'PLEURE PAS',k:'涙',r:1,t:'Touche 50 fois avec un objet jeté',n:50,f:V('objets')},
  {id:'mogged',x:'MOGGED',k:'顔',r:2,t:'Gagne 10 combats sans perdre une vie, en Normal ou plus',n:10,f:V('parfait')},
  {id:'tuto',x:'RETOURNE AU TUTO',k:'学',r:2,t:'Fais 120 éliminations',n:120,f:V('ejections')},
  {id:'aura',x:'−1000 AURA',k:'無',r:2,t:'Gagne 60 combats',n:60,f:V('victoires')},
  {id:'boss',x:'C’EST QUI LE BOSS ?',k:'王',r:3,t:'Atteins le niveau 20',n:20,f:p=>niveau(p.v.xp||0).n},
  {id:'desinstalle',x:'DÉSINSTALLE LE JEU',k:'終',r:3,t:'Gagne 30 combats en ligne contre de vrais joueurs',n:30,f:V('vligne')}];
export const emote=id=>EMOTES.find(e=>e.id===id);
export const gagneE=(id,prog)=>{const e=emote(id);return!!e&&(!e.f||e.f(prog)>=e.n)};
export const dessin=id=>{const e=emote(id);return e?`<span class="emo r${e.r}" data-x="${e.x}"><i aria-hidden="true">${e.k}</i><b>${e.x}</b></span>`:''};
